# Тесты Shader Lab / Shader Lab tests

Сквозные (e2e) тесты на Playwright: проверяют приложение в настоящем браузере Chromium с WebGL
(программная отрисовка SwiftShader, видеокарта не нужна).

**Что проверяется / What is covered**

| Файл | Что проверяет |
|------|---------------|
| `examples.spec.js` | все примеры библиотеки компилируются и рисуют не однотонную картинку |
| `transpiler.spec.js` | перевод HLSL → GLSL, понятные ошибки, номера строк |
| `zip.spec.js` | деление рендера на ZIP-части, имена, отмена, целостность архивов |
| `ui.spec.js` | меню, значки, редактор, сохранение шейдеров, диалоги, перетаскивание окна, щипок |
| `a11y.spec.js` | автоматическая проверка доступности (axe, WCAG 2.1 A/AA) всех экранов и окон |
| `layout.spec.js` | раскладка на экранах 320 / 360 / 412 px, размеры касания не меньше 44 px |
| `pwa.spec.js` | манифест, установка, service worker, офлайн, нет внешних запросов |
| `storage.spec.js` | версия формата данных, резервная копия, повреждённые данные |
| `stamp.spec.js` | скрипт автоматической версии кэша |
| `build.spec.js` | `index.html` собран из `src/`, ESLint и Stylelint проходят |

**Запуск / Run**

```
npm ci
npx playwright install chromium
npm test            # все тесты
npx playwright test ui.spec.js     # один файл
npm run test:ui     # интерактивный режим
```

На GitHub тесты запускаются сами при каждой загрузке (`.github/workflows/test.yml`), отчёт лежит
во вкладке Actions → Artifacts. / On GitHub the tests run on every push; the report is in
Actions → Artifacts.
