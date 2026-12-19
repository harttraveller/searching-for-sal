// 46 Hudson, 3rd floor (Jules Moss's studio): under the bed, 7 cm.
// Jules nurses nights at St. Clare's and sleeps by day. The short lease's
// bearers carry by hand through this floor when the Pneumatic's pressure
// is low, and the meeting of 14 October laid a felt on their run and put
// up a rule. Their trolley, a matchbox on four shirt buttons, stands on
// the felt under the bed by a shaded lamp. From the room a grey strip of
// felt comes out from under the bed and goes to the skirting.
// Suite frame of floor 3. Jules's studio is the left half; the bed stands
// at (-3.63, -1.63), its head to the party wall, 26 cm clear beneath.
import { add, ball, box, group, line, pi, plane, pole } from '../render.js';
import { slide } from '../works.js';
import { write } from '../handwriting.js';
import { cell, slip, lamp, spill, found } from './kit-44-46.js';
import { egg } from '../eggs/kit.js';

cell('j46rule', 0.9, (c, w) =>
  write(c, '46 – 3, the nurse’s side|NIGHT WORK above|sleeps 9 a.m. to 4.|Bearers on the felt only.|No wheels on the boards.|No bell.|Meeting of 14 Oct.|O. Pell, Sec.', 10, 30, {
    who: 'o pell sec',
    px: 22,
    leading: 31,
    width: w - 14,
  }),
);
cell('j46box', 1.5, (c, w, h) => {
  c.font = 'bold 44px Georgia';
  c.textAlign = 'center';
  c.fillText('DIAMOND', w / 2, 66);
  c.font = '22px Georgia';
  c.fillText('STRIKE ON BOX', w / 2, 104);
  c.fillRect(20, 120, w - 40, 3);
  c.font = '20px Georgia';
  c.fillText('250 MATCHES', w / 2, 150);
});

export function felt46() {
  const z = -1.75,
    x0 = -2.2,
    x1 = -4.62;
  // The felt, cut from an old hammer cloth, laid in two lengths.
  for (const [x, dz, w, a] of [
    [(x0 + x1) / 2 + 0.6, 0, 1.2, 0],
    [(x0 + x1) / 2 - 0.6, 0.004, 1.22, 0.01],
    [x0 + 0.025, 0.6, 1.2, pi / 2],
  ]) {
    group(x, 0, z + dz, a, () => {
      box(0, 0.0006, 0, w, 0.0012, 0.05, 0x63656a, 'white', 0, 0, 0, 'petal');
      for (let k = 0; k < 42; k++) {
        const u = w * (k / 42 - 0.5),
          v = k % 2 ? 0.025 : -0.025;
        line(
          u,
          0.001,
          v * 0.91,
          u + 0.004 * Math.cos(k),
          0.001 + 0.00065 * Math.sin(k),
          v * 1.09,
          0.00014,
          0x7f8085,
          'pole',
          'white',
          'petal',
        );
      }
    });
  }
  // From the foot of the bed it turns to the skirting under the window.
  plane(x0 + 0.025, 0.0013, z + 0.6, 0.05, 1.2, 0x5e6066, 'white', 0, -pi / 2, 0, 'petal');
  // Tacks at the joins.
  for (const [x, zz] of [
    [x0 + 0.02, z],
    [(x0 + x1) / 2, z + 0.02],
    [(x0 + x1) / 2, z - 0.018],
    [x0 + 0.02, z + 1.18],
  ])
    pole(x, 0.0016, zz, 0.0018, 0.0006, 0x9a9a96, 'white', 'alloy');
  // The trolley, on the felt under the bed.
  const tx = -3.15;
  slide(
    tx,
    0,
    z,
    [-0.14, 0, 0],
    {
      title: ['Push the trolley', 'Pull the trolley back'],
      sound: 'cloth',
      kind: 'thing',
      time: 1.4,
      reach: 1.4,
      then: (o) =>
        o &&
        egg(
          '46-3-trolley',
          'On the felt',
          'Pushed the bearers’ trolley along the felt under Jules Moss’s bed without a sound.',
        ),
    },
    () => {
      group(tx, 0.0062, z, 0, () => {
        box(0, 0.0055, 0, 0.056, 0.011, 0.036, 0x9a6a3a, 'white', 0, 0, 0, 'petal');
        slip('j46box', 0, 0.0111, 0, 0.034, 0xb03a2a, 0, -pi / 2);
        // A capsule strapped on it, with its waybill under the strap.
        add('pole', 0, 0.0158, 0, 0.009, 0.042, 0.009, 0x8a8a7a, 'white', 0, 0, pi / 2, 'alloy');
        box(0.006, 0.016, 0, 0.002, 0.0095, 0.037, 0x5a3a22, 'white', 0, 0, 0, 'petal');
        box(-0.008, 0.0205, 0, 0.012, 0.0004, 0.008, 0xe8dcc0, 'white', 0.2, 0, 0, 'petal');
        // The handle, a hairpin.
        line(-0.028, 0.006, -0.008, -0.05, 0.014, -0.004, 0.0004, 0x2a2622, 'pole', 'white', 'alloy');
        line(-0.028, 0.006, 0.008, -0.05, 0.014, 0.004, 0.0004, 0x2a2622, 'pole', 'white', 'alloy');
        // Four shirt buttons for wheels, on pin axles.
        for (const a of [-1, 1])
          for (const b of [-1, 1])
            add(
              'pole',
              a * 0.019,
              -0.0015,
              b * 0.02,
              0.0095,
              0.0018,
              0.0095,
              0xf0ece0,
              'white',
              pi / 2,
              0,
              0,
              'porcelain',
            );
      });
    },
  );
  // The lamp, its chimney shaded with a twist of paper toward the bed head.
  lamp(-3.42, 0.03, z + 0.06, 0.0034, 0);
  pole(-3.42, 0.0015, z + 0.06, 0.006, 0.003, 0x3a342e, 'white', 'alloy');
  line(-3.42, 0.003, z + 0.06, -3.42, 0.024, z + 0.06, 0.0005, 0x3a342e, 'pole', 'white', 'alloy');
  add('cap', -3.425, 0.037, z + 0.06, 0.014, 0.012, 0.014, 0xd8ccb0, 'white', 0, 0, 0.5, 'petal');
  spill(-3.42, z + 0.03, 0.3, 0.18, 0x523616);
  // The rule, on a card propped against a bed leg's foot.
  slip('j46rule', -3.3, 0.022, z - 0.06, 0.045, 0xe6dcc4, 0, -0.35);
  ball(-3.3, 0.004, z - 0.068, 0.012, 0.008, 0.008, 0x9a8f7c, 'white', 'petal');
  found(
    '46-3-felt',
    'No wheels on the boards',
    'Went in under Jules Moss’s bed along the bearers’ felt.',
    -3.3,
    0,
    z,
    0.3,
  );
}
