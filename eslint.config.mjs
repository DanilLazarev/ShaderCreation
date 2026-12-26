// Линтер для склеенного скрипта (.build/app.js): весь код живёт в общей области видимости,
// поэтому проверяем его целиком, как его увидит браузер.
import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['node_modules/', 'tests/', 'scripts/', 'playwright-report/', 'test-results/'] },
  {
    files: ['.build/app.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'script', globals: { ...globals.browser } },
    rules: {
      ...js.configs.recommended.rules,
      // variables:false — проверяем только обращения к let/const в той же области до объявления (настоящий TDZ);
      // обращения из тел функций допустимы: функции вызываются уже после инициализации.
      'no-use-before-define': ['error', { functions: false, classes: true, variables: false }],
      'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }],
      'no-empty': ['error', { allowEmptyCatch: true }],
    },
  },
];
