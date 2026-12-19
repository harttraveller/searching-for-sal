// Under the last of the banquette at Village Coffee, at seven centimetres:
// the short lease's pressure station for the boiler under No. 48 (Stop 5
// of the Pneumatic). The pressman, T. Dunne, reads the boiler on the hour
// off the dial of an old blood-pressure cuff: 207 millimetres of mercury
// is the four pounds the capsules need, and someone chalked it on the
// glass. The pipe up from the boiler is a brass pen refill; the cuff's
// rubber tube is still on it. The bench is a domino on two corks; the log
// is kept inside a matchbook from Luca's. The needle dips each time a
// capsule leaves the Exchange.
// Built in the shop frame, inside the cavity espresso.js makes.
import { animateParts, ball, box, group, line, lettering, pi, pole, ring, textures } from '../render.js';
import { print } from '../printshop.js';
import { touch } from '../touch.js';
import { lens } from '../lens.js';
import { mailTime } from '../time.js';
import { egg } from '../eggs/kit.js';
import { slip } from './sheet.js';
import './words.js';

const chrome = 0xd7d4cc,
  brassy = 0xc99a4a,
  rubber = 0x1a1a1c;
// The dial: 0 to 300 mm Hg over three quarters of a turn.
const angle = (v) => ((-135 + (270 * v) / 300) * pi) / 180;
function face() {
  if (textures.coffeeGauge) return;
  lettering('coffeeGauge', 256, 256, 0xf6f1e2, 0x1b1b1d, (c, w, h) => {
    const m = w / 2,
      r = w * 0.44;
    for (let v = 0; v <= 300; v += 2) {
      const a = angle(v),
        major = v % 20 === 0,
        l = major ? 0.86 : v % 10 === 0 ? 0.9 : 0.94;
      c.lineWidth = major ? 2.6 : 1.1;
      c.beginPath();
      c.moveTo(m + r * l * Math.sin(a), m - r * l * Math.cos(a));
      c.lineTo(m + r * Math.sin(a), m - r * Math.cos(a));
      c.stroke();
      if (major) {
        c.font = 'bold 11px Arial';
        c.textAlign = 'center';
        c.fillText(String(v), m + r * 0.73 * Math.sin(a), m - r * 0.73 * Math.cos(a) + 4);
      }
    }
    c.font = 'bold 14px Georgia';
    c.fillText('mm Hg', m, m + 34);
    c.font = '9px Georgia';
    c.fillText('K. TRAUB  ·  NEW YORK', m, m + 52);
    // The chalk line at 207, and what it stands for.
    const a = angle(207);
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(m + r * 0.98 * Math.sin(a), m - r * 0.98 * Math.cos(a));
    c.lineTo(m + r * 1.12 * Math.sin(a), m - r * 1.12 * Math.cos(a));
    c.stroke();
    c.font = 'bold 20px "by t dunne pressman", Kalam, cursive';
    c.fillText('4 lb', m + r * 0.5 * Math.sin(a) - 6, m - r * 0.5 * Math.cos(a) + 22);
    c.font = '9px Arial';
    c.fillText('PAT. APPLD.', m, m - 36);
  }, 256 * 256);
}
export function pressman() {
  face();
  // The dial on the back panel of the banquette, facing the way in.
  const gx = 4.566,
    gy = 0.115,
    gz = -7.08,
    r = 0.029;
  group(gx, gy, gz, -pi / 2, () => {
    line(0, 0, 0, 0, 0, 0.008, r + 0.003, chrome, 'round', 'white', 'metal');
    ring(0, 0, 0.009, r + 0.002, 0.0025, chrome, 0, 0, 'metal');
    print(0, 0, 0.0088, r * 2, r * 2, 'coffeeGauge');
    ball(0, 0, 0.0094, 0.004, 0.004, 0.002, 0x222222);
    // Dabs of the same paint at 0, 100, 200 and 300, and at 207.
    for (const v of [0, 100, 200, 207, 300]) {
      const a = angle(v);
      ball(
        r * 0.9 * Math.sin(a),
        r * 0.9 * Math.cos(a),
        0.0092,
        0.0024,
        0.0024,
        0.001,
        v === 207 ? 0xfff2c0 : 0xd8ffc8,
        'white',
        'glow',
      );
    }
  });
  const tapped = { at: -9 };
  animateParts(
    gx - 0.0095,
    gy,
    gz,
    (m, time) => {
      const since = performance.now() / 1000 - tapped.at,
        p = mailTime(time),
        v =
          207 + 1.2 * Math.sin(time * 6.3) - 9 * Math.exp(-p * 1.6) + 7 * Math.exp(-since * 2.5) * Math.cos(since * 17);
      m.makeRotationX(angle(v));
      return false;
    },
    () => {
      box(gx - 0.0095, gy + 0.011, gz, 0.0008, 0.024, 0.0014, 0xb3241b);
      // Luminous paint on the tip, put on by someone who reads it in the dark.
      box(gx - 0.0096, gy + 0.019, gz, 0.0009, 0.007, 0.0018, 0xd8ffc8, 'white', 0, 0, 0, 'glow');
      box(gx - 0.0095, gy - 0.004, gz, 0.0009, 0.008, 0.0022, 0xb3241b);
    },
    3,
  );
  touch(
    gx - 0.012,
    gy,
    gz,
    0.04,
    0.16,
    'Tap the glass',
    (audio) => {
      tapped.at = performance.now() / 1000;
      audio.coffee?.('gauge');
      egg('coffee-gauge', 'Four pounds', 'You tapped the glass of the boiler gauge under the bench at Village Coffee.');
    },
    () => lens.height < 0.1,
  );
  // The pen-refill pipe up through the floor, the cuff's rubber tube on it.
  line(4.52, 0, -7.2, 4.52, 0.06, -7.2, 0.0022, brassy, 'pole', 'white', 'metal');
  ring(4.52, 0.0015, -7.2, 0.006, 0.0015, 0x3a2a1a, pi / 2);
  line(4.52, 0.06, -7.2, 4.522, 0.085, -7.17, 0.0042, rubber);
  line(4.522, 0.085, -7.17, 4.53, 0.11, -7.13, 0.0042, rubber);
  line(4.53, 0.11, -7.13, 4.557, 0.1, -7.095, 0.0042, rubber);
  line(4.557, 0.1, -7.095, gx, gy, gz, 0.006, brassy);
  ring(4.557, 0.1, -7.095, 0.005, 0.001, chrome, pi / 2);
  // The bench: a double-six on two wine corks.
  group(4.36, 0, -7.12, 0.2, () => {
    for (const s of [-1, 1]) pole(0.017 * s, 0.012, 0, 0.0115, 0.024, 0xc9a26b);
    box(0, 0.028, 0, 0.05, 0.008, 0.025, 0x151515, 'white', 0, 0, 0, 'porcelain');
    box(0, 0.0322, 0, 0.0005, 0.0004, 0.022, 0xd9d4c4);
    for (const s of [-1, 1])
      for (let k = 0; k < 6; k++)
        ball(
          0.0125 * s + 0.006 * ((k % 2) - 0.5),
          0.0322,
          -0.0065 + 0.0065 * Math.floor(k / 2),
          0.0028,
          0.0008,
          0.0028,
          0xe8e2d2,
        );
  });
  // The log, inside a matchbook from Luca's, lying open on the floor.
  group(4.33, 0.0006, -6.98, -0.5, () => {
    slip('cfLog', -0.012, 0, 0, 0.042, 0xf2e8cf, 0, -pi / 2, 0, 1.06);
    slip('cfMatch', 0.034, 0, 0.002, 0.044, 0xa8281e, 0, -pi / 2, 0, 1.08);
    for (let k = 0; k < 7; k++) box(-0.003 + 0.004 * k, 0.0012, 0.026, 0.0024, 0.0012, 0.02, 0xe7d6b0);
  });
  // A stub of pencil, and the lamp: one grain-of-wheat bulb off a string
  // of Christmas lights, on its two wires to a battery behind the corks.
  line(4.28, 0.003, -7.02, 4.33, 0.003, -7.05, 0.0028, 0x2f6b3a);
  line(4.45, 0.2, -7.0, 4.45, 0.12, -7.0, 0.0006, 0x2a2a2a);
  ball(4.45, 0.115, -7.0, 0.009, 0.014, 0.009, 0xfff0c0, 'white', 'glow');
  pole(4.42, 0.011, -7.22, 0.0075, 0.022, 0x2a2a2a);
  pole(4.42, 0.0225, -7.22, 0.0035, 0.002, chrome, 'white', 'metal');
}
