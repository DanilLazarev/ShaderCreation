const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

test.describe('PWA', () => {
  test.skip(({ isMobile }) => isMobile, 'достаточно одного проекта');

  test('манифест и иконки', async ({ request }) => {
    const m = await (await request.get('/manifest.webmanifest')).json();
    expect(m.display).toBe('fullscreen');
    expect(m.display_override).toContain('standalone');
    expect(m.icons.map((i) => i.purpose)).toEqual(['any', 'any', 'maskable']);
    for (const i of m.icons) expect((await request.get('/' + i.src)).status(), i.src).toBe(200);
  });

  test('Chrome не находит препятствий к установке', async ({ page }) => {
    await openApp(page);
    const cdp = await page.context().newCDPSession(page);
    const r = await cdp.send('Page.getInstallabilityErrors');
    expect(r.installabilityErrors.map((e) => e.errorId)).toEqual([]);
  });

  test('service worker кэширует приложение, офлайн-перезагрузка работает', async ({ page, context }) => {
    await openApp(page);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await expect.poll(() => page.evaluate(async () => (await caches.keys()).length)).toBeGreaterThan(0);
    await context.setOffline(true);
    await page.reload();
    await expect(page).toHaveTitle('Shader Lab');
    await expect(page.locator('#log')).toHaveClass(/ok/);
    await context.setOffline(false);
  });

  test('нет внешних запросов', async ({ page }) => {
    const urls = [];
    page.on('request', (r) => urls.push(r.url()));
    await openApp(page);
    expect(urls.filter((u) => !u.startsWith('http://localhost') && !u.startsWith('data:') && !u.startsWith('blob:'))).toEqual([]);
  });

  test('баннер «Доступна новая версия» появляется только при смене service worker на открытой странице', async ({ page }) => {
    await openApp(page);
    await page.evaluate(() => navigator.serviceWorker.ready);
    // первая установка: страница ещё не под управлением SW, баннера быть не должно
    await page.evaluate(() => navigator.serviceWorker.dispatchEvent(new Event('controllerchange')));
    await expect(page.locator('#upd')).toBeHidden();
    // после перезагрузки страница управляется SW: смена контроллера означает новую версию
    await page.reload();
    await expect(page.locator('#log')).toHaveClass(/ok/);
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
    await page.evaluate(() => navigator.serviceWorker.dispatchEvent(new Event('controllerchange')));
    await expect(page.locator('#upd')).toBeVisible();
    await page.click('#updx');
    await expect(page.locator('#upd')).toBeHidden();
    await page.evaluate(() => navigator.serviceWorker.dispatchEvent(new Event('controllerchange')));
    await Promise.all([page.waitForNavigation(), page.click('#updb')]);
    await expect(page.locator('#upd')).toBeHidden();
  });
});
