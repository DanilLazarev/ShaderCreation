// Общие помощники для тестов.
const { expect } = require('@playwright/test');
const { AxeBuilder } = require('@axe-core/playwright');

/** Открыть приложение и дождаться первой успешной компиляции. */
async function openApp(page, { init } = {}) {
  if (init) await page.addInitScript(init);
  await page.goto('/index.html');
  await expect(page.locator('#log')).toHaveClass(/ok/, { timeout: 20_000 });
}

/** Открыть меню «⋯». */
async function openMenu(page) {
  await page.click('#mn');
  await expect(page.locator('#mm')).toBeVisible();
}

/** Выбрать пример по значению списка (список лежит в закрытом меню, поэтому без кликов). */
async function pickByValue(page, value) {
  await page.evaluate((v) => {
    const sel = document.getElementById('lib');
    sel.value = v;
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  }, value);
}

/** Выбрать пример по началу названия. */
async function pickExample(page, title) {
  const value = await page.evaluate((t) => {
    const o = [...document.getElementById('lib').options].find((o) => o.textContent.startsWith(t));
    if (!o) throw new Error('Нет примера: ' + t);
    return o.value;
  }, title);
  await pickByValue(page, value);
  await expect(page.locator('#log')).toHaveClass(/ok/, { timeout: 20_000 });
}

/** Нарушения доступности (WCAG 2.1 A/AA + best practice) в читаемом виде. */
async function axeViolations(page) {
  const r = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
    .analyze();
  return r.violations.map((v) => `${v.impact}: ${v.id} (${v.nodes.length})`);
}

const zlib = require('zlib');

/** Целостность ZIP: у каждой записи совпадают размер и CRC-32 (adm-zip.test() для этого не годится). */
function zipOk(zip) {
  const entries = zip.getEntries();
  return entries.length > 0 && entries.every((e) => {
    const d = e.getData();
    return d.length === e.header.size && (zlib.crc32(d) >>> 0) === e.header.crc;
  });
}

const isNarrow = (page) => page.evaluate(() => matchMedia('(max-width:800px)').matches);

module.exports = { openApp, openMenu, pickByValue, pickExample, axeViolations, isNarrow, zipOk };
