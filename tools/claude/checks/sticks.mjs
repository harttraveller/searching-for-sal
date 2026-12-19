// Loads a release page again and again, each time in a fresh browser and
// only as far as the stage after the heads are built, and stops at the first
// load whose page stops answering. That browser is left alive, so that
// tools/claude/cloud/autopsy.sh can say what its threads are doing. Written
// to hunt the load that sticks at "Under the street" (agents/claude/HANDOFF.md,
// "The load that sticks"). About 23 s a try on a machine with no graphics card.
//   node tools/claude/checks/sticks.mjs [file] [tries]
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { connect, root, stopChrome } from '../lib.mjs';

const args = process.argv.slice(2);
const file = path.resolve(args.find((a) => !/^\d+$/.test(a)) ?? path.join(root, 'index.html'));
const tries = +(args.find((a) => /^\d+$/.test(a)) ?? 30);
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
// The stages that come after the heads, and the bar gone.
const past = new Set(['Light and shadow', 'The neighbors', 'gone']);
let clean = 0;
for (let i = 1; i <= tries; i++) {
  await stopChrome({ keep: true });
  const browser = await connect();
  const page = await browser.newPage();
  await page.setViewport({ width: 320, height: 180, deviceScaleFactor: 1 });
  const t0 = Date.now();
  await page.goto(pathToFileURL(file).href, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.bringToFront();
  let stage = '';
  for (;;) {
    // A page whose main thread is blocked never answers: 45 s is three times
    // the longest any one stage keeps a healthy page busy here.
    const answer = await Promise.race([
      page.evaluate(() => document.querySelector('#loading small')?.textContent ?? 'gone').catch((e) => 'error ' + e.message),
      new Promise((r) => setTimeout(() => r(null), 45000)),
    ]);
    if (answer === null) {
      log('try', i, 'STUCK: no answer for 45 s after', JSON.stringify(stage), 'at', ((Date.now() - t0) / 1000).toFixed(0), 's; clean before it:', clean);
      log('the browser is left alive: sh tools/claude/cloud/autopsy.sh OUTDIR, then node tools/claude/cam.mjs stop');
      process.exit(3);
    }
    stage = answer;
    if (past.has(answer) || answer.startsWith('error')) break;
    await new Promise((r) => setTimeout(r, 400));
  }
  if (stage.startsWith('error')) log('try', i, stage);
  else clean++, log('try', i, 'reached', JSON.stringify(stage), 'in', ((Date.now() - t0) / 1000).toFixed(1), 's');
}
await stopChrome({ keep: true });
log('done:', clean, 'clean of', tries);
process.exit(0);
