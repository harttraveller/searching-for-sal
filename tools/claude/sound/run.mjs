// Every sound of the game, rendered offline and measured.
//   node tools/claude/sound/run.mjs [--only regexp] [--tag name] [--group g] [--sound file]
// Bundles src/sound.js as build.mjs does (a hook added to the returned
// object so the harness can reach start(), the samples and the beds; the
// pigeons' module is stubbed: it pulls in the renderer), puts the field
// recordings in the page as build.mjs does, and renders each sound twice in
// one headless Chromium page: after the master gain and limiter (what the
// visitor hears) and before them (the voice itself). One page, one sound at
// a time. Rows go to tools/claude/sound/out/<tag>.json (git ignores out/).
import { build } from 'esbuild';
import { readFileSync as read, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { sounds } from './list.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const arg = (k, d) => {
  const i = process.argv.indexOf('--' + k);
  return i > 0 ? process.argv[i + 1] : d;
};
const only = new RegExp(arg('only', '.'));
const group = arg('group', '');
const tag = arg('tag', 'now');
const root = new URL('../../../', import.meta.url).pathname;
const here = root + 'tools/claude/sound/';
mkdirSync(here + 'out', { recursive: true });

const hook = {
  name: 'hook',
  setup(b) {
    b.onLoad({ filter: /src\/sound\.js$/ }, (a) => {
      // --sound <file> measures another copy of sound.js (an older one, to
      // take the 'before' figures with today's harness).
      let s = read(arg('sound', a.path), 'utf8');
      const marker = /return \{\s*listen,/;
      if (!marker.test(s)) throw Error('sound.js: no "return { listen," to hang the harness hook on');
      s = s.replace(
        marker,
        'return {\n__h: () => ({ start, knock, chime, ring, creak, samples, beds, voices, keep, make, kept, master: () => master, listen, strikes: { strikers, changes, quarters, bench } }),\nlisten,',
      );
      return { contents: s, loader: 'js', resolveDir: root + 'src' };
    });
    b.onLoad({ filter: /src\/pigeons\.js$/ }, () => ({ contents: 'export const takeoffs = [];', loader: 'js' }));
  },
};
const bundle = await build({
  stdin: { contents: "import { soundscape } from './sound.js'; window.soundscape = soundscape;", resolveDir: root + 'src' },
  bundle: true,
  write: false,
  format: 'iife',
  target: 'es2022',
  plugins: [hook],
});
const field = {};
for (const f of readdirSync(root + 'art/sound').filter((n) => n.endsWith('.mp3')))
  field[f.split('.')[0]] = read(root + 'art/sound/' + f).toString('base64');
const html = `<!doctype html><meta charset=utf-8><body><script>window.field=${JSON.stringify(field)};</script>
<script>${read(here + 'page.js', 'utf8')}</script><script>${bundle.outputFiles[0].text}</script></body>`;
writeFileSync(here + 'out/page.html', html);

const list = sounds.filter((s) => only.test(s.id) && (!group || s.group === group));
const browser = await chromium.launch();
const rows = [];
const started = Date.now();
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error('page error', e.message));
  await page.goto('file://' + here + 'out/page.html');
  for (const s of list) {
    const entry = { len: s.len ?? 2, run: s.run, trio: s.trio, spans: s.spans, loopKey: s.loopKey, seed: s.seed };
    try {
      const post = await page.evaluate((e) => window.renderOne(e, false), entry);
      const pre = await page.evaluate((e) => window.renderOne(e, true), entry);
      rows.push({ id: s.id, group: s.group, note: s.note, post, pre });
      const p = post.all, q = pre.all;
      console.log(
        s.id.padEnd(26),
        `pk ${p.peak.toFixed(1)} lufs ${p.lufs.toFixed(1)} rms ${p.rms.toFixed(1)} len ${p.len.toFixed(2)} cen ${p.centroid.toFixed(0)} hi ${(100 * p.above5k).toFixed(0)}% lo ${(100 * p.below80).toFixed(0)}% on ${p.onset.toFixed(1)} jmp ${p.jump.toFixed(1)} | pre pk ${q.peak.toFixed(1)}`,
      );
    } catch (e) {
      console.error(s.id, 'failed', e.message.split('\n')[0]);
      rows.push({ id: s.id, group: s.group, error: e.message.split('\n')[0] });
    }
    if (Date.now() - started > 110000) {
      console.error('stopping at two minutes; rest not rendered');
      break;
    }
  }
} finally {
  await browser.close();
}
// Each row goes to the file of its group. A whole group replaces its
// file; a run with --only updates just its own rows.
for (const g of new Set(rows.map((r) => r.group))) {
  const file = here + 'out/' + tag + '-' + g + '.json';
  let old = [];
  try {
    old = JSON.parse(read(file, 'utf8'));
  } catch {}
  const mine = rows.filter((r) => r.group === g);
  const merged = arg('only') ? [...old.map((r) => mine.find((n) => n.id === r.id) || r), ...mine.filter((n) => !old.some((r) => r.id === n.id))] : mine;
  writeFileSync(file, JSON.stringify(merged, null, 1));
}
console.log(rows.length, 'rendered');
