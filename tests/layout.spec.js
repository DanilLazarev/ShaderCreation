const { test, expect } = require('@playwright/test');
const { openApp, openMenu } = require('./helpers');

// Раскладка на телефонах разной ширины. Размеры задаются в самих тестах, поэтому файл запускается
// только в проекте desktop (см. testIgnore у проекта phone в playwright.config.js).
for (const w of [320, 360, 412]) {
  test.describe(`телефон ${w} px`, () => {
    test.use({ viewport: { width: w, height: 740 }, hasTouch: true, isMobile: true });

    test('шапка без переполнения, кнопки не меньше 44 px', async ({ page }) => {
      await openApp(page);
      expect(await page.evaluate(() => { const h = document.querySelector('header'); return h.scrollWidth > h.clientWidth; })).toBe(false);
      const small = await page.$$eval('header button', (bs) => bs.filter((b) => b.getBoundingClientRect().width && (b.getBoundingClientRect().width < 43.5 || b.getBoundingClientRect().height < 43.5)).map((b) => b.id));
      expect(small).toEqual([]);
    });

    test('меню: кнопки и списки не меньше 44 px, меню в пределах экрана', async ({ page }) => {
      await openApp(page);
      await openMenu(page);
      const small = await page.$$eval('#mm button, #mm select', (es) => es.filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.width < 43.5 || r.height < 43.5); }).map((e) => e.id));
      expect(small).toEqual([]);
      const fits = await page.evaluate(() => document.getElementById('mm').getBoundingClientRect().bottom <= innerHeight + 1);
      expect(fits).toBe(true);
    });

    for (const [title, code] of [
      ['5 строк', 'void mainImage(out vec4 o,in vec2 p){\n  vec2 uv=p/iResolution.xy;\n  o=vec4(uv,0.5,1.0);\n}'],
      ['одна длинная строка', 'void mainImage(out vec4 o,in vec2 p){ o=vec4(p/iResolution.xy,0.5,1.0); }'],
      ['пустой код', ''],
    ]) {
      test(`строка состояния внутри окна: ${title}`, async ({ page }) => {
        await openApp(page);
        await page.focus('#ed');
        await page.keyboard.press('ControlOrMeta+A');
        if (code) await page.keyboard.type(code); else await page.keyboard.press('Delete');
        await page.waitForTimeout(500);
        const ok = await page.evaluate(() => {
          const p = document.getElementById('pn').getBoundingClientRect(), l = document.getElementById('log').getBoundingClientRect();
          return l.bottom <= p.bottom + 1 && l.top >= p.top;
        });
        expect(ok).toBe(true);
      });
    }
  });
}
