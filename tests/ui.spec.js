const { test, expect } = require('@playwright/test');
const AdmZip = require('adm-zip');
const fs = require('fs');
const { openApp, openMenu, isNarrow, zipOk } = require('./helpers');

test.describe('меню и переключатели', () => {
  test('меню: открытие, Esc, клик снаружи', async ({ page }) => {
    await openApp(page);
    await openMenu(page);
    await page.keyboard.press('Escape');
    await expect(page.locator('#mm')).toBeHidden();
    await openMenu(page);
    await page.mouse.click(1, 400);
    await expect(page.locator('#mm')).toBeHidden();
  });

  test('смена языка из меню загружает пример и закрывает меню', async ({ page }) => {
    await openApp(page);
    await openMenu(page);
    await page.selectOption('#lang', 'hlsl');
    await expect(page.locator('#mm')).toBeHidden();
    await expect(page.locator('#ed')).toHaveValue(/SV_Target/);
    await expect(page.locator('#log')).toHaveClass(/ok/);
    await openMenu(page);
    await page.selectOption('#lang', 'glsl');
    await expect(page.locator('#ed')).toHaveValue(/mainImage\(out vec4/);
  });

  test('«Вид»: тема, качество, окно без рамок, время и FPS', async ({ page }) => {
    await openApp(page);
    const label = (id) => page.locator(id).textContent();
    await openMenu(page); const t0 = await label('#th'); await page.click('#th');
    await openMenu(page); expect(await label('#th')).not.toBe(t0); await page.keyboard.press('Escape');
    await openMenu(page); await page.click('#qb');
    await openMenu(page); await expect(page.locator('#qb')).toContainText('100%'); await page.keyboard.press('Escape');
    await openMenu(page); await page.click('#nfb');
    await expect(page.locator('#pn')).toHaveClass(/nf/);
    await openMenu(page); await page.click('#hdb');
    await expect(page.locator('#hud')).toBeHidden();
  });

  test('прозрачность до 80%: подпись, контур букв и подсказка', async ({ page }) => {
    await openApp(page);
    await openMenu(page);
    await expect(page.locator('#opc')).toHaveAttribute('max', '0.8');
    await page.evaluate(() => { const r = document.getElementById('opc'); r.value = 0.8; r.dispatchEvent(new Event('input')); });
    await expect(page.locator('#mm .lt')).toHaveText('Прозрачность 80%');
    await expect(page.locator('#pn')).toHaveClass(/hi/);
    await expect(page.locator('#trh')).toBeVisible();
  });
});

test.describe('строка состояния и шапка', () => {
  test('успех: значок и скрытый текст, ошибка: значок и сообщение', async ({ page }) => {
    await openApp(page);
    await expect(page.locator('#log svg')).toHaveCount(1);
    await expect(page.locator('#log .sr')).toHaveText('Шейдер скомпилирован');
    await page.focus('#ed');
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.type('void mainImage(out vec4 o,in vec2 p){ o=vec4(1.0 }');
    await expect(page.locator('#log')).toHaveClass(/er/);
    await expect(page.locator('#log')).toContainText('ERROR');
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.type('void mainImage(out vec4 o,in vec2 p){ o=vec4(1.0); }');
    await expect(page.locator('#log')).toHaveClass(/ok/);
  });

  test('кнопка-глаз скрывает и показывает окно, у значков есть подписи', async ({ page }) => {
    await openApp(page);
    await expect(page.locator('#tg')).toHaveAttribute('aria-label', 'Скрыть панель');
    await page.click('#tg');
    await expect(page.locator('#pn')).toBeHidden();
    await expect(page.locator('#tg')).toHaveAttribute('aria-label', 'Показать панель');
    await page.click('#tg');
    await expect(page.locator('#pn')).toBeVisible();
    for (const id of ['#pl', '#rs', '#hb', '#mn']) await expect(page.locator(id)).toHaveAttribute('aria-label', /.+/);
  });

  test('время и FPS: внизу справа на телефоне, вверху справа на компьютере', async ({ page }) => {
    await openApp(page);
    const narrow = await isNarrow(page);
    const r = await page.evaluate(() => { const h = document.getElementById('hud').getBoundingClientRect(); return { top: h.top, bottom: innerHeight - h.bottom, right: innerWidth - h.right }; });
    expect(r.right).toBeLessThan(20);
    if (narrow) expect(r.bottom).toBeLessThan(40); else expect(r.top).toBeLessThan(80);
  });
});

test.describe('редактор', () => {
  test('рамки фокуса нет при клике, но видна при Tab', async ({ page }) => {
    await openApp(page);
    await page.click('#ed');
    expect(await page.evaluate(() => getComputedStyle(document.getElementById('ed')).outlineStyle)).toBe('none');
    await page.evaluate(() => document.activeElement.blur());
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('Tab');
      if (await page.evaluate(() => document.activeElement.id) === 'ed') break;
    }
    expect(await page.evaluate(() => document.activeElement.id)).toBe('ed');
    expect(await page.evaluate(() => getComputedStyle(document.getElementById('ed')).outlineStyle)).toBe('solid');
  });

  test('Tab вставляет отступ, Esc затем Tab выводит из редактора', async ({ page }) => {
    await openApp(page);
    await page.focus('#ed');
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.type('x');
    await page.keyboard.press('Tab');
    await expect(page.locator('#ed')).toHaveValue('x  ');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement.id)).not.toBe('ed');
  });

  test('подсветка: типы, ключевые слова, функции, числа, комментарии', async ({ page }) => {
    await openApp(page);
    const classes = await page.$$eval('#hl span', (s) => [...new Set(s.map((x) => x.className))]);
    for (const c of ['hk', 'ht', 'hu', 'hf', 'hn', 'hc', 'hb']) expect(classes, c).toContain(c);
  });

  test('правка сохраняется даже при мгновенной перезагрузке', async ({ page }) => {
    await openApp(page);
    await page.focus('#ed');
    await page.keyboard.press('ControlOrMeta+End');
    await page.keyboard.type('\n// быстро');
    await page.reload();
    await expect(page.locator('#ed')).toHaveValue(/\/\/ быстро/);
  });
});

test.describe('сохранённые шейдеры и диалоги', () => {
  test('сохранение, перезагрузка, удаление', async ({ page }) => {
    await openApp(page);
    await openMenu(page); await page.click('#sv');
    await expect(page.locator('#ao')).toHaveText('Сохранить');
    await page.fill('#ai', 'Мой тест'); await page.click('#ao');
    await expect(page.locator('#sm')).toContainText('Сохранено');
    await page.reload();
    await expect(page.locator('#log')).toHaveClass(/ok/);
    await expect(page.locator('#mg option')).toHaveText(['Мой тест (GLSL)']);
    await openMenu(page); await page.click('#rm');
    await expect(page.locator('#ao')).toHaveText('Удалить');
    await expect(page.locator('#ac')).toHaveText('Оставить');
    await page.click('#ao');
    await expect(page.locator('#mg option')).toHaveCount(0);
  });

  test('текстуры: выбор запоминается', async ({ page }) => {
    await openApp(page);
    await openMenu(page); await page.click('#otx');
    await page.selectOption('#t0', 'checker');
    await page.click('#dt .dx');
    await page.reload();
    await expect(page.locator('#t0')).toHaveValue('checker');
  });

  test('рендер из диалога даёт ZIP с PNG-кадрами', async ({ page }) => {
    test.setTimeout(120_000);
    await openApp(page);
    await openMenu(page); await page.click('#orn');
    await page.fill('#W', '320'); await page.fill('#H', '180'); await page.fill('#F', '10'); await page.fill('#D', '1');
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 90_000 }), page.click('#rn')]);
    const z = new AdmZip(fs.readFileSync(await dl.path()));
    expect(dl.suggestedFilename()).toBe('shader_frames.zip');
    expect(zipOk(z)).toBe(true);
    expect(z.getEntries()).toHaveLength(10);
    expect([...z.getEntries()[0].getData().subarray(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
  });
});

test.describe('размер окна и масштаб текста', () => {
  test('размер окна меняется перетаскиванием края, сохраняется и сбрасывается по Enter', async ({ page }) => {
    await openApp(page);
    const narrow = await isNarrow(page);
    const size = () => page.evaluate((n) => { const r = document.getElementById('pn').getBoundingClientRect(); return n ? r.height : r.width; }, narrow);
    const before = await size();
    const b = await page.locator('#gr').boundingBox();
    const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
    await page.mouse.move(cx, cy); await page.mouse.down();
    await page.mouse.move(narrow ? cx : cx - 150, narrow ? cy - 150 : cy, { steps: 8 });
    await page.mouse.up();
    const after = await size();
    if (narrow) expect(after).toBeGreaterThan(before + 100); else expect(after).toBeLessThan(before - 100);
    await page.reload();
    await expect(page.locator('#log')).toHaveClass(/ok/);
    expect(Math.abs((await size()) - after)).toBeLessThan(3);
    await page.focus('#gr'); await page.keyboard.press('Enter');
    expect(Math.abs((await size()) - before)).toBeLessThan(3);
  });

  test('щипок двумя пальцами меняет размер текста', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'нужен сенсорный экран');
    await openApp(page);
    const fs = () => page.evaluate(() => getComputedStyle(document.getElementById('ed')).fontSize);
    expect(await fs()).toBe('13px');
    const box = await page.locator('#ed').boundingBox(); const y = box.y + 60;
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 150, y, id: 0 }, { x: 250, y, id: 1 }] });
    for (let k = 1; k <= 5; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 150 - k * 10, y, id: 0 }, { x: 250 + k * 10, y, id: 1 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(fs).toBe('26px');
    expect(await page.evaluate(() => getComputedStyle(document.getElementById('hl')).fontSize)).toBe('26px');
  });

  test('кнопки A− и A+ в меню меняют размер и не закрывают меню', async ({ page }) => {
    await openApp(page);
    await openMenu(page);
    await expect(page.locator('#fsl')).toHaveText('Размер текста: 13');
    await page.click('#fsp'); await page.click('#fsp');
    await expect(page.locator('#fsl')).toHaveText('Размер текста: 15');
    await expect(page.locator('#mm')).toBeVisible();
    await page.click('#fsm');
    await expect(page.locator('#fsl')).toHaveText('Размер текста: 14');
  });
});
