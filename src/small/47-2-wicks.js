// 47, second floor, Sol Bell's room: inside the casing of Luca's flue, at
// 7 cm. The oven's flue climbs the party wall of 47 from the pizzeria to
// the roof, and the plaster behind its casing has long since come away
// from the warm brick. The short lease's east lampmen dry their wicks
// here: cotton wicks pegged on a thread in the warm air, a jar of oil, a
// thermometer strip off a fish tank on the brick, a sardine-tin lid over a
// crack in the mortar that lets the flue's breath in when it is opened.
// T. Dunne, who keeps the boiler's pressure under the street, keeps the
// readings. A skewer ladder goes up the chase into the dark to 47/3 and 47/4.
// Built in the storey's frame; the casing (kit chase) stands at (x, z).
import { add, animateParts, ball, box, group, line, plane, pole } from '../render.js';
import { swing } from '../works.js';
import { at2, cell, chase, egg, flame, found, ink, nail, paper, pen, pi, pool, region, rows, thread, wallPool } from './kit-45-47.js';

const dunne = pen('T. Dunne, pressman of the short lease');
cell('wicks47', 0.78, (c, w) => {
  rows(c, ['WICKS · EAST LAMPS · 47 FLUE'], 12, 22, 'bold #px Georgia', 12);
  c.fillRect(10, 30, w - 20, 1.2);
  const lines = [
    'Two nights on the line, then trim.',
    'Oven lit 11, drawn 10.30. Sun dark.',
    '',
    'Mon 26   76°   Okafor 2',
    'Tue 27   78°   Hogan 4   oil in',
    'Wed 28   79°   Liu 6',
    'Thu 29   77°   Dunne 8',
    '',
    'Lid open only while it is under 80.',
    'Over 80 the cotton browns.  T.D.',
  ];
  lines.forEach((t, k) => dunne(c, t, 12, 56 + k * 20, 15, w - 20));
});
cell('strip47', 4.2, (c, w, h) => {
  rows(c, ['68  70  72  74  76  78  80  82  °F'], 6, h * 0.7, 'bold #px Arial', 15);
});

export function wicks47(x, z, yaw) {
  const W = 0.3,
    D = 0.24;
  chase(x, z, yaw, { w: W, d: D, door: 0.07 });
  group(x, 0, z, yaw, () => {
    // The brick behind the casing, where the plaster has gone.
    box(0, 0.36, 0.003, W - 0.034, 0.7, 0.004, 0x8a4a34, 'brick');
    for (let k = 0; k < 28; k++) {
      const d = 0.003 + 0.006 * Math.sin(k * 2.6) ** 4;
      add(
        'pebble',
        0.122 * Math.sin(k * 2.43 + 1.3),
        d * 0.25,
        0.014 + 0.022 * Math.cos(k * 3.76) ** 2,
        d,
        d * 0.6,
        d * 1.32,
        k % 3 ? 0xd3c6a9 : 0xa99a88,
        'white',
        0.18,
        k,
      );
    }
    wallPool(0, 0.12, 0.0055, 0.26, 0.24, 0x5a2a10);
    // The lamp: a wick in a watch crystal on a domino.
    box(0.075, 0.004, 0.17, 0.024, 0.008, 0.012, 0xf2ede0);
    for (const [dx, dz] of [
      [-0.006, -0.003],
      [0.006, 0.003],
      [-0.006, 0.003],
    ])
      pole(0.075 + dx, 0.0082, 0.17 + dz, 0.0012, 0.0004, 0x1a1a1a);
    pole(0.075, 0.0095, 0.17, 0.009, 0.003, 0xd0d8d8, 'white', 'glass');
    line(0.075, 0.009, 0.17, 0.075, 0.014, 0.17, 0.0006, 0xf4eedc);
    flame(0.075, 0.017, 0.17, 0.0018);
    pool(0.03, 0, 0.13, 0.26, 0.22, 0x7a4a1a);
    // The jar of oil, a perfume sample vial; the dropper from a pen filler.
    pole(-0.1, 0.022, 0.2, 0.0045, 0.044, 0xc89a40, 'white', 'glass');
    pole(-0.1, 0.046, 0.2, 0.0036, 0.006, 0x1a1a1a);
    line(-0.088, 0.001, 0.205, -0.07, 0.006, 0.212, 0.0016, 0xd8d8d0, 'pole', 'white', 'glass');
    ball(-0.0695, 0.007, 0.2125, 0.006, 0.006, 0.007, 0x6a2a1a);
    // The line of wicks: a thread between two nails in the casing's
    // sides, five wicks pegged on it with halves of a clothes peg's spring.
    const y = 0.11;
    nail([-0.142, y, 0.12], [-0.13, y, 0.12]);
    nail([0.142, y, 0.12], [0.13, y, 0.12]);
    thread([-0.135, y, 0.12], [0.135, y - 0.004, 0.12], 0xe8dcc0);
    let open = 0;
    for (let k = 0; k < 5; k++) {
      const wx = -0.1 + k * 0.045,
        wy = y - 0.002 - 0.003 * Math.sin((k / 4) * pi);
      animateParts(
        wx,
        wy,
        0.12,
        (m) => {
          const t = performance.now() / 1000;
          m.makeRotationX((0.04 + 0.22 * open) * Math.sin(t * (1.3 + 0.21 * k) + k));
        },
        () => {
          box(wx, wy - 0.022, 0.12, 0.0042, 0.044, 0.0012, k % 2 ? 0xf2ead2 : 0xe8dcbc);
          box(wx, wy - 0.001, 0.12, 0.006, 0.004, 0.003, 0x8a8a84);
        },
        0.7,
      );
    }
    // The thermometer strip on the brick, its 78 lit green.
    paper('strip47', -0.055, 0.15, 0.0055, 0.07, 0xa8bca8);
    plane(-0.0505 + 0.0167, 0.1495, 0.0062, 0.0048, 0.0052, 0x40e070, 'white', 0, 0, 0, 'glow');
    // Dunne's sheet, pinned to the casing's side.
    group(0.142, 0.07, 0.1, -pi / 2, () => {
      paper('wicks47', 0, 0, 0, 0.05, 0xefe4c8);
      pole(0, 0.031, 0.001, 0.0012, 0.002, 0xc8a050, 'white', 'metal');
    });
    // The crack in the mortar and the lid that covers it. Open, the
    // flue's breath stirs the wicks.
    box(-0.02, 0.06, 0.004, 0.032, 0.0035, 0.002, 0x140c08);
    wallPool(-0.02, 0.06, 0.0062, 0.07, 0.05, 0x6a2c0c);
    swing(
      -0.037,
      0.06,
      0.007,
      -1.9,
      {
        title: ['Open the sardine lid', 'Shut the sardine lid'],
        sound: 'metal',
        kind: 'lid',
        time: 0.5,
        reach: 1.4,
        range: 2,
        then(on) {
          open = on ? 1 : 0;
          if (on)
            egg(
              '47-2-lid',
              'The flue’s breath',
              'You opened the sardine-tin lid on Luca’s flue and the lampmen’s wicks swung in the warm air.',
            );
        },
      },
      () => {
        box(-0.019, 0.06, 0.008, 0.036, 0.026, 0.0012, 0xc8c4b8, 'white', 0, 0, 0, 'metal');
        box(-0.019, 0.06, 0.0089, 0.03, 0.02, 0.0006, 0xa8301e);
        ink('lidPrint47', -0.019, 0.06, 0.0094, 0.026);
      },
    );
    nail([-0.037, 0.074, 0.009], [-0.037, 0.074, 0.0]);
    // The skewer ladder, lashed in lengths, up the back corner to 47/3.
    for (let s of [-1, 1])
      line(0.115 + s * 0.012, 0, 0.03, 0.118 + s * 0.012, 2.98, 0.012, 0.0012, 0xd8b880, 'pole', 'wood');
    for (let k = 1; k < 140; k++) {
      const yy = k * 0.021;
      line(0.103, yy, 0.03 - yy * 0.006, 0.127, yy, 0.03 - yy * 0.006, 0.0008, 0xe8d0a0, 'pole', 'wood');
    }
  });
  found(
    region(at2(x, z, yaw, -0.13, 0.02), at2(x, z, yaw, 0.13, 0.22), [0.07, 0.008], 0.1),
    '47-2-wicks',
    'The wick room',
    'You walked in under the casing of Luca’s flue at 7 cm, where the lampmen dry their wicks.',
  );
}
cell('lidPrint47', 1.4, (c, w, h) => {
  rows(c, ['KING OSCAR'], w / 2, h * 0.45, 'bold #px Georgia', 34, 1, 'center');
  rows(c, ['BRISLING · NORWAY'], w / 2, h * 0.78, '#px Georgia', 20, 1, 'center');
});
