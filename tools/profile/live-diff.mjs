// Compare two saved gameplay runs without warming either renderer or
// taking new browser screenshots. A mismatch is a valid measurement.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import { pixelDelta } from './live-pixels.mjs';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    from: { type: 'string', default: 'prepass' },
    to: { type: 'string', default: 'prepass' },
    exact: { type: 'boolean' },
    help: { type: 'boolean' },
  },
});
if (values.help || positionals.length !== 2) {
  console.log('node tools/profile/live-diff.mjs BEFORE_DIR AFTER_DIR [--from webgl] [--to prepass] [--exact]');
  process.exit(values.help ? 0 : 1);
}
const sharp = createRequire(new URL('../claude/package.json', import.meta.url))('sharp');
function load(dir, mode) {
  const report = JSON.parse(readFileSync(join(dir, 'live-gpu.json'), 'utf8'));
  if (!report.complete || !report.captureOnly || !report.modes.includes(mode))
    throw Error('Expected a complete capture with mode ' + mode + ' in ' + dir);
  const rows = report.runs.filter((r) => r.mode === mode);
  if (!rows.length || rows.length !== report.frames * report.views.length) throw Error('Incomplete capture');
  const { width, height } = report.viewport;
  for (const [i, r] of rows.entries()) {
    if (r.view !== Math.floor(i / report.frames) || r.step !== i % report.frames + 1 ||
        r.width !== width || r.height !== height || r.quality !== 1 || !r.controls)
      throw Error('Wrong resolution, quality or step in ' + dir + ' at row ' + i);
  }
  async function read(i, canvas) {
    const row = rows[i];
    const file = mode + '-' + row.view + '-' + row.step + (canvas ? '-canvas.png' : '.png');
    if ((canvas ? row.canvas : row.image)?.file !== file) throw Error('Unexpected filename for ' + file);
    const { data, info } = await sharp(join(dir, file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    if (info.width !== width || info.height !== height || info.channels !== 4 ||
        createHash('sha256').update(data).digest('hex') !== (canvas ? row.canvasHash : row.screen))
      throw Error('Dimensions or hash changed for ' + join(dir, file));
    return data;
  }
  const msaa = mode === 'webgl' ? undefined : report.msaa;
  return { report, rows, read, mode, paired: mode !== 'webgl' && !!report.paired, msaa };
}

const before = load(positionals[0], values.from);
const after = load(positionals[1], values.to);
for (const key of ['browser', 'views', 'frames', 'stepMs', 'viewport']) {
  if (!isDeepStrictEqual(before.report[key], after.report[key])) throw Error('Different ' + key);
}
const frames = [];
let exact = 0;
for (const [i, row] of before.rows.entries()) {
  if (!isDeepStrictEqual(row.controls, after.rows[i].controls)) throw Error('Different controls at row ' + i);
  const delta = async (canvas) => {
    const [a, b] = await Promise.all([before.read(i, canvas), after.read(i, canvas)]);
    return pixelDelta(a, b, canvas ? 4 : 3);
  };
  const canvas = await delta(true), screen = await delta(false);
  if (!canvas.changed && !screen.changed) exact++;
  frames.push({ view: row.view, pose: before.report.views[row.view].name, step: row.step, canvas, screen });
}
const mean = (key) => frames.reduce((sum, f) => sum + f[key].meanAbsoluteChannelError, 0) / frames.length;
console.log(JSON.stringify({
  modes: [before, after].map(({ mode, paired, msaa }) => ({ mode, paired, msaa })),
  exact, total: frames.length, canvasMAE: mean('canvas'), screenMAE: mean('screen'), frames,
}, null, 2));
if (values.exact && exact !== frames.length) process.exitCode = 2;
