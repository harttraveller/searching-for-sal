// Real-play stair check: node tools/claude/checks/stairs.mjs [--only 0,3] [--n 0] [--shift] [--w 1280 --h 720] [--timeout 90] [--fast]
// (needs: node tools/claude/cam.mjs reload)
// For each of the eight buildings it stands the visitor in the ground-floor
// stair hall, lets the game's own frame loop run, holds W and steers along
// the game's own stair route up all four flights and out of the roof door.
// It fails on a dead frame loop (the freeze a player sees), a new error, or a
// place the visitor can't get past.
import { connect, gamePage, arg } from '../lib.mjs';
const only = arg('only') !== undefined ? String(arg('only')).split(',').map(Number) : [0, 1, 2, 3, 4, 5, 6, 7];
const n = +arg('n', 0);
const shift = process.argv.includes('--shift');
const sound = !process.argv.includes('--mute');
// A software renderer draws a large window too slowly to climb in time:
// there, give a smaller window or a longer time.
// --fast runs the game's own movement without drawing, sixty steps to the
// second, and counts the time limit in simulated seconds.
const fast = process.argv.includes('--fast');
const width = +arg('w', fast ? 320 : 1280),
  height = +arg('h', fast ? 180 : 720),
  timeout = +arg('timeout', fast ? 6000 : 90);
const browser = await connect();
const page = await gamePage(browser, { reload: true, width, height });
let bad = 0;
try {
  for (const id of only) {
    const left = id % 2 === 0,
      i = Math.floor(id / 2) - 1;
    const result = await page.evaluate(
      async (i, left, n, shift, sound, timeout, fast) => {
        const c = window.claude;
        const points = [];
        for (let level = 0; level < 4; level++) points.push(...c.stairsPath(i, left, level, [1.75, 0.34, 0.07, 0.008][n]));
        const door = c.entryPaths(i, left, 4)[0];
        points.push(door.inside, door.outside);
        const [x, z] = points[0];
        c.ui(true);
        window.probe.at(x, z, 0, 0, n, 0);
        c.hold(false);
        return await c.drive(points.slice(1), { timeout, draw: !fast, reach: n >= 2 ? 0.035 : 0.22, keysDown: shift ? ['ShiftLeft'] : [], sound });
      },
      i,
      left,
      n,
      shift,
      sound,
      timeout,
      fast,
    );
    const ok = result.reached === result.of && !result.dead && !result.errors.length;
    if (!ok) bad++;
    console.log(
      `${44 + id} Hudson: ${ok ? 'ok' : 'FAIL'} reached ${result.reached}/${result.of} in ${result.seconds}s${fast ? ' simulated (' + result.took + ' s)' : ''}, ${result.frames} frames, worst ${result.worstFrameMs} ms` +
        (result.dead ? ' | FRAME LOOP DEAD' : '') +
        (result.blocked ? ' | blocked' : '') +
        ` | at ${JSON.stringify(result.at)} | ${result.sound}` +
        (result.next && !ok ? ` next ${JSON.stringify(result.next.map((v) => +v.toFixed(2)))}` : '') +
        (result.errors.length ? `\n   errors: ${result.errors.join(' | ').slice(0, 600)}` : '') +
        (!ok ? `\n   trail: ${JSON.stringify(result.trail)}` : ''),
    );
    if (result.dead) {
      // A dead loop never restarts: load the page again for the next building.
      await gamePage(browser, { reload: true, width, height });
    } else await page.evaluate(() => window.claude.hold(true));
  }
} finally {
  browser.disconnect();
}
console.log(bad ? `${bad} of ${only.length} buildings failed` : `all ${only.length} buildings reach the roof`);
