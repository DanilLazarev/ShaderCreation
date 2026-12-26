// Проверка кода: склеивает src/js и src/css во временные файлы .build/ и запускает ESLint и Stylelint.
import { mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { concat } from './build.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
mkdirSync(join(root, '.build'), { recursive: true });
writeFileSync(join(root, '.build', 'app.js'), concat('js', '.js'));
writeFileSync(join(root, '.build', 'app.css'), concat('css', '.css'));

let failed = false;
for (const [name, args] of [
  ['ESLint', ['eslint', '.build/app.js', '--max-warnings', '0']],
  ['Stylelint', ['stylelint', '.build/app.css']],
]) {
  console.log('\n== ' + name);
  const r = spawnSync('npx', args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
  if (r.status !== 0) failed = true;
}
process.exit(failed ? 1 : 0);
