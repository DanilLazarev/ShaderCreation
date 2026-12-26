const { test, expect } = require('@playwright/test');
const { spawnSync } = require('child_process');
const path = require('path');

// index.html — результат сборки из src/. Файл, собранный вручную или устаревший, ловим здесь.
test.describe('исходники и сборка', () => {
  test.skip(({ isMobile }) => isMobile, 'не зависит от устройства');
  const root = path.resolve(__dirname, '..');
  const run = (...args) => spawnSync('node', args, { cwd: root, encoding: 'utf8' });

  test('index.html соответствует src/', () => {
    const r = run('scripts/build.mjs', '--check');
    expect(r.status, r.stdout + r.stderr).toBe(0);
  });

  test('ESLint и Stylelint проходят без замечаний', () => {
    const r = run('scripts/lint.mjs');
    expect(r.status, r.stdout + r.stderr).toBe(0);
  });
});
