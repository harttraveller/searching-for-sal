// Runs the pieces of the game's own ?check one at a time on the test build and
// says which of them throws or fails. Start it with the checkout as the working directory.
//   node build.mjs --test
//   node tools/claude/checks/checkparts.mjs [.local/test.html] [piece,piece…]
// Pieces: check (every hiding place: reachable, free, a route to it; about
// five minutes), thresholds, tubes, station, rooms, roofWalk, workshopChecks,
// hallViews, street, cast. The long suite (suite.mjs) runs them all and gives
// no verdict at all when one of them throws: this says which, and why.
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { connect, root, until, patience, stopChrome } from '../lib.mjs';
const stamp = () => new Date().toISOString().slice(11, 19);
if (process.platform !== 'darwin') await stopChrome({ keep: true });
const browser = await connect();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => { errors.push('pageerror: ' + e.message); console.log(stamp(), 'pageerror:', e.message, (e.stack || '').slice(0, 600)); });
page.on('console', (m) => { if (m.type() === 'error') { errors.push('console.error: ' + m.text().slice(0, 300)); console.log(stamp(), 'console.error:', m.text().slice(0, 300)); } });
await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
try {
  await page.goto(pathToFileURL(process.argv[2] || path.join(root, '.local/test.html')).href, { waitUntil: 'domcontentloaded', timeout: patience });
  await page.bringToFront();
  await until(page, () => !!window.probe && !document.querySelector('#loading'), patience);
  console.log(stamp(), 'world ready');
  const only = process.argv[3] ? process.argv[3].split(',') : ['check', 'thresholds', 'tubes', 'station', 'rooms', 'roofWalk', 'workshopChecks', 'hallViews', 'street', 'cast'];
  for (const name of only) {
    const r = await page.evaluate((name) => {
      const t = performance.now();
      try {
        const out = window.probe[name]();
        const bad = name === 'check' ? out.filter((s) => !s.reachable || !s.free || !s.route) : out;
        return { name, ms: Math.round(performance.now() - t), n: out.length, failures: bad.length, first: JSON.stringify(bad.slice(0, 6)).slice(0, 2400) };
      } catch (e) {
        return { name, ms: Math.round(performance.now() - t), threw: e.message, stack: String(e.stack).slice(0, 1800) };
      }
    }, name);
    console.log(stamp(), JSON.stringify(r));
  }
  console.log(stamp(), errors.length ? 'ERRORS: ' + errors.slice(0, 12).join(' | ') : 'no page errors');
} catch (e) {
  console.log(stamp(), 'did not finish:', e.message, errors.slice(0, 12).join(' | '));
} finally {
  await page.close().catch(() => {});
  browser.disconnect();
}
