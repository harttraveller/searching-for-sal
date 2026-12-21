// Measure both sides of the lamp arm shadow on the third lighting replay
// step. A flat or overexposed table can hide behind a low whole-frame error.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const root = process.argv[2];
if (!root || root === '--help') {
  console.log('node tools/profile/workbench.mjs <lighting capture directory>');
  process.exit(root ? 0 : 1);
}
const sharp = createRequire(new URL('../claude/package.json', import.meta.url))('sharp');
const run = JSON.parse(readFileSync(resolve(root, 'live-gpu.json'), 'utf8'));
const views = JSON.parse(readFileSync(new URL('lighting.json', import.meta.url), 'utf8'));
const expected = views.map((view) => ({ t: 35.2, motion: true, pixel: false, ...view }));
if (!run.complete || !run.captureOnly || run.stepMs !== 50 || !isDeepStrictEqual(run.views.slice(0, expected.length), expected))
  throw Error('Use a complete --capture-only run starting with tools/profile/lighting.json at 50 ms per step');

function luma(data, top) {
  let sum = 0;
  for (let y = top; y < top + 8; y++) {
    for (let x = 716; x < 764; x++) {
      const i = (y * 1280 + x) * 4;
      sum += data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722;
    }
  }
  return sum / (48 * 8);
}

const pose = views.findIndex((v) => v.name === 'brass-bell-task-lamp');
const rows = run.runs.filter((r) => r.view === pose && r.step === 3);
const round = (n) => Number(n.toFixed(2));
if (!rows.length || rows.length !== run.modes.length) throw Error('Missing task lamp step 3');
for (const row of rows) {
  if (row.quality !== 1 || !isDeepStrictEqual(row.controls, rows[0].controls))
    throw Error('Expected full quality and matching controls');
  const { data, info } = await sharp(resolve(root, row.canvas.file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (info.width !== 1280 || info.height !== 720 || info.channels !== 4)
    throw Error('The workbench samples require 1280x720 RGBA');
  if (createHash('sha256').update(data).digest('hex') !== row.canvasHash)
    throw Error('Saved canvas does not match the replay hash');
  const lit = luma(data, 398);
  const shadow = luma(data, 414);
  console.log(JSON.stringify({ mode: row.mode, lit: round(lit), shadow: round(shadow), contrast: round(lit - shadow) }));
}
