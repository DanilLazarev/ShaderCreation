const { test, expect } = require('@playwright/test');
const { openApp, pickByValue } = require('./helpers');

test.describe('библиотека примеров', () => {
  test.skip(({ isMobile }) => isMobile, 'достаточно одного проекта');

  test('все примеры компилируются и рисуют не однотонную картинку', async ({ page }) => {
    test.setTimeout(300_000);
    await openApp(page);
    await page.click('#pl'); // пауза: стабильный кадр
    const items = await page.$$eval('#lib option', (os) => os.map((o) => [o.value, o.textContent]));
    expect(items.length).toBeGreaterThanOrEqual(27);

    for (const [value, title] of items) {
      await pickByValue(page, value);
      await expect(page.locator('#log'), title).toHaveClass(/ok/, { timeout: 20_000 });
      await page.waitForTimeout(250);
      const sd = await page.evaluate(() => {
        const c = document.getElementById('cv'), t = document.createElement('canvas');
        t.width = 64; t.height = 36;
        const x = t.getContext('2d'); x.drawImage(c, 0, 0, 64, 36);
        const d = x.getImageData(0, 0, 64, 36).data;
        let s = 0, s2 = 0; const n = d.length / 4;
        for (let i = 0; i < d.length; i += 4) { const l = (d[i] + d[i + 1] + d[i + 2]) / 3; s += l; s2 += l * l; }
        const m = s / n; return Math.sqrt(s2 / n - m * m);
      });
      expect(sd, `${title}: картинка однотонная`).toBeGreaterThan(1.5);
    }
  });
});
