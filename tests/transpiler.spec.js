const { test, expect } = require('@playwright/test');
const { openApp, openMenu } = require('./helpers');

// hl() — транслятор HLSL → GLSL, функция лежит в общем пространстве страницы.
test.describe('транслятор HLSL', () => {
  test.skip(({ isMobile }) => isMobile, 'логика не зависит от устройства');
  test.beforeEach(async ({ page }) => { await openApp(page); });
  const hl = (page, src) => page.evaluate((s) => hl(s), src);

  test('типы, матрицы и функции', async ({ page }) => {
    const out = await hl(page, 'float3x4 M; float2x2 R; float2 a = frac(lerp(b, c, 0.5)); int3 i; half h; float k = rsqrt(x);');
    for (const part of ['mat4x3 M', 'mat2 R', 'vec2 a = fract(mix(', 'ivec3 i', 'float h', 'inversesqrt(x)']) expect(out).toContain(part);
  });

  test('mul(a, b) превращается в (b)*(a), вложенные тоже', async ({ page }) => {
    const out = await hl(page, 'x = mul(M, mul(R, v));');
    expect(out).not.toContain('mul(');
    expect(out.replace(/\s/g, '')).toBe('x=((((v)*(R)))*(M));'.replace(/\s/g, ''));
  });

  test('mul с неверными аргументами даёт понятную ошибку', async ({ page }) => {
    await expect(page.evaluate(() => hl('return mul(p);'))).rejects.toThrow(/два аргумента/);
    await expect(page.evaluate(() => hl('return mul(a, b;'))).rejects.toThrow(/скобка/);
  });

  test('семантики и static убираются', async ({ page }) => {
    const out = await hl(page, 'static const float K = 1.0; float4 mainImage(float2 p, float2 uv : TEXCOORD0) : SV_Target { return 0; }');
    expect(out).not.toMatch(/SV_Target|TEXCOORD0|static/);
  });

  test('сигнатура в комментарии не мешает (регрессия)', async ({ page }) => {
    const out = await hl(page, '// float4 mainImage(float2 p)\nfloat4 mainImage(float2 p) : SV_Target { return 0; }');
    expect((out.match(/mainImage_\(/g) || []).length).toBe(1);
  });

  test('tex2D и число строк сохраняются', async ({ page }) => {
    const src = 'a\n/* много\nстрок\n*/\nfloat4 c = tex2D(s, uv);\n// конец\nb';
    const out = await hl(page, src);
    expect(out).toContain('tex2D_(');
    expect(out.split('\n').length).toBe(src.split('\n').length);
  });

  test('номера строк в ошибках компилятора совпадают со строками кода', async ({ page }) => {
    await page.focus('#ed');
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.type('void mainImage(out vec4 o, in vec2 p){\n  float x = 1;\n  o = vec4(x);\n}');
    await expect(page.locator('#log')).toHaveClass(/er/);
    await expect(page.locator('#log')).toContainText('0:2');
  });

  // Переключиться на HLSL и подставить свой код.
  async function setHlsl(page, code) {
    await openMenu(page);
    await page.selectOption('#lang', 'hlsl');
    await page.focus('#ed');
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.insertText(code);
  }

  test('mad, log10, exp10, sincos, clip, isfinite и min16float компилируются', async ({ page }) => {
    await setHlsl(page, `float4 mainImage(float2 p) : SV_Target
{
    min16float k = 0.5;
    float s, c;
    sincos(iTime, s, c);
    float v = mad(s, c, k) + log10(2.0 + abs(s)) + exp10(0.1);
    clip(v + 2.0);
    return float4(isfinite(v) ? v : 0.0, 0.2, 0.3, 1.0);
}`);
    await expect(page.locator('#log')).toHaveClass(/ok/);
  });

  for (const [name, code, msg] of [
    ['cbuffer', 'cbuffer Params { float k; };\nfloat4 mainImage(float2 p) : SV_Target { return k; }', 'cbuffer'],
    ['Texture2D и SamplerState', 'Texture2D t; SamplerState s;\nfloat4 mainImage(float2 p) : SV_Target { return 0; }', 'Texture2D'],
    ['метод .Sample()', 'float4 mainImage(float2 p) : SV_Target { return iChannel0.Sample(s, p); }', '.Sample()'],
    ['нет mainImage', 'float4 foo(float2 p) : SV_Target { return 0; }', 'не найдена функция'],
  ]) {
    test(`понятная ошибка: ${name}`, async ({ page }) => {
      await setHlsl(page, code);
      await expect(page.locator('#log')).toHaveClass(/er/);
      await expect(page.locator('#log')).toContainText(msg);
    });
  }
});
