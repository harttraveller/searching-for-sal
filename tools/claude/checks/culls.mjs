// Culling check: node tools/claude/checks/culls.mjs [--rule rear|moving|street|empty|lean] [--samples 200] [--seed 1] [--where indoors|street|roofs|all] [--noreload]
// A culling rule may only ever leave out what cannot be seen. This stands
// the eye at many places, draws the frame as the game draws it and again
// with the rule switched off (claude.sameWithout in probe-extra.js), and
// counts the pixels that differ beyond what two draws of the same frame
// differ by. Any place where the picture changes is a failure, printed
// with the pose so it can be looked at: cam.mjs walk x z yaw pitch n level.
import { connect, gamePage, arg } from '../lib.mjs';
const rule = String(arg('rule', 'rear')),
  samples = +arg('samples', 200),
  seed = +arg('seed', 1),
  where = String(arg('where', rule === 'rear' ? 'indoors' : 'all')),
  hour = arg('hour') !== undefined ? +arg('hour') : null;
const browser = await connect();
const page = await gamePage(browser, { reload: !process.argv.includes('--noreload'), width: +arg('w', 320), height: +arg('h', 180) });
let bad = 0,
  done = 0,
  skipped = 0,
  unplaced = 0;
const sums = { with: [0, 0], without: [0, 0] };
try {
  if (hour !== null) await page.evaluate((h) => claude.hours.setHour(h), hour);
  for (let from = 0; from < samples; from += 12) {
    const rows = await page.evaluate(
      (rule, seed, from, to, where) => {
        const c = window.claude;
        c.hold(true);
        c.ui(false);
        const out = [];
        for (let k = from; k < to; k++) {
          // One pose from its number alone, so any failure can be drawn again.
          let s = (seed * 7919 + k * 104729 + 12345) >>> 0;
          const r = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
          const kind = where === 'all' ? ['indoors', 'indoors', 'street', 'roofs'][Math.floor(r() * 4)] : where;
          const id = Math.floor(r() * 8),
            west = id % 2 === 0,
            centre = 12 - 10 * Math.floor(id / 2);
          let x, z, level, n;
          if (kind === 'street') {
            x = -3.6 + r() * 18.6;
            z = -22 + r() * 38;
            level = 0;
            n = r() < 0.7 ? 0 : 1 + Math.floor(r() * 3);
          } else {
            const depth = kind === 'roofs' ? 0.8 + r() * 9.6 : 0.5 + r() * 10.3,
              u = -4.6 + r() * 9.2;
            x = west ? -4 - depth : 15.35 + depth;
            z = west ? centre - u : centre + u;
            level = kind === 'roofs' ? 13.55 : [0, 0, 4.1, 7.25, 10.4][Math.floor(r() * 5)];
            n = r() < 0.75 ? 0 : 1 + Math.floor(r() * 3);
          }
          const yaw = r() * Math.PI * 2 - Math.PI,
            pitch = -0.6 + r() * 1.25;
          const pose = [+x.toFixed(2), +z.toFixed(2), +yaw.toFixed(2), +pitch.toFixed(2), n, level];
          try {
            window.probe.at(...pose);
            // Only where a visitor of this size can stand: an eye inside a
            // wall sees through its back, which no rule has to respect.
            const [ex, ey, ez] = c.state().xyz,
              h = [1.75, 0.34, 0.07, 0.008][n];
            if (!c.fn.fits(ex, ez, h, ey - h * 0.923)) throw Error('no room');
          } catch (e) {
            out.push({ k, pose, unplaced: String(e.message || e).slice(0, 60) });
            continue;
          }
          out.push({ k, pose, ...c.sameWithout(rule) });
        }
        return out;
      },
      rule,
      seed,
      from,
      Math.min(samples, from + 12),
      where,
    );
    for (const row of rows) {
      if (row.unplaced) {
        unplaced++;
        continue;
      }
      done++;
      sums.with[0] += row.calls[0];
      sums.with[1] += row.triangles[0];
      sums.without[0] += row.calls[1];
      sums.without[1] += row.triangles[1];
      if (row.skipped) skipped++;
      else if (!row.same) {
        bad++;
        console.log(`DIFFERS #${row.k} pose ${JSON.stringify(row.pose)}: ${row.differ} px (worst ${row.worst}) against noise ${row.noise} px (worst ${row.noiseWorst}); calls ${row.calls.join(' / ')}, triangles ${row.triangles.join(' / ')}`);
      }
    }
    console.log(`… ${Math.min(samples, from + 12)} of ${samples}: ${done} drawn, ${skipped} where the rule changed nothing, ${unplaced} with no floor, ${bad} differing`);
  }
  const mean = (v) => (done ? Math.round(v / done) : 0);
  console.log(
    `rule "${rule}", ${where}: ${done} views. With the rule ${mean(sums.with[0])} calls and ${mean(sums.with[1])} triangles a view on average; without it ${mean(sums.without[0])} and ${mean(sums.without[1])}.`,
  );
  console.log(bad ? `${bad} FAILED: the rule changed the picture` : 'ok: the rule never changed the picture');
  const errors = await page.evaluate(() => claude.errors());
  if (errors.length) console.log('errors: ' + JSON.stringify(errors).slice(0, 800));
} finally {
  browser.disconnect();
}
process.exit(bad ? 1 : 0);
