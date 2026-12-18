// 45, fourth floor, Mrs Park's coffee table: where a cup of sujeonggwa was
// set down wet, at 8 mm. The drop that ran down the cup's side dried as a
// ring: the water went last from the edge, and as it went it carried
// everything it held outward, so the cinnamon and the sugar lie heaped in a
// dark rim and the middle is nearly clean. One pine nut floated out of the
// cup with it and dried where the rim stopped it. Built in the storey's
// frame; the table top is at 'top'.
import { ball, pole, ring as torus } from '../render.js';
import { around, found, pi } from './kit-45-47.js';

const ring = (x, y, z, r, c, mode) => torus(x, y, z, r, r * 0.15, c, pi / 2, 0, mode);

export function ring45(x, z, top = 0.47) {
  const R = 0.026,
    y = top + 0.0002;
  // The film, faint inside, a darker band at the edge, a rim of grains.
  pole(x, y, z, R - 0.001, 0.0002, 0x8a5a32, 'white', 'petal');
  ring(x, y + 0.0001, z, R, 0x5a2e16);
  ring(x + 0.0004, y + 0.0002, z - 0.0002, R - 0.0016, 0x6a3a1c);
  for (let k = 0; k < 120; k++) {
    const a = (k / 120) * 2 * pi + Math.sin(k * 3.7) * 0.02,
      r = R - 0.0005 - ((k * 7) % 5) * 0.00025;
    const sugar = k % 9 === 0;
    ball(x + r * Math.cos(a), y + 0.0003, z + r * Math.sin(a), sugar ? 0.0011 : 0.0006, sugar ? 0.0009 : 0.0004, sugar ? 0.001 : 0.0006, sugar ? 0xf0e4c8 : 0x4a2412, 'white', sugar ? 'glass' : 'petal');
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
  for (let k = 0; k < 6; k++) ball(x - R - 0.002 - k * 0.0022, y + 0.0001, z + k * 0.0011, 0.002 - k * 0.0002, 0.0002, 0.0016, 0x7a4a26, 'white', 'petal');
  found(around(x, z, 0.05, [0.008], 0.05, top), '45-4-ring', 'A ring of sujeonggwa', 'You stood in the dried ring of persimmon tea on Mrs Park’s coffee table at 8 mm.');
}
