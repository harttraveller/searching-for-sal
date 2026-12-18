// Small places just inside Hudson Market's door, at the foot of the crate
// row (the crates at x -5.11, shops.js; the door between z 3.55 and 5.6).
//
// 7 cm: a No. 6 kraft bag blown off the counter and lying on its side, the
// daylight coming through its paper. A Seckel pear rolled into it. The
// short lease has found it and tagged it, as it tags all lost property:
// the tag turns on its pin.
//
// 8 mm: rice spilled from the bag's tear, and in one grain a rice weevil,
// boring, its snout in to the eyes, the flour it has made round the hole.
// Four rust spots on its wing cases. It works on.
//
// 34 cm: under the lowest shelf of the first aisle on the right, in the
// gap a cat looks into: what has rolled under (a lime, a dented tin with a
// 1987 price, a 1986 Mets stub, a pencil) and the trap the superintendent
// set there on the 12th, unsprung. The lime shows past the shelf's lip.
// The trap's bar can be sprung, and set again.
//
// No solids. The bag is paper ('petal'), open at the mouth to a 7 cm
// visitor and walked through by everyone else.
import { add, animateParts, ball, box, group, line, pi, plane } from '../render.js';
import { swing } from '../works.js';
import { cell, slip } from './sheet.js';
import { write } from '../handwriting.js';

const kraft = 0xb68a56,
  rice = 0xf2ecdc;

cell('mkFirstTag', 0.62, (c, w, h) => {
  c.font = 'bold 17px Georgia';
  c.textAlign = 'center';
  c.fillText('S.L.T.A.', w / 2, 24);
  c.font = '12px Georgia';
  c.fillText('LOST PROPERTY', w / 2, 40);
  c.fillRect(10, 48, w - 20, 1.2);
  c.textAlign = 'left';
  write(c, 'No. 26/311|46, inside door|Bag, kraft, No. 6,|on its side.|1 Seckel pear.|Thu 29 Oct, 4:10|kept 7 yrs|O. Pell, Sec.', 10, 70, { who: 'o pell', px: 15, width: w - 16, leading: 18 });
});

function bag() {
  // Lying along x, its mouth to the shop floor (+x is the street), its
  // bottom against the end of the crate row.
  group(-5.02, 0, 3.08, -0.25, () => {
    const L = 0.27,
      W = 0.16,
      H = 0.095;
    // The four sides as it lies: floor, top, the two gussets, and the
    // bottom of the bag closing the far end.
    box(0, 0.0012, 0, L, 0.0016, W, kraft, 'white', 0, 0, 0, 'petal');
    box(0, H, 0, L, 0.0016, W * 0.97, kraft, 'white', 0, 0, 0.02, 'petal');
    for (const s of [-1, 1]) {
      box(0, H / 2, s * W * 0.5, L, H, 0.0016, kraft, 'white', 0, 0, 0, 'petal');
      // The gusset's fold.
      box(-0.01, H / 2, s * W * 0.47, L * 0.95, 0.003, 0.004, 0x9a7344, 'white', 0, 0, 0, 'petal');
    }
    box(-L / 2, H / 2, 0, 0.0016, H, W, 0x9e7646, 'white', 0, 0, 0, 'petal');
    // The rolled lip at the mouth and the tear along the floor's edge.
    box(L / 2 + 0.004, H, 0, 0.012, 0.004, W, 0xc49964, 'white', 0, 0, 0, 'petal');
    // Daylight through the paper, on the floor inside.
    plane(0, 0.0026, 0, L * 0.95, W * 0.9, 0xe0a860, 'white', 0, -pi / 2, 0, 'warmpool');
    // And spilling out of the mouth onto the boards.
    plane(L / 2 + 0.05, 0.0018, 0, 0.16, W * 1.2, 0xd89a58, 'white', 0, -pi / 2, 0, 'warmpool');
    // The pear, rolled to the back.
    add('ball', -0.07, 0.034, 0.02, 0.07, 0.066, 0.068, 0x8b7a32, 'white', 0, 0, 1.2);
    add('ball', -0.04, 0.036, 0.02, 0.05, 0.048, 0.05, 0x9c8538, 'white', 0, 0, 1.2);
    line(-0.012, 0.038, 0.021, 0.008, 0.042, 0.024, 0.0025, 0x4a3a1c);
    // The tag on a dressmaker's pin through the gusset, hanging inside.
    line(-0.02, 0.07, W * 0.5 - 0.003, -0.02, 0.07, W * 0.5 - 0.028, 0.0008, 0xc9c6bb, 'pole', 'white', 'metal');
    ball(-0.02, 0.07, W * 0.5, 0.004, 0.004, 0.004, 0x2a62a8);
    swing(
      -0.02,
      0.07,
      W * 0.5 - 0.024,
      pi,
      {
        title: ['Turn the tag', 'Turn the tag back'],
        sound: 'none',
        kind: 'tag',
        time: 0.5,
        reach: 1.6,
        then: (open, audio) => audio.firstShops?.('slip'),
      },
      () => group(-0.02, 0.048, W * 0.5 - 0.024, 0, () => slip('mkFirstTag', 0, 0, 0, 0.026, 0xf4ecd6, 0, 0, 0)),
    );
  });
}

// The weevil, 3 mm, in the frame of its grain (x along the grain).
function weevil() {
  const brown = 0x3a2416;
  // Wing cases, pronotum, the four spots.
  add('ball', 0.0012, 0.0006, 0, 0.0018, 0.0011, 0.0013, brown, 'white', 0, 0, 0.12);
  add('ball', -0.0002, 0.0008, 0, 0.0011, 0.001, 0.001, 0x2c1a10, 'white', 0, 0, 0.18);
  for (const [x, z] of [[0.0006, 0.0004], [0.0006, -0.0004], [0.0017, 0.00035], [0.0017, -0.00035]])
    add('ball', x, 0.0011, z, 0.0004, 0.00012, 0.0003, 0x9a4a22);
  // Six legs gripping the grain.
  for (const s of [-1, 1])
    for (let k = 0; k < 3; k++) {
      const x = -0.0004 + k * 0.0008;
      line(x, 0.0004, s * 0.0005, x + 0.0004 * (k - 1), -0.0002, s * 0.0011, 0.00009, 0x2a1a10, 'pole', 'white', 'metal');
    }
  // The head and snout, nodding into the hole as it bores.
  animateParts(
    -0.0008,
    0.0008,
    0,
    (m, t) => m.makeRotationZ(0.18 * Math.sin(5.2 * t) * Math.max(0, Math.sin(0.7 * t))),
    () => {
      add('ball', -0.0011, 0.0006, 0, 0.0007, 0.0006, 0.0006, 0x24160e);
      line(-0.0013, 0.0005, 0, -0.0024, -0.0001, 0, 0.00012, 0x24160e, 'pole', 'white', 'metal');
      for (const s of [-1, 1]) {
        line(-0.0016, 0.0004, s * 0.0001, -0.0016, 0.0009, s * 0.0005, 0.00005, 0x3a2416, 'pole', 'white', 'metal');
        line(-0.0016, 0.0009, s * 0.0005, -0.0021, 0.0011, s * 0.0007, 0.00005, 0x3a2416, 'pole', 'white', 'metal');
      }
    },
    0.02,
  );
}

function grains() {
  // Out of the tear in the bag's floor, toward the door.
  const spill = [
    [0.03, 0.01, 0.4],
    [0.05, -0.02, 1.9],
    [0.08, 0.015, 0.9],
    [0.11, -0.01, 2.6],
    [0.135, 0.025, 0.2],
    [0.16, 0.0, 1.3],
    [0.2, -0.03, 2.2],
    [0.24, 0.02, 0.7],
  ];
  group(-4.86, 0, 3.05, -0.25, () => {
    spill.forEach(([x, z, ry], k) => {
      group(x, 0.001, z, ry, () => {
        add('ball', 0, 0, 0, 0.007, 0.002, 0.0022, rice, 'white');
        if (k === 5) {
          // The bored grain: the hole at one end, the flour round it.
          add('ball', -0.0032, 0.0004, 0, 0.0009, 0.0008, 0.0009, 0x2a2216);
          for (let j = 0; j < 9; j++) add('pebble', -0.004 - 0.0005 * (j % 3), -0.0006, 0.0008 * Math.sin(j * 2), 0.0004, 0.0002, 0.0003, 0xe8e0cc, 'white', 0, j, 0, 'powder');
          group(-0.0005, 0.001, 0, 0, weevil);
        }
      });
    });
  });
}

cell('mkFirstTrap', 1.7, (c, w, h) =>
  write(c, 'set 10/12  W.B.|cellar log p. 41', 10, 34, { who: 'w brannigan', px: 22, width: w - 16, leading: 26 }),
);
cell('mkFirstStub', 1.9, (c, w, h) => {
  c.font = 'bold 15px Arial';
  c.fillText('METS vs CUBS', 10, 24);
  c.font = '12px Arial';
  c.fillText('SHEA STADIUM  ·  SEP 17 1986', 10, 42);
  c.fillText('UPPER RES  SEC 3  ROW G  SEAT 11', 10, 58);
  c.font = 'bold 13px Arial';
  c.fillText('$6.00', w - 60, 24);
});

function underShelf() {
  // The board's lip at z 6.234, its underside at 0.058; the shelf's body
  // from z 6.43 back.
  group(-5.1, 0, 6.24, 0, () => {
    // The lime, nosed out past the lip.
    add('ball', 0.16, 0.024, -0.1, 0.05, 0.046, 0.046, 0x6f9a2e, 'white', 0, 0.4, 0);
    // A sardine tin on its back, dented, the price stamped on.
    group(-0.12, 0.012, 0.02, 0.5, () => {
      add('round', 0, 0, 0, 0.105, 0.022, 0.075, 0xb7b0a0, 'white', 0, 0, 0, 'metal');
      box(0.01, 0.0115, 0, 0.06, 0.001, 0.035, 0xc23a2a);
      box(-0.035, 0.0115, 0.016, 0.022, 0.001, 0.012, 0xf1e4b2);
    });
    // The stub, flat, half under the tin.
    group(-0.05, 0.0008, 0.06, -0.3, () => slip('mkFirstStub', 0, 0, 0, 0.09, 0xf3d7a4, 0, -pi / 2, 0));
    // A carpenter's pencil, and dust along the wall.
    box(0.05, 0.004, 0.07, 0.17, 0.007, 0.013, 0xc8571e, 'white', 0.3);
    for (let k = 0; k < 12; k++) add('ball', -0.3 + k * 0.06, 0.006, 0.09 + 0.004 * Math.sin(k * 2), 0.03, 0.01, 0.02, 0x8f877a, 'white', 0, k, 0, 'petal');
    // The trap: a pine board, the bar, the spring, the bait gone dry.
    group(0.34, 0, 0.02, -0.2, () => {
      box(0, 0.005, 0, 0.1, 0.01, 0.046, 0xd8b884, 'wood');
      group(-0.02, 0.0101, 0, 0, () => slip('mkFirstTrap', 0, 0, 0, 0.05, 0xd8b884, 0, -pi / 2, 0), 1);
      line(0.012, 0.011, -0.02, 0.012, 0.011, 0.02, 0.0015, 0x8a877c, 'pole', 'white', 'metal');
      box(0.03, 0.012, 0, 0.018, 0.002, 0.012, 0xb08a3c, 'white', 0, 0, 0, 'metal');
      ball(0.03, 0.015, 0, 0.007, 0.004, 0.006, 0xd9b45a);
      swing(
        0.012,
        0.011,
        0,
        -pi * 0.92,
        {
          axis: 'z',
          title: ['Spring the trap', 'Set the trap again'],
          sound: 'none',
          kind: 'trap',
          time: 0.08,
          reach: 1.2,
          then: (open, audio) => audio.firstShops?.(open ? 'trap' : 'slip'),
        },
        () => {
          line(0.012, 0.011, -0.02, 0.048, 0.011, -0.02, 0.0012, 0x8a877c, 'pole', 'white', 'metal');
          line(0.048, 0.011, -0.02, 0.048, 0.011, 0.02, 0.0012, 0x8a877c, 'pole', 'white', 'metal');
          line(0.048, 0.011, 0.02, 0.012, 0.011, 0.02, 0.0012, 0x8a877c, 'pole', 'white', 'metal');
        },
      );
    });
  });
}

export function firstSmall() {
  underShelf();
  bag();
  grains();
}
