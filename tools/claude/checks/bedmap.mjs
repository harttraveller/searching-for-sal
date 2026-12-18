// Maps where a visitor of a given height fits round a point, on the test build.
//   node bedmap.mjs <test.html> <x0> <x1> <z0> <z1> <step> <h> [points "x,z;x,z"]
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { connect, root, until, patience, stopChrome } from '../lib.mjs';
const [file, X0, X1, Z0, Z1, STEP, H, pts] = process.argv.slice(2);
if (process.platform !== 'darwin') await stopChrome({ keep: true });
const browser = await connect();
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('pageerror:', e.message));
await page.setViewport({ width: 640, height: 360, deviceScaleFactor: 1 });
try {
  await page.goto(pathToFileURL(file || path.join(root, '.local/test.html')).href, { waitUntil: 'domcontentloaded', timeout: patience });
  await page.bringToFront();
  await until(page, () => !!window.probe && !document.querySelector('#loading'), patience);
  console.log('world ready');
  const out = await page.evaluate((x0, x1, z0, z1, step, h, pts) => {
    const rows = [];
    for (let z = z0; z <= z1 + 1e-9; z += step) {
      let row = z.toFixed(2).padStart(6) + ' ';
      for (let x = x0; x <= x1 + 1e-9; x += step) {
        const s = window.probe.canStand(x, z, h, 0);
        row += s.fits ? (s.feet < -0.05 ? '_' : s.feet > 0.02 ? '^' : '.') : '#';
      }
      rows.push(row);
    }
    const blocks = [];
    for (const p of (pts || '').split(';').filter(Boolean)) {
      const [x, z] = p.split(',').map(Number);
      const b = window.probe.whatBlocks(x, z, h, 0);
      blocks.push({ x, z, y: b.y, objects: b.objects.slice(0, 4), cases: b.cases.slice(0, 4).map((s) => ({ x: +s.x.toFixed(3), y: +s.y.toFixed(3), z: +s.z.toFixed(3), low: +s.low.toFixed(3), high: +s.high.toFixed(3), ex: +s.ex.toFixed(3), ez: +s.ez.toFixed(3), shape: s.shape })) });
    }
    return { rows, blocks };
  }, +X0, +X1, +Z0, +Z1, +STEP, +H, pts || '');
  console.log('x from', X0, 'to', X1, 'step', STEP, ' h', H, ' (# blocked, . ground, _ road, ^ raised)');
  console.log(out.rows.join('\n'));
  for (const b of out.blocks) console.log(JSON.stringify(b));
  console.log('errors so far:', JSON.stringify(await page.evaluate(() => (window.claude && window.claude.errors ? window.claude.errors() : 'no probe'))));
  if (process.env.CHECK) {
    const t = Date.now();
    const r = await page.evaluate(() => {
      const out = window.probe.check();
      const bad = out.filter((s) => !s.reachable || !s.free || !s.route);
      return { n: out.length, failures: bad.length, first: bad.slice(0, 8) };
    });
    console.log('check in', Math.round((Date.now() - t) / 1000), 's', JSON.stringify(r));
  }
} catch (e) {
  console.log('did not finish:', e.message);
} finally {
  await page.close().catch(() => {});
  browser.disconnect();
}
