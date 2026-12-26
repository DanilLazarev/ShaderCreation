const { test, expect } = require('@playwright/test');
const fs = require('fs');
const { openApp, openMenu } = require('./helpers');

test.describe('хранилище и резервная копия', () => {
  test('версия формата данных записывается', async ({ page }) => {
    await openApp(page);
    expect(await page.evaluate(() => localStorage.getItem('schema'))).toBe('1');
  });

  test('постоянное хранение запрашивается после первого сохранения шейдера', async ({ page }) => {
    await openApp(page, {
      init: `window.__persistCalls = 0;
        Object.defineProperty(navigator, 'storage', { value: {
          persisted: async () => false, persist: async () => { window.__persistCalls++; return true; },
          estimate: async () => ({ usage: 1048576, quota: 1073741824 }) }, configurable: true });`,
    });
    expect(await page.evaluate(() => window.__persistCalls)).toBe(0);
    await openMenu(page); await page.click('#sv'); await page.fill('#ai', 'Тест'); await page.click('#ao');
    await expect.poll(() => page.evaluate(() => window.__persistCalls)).toBeGreaterThan(0);
  });

  test('копия: скачать, очистить хранилище, восстановить', async ({ page }) => {
    await openApp(page);
    await openMenu(page); await page.click('#fsp'); await page.click('#fsp'); await page.click('#fsp');   // размер текста 16
    await page.keyboard.press('Escape');
    await page.focus('#ed'); await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.type('void mainImage(out vec4 o,in vec2 p){ o=vec4(0.25); }');
    await openMenu(page); await page.click('#sv'); await page.fill('#ai', 'Копия-тест'); await page.click('#ao');
    await expect(page.locator('#sm')).toContainText('Сохранено');

    await openMenu(page); await page.click('#obk');
    await expect(page.locator('#bkst')).toContainText('Сохранённых шейдеров: 1');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#bke')]);
    expect(dl.suggestedFilename()).toMatch(/^shader-lab-backup-\d{4}-\d{2}-\d{2}\.json$/);
    const doc = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
    expect(doc.app).toBe('shader-lab');
    expect(doc.schema).toBe(1);
    expect(doc.data.shaders.map((s) => s.name)).toEqual(['Копия-тест']);
    expect(doc.data.efs).toBe(16);

    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await expect(page.locator('#log')).toHaveClass(/ok/);
    await expect(page.locator('#mg option')).toHaveCount(0);

    await openMenu(page); await page.click('#obk');
    await page.setInputFiles('#bkf', { name: 'copy.json', mimeType: 'application/json', buffer: fs.readFileSync(await dl.path()) });
    await expect(page.locator('#ao')).toHaveText('Восстановить');
    await page.click('#ao');   // после восстановления страница перезагружается сама
    await expect(page.locator('#mg option')).toHaveText(['Копия-тест (GLSL)'], { timeout: 20_000 });
    await expect(page.locator('#log')).toHaveClass(/ok/);
    expect(await page.evaluate(() => getComputedStyle(document.getElementById('ed')).fontSize)).toBe('16px');
  });

  test('чужие и повреждённые файлы отклоняются без изменений', async ({ page }) => {
    await openApp(page);
    await openMenu(page); await page.click('#obk');
    const cases = [
      ['не JSON', 'просто текст', 'ошибка чтения JSON'],
      ['чужой JSON', '{"hello":1}', 'Это не резервная копия Shader Lab'],
      ['более новая версия', JSON.stringify({ app: 'shader-lab', schema: 99, data: {} }), 'более новой версией'],
    ];
    for (const [name, body, msg] of cases) {
      await page.setInputFiles('#bkf', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(body) });
      await expect(page.locator('#sm'), name).toContainText(msg);
      await expect(page.locator('#ad')).not.toHaveAttribute('open', '');
    }
  });

  test('повреждённые данные в хранилище не ломают запуск', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await openApp(page, { init: `localStorage.setItem('shaders','{не json'); localStorage.setItem('drafts','[1,2]'); localStorage.setItem('chans','5'); localStorage.setItem('tr','"x"');` });
    expect(errors).toEqual([]);
    await expect(page.locator('#mg option')).toHaveCount(0);
  });
});
