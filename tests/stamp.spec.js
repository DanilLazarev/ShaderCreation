const { test, expect } = require('@playwright/test');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

test.describe('версия кэша (scripts/stamp-sw.mjs)', () => {
  test.skip(({ isMobile }) => isMobile, 'не зависит от устройства');
  const root = path.resolve(__dirname, '..');
  const stamp = (dir) => execFileSync('node', [path.join(root, 'scripts/stamp-sw.mjs'), '--dir', dir]);
  const version = (dir) => /const V = '([^']*)'/.exec(fs.readFileSync(path.join(dir, 'sw.js'), 'utf8'))[1];

  test('версия зависит от содержимого и стабильна при повторе', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'slab-'));
    for (const f of ['index.html', 'manifest.webmanifest', 'sw.js']) fs.copyFileSync(path.join(root, f), path.join(dir, f));
    fs.cpSync(path.join(root, 'icons'), path.join(dir, 'icons'), { recursive: true });
    stamp(dir);
    const v1 = version(dir);
    expect(v1).toMatch(/^shader-lab-[0-9a-f]{8}$/);
    stamp(dir);
    expect(version(dir)).toBe(v1);
    fs.appendFileSync(path.join(dir, 'index.html'), '\n<!-- правка -->');
    stamp(dir);
    expect(version(dir)).not.toBe(v1);
    fs.rmSync(dir, { recursive: true, force: true });
  });
});
