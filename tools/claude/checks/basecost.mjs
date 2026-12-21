// Per-camera draws and triangles at fixed standing points. WebGPU counts
// non-empty indirect draws after culling. This excludes special passes
// such as the sky and shadows. Older builds can use their own passes()
// hook, which rounds each camera's triangle count to the nearest thousand.
//   node build.mjs --test                      (in the tree to measure)
//   node tools/claude/checks/basecost.mjs [path/to/.local/test.html] [--points file.json]
// To compare with an older commit: `git worktree add <dir> <commit>`, link
// node_modules into it, build its test page there, and pass that page here.
import path from 'node:path';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { connect, root, until, patience, stopChrome } from '../lib.mjs';

const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : null;
};
const file = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.join(root, '.local', 'test.html');
// name, x, z, yaw, pitch, size (0 = 1.75 m ... 3 = 8 mm), feet
const points = arg('--points')
  ? JSON.parse(readFileSync(arg('--points'), 'utf8'))
  : [
      ['start, north', -0.474, 9.43, 0, 0, 0, 0],
      ['start, south', -0.474, 9.43, Math.PI, 0, 0, 0],
      ['start at 7 cm', -0.474, 9.43, 0, 0, 2, 0],
      ['mid street, north', 5.6, -3, 0, 0, 0, 0],
      ['mid street, to the west row', 5.6, -3, Math.PI / 2, 0, 0, 0],
      ['flat 44-2, to the street', -9, 12, -Math.PI / 2, 0, 0, 4.1],
      ['flat 44-2, to the hall', -9, 12, Math.PI / 2, 0, 0, 4.1],
      ['hall 44-2, to the street', -12.6, 12.64, -Math.PI / 2, 0, 0, 4.1],
      ['flat 48-4, to the street', -9, -8, -Math.PI / 2, 0, 0, 10.4],
      ['flat 49-3, to the rear', 20, -8, -Math.PI / 2, 0, 0, 7.25],
      ['the Night Owl, to the street', 19, -14.5, Math.PI / 2, 0, 0, 0],
      ["Luca's", 21.26, 0.6, 0, -0.12, 0, 0],
      ['yard of 44', -17, 12, Math.PI / 2, 0, 0, 0],
      ['roof of 44, across the street', -9, 12, -Math.PI / 2, 0, 0, 13.55],
    ];

if (process.platform !== 'darwin') await stopChrome({ keep: true });
const browser = await connect();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
await page.setViewport({ width: 800, height: 450, deviceScaleFactor: 1 });
const t0 = Date.now();
try {
  await page.goto(pathToFileURL(path.resolve(file)).href, { waitUntil: 'domcontentloaded', timeout: patience });
  await page.bringToFront();
  await until(
    page,
    () => {
      const l = document.querySelector('#loading');
      return window.probe && (!l || l.hidden || getComputedStyle(l).display === 'none' || getComputedStyle(l).opacity === '0');
    },
    3 * patience,
  );
  console.log(`${file}: world built in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  const rows = await page.evaluate(async (points) => {
    const out = [];
    for (const [name, x, z, yaw, pitch, size, feet] of points) {
      try {
        // Twice: the first visit builds the near detail and compiles shaders.
        window.probe.at(x, z, yaw, pitch, size, feet);
        await new Promise((r) => setTimeout(r, 400));
        const began = performance.now();
        window.probe.at(x, z, yaw, pitch, size, feet);
        const ms = Math.round(performance.now() - began);
        const rows = window.salGPU?.inspect
          ? await window.salGPU.inspect()
          : (await window.probe.passes()).map(([calls, k]) => ({ calls, triangles: k * 1000 }));
        const calls = rows.reduce((n, r) => n + r.calls, 0);
        const tris = rows.reduce((n, r) => n + r.triangles, 0);
        out.push([name, calls, Math.round(tris / 1000), ms]);
      } catch (e) {
        out.push([name, 'failed: ' + e.message.slice(0, 80)]);
      }
    }
    return out;
  }, points);
  console.log('standing point'.padEnd(34) + 'calls'.padStart(7) + 'k tris'.padStart(8) + '  CPU submission ms');
  for (const [name, calls, tris, ms] of rows) console.log(name.padEnd(34) + String(calls).padStart(7) + String(tris ?? '').padStart(8) + '  ' + (ms ?? ''));
  const good = rows.filter((r) => typeof r[1] === 'number');
  console.log('mean'.padEnd(34) + String(Math.round(good.reduce((s, r) => s + r[1], 0) / good.length)).padStart(7) + String(Math.round(good.reduce((s, r) => s + r[2], 0) / good.length)).padStart(8));
  // What the loaded world holds in the card's process (on a machine with no
  // card, that is where every texture and buffer lives), for each browser
  // running here: this one is the one whose profile is in this checkout.
  try {
    const rows = execSync("ps -eo rss,args | grep -- '--type=gpu-process' | grep -v grep || true")
      .toString()
      .split('\n')
      .filter(Boolean)
      .map((l) => (+l.trim().split(/\s+/)[0] / 1048576).toFixed(2) + ' GB  ' + ((l.match(/--user-data-dir=(\S+)/) || [])[1] || '?'));
    console.log('card process of each browser:\n  ' + rows.join('\n  '));
  } catch {}
  if (errors.length) console.log('page errors:\n  ' + errors.slice(0, 6).join('\n  '));
} catch (e) {
  console.log('basecost did not finish:', e.message, '\n', errors.slice(0, 8).join('\n  '));
} finally {
  await page.close();
  browser.disconnect();
}
