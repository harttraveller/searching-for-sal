// How far apart a set of sounds measure, pair by pair.
//   node tools/claude/sound/apart.mjs <regexp> [tag]
// For each pair: the Hellinger distance between their third-octave
// spectra (0 the same, 1 nothing shared), the centroid apart in octaves,
// the lengths' ratio, the loudness apart in dB. A pair that is close on all
// four is a pair an ear will take for one sound.
import { readFileSync, readdirSync } from 'node:fs';

const out = new URL('./out/', import.meta.url).pathname;
const [pattern = '.', tag = 'now'] = process.argv.slice(2);
const re = new RegExp(pattern);
const rows = [];
for (const f of readdirSync(out).filter((f) => f.startsWith(tag + '-') && f.endsWith('.json')))
  for (const r of JSON.parse(readFileSync(out + f, 'utf8'))) if (re.test(r.id) && r.post) rows.push(r);
const m = (r) => r.post.all;
const hel = (a, b) => Math.sqrt(Math.max(0, 1 - a.reduce((s, x, i) => s + Math.sqrt(x * b[i]), 0)));
const pairs = [];
for (let i = 0; i < rows.length; i++)
  for (let j = i + 1; j < rows.length; j++) {
    const a = m(rows[i]), b = m(rows[j]);
    const d = {
      a: rows[i].id,
      b: rows[j].id,
      spectrum: hel(a.bands, b.bands),
      octaves: Math.abs(Math.log2(a.centroid / b.centroid)),
      length: Math.max(a.len, b.len) / Math.max(1e-3, Math.min(a.len, b.len)),
      loudness: Math.abs(a.lufs - b.lufs),
    };
    // One figure to sort by: each part scaled to about one "just apart".
    d.score = d.spectrum / 0.25 + d.octaves / 0.5 + Math.log2(d.length) / 0.6 + d.loudness / 4;
    pairs.push(d);
  }
pairs.sort((x, y) => x.score - y.score);
for (const d of pairs.slice(0, +(process.argv[4] || 40)))
  console.log(
    `${d.score.toFixed(2).padStart(6)}  spec ${d.spectrum.toFixed(2)}  oct ${d.octaves.toFixed(2)}  len x${d.length.toFixed(2)}  dB ${d.loudness.toFixed(1)}  ${d.a}  ~  ${d.b}`,
  );
