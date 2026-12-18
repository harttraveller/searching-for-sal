// Records that come out of Side B's bins. In seven of the bins' rows,
// once the front sleeve is tipped forward, the record behind it can be
// drawn up to the hand and seen whole; F turns it to its back (the track
// list, the label's small print, the price sticker and somebody's pencil),
// F again slips it back into the row, and the next of the row's three
// records comes up into its place.
// Called from bin() in side-b.js, in the bin's own frame (x along the bin,
// +z toward the browser, the sleeves leaning back by 0.182).
import * as T from 'three';
import { animateParts, box, group, plane, point } from '../render.js';
import { plate } from '../printshop.js';
import { touchBox } from '../touch.js';
import { worked } from '../works.js';
import { records, sheet, panels } from './first-words.js';

// The rows that hold drawable records, by the number bin() gives a row
// (num + j), and the three records of each, by their place in 'records'.
const rows = { 3: [0, 7, 14], 4: [1, 8, 15], 5: [2, 9, 16], 19: [3, 10, 17], 20: [4, 11, 18], 21: [5, 12, 19], 26: [6, 13, 20] };

const lean = -0.182,
  size = 0.318,
  card = [0xe9dfc8, 0xf1ead8, 0xdcd2bb, 0xe4d6b4],
  stickers = [0xf3c623, 0xf08a3c, 0xe8e2d2, 0x9fd0e4],
  // [rise, toward the browser, extra lean back, turn]
  rest = [0, 0, 0, 0],
  hidden = [-0.34, 0, 0, 0],
  held = [0.36, 0.12, -0.42, 0],
  turned = [0.36, 0.12, -0.42, Math.PI];
const ease = (s) => s * s * (3 - 2 * s),
  clock = () => performance.now() / 1000,
  m1 = new T.Matrix4(),
  m2 = new T.Matrix4();

// One sleeve, built standing in the row where it rests, its face to +z.
function sleeve(r, x, y, z) {
  const [cover] = records[r];
  group(x, y, z, 0, () => {
    box(0, 0, 0, size, 0.999 * size, 0.007, card[r % 4]);
    plate('LPjackets', cover, 0, 0, 0.0039, size * 0.99, size * 0.99);
    // The back, seen from behind: its left as seen is local +x.
    const [[w0, h0], , [w2, h2]] = panels;
    plane(0.075, 0.05, -0.0039, w0, h0, r * 4, 'sbFirstBacks', Math.PI, 0, 0, 'edition');
    plane(-0.075, 0.05, -0.0039, w0, h0, r * 4 + 1, 'sbFirstBacks', Math.PI, 0, 0, 'edition');
    plane(0.075, -0.1, -0.0039, w2, h2, r * 4 + 2, 'sbFirstBacks', Math.PI, 0, 0, 'edition');
    // The price sticker under the right of the last panel.
    box(-0.12, -0.093, -0.0037, 0.05, 0.034, 0.0004, stickers[r % 4]);
    plane(-0.075, -0.1, -0.0042, w2, h2, r * 4 + 3, 'sbFirstBacks', Math.PI, 0, 0, 'edition');
  }, 1, lean);
}

// A row's three records. 'flip' is the row's front sleeve (a swing): only
// once it is tipped forward is the record behind it in reach. Returns true:
// the row's sleeve behind the front one is built here.
export function drawOut(num, x, z, flip) {
  const list = rows[num];
  if (!list) return false;
  sheet();
  const y = 1.044;
  // Each record has a tween from one pose to another; 'k' is the record
  // in the row's front, 'phase' 0 in the row, 1 held, 2 turned over.
  const row = { k: 0, phase: 0, motions: [] };
  const tweens = list.map((_, i) => ({ from: i ? hidden : rest, to: i ? hidden : rest, t0: 0, dur: 0.01 }));
  list.forEach((r, i) => {
    const tw = tweens[i];
    const motion = animateParts(
      x,
      y,
      z,
      (m) => {
        const s = Math.min(1, Math.max(0, (clock() - tw.t0) / tw.dur)),
          e = ease(s),
          p = tw.from.map((v, k) => v + (tw.to[k] - v) * e);
        m.makeTranslation(0, p[0], p[1]);
        m.multiply(m1.makeRotationX(lean + p[2]));
        m.multiply(m1.makeRotationY(p[3]));
        m.multiply(m2.makeRotationX(-lean));
        return s >= 1;
      },
      () => sleeve(r, x, y, z),
      4,
    );
    row.motions.push(motion);
  });
  // Where the hand goes: the upper half of the record in the row, or the
  // record held up.
  const corners = (dy, dz, a) => {
    const b = new T.Box3();
    group(x, y + dy, z + dz, 0, () => {
      for (const u of [-1, 1]) for (const v of [-0.1, 1]) for (const w of [-1, 1]) b.expandByPoint(point((u * size) / 2, (v * size) / 2, w * 0.01));
    }, 1, lean + a);
    return b;
  };
  const inRow = corners(0, 0, 0),
    inHand = corners(held[0], held[1], held[2]);
  const go = (i, to, delay = 0, dur = 0.42) => {
    const tw = tweens[i],
      now = clock();
    // From wherever it stands now.
    const s = Math.min(1, Math.max(0, (now - tw.t0) / tw.dur)),
      e = ease(s);
    tw.from = tw.from.map((v, k) => v + (tw.to[k] - v) * e);
    tw.to = to;
    tw.t0 = now + delay;
    tw.dur = dur;
    row.motions[i].asleep = false;
  };
  const target = touchBox(
    inRow.clone(),
    1.4,
    () => ['Draw the record out', 'Turn it over', 'Slip it back'][row.phase],
    (audio) => {
      const { k } = row;
      if (row.phase === 0) {
        row.phase = 1;
        go(k, held);
      } else if (row.phase === 1) {
        row.phase = 2;
        go(k, turned, 0, 0.5);
      } else {
        row.phase = 0;
        go(k, hidden, 0, 0.45);
        row.k = (k + 1) % list.length;
        go(row.k, rest, 0.4, 0.35);
      }
      target.bounds.copy(row.phase ? inHand : inRow);
      target.bounds.getCenter(target.at);
      if (row.phase === 2) audio.firstShops?.('turn');
      else audio.firstShops?.('sleeve', row.phase === 1);
      worked.listen?.('sleeve', { record: records[list[k]][1], phase: row.phase });
    },
  );
  target.available = () => row.phase > 0 || flip.state.goal === 1;
  // Found before the tipped sleeve in front of it, which shares the aim.
  target.fine = 0.35;
  return true;
}
