const { test, expect } = require('@playwright/test');
const { openApp, openMenu } = require('./helpers');
const { version } = require('../package.json');

test('меню показывает версию и проверяет обновления в сети и офлайн', async ({ page, context }) => {
  await openApp(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await openMenu(page);
  const check = page.getByRole('button', { name: 'Проверить обновления' });
  const status = page.locator('#updateStatus');
  await expect(page.locator('#appVersion')).toHaveText(version);
  await check.click();
  await expect(status).toHaveText('Установлена последняя версия.');
  await expect(status).toBeInViewport();
  await context.setOffline(true);
  await check.click();
  await expect(status).toHaveText('Нет подключения к интернету.');
  await expect(check).toBeEnabled();
  await context.setOffline(false);
});

test('обновление ждёт подтверждения и не перезагружает редактор само', async ({ page }) => {
  await openApp(page);
  await openMenu(page);
  const newer = (Number(version.split('.')[0]) + 1) + '.0.0';
  await page.context().route('**/index.html', route => route.fulfill({
    contentType: 'text/html',
    body: '<b id="appVersion">' + newer + '</b>',
  }));
  await page.click('#checkUpdate');
  await expect(page.locator('#upd')).toContainText(newer);
  await expect(page.locator('#appVersion')).toHaveText(version);
  await page.click('#updx');
  await expect(page.locator('#upd')).toBeHidden();
});
