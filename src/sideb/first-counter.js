// Theo's desk at Side B, the two things on it a stranger goes to first.
// The cash register: a brass-trimmed machine of 1950s make, keys stepped
// toward Theo, a glass on top with the last sale standing in its flags,
// the crank on its side (counter.js gives it the drawer that runs out).
// The banker's lamp: a green cased-glass shade over a long bulb, its
// light lying on the desk under it. Used, the lamp goes out: the shade
// goes from lit glass to dark glass and the patch on the desk with it.
// Built in the frame of the cash desk's group (counter.js): x along the
// desk, +z toward the street, the top at 0.983.
import { add, box, canvas, capture, group, line, pi, plane, pole, ring, ball, tintPart } from '../render.js';
import { worked } from '../works.js';
import { brass } from '../block.js';

const enamel = 0x1f2a26,
  nickel = 0xc9c6bb;

// The register's own print: the flags in its glass (the last sale, $18.00
// for a record and a pair of adaptors) and the key caps.
function prints() {
  canvas(
    'sbFirstFlags',
    256,
    96,
    (c, w, h) => {
      c.fillStyle = '#1b1d1c';
      c.fillRect(0, 0, w, h);
      const flags = ['$', '1', '8', '.', '0', '0'];
      flags.forEach((f, k) => {
        const x = 8 + k * 41;
        c.fillStyle = f === '$' || f === '.' ? '#1b1d1c' : '#f2ead2';
        if (f !== '.') c.fillRect(x, 10, 36, 62);
        c.fillStyle = f === '$' || f === '.' ? '#f2ead2' : '#1b1d1c';
        c.font = 'bold 46px Georgia';
        c.textAlign = 'center';
        c.fillText(f, x + 18, 58);
      });
      c.fillStyle = '#b8935a';
      c.font = 'bold 14px Arial';
      c.textAlign = 'center';
      c.fillText('AMOUNT  PURCHASED', w / 2, 90);
    },
    false,
    256 * 96,
  );
  canvas(
    'sbFirstKeys',
    320,
    160,
    (c, w, h) => {
      c.fillStyle = '#18201d';
      c.fillRect(0, 0, w, h);
      const rows = [
        ['5.00', '10.00', '20.00', 'NO SALE', '', '', '', ''],
        ['.50', '1.00', '2.00', '3.00', '4.00', '5.00', '6.00', '8.00'],
        ['.05', '.10', '.15', '.20', '.25', '.30', '.40', '.45'],
        ['.01', '.02', '.03', '.04', '.06', '.07', '.08', '.09'],
      ];
      rows.forEach((row, j) =>
        row.forEach((t, k) => {
          if (!t) return;
          const x = 20 + k * 40,
            y = 20 + j * 40,
            red = t === 'NO SALE';
          c.fillStyle = '#6d5c3c';
          c.beginPath();
          c.arc(x, y, 17, 0, 6.283);
          c.fill();
          c.fillStyle = red ? '#a8321f' : '#efe6cf';
          c.beginPath();
          c.arc(x, y, 14.5, 0, 6.283);
          c.fill();
          c.fillStyle = red ? '#f3e7cf' : '#1d1b19';
          c.font = `bold ${red ? 8 : t.length > 4 ? 10 : 12}px Arial`;
          c.textAlign = 'center';
          c.fillText(red ? 'NO' : t, x, y + (red ? -1 : 4));
          if (red) c.fillText('SALE', x, y + 8);
        }),
      );
    },
    false,
    320 * 160,
  );
}

// In the till's group (counter.js): turned to face Theo, so +z is his side.
export function register44() {
  prints();
  // The cabinet: a base that holds the drawer, the stepped key bed, the
  // tall back with the glass on top.
  box(0, 0.052, 0, 0.452, 0.104, 0.429, enamel);
  box(0, 0.006, 0, 0.47, 0.012, 0.445, brass, 'white', 0, 0, 0, 'metal');
  box(0, 0.101, 0, 0.46, 0.008, 0.437, brass, 'white', 0, 0, 0, 'metal');
  box(0, 0.165, -0.02, 0.43, 0.13, 0.3, enamel, 'white', 0, 0.3);
  box(0, 0.27, -0.155, 0.43, 0.22, 0.1, enamel);
  for (const s of [-1, 1]) box(s * 0.218, 0.2, -0.05, 0.012, 0.2, 0.33, brass, 'white', 0, 0, 0, 'metal');
  // The key bed: caps printed on one plate, the stems under it.
  group(0, 0.232, -0.02, 0, () => {
    plane(0, 0.015, 0, 0.36, 0.18, 0xffffff, 'sbFirstKeys', 0, -pi / 2, 0, 'sign');
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 8; k++) if (j || k < 4) pole(-0.1575 + k * 0.045, 0.007, -0.0675 + j * 0.045, 0.03, 0.015, 0x2a2620, 'white', 'metal');
  }, 1, 0.3);
  // The glass on top: a nickel frame, the flags standing in it, the same
  // flags read from the customer's side.
  group(0, 0.43, -0.16, 0, () => {
    box(0, 0, 0, 0.26, 0.11, 0.08, 0x2b2f2c, 'white', 0, 0, 0, 'metal');
    for (const z of [-1, 1]) {
      plane(0, 0.004, z * 0.0405, 0.24, 0.09, 0xffffff, 'sbFirstFlags', z > 0 ? 0 : pi, 0, 0, 'sign');
      box(0, 0.004, z * 0.042, 0.25, 0.1, 0.002, 0xdfe7e6, 'white', 0, 0, 0, 'bottleglass');
    }
    box(0, 0.062, 0, 0.28, 0.014, 0.09, brass, 'white', 0, 0, 0, 'metal');
    box(0, -0.06, 0, 0.28, 0.012, 0.09, brass, 'white', 0, 0, 0, 'metal');
  });
  // The crank on the right as Theo stands, for when the power goes.
  group(0.232, 0.17, -0.02, 0, () => {
    pole(0.006, 0, 0, 0.03, 0.012, nickel, 'white', 'metal');
    line(0.014, 0, 0, 0.022, -0.09, 0.03, 0.007, nickel, 'pole', 'white', 'metal');
    line(0.022, -0.09, 0.03, 0.05, -0.09, 0.03, 0.006, nickel, 'pole', 'white', 'metal');
    ball(0.058, -0.09, 0.03, 0.018, 0.03, 0.018, 0x2a1d14);
  }, 1, 0, 0, pi / 2);
  // The maker's plate, and the receipt paper coming out of its slot.
  box(0, 0.06, 0.2155, 0.12, 0.026, 0.003, brass, 'white', 0, 0, 0, 'metal');
  box(-0.16, 0.236, -0.1, 0.05, 0.002, 0.06, 0xf4f0e2, 'white', 0, 0.4);
}

// The green lamp, in the desk's frame where counter.js stood it.
export function bankersLamp(x, y, z, yaw) {
  let bulb, shade, pool;
  group(x, y, z, yaw, () => {
    // A brass foot and pillar, the pull chain.
    pole(0, 0.008, 0, 0.13, 0.016, brass, 'white', 'metal');
    add('cap', 0, 0.03, 0, 0.11, 0.03, 0.11, brass, 'white', 0, 0, 0, 'metal');
    line(0, 0.03, 0, 0, 0.27, 0, 0.009, brass, 'pole', 'white', 'metal');
    line(-0.11, 0.3, 0.03, 0.11, 0.3, 0.03, 0.007, brass, 'pole', 'white', 'metal');
    for (const s of [-1, 1]) line(s * 0.11, 0.3, 0.03, s * 0.11, 0.32, 0.04, 0.006, brass, 'pole', 'white', 'metal');
    line(0.06, 0.33, 0.06, 0.065, 0.2, 0.09, 0.0016, brass, 'pole', 'white', 'metal');
    ball(0.065, 0.195, 0.09, 0.008, 0.014, 0.008, brass, 'white', 'metal');
    group(0, 0.345, 0.045, 0, () => {
      // The cased-glass shade, a half round, lit from within; its white
      // lining and the long bulb under it.
      shade = capture(() => add('pole', 0, 0, 0, 0.13, 0.27, 0.11, 0x2f8f58, 'white', 0, 0, pi / 2, 'glow'));
      add('pole', 0, -0.001, 0, 0.122, 0.262, 0.1, 0xf2ead8, 'white', 0, 0, pi / 2);
      box(0, -0.028, 0, 0.268, 0.012, 0.13, 0x112018);
      bulb = capture(() => box(0, -0.03, 0, 0.2, 0.026, 0.05, 0xffd99a, 'white', 0, 0, 0, 'glow'));
      ring(-0.13, 0, 0, 0.065, 0.005, brass, 0, pi / 2, 'metal');
      ring(0.13, 0, 0, 0.065, 0.005, brass, 0, pi / 2, 'metal');
    }, 1, -0.2);
    // Its light on the desk under the shade.
    pool = capture(() => {
      plane(0, 0.0035, 0.1, 0.62, 0.48, 0xffbf6a, 'white', 0, -pi / 2, 0, 'warmpool');
      plane(0, 0.004, 0.08, 0.36, 0.28, 0xffd08a, 'white', 0, -pi / 2, 0, 'warmpool');
    });
  });
  // The lamp is its own switch (works.js wire()): the shade's glow joins
  // the bulb's lamp, and the pool follows them out.
  worked.hear((kind, lamp) => {
    if (kind !== 'lamp' || !lamp?.glows) return;
    if (!lamp.glows.some((g) => bulb.includes(g) || shade.includes(g))) return;
    for (const p of pool) tintPart(p, lamp.on ? 1 : 0);
  });
}
