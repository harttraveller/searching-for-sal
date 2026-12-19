import { bottle } from '../assets/household.js';
// Three places found only by getting small, in the shop frame.
//
// 34 cm, behind the velvet drape: the speakeasy's warning bulb still
// burning on its old bell wire, and under it a pine box whose lid lifts on
// two bottles of rye laid in the evening paper of Repeal day.
//
// 7 cm, under the PA cradle: the short lease's listening room. Earplug
// stools on a MetroCard floor, a row of grain-of-wheat bulbs run off a
// 9-volt battery whose clip comes away, the tariff on the leg, the
// hearing log on adding-machine paper.
//
// 8 mm, on the first little table: a glass of iced water sweating in the
// candlelight, beads of condensation on the glass, one of them slowly
// running down to the ring on the walnut.
import { vessel } from '../assets/miniatures.js';
import { eased } from '../edges.js';
import { group, animateParts, ball, box, capture, line, pi, pole, ring, tintPart } from '../render.js';
import { swing } from '../works.js';
import { touch } from '../touch.js';
import { egg } from '../eggs/kit.js';
import { slip } from './sheet.js';
import { tables } from './room.js';
import './words.js';

const ember = 0xffa24a;

function drape() {
  // The wainscot's face is at x -4.81 and its skirting at -4.75; the drape
  // hangs at -4.45, which leaves a cat's way along the wall behind it.
  const x = -4.81;
  // The warning bulb in its cage on a porcelain block, its wire up the wall.
  box(x + 0.02, 0.42, -2.9, 0.04, 0.07, 0.07, 0xf1ece0);
  ball(x + 0.07, 0.42, -2.9, 0.05, 0.065, 0.05, ember, 'white', 'glow');
  for (const r of [0.034, 0.03]) ring(x + 0.07, 0.42, -2.9, r, 0.0018, 0x3a3a3a, 0, pi / 2);
  ring(x + 0.07, 0.42, -2.9, 0.034, 0.0018, 0x3a3a3a, pi / 2);
  line(x + 0.012, 0.455, -2.9, x + 0.012, 1.6, -2.95, 0.005, 0x2a2420);
  slip('owlWire', x + 0.008, 0.62, -3.02, 0.14, 0xf0e2c0, pi / 2, 0, 0.08);
  // A pine bottle box under it, the lid hinged on the wall side.
  const x0 = -4.74,
    x1 = -4.55,
    z0 = -2.72,
    z1 = -3.12,
    cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2,
    h = 0.15;
  for (const xx of [x0 + 0.006, x1 - 0.006]) box(xx, h / 2, cz, 0.012, h, z0 - z1, 0xc8a878, 'wood');
  for (const zz of [z0 - 0.006, z1 + 0.006]) box(cx, h / 2, zz, x1 - x0, h, 0.012, 0xc8a878, 'wood');
  box(cx, 0.006, cz, x1 - x0, 0.012, z0 - z1, 0xb89868, 'wood');
  for (const [z, c] of [
    [-2.84, 0x4a2a10],
    [-3.0, 0x3a2410],
  ]) {
    group(
      cx,
      0.044,
      z + 0.084,
      0,
      () => {
        bottle(0, 0, 0, 0.03, 0.174, c, 0xa2743f);
        pole(0, 0.058, 0, 0.0306, 0.065, 0xc98a4a);
      },
      1,
      -pi / 2,
    );
  }
  slip('owlRepeal', cx, 0.085, cz, 0.17, 0xe8dcc0, pi / 2, -pi / 2 + 0.15);
  swing(
    x0 + 0.004,
    h + 0.006,
    cz,
    1.7,
    {
      axis: 'z',
      title: ['Lift the lid', 'Close the lid'],
      sound: 'lid',
      time: 0.45,
      kind: 'lid',
      reach: 1.1,
      then: (open) =>
        open &&
        egg(
          'owl-repeal',
          'Repeal day',
          'Lifted the lid of a box behind the drape and found two bottles of rye in the paper of 5 December 1933.',
        ),
    },
    () => box(cx, h + 0.006, cz, x1 - x0 + 0.01, 0.012, z0 - z1 + 0.01, 0xb08a5a, 'wood'),
  );
}

function listening() {
  // The cradle's cubby: x -2.21 … -1.755, z -2.62 … -2.2, 0.43 high.
  const cx = -1.98;
  box(cx, 0.0005, -2.36, 0.0856, 0.0008, 0.054, 0xf2c230, 'white', 0.2);
  box(cx + 0.002, 0.001, -2.36, 0.06, 0.0002, 0.006, 0x1d1d1d, 'white', 0.2);
  for (let k = 0; k < 4; k++) pole(cx - 0.05 + k * 0.03, 0.011, -2.31 - 0.008 * (k % 2), 0.0065, 0.022, 0xf08a2a);
  // The stage: a stack of picks paid in.
  for (let k = 0; k < 5; k++)
    ball(
      cx + 0.06,
      0.0015 + k * 0.0011,
      -2.45,
      0.026,
      0.001,
      0.03,
      [0xe8dcc0, 0x7a2424, 0x2a2a2a, 0xe8dcc0, 0x3a6aa0][k],
      'white',
      'metal',
    );
  // The battery, its clip, the wire up the leg and the bulbs along the top.
  box(-1.8, 0.024, -2.52, 0.026, 0.048, 0.017, 0x1d1d1d, 'white', 0.3);
  box(-1.8, 0.05, -2.52, 0.02, 0.004, 0.012, 0xc9a24a, 'white', 0.3, 0, 0, 'metal');
  line(-1.8, 0.052, -2.52, -1.765, 0.3, -2.45, 0.0012, 0x7a2424);
  const bulbs = capture(() => {
    for (let k = 0; k < 5; k++) {
      const x = -1.8 - k * 0.08,
        y = 0.22 + 0.06 * Math.abs(k - 2) * 0.5;
      if (k === 0) line(-1.765, 0.3, -2.45, x, y + 0.008, -2.45, 0.0012, 0x7a2424);
      if (k !== 4) {
        const next = 0.228 + 0.03 * Math.abs(k - 1);
        const sag = Math.min(y + 0.008, next) - 0.005;
        line(x, y + 0.008, -2.45, x - 0.04, sag, -2.45, 0.0012, 0x7a2424);
        line(x - 0.04, sag, -2.45, x - 0.08, next, -2.45, 0.0012, 0x7a2424);
      } else line(x, y + 0.008, -2.45, x - 0.042, 0.3, -2.45, 0.0012, 0x7a2424);
      pole(x, y + 0.009, -2.45, 0.004, 0.006, 0x433225);
      ball(x, y, -2.45, 0.014, 0.02, 0.014, 0xffd890, 'white', 'glow');
    }
    // One stands on the battery itself, over the log.
    line(-1.81, 0.052, -2.52, -1.83, 0.085, -2.5, 0.0012, 0x7a2424);
    ball(-1.83, 0.09, -2.5, 0.012, 0.016, 0.012, 0xffd890, 'white', 'glow');
  });
  let lit = true;
  touch(
    -1.8,
    0.05,
    -2.52,
    0.03,
    0.4,
    () => (lit ? 'Unclip the battery' : 'Clip the battery on'),
    (audio) => {
      lit = !lit;
      for (const b of bulbs) tintPart(b, lit ? 1 : 0.08);
      audio.hand('key', lit);
    },
  );
  // The tariff pinned on the leg's inside face; the log rolled out.
  slip('owlLease', -1.762, 0.1, -2.38, 0.07, 0xf3ead2, -pi / 2);
  slip('owlHearing', cx - 0.03, 0.0012, -2.5, 0.1, 0xf6f1e4, 0, -pi / 2);
  pole(cx - 0.12, 0.012, -2.5, 0.012, 0.024, 0xf6f1e4);
}

function sweating() {
  const [tx, tz] = tables[0],
    x = tx + 0.12,
    z = tz + 0.1,
    y = 0.75;
  pole(x, y + 0.001, z, 0.05, 0.0008, 0xcfc6b2);
  vessel(x, y, z, 0.036, 0.11, 0xe7eef0, 'tin', 'bottleglass');
  pole(x, y + 0.043, z, 0.033, 0.065, 0xd7e8ee, 'white', 'dew');
  for (const s of [-1, 1])
    eased(
      x + 0.014 * s,
      y + 0.074 + s * 0.003,
      z + 0.004 * s,
      0.019,
      0.023,
      0.02,
      0xf2f8fa,
      s * 0.33,
      0.23,
      0,
      'bottleglass',
    );
  // Beads on the outside, larger low down where they have run together.
  let s = 7;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 46; k++) {
    const a = r() * 2 * pi,
      h = 0.012 + r() * 0.08,
      d = 0.001 + 0.0025 * r() * (1 - h / 0.11);
    ball(
      x + 0.0362 * Math.cos(a),
      y + h,
      z + 0.0362 * Math.sin(a),
      d,
      d * 1.25,
      d * 0.6,
      0xeaf6ff,
      'white',
      'bottleglass',
    );
  }
  // One bead runs down the side and is made again at the top.
  const a = 0.6,
    bx = x + 0.0365 * Math.cos(a),
    bz = z + 0.0365 * Math.sin(a);
  animateParts(
    bx,
    y + 0.09,
    bz,
    (m) => {
      const t = (performance.now() / 1000) % 14;
      m.makeTranslation(0, -0.078 * Math.min(1, (t / 14) ** 2.2), 0);
    },
    () => ball(bx, y + 0.09, bz, 0.0032, 0.0045, 0.002, 0xeaf6ff, 'white', 'bottleglass'),
    1.2,
  );
  line(bx, y + 0.012, bz, bx, y + 0.08, bz, 0.0007, 0xdfeef6, 'pole', 'white', 'bottleglass');
}

export function small() {
  drape();
  listening();
  sweating();
}
