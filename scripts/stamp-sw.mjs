// Подставляет в sw.js версию кэша = хеш файлов приложения, чтобы устройства
// обновлялись автоматически и номер не нужно было менять вручную.
// Использование: node scripts/stamp-sw.mjs [--dir папка_с_сайтом]
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const i = process.argv.indexOf('--dir');
const dir = resolve(i > -1 ? process.argv[i + 1] : '.');

const walk = (d) => readdirSync(d).sort().flatMap((n) => {
  const p = join(d, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

const hash = createHash('sha256');
for (const f of ['index.html', 'manifest.webmanifest']) hash.update(readFileSync(join(dir, f)));
if (existsSync(join(dir, 'icons'))) for (const f of walk(join(dir, 'icons'))) hash.update(readFileSync(f));

const version = 'shader-lab-' + hash.digest('hex').slice(0, 8);
const swPath = join(dir, 'sw.js');
const sw = readFileSync(swPath, 'utf8');
if (!/const V = '[^']*';/.test(sw)) throw new Error('В sw.js не найдена строка const V = \'...\';');
writeFileSync(swPath, sw.replace(/const V = '[^']*';/, `const V = '${version}';`));
console.log('sw.js: версия кэша', version);
