const { test, expect } = require('@playwright/test');
const { openApp, openMenu, axeViolations } = require('./helpers');

const states = {
  'панель': async () => {},
  'меню «⋯»': async (page) => { await openMenu(page); },
  'диалог «Текстуры»': async (page) => { await openMenu(page); await page.click('#otx'); },
  'диалог «Рендер»': async (page) => { await openMenu(page); await page.click('#orn'); },
  'диалог «Резервная копия»': async (page) => { await openMenu(page); await page.click('#obk'); },
  'справка': async (page) => { await page.click('#hb'); },
  'баннер новой версии': async (page) => { await page.evaluate(() => { document.getElementById('upd').hidden = false; }); },
};

for (const nf of [false, true]) {
  test.describe(`доступность (WCAG 2.1 AA), окно ${nf ? 'без рамок' : 'с рамками'}`, () => {
    for (const [name, open] of Object.entries(states)) {
      test(name, async ({ page }) => {
        await openApp(page, { init: `localStorage.setItem('nf','${nf}')` });
        await open(page);
        expect(await axeViolations(page)).toEqual([]);
      });
    }
  });
}
