import { slide } from '../works.js';
import { slip } from './sheet.js';
import './words.js';
import * as T from 'three';
import { add, shapes } from '../render.js';
import { eased } from '../edges.js';
// The cash register: a brass-trimmed machine of 1950s make, keys stepped
// toward Theo, a glass on top with the last sale standing in its flags,
// the crank on its side.
// Built in the frame of the cash desk's group (counter.js): x along the
// desk, +z toward the street, the top at 0.983.
import { box, canvas, group, line, pi, plane, pole, ball } from '../render.js';
import { brass } from '../props.js';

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
  for (const s of [-1, 1]) box(s * 0.219, 0.052, 0, 0.016, 0.091, 0.425, enamel);
  box(0, 0.052, -0.202, 0.442, 0.092, 0.023, enamel);
  box(0, 0.087, 0, 0.45, 0.019, 0.426, enamel);
  box(0, 0.006, 0, 0.47, 0.012, 0.445, brass, 'white', 0, 0, 0, 'metal');
  box(0, 0.101, 0, 0.46, 0.008, 0.437, brass, 'white', 0, 0, 0, 'metal');
  // The end casting follows the pitch of the key bed. The foundry
  // applied a narrow brass bead around both cheeks.
  const outline = new T.Shape();
  outline.moveTo(-0.18, 0.105);
  outline.lineTo(0.205, 0.105);
  outline.lineTo(0.205, 0.33);
  outline.quadraticCurveTo(0.205, 0.37, 0.171, 0.37);
  outline.lineTo(0.124, 0.37);
  outline.quadraticCurveTo(0.102, 0.37, 0.102, 0.338);
  outline.lineTo(0.102, 0.255);
  outline.lineTo(-0.144, 0.179);
  outline.quadraticCurveTo(-0.18, 0.167, -0.18, 0.134);
  outline.closePath();
  shapes.theoTill ??= new T.ExtrudeGeometry(outline, {
    depth: 0.414,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 3,
  });
  shapes.theoLip ??= new T.ExtrudeGeometry(outline, {
    depth: 0.006,
    bevelThickness: 0.002,
    bevelSize: 0.002,
    bevelSegments: 2,
  });
  add('theoTill', -0.207, 0, 0, 1, 1, 1, enamel, 'white', 0, pi / 2);
  for (const s of [-1, 1]) {
    add('theoLip', 0.213 * s - 0.003, 0, 0, 1, 1, 1, brass, 'white', 0, pi / 2, 0, 'metal');
    for (const z of [-0.18, 0.115]) add('round', 0.22 * s, 0.14, z, 0.013, 0.008, 0.013, nickel, 'white', 0, 0, pi / 2);
  }
  eased(0, 0.365, -0.15, 0.433, 0.021, 0.119, enamel);
  // The key bed: caps printed on one plate, the stems under it.
  group(
    0,
    0.228,
    -0.002,
    0,
    () => {
      box(0, 0.003, 0, 0.38, 0.012, 0.198, 0x18201d);
      plane(0, 0.018, 0, 0.36, 0.18, 0xffffff, 'sbFirstKeys', 0, -pi / 2, 0, 'sign');
      for (let j = 0; j < 4; j++)
        for (let k = 0; k < 8; k++)
          if (j || k < 4)
            pole(-0.1575 + k * 0.045, 0.007, -0.0675 + j * 0.045, 0.019, 0.021, 0x2a2620, 'white', 'metal');
    },
    1,
    0.3,
  );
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
    add('round', -0.003, 0, 0, 0.053, 0.036, 0.053, nickel, 'white', 0, 0, pi / 2, 'metal');
    line(0.014, 0, 0, 0.022, -0.09, 0.03, 0.007, nickel, 'pole', 'white', 'metal');
    line(0.022, -0.09, 0.03, 0.05, -0.09, 0.03, 0.006, nickel, 'pole', 'white', 'metal');
    ball(0.058, -0.09, 0.03, 0.018, 0.03, 0.018, 0x2a1d14);
  });
  // The maker's plate, and the receipt paper coming out of its slot.
  box(0, 0.06, 0.2155, 0.12, 0.026, 0.003, brass, 'white', 0, 0, 0, 'metal');
  box(-0.141, 0.296, -0.095, 0.112, 0.01, 0.012, 0x141712);
  box(-0.141, 0.323, -0.081, 0.094, 0.002, 0.06, 0xf4f0e2, 'white', 0, -1.12);
  for (let i = 0; i < 4; i++) box(-0.14, 0.312 + i * 0.009, -0.085 + i * 0.0044, 0.068, 0.001, 0.001, 0x86684b);
  slide(
    0,
    0.04,
    0.2,
    [0, 0, 0.23],
    {
      title: ['Ring no sale', 'Shut the drawer'],
      sound: 'none',
      kind: 'till',
      time: 0.28,
      reach: 1.5,
      hit: [0, 0.045, 0.214, 0.44, 0.07, 0.02],
      then: (open, audio) => audio.sideB?.('till', open),
    },
    () => {
      box(0, 0.04, 0.214, 0.44, 0.068, 0.012, 0x2b2b29);
      box(0, 0.045, 0.218, 0.08, 0.012, 0.006, brass, 'white', 0, 0, 0, 'metal');
      // The tray: five bill wells at the back, eight coin cups in front.
      box(0, 0.012, 0.02, 0.42, 0.008, 0.38, 0x1c1c1b);
      for (const s of [-1, 1]) box(s * 0.205, 0.035, 0.02, 0.008, 0.05, 0.38, 0x1c1c1b);
      for (let k = 0; k < 5; k++) {
        const x = -0.168 + k * 0.084;
        box(x + 0.042, 0.035, -0.07, 0.004, 0.046, 0.2, 0x262625);
        // Bills under a sprung clip, a few each.
        const n = [4, 6, 9, 2, 31][k];
        for (let j = 0; j < Math.min(n, 8); j++)
          box(
            x,
            0.018 + j * 0.0012,
            -0.07 + 0.002 * (j % 3),
            0.07,
            0.001,
            0.16,
            k === 4 ? 0xcbd2bd : 0xb5c2a6,
            'white',
            0.02 * (j % 2),
            0,
            0,
            'petal',
          );
        box(x, 0.03, -0.12, 0.05, 0.004, 0.06, 0x8b8f8a, 'white', 0, 0.3, 0, 'metal');
      }
      for (let k = 0; k < 8; k++) {
        const x = -0.18 + k * 0.051;
        box(x + 0.025, 0.03, 0.12, 0.004, 0.036, 0.1, 0x262625);
        const n = [9, 14, 6, 11, 3, 18, 5, 2][k],
          r = [0.0121, 0.0106, 0.0089, 0.0095, 0.0121, 0.0106, 0.0089, 0.013][k];
        for (let j = 0; j < n; j++)
          add(
            'round',
            x,
            0.017 + j * 0.0018,
            0.13 - 0.01 * (j % 2),
            r * 2,
            0.0017,
            r * 2,
            k % 4 === 2 ? 0xb27a4a : 0xc9c7bf,
            'white',
            0.4,
            0,
            0,
            'metal',
          );
      }
      // Under the twenties: June's IOU and the morning's float, counted.
      group(-0.168, 0.0285, -0.02, 0, () => slip('sbIOU', 0, 0, 0, 0.075, 0xfaf3df, 0, -pi / 2, 0.06));
      group(0.13, 0.03, -0.09, 0, () => slip('sbCount', 0, 0, 0, 0.05, 0xf3ead2, 0, -pi / 2, -0.1));
    },
  );
}
