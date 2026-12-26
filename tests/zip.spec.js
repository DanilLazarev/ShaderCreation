const { test, expect } = require('@playwright/test');
const AdmZip = require('adm-zip');
const { openApp, zipOk } = require('./helpers');

// runRender() копит кадры в ZIP-части; проверяем деление, имена, отмену и целостность архивов.
test.describe('ядро рендера и ZIP', () => {
  test.skip(({ isMobile }) => isMobile, 'логика не зависит от устройства');

  async function run(page, args) {
    return page.evaluate(async ({ n, size, limit, cancelAt }) => {
      const out = []; let cnt = 0;
      const res = await runRender({
        n, ext: 'png', partLimit: limit,
        cancelled: () => cancelAt != null && cnt >= cancelAt,
        frame: async (i) => { cnt = i + 1; return new Uint8Array(size).fill(i % 251); },
        progress() {}, emit: (blob, name) => out.push({ blob, name }),
      });
      const files = [];
      for (const o of out) {
        const b = new Uint8Array(await o.blob.arrayBuffer()); let s = '';
        for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
        files.push({ name: o.name, b64: btoa(s) });
      }
      return { res, files };
    }, args);
  }
  const unzip = (f) => new AdmZip(Buffer.from(f.b64, 'base64'));

  test.beforeEach(async ({ page }) => { await openApp(page); });

  test('короткий рендер: один архив shader_frames.zip', async ({ page }) => {
    const { res, files } = await run(page, { n: 5, size: 1000, limit: 1e12 });
    expect(res).toEqual({ parts: 1, done: true });
    expect(files.map((f) => f.name)).toEqual(['shader_frames.zip']);
    const z = unzip(files[0]);
    expect(zipOk(z)).toBe(true);
    expect(z.getEntries().map((e) => e.entryName)).toEqual(['frame_00000.png', 'frame_00001.png', 'frame_00002.png', 'frame_00003.png', 'frame_00004.png']);
  });

  test('большой рендер делится на части, все кадры на месте', async ({ page }) => {
    const { res, files } = await run(page, { n: 10, size: 1000, limit: 3000 });
    expect(res.done).toBe(true);
    expect(files.map((f) => f.name)).toEqual(['shader_frames_part01.zip', 'shader_frames_part02.zip', 'shader_frames_part03.zip', 'shader_frames_part04.zip']);
    let total = 0;
    for (const f of files) { const z = unzip(f); expect(zipOk(z)).toBe(true); total += z.getEntries().length; }
    expect(total).toBe(10);
  });

  test('деление ровно на границе не теряет и не дублирует кадры', async ({ page }) => {
    const { files } = await run(page, { n: 6, size: 1000, limit: 3000 });
    const names = files.flatMap((f) => unzip(f).getEntries().map((e) => e.entryName));
    expect(names).toEqual(Array.from({ length: 6 }, (_, i) => `frame_0000${i}.png`));
  });

  test('отмена: незавершённая часть не отдаётся', async ({ page }) => {
    const { res, files } = await run(page, { n: 10, size: 1000, limit: 3000, cancelAt: 5 });
    expect(res.done).toBe(false);
    for (const f of files) expect(zipOk(unzip(f))).toBe(true);
  });
});
