// 45, fourth floor, Mrs Park's coffee table: where a cup of sujeonggwa was
// set down wet, at 8 mm. The drop that ran down the cup's side dried as a
// ring: the water went last from the edge, and as it went it carried
// everything it held outward, so the cinnamon and the sugar lie heaped in a
// dark rim and the middle is nearly clean. One pine nut floated out of the
// cup with it and dried where the rim stopped it. Built in the storey's
// frame; the table top is at 'top'.
import { add, ball, box, pole } from '../render.js';
import { around, found, pi } from './kit-45-47.js';

// A dried band, flat on the table: short segments round a circle (a torus
// would stand up off the table as thick as it is wide).
function ring(x, y, z, r, c, w = 0.0012) {
  const n = 56;
  for (let k = 0; k < n; k++) {
    const a = ((k + 0.5) / n) * 2 * pi;
    box(x + r * Math.cos(a), y, z + r * Math.sin(a), w, 0.00025, ((2 * pi * r) / n) * 1.08, c, 'white', -a, 0, 0, 'petal');
  }
}

export function ring45(x, z, top = 0.47) {
  const R = 0.026,
    y = top + 0.0002;
  // The film, faint inside, a darker band at the edge, a rim of grains.
  pole(x, y - 0.0001, z, R - 0.001, 0.0001, 0x3a2414, 'white', 'petal');
  ring(x, y + 0.0001, z, R, 0x5a2e16);
  ring(x + 0.0004, y + 0.00005, z - 0.0002, R - 0.0016, 0x6a3a1c, 0.002);
  for (let k = 0; k < 120; k++) {
    const a = k * 2.39 + 0.19 * Math.sin(k * 3.7),
      r = R - 0.0005 - 0.0032 * Math.sin(a * 3.6) ** 4;
    const sugar = k % 9 === 0;
    if (Math.sin(a * 5.5) < -0.35) continue;
    add(
      'pebble',
      x + r * Math.cos(a),
      y + 0.00018,
      z + r * Math.sin(a),
      sugar ? 0.0011 : 0.0006,
      sugar ? 0.0007 : 0.0003,
      sugar ? 0.001 : 0.00045,
      sugar ? 0xf0e4c8 : 0x4a2412,
      'white',
      0.32,
      a,
      0.18,
      sugar ? 'glass' : 'petal',
    );
  }
  // A few grains stranded inside as the water drew back.
  for (let k = 0; k < 14; k++) {
    const a = k * 2.39,
      r = R * 0.25 + (k % 5) * R * 0.12;
    ball(x + r * Math.cos(a), y + 0.0002, z + r * Math.sin(a), 0.0005, 0.0003, 0.0005, 0x5a3018, 'white', 'petal');
  }
  // The pine nut, at the rim on the side the table leans to.
  ball(x + R * 0.98, y + 0.0016, z + 0.003, 0.0045, 0.003, 0.0105, 0xe8d2a0, 'white', 'porcelain');
  ball(x + R * 0.98 + 0.0004, y + 0.0016, z + 0.0075, 0.0022, 0.002, 0.0025, 0xc8a070, 'white', 'porcelain');
  // The run down the cup that made it, a tail off one side.
  for (let k = 0; k < 6; k++)
    ball(
      x - R - 0.002 - k * 0.0022,
      y + 0.0001,
      z + k * 0.0011,
      0.002 - k * 0.0002,
      0.0002,
      0.0016,
      0x7a4a26,
      'white',
      'petal',
    );
  found(
    around(x, z, 0.05, [0.008], 0.05, top),
    '45-4-ring',
    'A ring of sujeonggwa',
    'You stood in the dried ring of persimmon tea on Mrs Park’s coffee table at 8 mm.',
  );
}
