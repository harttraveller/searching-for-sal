import { stain } from '../assets/miniatures.js';
// 51 Hudson, the second-floor landing: in the corner of the corridor an
// old steam riser comes up through the boards and goes on through the
// ceiling, with a gap round it at each floor that the plumbers of 1931
// never filled. It is the short lease's way up from Stop 8 under the
// shop: a ladder of matchsticks lashed between two lengths of button
// thread, tied off to the pipe's collars, worn dark where hands go. A
// packet waits at its foot for the bearer going up, with its waybill:
// the new glass for the repeater behind Mr Vega's desk.
import { add, ball, group, line, pi, plane, pole } from '../render.js';
import { found, hoop, lamp, note, pool, slip, thread, wash } from './kit-49-51.js';

note(
  'p51waybill',
  'dunne pressman',
  'STOP 8 · up the riser|to 51 – 2F, behind the desk|1 packet, 38 gr. · 7¢ pd.|watch glass, 44 mm, for|the repeater (Feldman’s)|hand carriage · Dunne',
  0.72,
  21,
);
const paint = 0xd8cdb6;
// In the landing's group: the corner of the corridor's street-side wall
// (z -8.005) and the end wall at u 4.855.
export const riserAt = [4.74, -8.09];

export function riser() {
  const [x, z] = riserAt;
  const top = 3.0;
  // The pipe, painted with the wall, its collars at floor and ceiling.
  pole(x, top / 2, z, 0.021, top, paint);
  for (const y of [0.014, top - 0.03]) pole(x, y, z, 0.029, 0.028, 0xc4b89e);
  // The gap round it in the boards: dark, the lath and the bay below.
  stain(x, 0.0006, z, 0.035, 0.035, 0x070504);
  hoop(x, 0.0008, z, 0.034, 0x6a5440, -pi / 2, 0, 'petal');
  // The ladder, up the corridor side of the pipe: two threads, a rung of
  // matchstick every 15 mm, as far as a hand of 6 cm can see.
  const lx = x - 0.026;
  for (const s of [-1, 1]) thread(lx, 0.0, z + s * 0.011, lx, 0.62, z + s * 0.011, 0x2a2622, 0.00035);
  for (let k = 0; k < 40; k++) {
    const y = 0.012 + k * 0.015,
      worn = k < 6;
    add('box', lx, y, z, 0.0022, 0.0022, 0.024, worn ? 0x8a6a42 : 0xd8b878, 'white', 0, 0, 0, 'petal');
  }
  // The heads of the matches at one end of each rung, red.
  for (let k = 0; k < 40; k += 3)
    ball(lx, 0.012 + k * 0.015, z - 0.013, 0.004, 0.003, 0.004, 0x9a2a1a, 'white', 'petal');
  // The packet at the foot, in brown paper, its waybill tied on.
  group(x - 0.07, 0, z - 0.03, 0.4, () => {
    add('box', 0, 0.006, 0, 0.034, 0.012, 0.026, 0xa8865a, 'white', 0, 0, 0, 'petal');
    line(-0.017, 0.0121, 0, 0.017, 0.0121, 0, 0.0004, 0xe8e0c8, 'pole', 'white', 'petal');
    line(0, 0.0121, -0.013, 0, 0.0121, 0.013, 0.0004, 0xe8e0c8, 'pole', 'white', 'petal');
    slip('p51waybill', 0.002, 0.0124, 0.002, 0.024, 0xf2ead6, 0.1, -pi / 2);
  });
  lamp(x - 0.09, 0, z - 0.09);
  pool(x - 0.08, z - 0.07, 0.15);
  wash(x - 0.09, 0.07, -8.003, 0.1, undefined, pi);
  found(
    x - 0.06,
    0,
    z - 0.04,
    0.2,
    0.071,
    'small-51-hall-riser',
    'The riser',
    'Found the matchstick ladder the short lease climb from Stop 8 up the old steam riser on the landing at 51 Hudson, and the packet waiting at its foot.',
  );
}
