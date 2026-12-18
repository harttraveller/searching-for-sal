// The measured rows as a markdown table, before against now.
//   node tools/claude/sound/table.mjs [before-tag] [now-tag]  > table.md
// Reads tools/claude/sound/out/<tag>-<group>.json as run.mjs writes them.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
// With --write, the table replaces what stands between the markers
// <!-- table --> and <!-- /table --> in agents/claude/sound.md.
const lines = [];
const print = (x) => lines.push(x);

const out = new URL('./out/', import.meta.url).pathname;
const [beforeTag = 'before', nowTag = 'now'] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const load = (tag) => {
  const rows = new Map();
  for (const f of readdirSync(out).filter((f) => f.startsWith(tag + '-') && f.endsWith('.json')))
    for (const r of JSON.parse(readFileSync(out + f, 'utf8'))) rows.set(r.id, r);
  return rows;
};
const before = load(beforeTag),
  now = load(nowTag);
// A bed is judged on its steady part (its first span), a one-shot whole.
const pick = (r, side = 'post') => (r?.[side] ? (r[side].spans?.[0] && r.group === 'bed' ? r[side].spans[0] : r[side].all) : null);
const n = (x, d = 1) => (x == null || !Number.isFinite(x) ? '–' : x.toFixed(d));
// The reference: the median LUFS-M of the visitor's step, doors, drawers.
const refs = [...now.values()].filter((r) => r.group === 'ref' && !/8 mm/.test(r.id)).map((r) => pick(r).lufs).sort((a, b) => a - b);
const REF = refs[refs.length >> 1];
function flags(r) {
  const m = pick(r), q = pick(r, 'pre'), f = [];
  if (!m || !Number.isFinite(m.peak)) return ['silent'];
  const loud = r.group === 'bed' ? -28 : REF + 8;
  if (m.lufs > loud) f.push('loud');
  if (m.lufs < REF - 25 - 7) f.push('inaudible');
  if (m.above5k > 1 / 3) f.push('bright');
  if (m.onset > -1 && m.above5k > 0.25) f.push('hard start');
  if (q && q.peak - m.peak > 1) f.push('limited');
  if (m.peak > -6) f.push('near clip');
  if (r.post.join && r.post.join.seam > 1.5 * r.post.join.inner) f.push('seam');
  if (r.post.pops && r.post.pops.over9PerSecond > 4 && !/talk|mumble/.test(r.id)) f.push('pops');
  return f;
}
const head =
  '| sound | peak dBFS | LUFS-M (was) | RMS 400 ms | length s | centroid Hz | >5 kHz (was) | <80 Hz | crest dB | onset dB | max step dBFS | limiter dB | flags now (was) |';
print(`Reference (median LUFS-M of the visitor's step, doors and drawers): ${REF.toFixed(1)}\n`);
// How many sounds carry each flag, before and now.
const tally = (rows) => {
  const t = {};
  let any = 0;
  for (const r of rows.values()) {
    if (r.error) continue;
    const f = flags(r);
    if (f.length) any++;
    for (const k of f) t[k] = (t[k] || 0) + 1;
  }
  return { any, t };
};
const tb = tally(before), tn = tally(now);
print(`${now.size} sounds measured. Flagged before: ${tb.any} (${Object.entries(tb.t).map(([k, v]) => k + ' ' + v).join(', ')}). Flagged now: ${tn.any} (${Object.entries(tn.t).map(([k, v]) => k + ' ' + v).join(', ')}).\n`);
print(head);
print(head.replace(/[^|]+/g, '---'));
let group = '';
for (const [id, r] of now) {
  if (r.error) {
    print(`| ${id} | error: ${r.error} |`);
    continue;
  }
  if (r.group !== group) {
    group = r.group;
    print(`| **${group}** |`);
  }
  const m = pick(r), q = pick(r, 'pre'), b = before.get(id), w = b && !b.error ? pick(b) : null;
  const was = w ? flags(b).join(', ') : '';
  const lim = q && m ? q.peak - m.peak : NaN;
  print(
    `| ${id} | ${n(m.peak)} | ${n(m.lufs)}${w && Math.abs(w.lufs - m.lufs) > 0.4 ? ` (${n(w.lufs)})` : ''} | ${n(m.rms)} | ${n(m.len, 2)} | ${n(m.centroid, 0)} | ${n(100 * m.above5k, 0)}%${w && Math.abs(w.above5k - m.above5k) > 0.02 ? ` (${n(100 * w.above5k, 0)}%)` : ''} | ${n(100 * m.below80, 0)}% | ${n(m.crest)} | ${n(m.onset)} | ${n(m.jump)} | ${n(lim)} | ${flags(r).join(', ')}${was && was !== flags(r).join(', ') ? ` (${was})` : ''} |`,
  );
}

if (process.argv.includes('--write')) {
  const md = new URL('../../../agents/claude/sound.md', import.meta.url).pathname;
  const text = readFileSync(md, 'utf8');
  const a = text.indexOf('<!-- table -->'), b = text.indexOf('<!-- /table -->');
  if (a < 0 || b < a) throw Error('sound.md has no table markers');
  writeFileSync(md, text.slice(0, a + 14) + '\n' + lines.join('\n') + '\n' + text.slice(b));
} else console.log(lines.join('\n'));
