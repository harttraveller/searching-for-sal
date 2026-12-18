#!/usr/bin/env node
// Aimed pictures of the small animals of the street, for lines 31 and 26 of
// the notes: an ant walking up to its hole and going down nose first, the
// column on the trail, and the tardigrades in the water under a fallen leaf.
//   node smalllife.mjs <folder for the pictures> [ants|leaf|both]
// One of the lead's browser tools: never run beside another.
import { connect, gamePage } from '../lib.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const dir = process.argv[2],
  what = process.argv[3] || 'both';
mkdirSync(dir, { recursive: true });
const save = (name, url) => {
  writeFileSync(path.join(dir, name + '.jpg'), Buffer.from(url.split(',')[1], 'base64'));
};
const browser = await connect();
try {
  const page = await gamePage(browser, { width: 800, height: 450 });
  if (what !== 'leaf') {
    // ---- The crust nest outside 47: hole (11.96, 0.955), crust (12.26, 1.17).
    for (const [tag, along, aside, most] of [
      ['near', 0.004, 0.013, 150],
      ['back', 0.012, 0.032, 60],
    ]) {
      const r = await page.evaluate(
        async ({ along, aside, most }) => {
          const c = window.claude;
          c.hold(true);
          c.ui(false);
          const hole = [11.96, 0.955],
            food = [12.26, 1.17];
          const tl = Math.hypot(food[0] - hole[0], food[1] - hole[1]),
            ux = (food[0] - hole[0]) / tl,
            uz = (food[1] - hole[1]) / tl;
          // Stand on the south-west side, the low sun behind the eye.
          const ex = hole[0] + ux * along - uz * aside,
            ez = hole[1] + uz * along + ux * aside;
          c.walk(ex, ez, 0, 0, 3, 0);
          c.aim(hole[0] + ux * 0.002, 0.001, hole[1] + uz * 0.002);
          await c.settle(900);
          const mine = () => c.ants().find((n) => Math.hypot(n.hole[0] - hole[0], n.hole[2] - hole[1]) < 0.02);
          const first = mine();
          if (!first) return { error: 'no crew out at the crust nest', nests: c.ants().map((n) => n.hole) };
          const frames = [],
            log = [];
          let run = 0,
            runs = 0;
          for (let k = 0; k < most && runs < 3; k++) {
            const f = await c.filmed(0.04);
            const crew = mine();
            if (!crew) break;
            // Workers on their feet within 9 mm of the hole.
            const close = crew.ants.filter((a) => a[2] === 0 && a[0] < 0.009).map((a) => [+(a[0] * 1000).toFixed(1), a[1]]);
            const down = close.some((a) => a[1] < 0 && a[0] < 4.2),
              up = close.some((a) => a[1] > 0 && a[0] < 4.2);
            if (close.length) {
              run++;
              if (frames.length < 26) frames.push({ k, close, picture: f.picture });
              log.push([k, close]);
            } else if (run) {
              if (log.some((l) => l[1].some((a) => a[1] < 0 && a[0] < 2.5))) runs++;
              run = 0;
            }
            void down;
            void up;
          }
          return { eye: [ex, ez], L: first.L, workers: first.ants.length, state: c.state(), frames, log: log.slice(0, 60) };
        },
        { along, aside, most },
      );
      if (r.error) {
        console.log('ants', tag, JSON.stringify(r));
        continue;
      }
      r.frames.forEach((f, i) => save(`ant-${tag}-${String(i).padStart(2, '0')}`, f.picture));
      console.log('ants', tag, JSON.stringify({ eye: r.eye, L: r.L, workers: r.workers, saved: r.frames.length, frames: r.frames.map((f) => [f.k, f.close]) }).slice(0, 1800));
    }
    // The column from a visitor of 7 cm, twice, two seconds apart.
    const col = await page.evaluate(async () => {
      const c = window.claude;
      c.hold(true);
      c.ui(false);
      c.walk(12.02, 1.09, 0, 0, 2, 0);
      c.aim(12.1, 0, 1.055);
      await c.settle(900);
      const a = await c.filmed(0.04);
      const b = await c.filmed(2);
      return { a: a.picture, b: b.picture, frames: b.frames };
    });
    save('ant-column-7cm-a', col.a);
    save('ant-column-7cm-b', col.b);
    console.log('column', col.frames, 'frames in two seconds');
  }
  if (what !== 'ants') {
    // ---- A fallen leaf on the west pavement and the water under it.
    const r = await page.evaluate(async () => {
      const c = window.claude;
      c.hold(true);
      c.ui(false);
      const out = { shots: [] };
      const snap = async (name, seconds = 0.04) => {
        const f = await c.filmed(seconds);
        out.shots.push([name, f.picture]);
      };
      // A level flag of the west pavement. (Not the grooved bluestone
      // outside 48, x -2.15 to -0.25, z -6.68 to -4.78: there the stone
      // stands up to 4.5 mm proud and no water is drawn under a leaf.)
      c.walk(-1.5, 4.0, 0, 0, 3, 0);
      await c.settle(700);
      // The highest leaf near by: the one a visitor of 8 mm can stand under.
      const leaves = c.leaves(-1.5, 4.0, 40).filter((l) => l.d < 2.5 && l.size >= 0.12 && l.at[1] > 0);
      out.leaves = leaves.map((l) => [l.at, l.size, l.rise, l.name, l.kind, l.d]);
      const leaf = leaves.slice().sort((a, b) => b.rise - a.rise)[0];
      if (!leaf) return { error: 'no leaf near', out };
      out.leaf = leaf;
      const [lx, ly, lz] = leaf.at;
      // From outside, a hand's width back: the raised edge and the dark under it.
      c.walk(lx - leaf.size * 0.95, lz + leaf.size * 0.35, 0, 0, 3, 0);
      c.aim(lx, ly + leaf.rise * 0.3, lz);
      await c.settle(900);
      await snap('leaf-outside-8mm');
      // Under it.
      c.walk(lx, lz, 0, 0, 3, 0);
      await c.settle(900);
      const pools = c.underleaf();
      out.pools = pools;
      if (!pools.length) return { error: 'no pools under the leaf', out };
      const pool = pools.slice().sort((a, b) => Math.hypot(a[0] - lx, a[2] - lz) - Math.hypot(b[0] - lx, b[2] - lz))[0];
      out.pool = pool;
      const [X, G, Z, R] = pool;
      // Beside the water, looking across it, the roof overhead.
      c.walk(X - 0.007, Z + 0.004, 0, 0, 3, 0);
      c.aim(X, G + 0.0002, Z);
      await c.settle(900);
      out.under = c.state();
      await snap('leaf-under-across-a');
      await snap('leaf-under-across-b', 5);
      // Looking up at the roof.
      c.aim(X + 0.01, G + 0.03, Z - 0.005);
      await c.settle(700);
      await snap('leaf-roof-from-under');
      // Over the water, looking down at it.
      c.walk(X, Z + 0.0012, 0, -1.35, 3, 0);
      await c.settle(900);
      await snap('pool-down-a');
      await snap('pool-down-b', 6);
      await snap('pool-down-c', 6);
      // The same through the narrowed eye.
      c.press('KeyZ');
      await c.play(0.9);
      for (let q = 0; q < 4; q++) {
        const a = (q * Math.PI) / 2 + 0.4;
        c.aim(X + Math.sin(a) * R * 0.42, G, Z + Math.cos(a) * R * 0.42);
        await snap('pool-zoom-' + q, 0.3);
      }
      c.press('KeyZ');
      await c.play(0.6);
      out.end = c.state();
      out.errors = c.errors().slice(-3);
      return { out };
    });
    const out = r.out;
    for (const [name, picture] of out.shots) save(name, picture);
    delete out.shots;
    console.log('leaf', JSON.stringify(r.error ? r : out).slice(0, 2600));
  }
} finally {
  browser.disconnect();
}
