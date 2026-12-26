// Сборка: src/index.html + src/css/*.css + src/js/*.js -> index.html (один файл).
// Использование: node scripts/build.mjs [--check] [--out файл]
//   --check  ничего не пишет, завершается с кодом 1, если index.html не соответствует src/
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name) => { const i = process.argv.indexOf(name); return i > -1 ? process.argv[i + 1] : null; };

/** Склеить файлы папки src/<dir> в порядке имён (01-..., 02-...). */
export function concat(dir, ext) {
  return readdirSync(join(root, 'src', dir))
    .filter((f) => f.endsWith(ext))
    .sort()
    .map((f) => readFileSync(join(root, 'src', dir, f), 'utf8').replace(/\n$/, ''))
    .join('\n') + '\n';
}

export function build() {
  const tpl = readFileSync(join(root, 'src', 'index.html'), 'utf8');
  // Подстановка функцией: в коде встречаются «$&», «$'» и т. п., которые replace понимает как шаблоны.
  const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  return tpl.replace('@@VERSION@@', version).replace('@@CSS@@', () => concat('css', '.css')).replace('@@JS@@', () => concat('js', '.js'));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const html = build();
  const out = resolve(arg('--out') || join(root, 'index.html'));
  if (process.argv.includes('--check')) {
    const same = existsSync(out) && readFileSync(out, 'utf8') === html;
    console.log(same ? 'index.html соответствует src/' : 'index.html НЕ соответствует src/: выполните npm run build');
    process.exit(same ? 0 : 1);
  }
  writeFileSync(out, html);
  console.log('Собрано:', out, `(${Math.round(html.length / 1024)} КБ)`);
}
