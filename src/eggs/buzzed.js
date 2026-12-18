// The bell panels at the street doors: three bells, one to a floor. Ring
// every bell of one house and somebody, without asking who it is, buzzes
// the street door: the lock hums under its plate and lets go, as a lock
// does in any building where everybody expects a parcel. Nothing to
// build; the panels are landings.js's, heard here through the touches
// the achievements already see.
import { on } from '../feats.js';
import { egg, play } from './kit.js';

export function buzzedIn() {
  // Per panel, the time each bell was last rung.
  const panels = new Map();
  let last = -99;
  on('touch', ({ title, said, item }) => {
    if (said !== null || !item?.at || !/^Buzz [234]F$/.test(title)) return;
    const now = performance.now() / 1000,
      key = Math.round(item.at.x * 2) + ',' + Math.round(item.at.z * 2),
      rung = panels.get(key) ?? {};
    rung[title] = now;
    panels.set(key, rung);
    const fresh = Object.values(rung).filter((t) => now - t < 15).length;
    if (fresh < 3 || now - last < 20) return;
    last = now;
    panels.set(key, {});
    setTimeout(() => {
      play('release', 0);
      egg('buzzed-in', 'Everybody’s bell', 'Rang every bell at a street door on Hudson Street and was buzzed in without a word.');
    }, 1700);
  });
}
