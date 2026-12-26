// Конфигурация e2e-тестов. Для WebGL без видеокарты (CI) включена программная отрисовка SwiftShader.
const { defineConfig, devices } = require('@playwright/test');

const GL_ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

module.exports = defineConfig({
  testDir: 'tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:8765',
    launchOptions: { args: GL_ARGS },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npx http-server . -p 8765 -c-1 --silent',
    url: 'http://localhost:8765/index.html',
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    {
      name: 'phone',
      use: { ...devices['Pixel 7'] },
      // Эти файлы не зависят от устройства или сами задают размеры экрана: хватает проекта desktop.
      testIgnore: ['**/layout.spec.js', '**/pwa.spec.js', '**/examples.spec.js', '**/transpiler.spec.js', '**/zip.spec.js', '**/stamp.spec.js'],
    },
  ],
});
