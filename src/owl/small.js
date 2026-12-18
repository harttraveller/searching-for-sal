// Three places found only by getting small, in the shop frame.
//
// 34 cm, behind the velvet drape: the 1933 paint the drape has kept from
// the light, the speakeasy's warning bulb still burning on its old bell
// wire, and a length of skirting that comes away on a hinge. Two bottles
// of rye are laid in the wall behind it, wrapped in the evening paper of
// Repeal day.
//
// 7 cm, under the PA cradle: the short lease's listening room. Earplug
// stools on a MetroCard floor, a row of grain-of-wheat bulbs run off a
// 9-volt battery whose clip comes away, the tariff on the leg, the
// hearing log on adding-machine paper.
//
// 8 mm, on the first little table: a glass of iced water sweating in the
// candlelight, beads of condensation on the glass, one of them slowly
// running down to the ring on the walnut.
import { animateParts, ball, box, capture, line, pi, plane, pole, ring, tintPart } from '../render.js';
import { swing } from '../works.js';
import { touch } from '../touch.js';
import { egg } from '../eggs/kit.js';
import { slip } from './sheet.js';
import { tables } from './room.js';
import './words.js';

const ember = 0xffa24a;

function drape() {
  const x = -4.932;
  // The paint the drape kept: cream with an oxblood key along the dado.
  plane(x, 0.5, -2.9, 1.5, 1.0, 0xe6d6ae, 'white', pi / 2);
  for (let k = 0; k < 18; k++) {
    const z = -3.6 + k * 0.08;
    box(x + 0.003, 0.86, z, 0.004, 0.012, 0.06, 0x7a2424);
    box(x + 0.003, 0.82 + (k % 2) * 0.04, z + 0.03, 0.004, 0.04, 0.012, 0x7a2424);
  }
  // The warning bulb in its cage on a porcelain block, its wire up the wall.
  pole(x + 0.02, 0.42, -2.9, 0.03, 0.04, 0xf1ece0);
  ball(x + 0.06, 0.42, -2.9, 0.05, 0.06, 0.05, ember, 'white', 'glow');
  for (const r of [0.034, 0.03]) ring(x + 0.06, 0.42, -2.9, r, 0.0018, 0x3a3a3a, 0, pi / 2);
  ring(x + 0.06, 0.42, -2.9, 0.034, 0.0018, 0x3a3a3a, pi / 2);
  line(x + 0.012, 0.44, -2.9, x + 0.012, 1.6, -2.95, 0.005, 0x2a2420);
  slip('owlWire', x + 0.02, 0.6, -2.96, 0.14, 0xf0e2c0, pi / 2, 0, 0.08);
  // The hinged skirting, and the cavity in the wall behind it.
  const z0 = -2.75,
    z1 = -3.15;
  box(x - 0.03, 0.1, (z0 + z1) / 2, 0.06, 0.16, z0 - z1, 0xd2c09a);
  box(x - 0.055, 0.1, (z0 + z1) / 2, 0.004, 0.16, z0 - z1, 0xd8c8a0);
  for (const [z, c] of [
    [-2.85, 0x4a2a10],
    [-3.02, 0x3a2410],
  ]) {
    line(x - 0.03, 0.04, z + 0.06, x - 0.03, 0.04, z - 0.06, 0.028, c, 'pole', 'white', 'bottleglass');
    line(x - 0.03, 0.04, z - 0.06, x - 0.03, 0.04, z - 0.1, 0.01, c, 'pole', 'white', 'bottleglass');
  }
  slip('owlRepeal', x - 0.04, 0.14, -2.95, 0.15, 0xe8dcc0, pi / 2, 0, 0.1);
  swing(
    x + 0.005,
    0.02,
    (z0 + z1) / 2,
    -1.35,
    {
      axis: 'z',
      title: ['Pull the skirting board', 'Push it back'],
      sound: 'cupboard',
      time: 0.4,
      kind: 'lid',
      reach: 1.1,
      then: (open) =>
        open && egg('owl-repeal', 'Repeal day', 'Pulled away the skirting behind the drape and found two bottles of rye in the 1933 paper.'),
    },
    () => box(x + 0.005, 0.1, (z0 + z1) / 2, 0.012, 0.16, z0 - z1 + 0.004, 0x5a3220, 'wood'),
  );
  box(x + 0.005, 0.1, -2.5, 0.012, 0.16, 0.5, 0x5a3220, 'wood');
  box(x + 0.005, 0.1, -3.4, 0.012, 0.16, 0.5, 0x5a3220, 'wood');
}

function listening() {
  // The cradle's cubby: x -2.21 … -1.755, z -2.62 … -2.2, 0.43 high.
  const cx = -1.98;
  box(cx, 0.0005, -2.36, 0.0856, 0.0008, 0.054, 0xf2c230, 'white', 0.2);
  box(cx + 0.002, 0.001, -2.36, 0.06, 0.0002, 0.006, 0x1d1d1d, 'white', 0.2);
  for (let k = 0; k < 4; k++) pole(cx - 0.05 + k * 0.03, 0.011, -2.31 - 0.008 * (k % 2), 0.0065, 0.022, 0xf08a2a);
  // The stage: a stack of picks paid in.
  for (let k = 0; k < 5; k++) ball(cx + 0.06, 0.0015 + k * 0.0011, -2.45, 0.026, 0.001, 0.03, [0xe8dcc0, 0x7a2424, 0x2a2a2a, 0xe8dcc0, 0x3a6aa0][k], 'white', 'metal');
  // The battery, its clip, the wire up the leg and the bulbs along the top.
  box(-1.8, 0.024, -2.52, 0.026, 0.048, 0.017, 0x1d1d1d, 'white', 0.3);
  box(-1.8, 0.05, -2.52, 0.02, 0.004, 0.012, 0xc9a24a, 'white', 0.3, 0, 0, 'metal');
  line(-1.8, 0.052, -2.52, -1.765, 0.42, -2.45, 0.0012, 0x7a2424);
  line(-1.765, 0.42, -2.45, -2.2, 0.42, -2.45, 0.0012, 0x7a2424);
  const bulbs = capture(() => {
    for (let k = 0; k < 5; k++) ball(-1.82 - k * 0.08, 0.41, -2.45, 0.008, 0.012, 0.008, 0xffd08a, 'white', 'glow');
  });
  let lit = true;
  touch(-1.8, 0.05, -2.52, 0.03, 0.4, () => (lit ? 'Unclip the battery' : 'Clip the battery on'), (audio) => {
    lit = !lit;
    for (const b of bulbs) tintPart(b, lit ? 1 : 0.08);
    audio.hand('key', lit);
  });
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
  pole(x, y + 0.0004, z, 0.05, 0.0008, 0xcfe0e8, 'white', 'bottleglass');
  pole(x, y + 0.055, z, 0.036, 0.11, 0xe7eef0, 'white', 'bottleglass');
  pole(x, y + 0.04, z, 0.033, 0.075, 0xd7e8ee, 'white', 'bottleglass');
  for (let k = 0; k < 2; k++) box(x + 0.01 - 0.02 * k, y + 0.07 + 0.008 * k, z, 0.024, 0.022, 0.024, 0xf2f8fa, 'white', k, 0.4, 0, 'bottleglass');
  // Beads on the outside, larger low down where they have run together.
  let s = 7;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 46; k++) {
    const a = r() * 2 * pi,
      h = 0.012 + r() * 0.08,
      d = 0.001 + 0.0025 * r() * (1 - h / 0.11);
    ball(x + 0.0362 * Math.cos(a), y + h, z + 0.0362 * Math.sin(a), d, d * 1.25, d * 0.6, 0xeaf6ff, 'white', 'bottleglass');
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
