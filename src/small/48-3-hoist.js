import { stain } from '../assets/miniatures.js';
// 48 Hudson, third floor, the Duet's: in the corner between the chimney
// breast and the party wall an old gas pipe, painted over with the wall,
// rises from a ragged hole in the boards to a ragged hole in the ceiling.
// The holes were cut wide for it in 1891 and never filled. The short lease
// run a hoist up beside it to the fourth floor: a sardine tin for a car,
// slung from a match on four threads, a cat's bell on the line so the top
// knows it is coming, and a waybill in the tin. The windlass is upstairs,
// in Celeste Lewis's corner (48-4-wicks.js).
import { add, ball, box, group, line, pi, plane, pole } from '../render.js';
import { mover } from '../works.js';
import { hoop, note, pool, slip, tell, thimble, thread } from './kit-48-50.js';
import { printed } from './kit-48-50.js';

// The pipe, in the building's frame: by the street-side face of the
// breast, a hand off the party wall.
export const gasPipe = [4.752, -1.872];
const paint = 0xe6d8c0;

note(
  'p48hoist',
  't dunne pressman',
  'HOUSE HOIST · No. 48|3F – 4F, by the gas pipe|Mon 26  wick 2 yd up (Hogan)|Tue 27  pins 12 up (Brandt)|Thu 29  oil 1 dr. up|Not over 4 oz. a load.|One tap on the pipe, take up;|two, let down.   T. Dunne',
  0.66,
  22,
);
printed('p48tin', 'BRISLING|SARDINES|IN OLIVE OIL|PRODUCT OF NORWAY', 1.4, 30);

// The hole a pipe goes through, ragged, its dark below: on the floor
// (up) or in the ceiling (down).
export function pipeHole(x, y, z, down = false) {
  const dy = down ? -0.00056 : 0.00056;
  stain(x, y + dy, z, 0.037, 0.035, 0x755943, 0.24);
  stain(x, y + dy * 1.55, z, 0.031, 0.03, 0x110a07, 0.24);
  for (let k = 0; k < 12; k++) {
    const a = k * 2.4;
    add(
      'pebble',
      x + 0.032 * Math.cos(a),
      y + dy * 1.6,
      z + 0.03 * Math.sin(a),
      0.004 + 0.003 * Math.cos(3 * a),
      0.002,
      0.004,
      0x987352,
      'white',
      0,
      a,
      0,
      'petal',
    );
  }
}
export function hoist() {
  const [u, z] = gasPipe;
  pole(u, 1.5, z, 0.0135, 3.0, paint);
  // A collar at each floor, and the old cock at chest height, painted shut.
  for (const y of [0.012, 2.97]) pole(u, y, z, 0.019, 0.024, paint);
  box(u - 0.016, 1.32, z, 0.02, 0.03, 0.02, paint);
  box(u - 0.03, 1.32, z, 0.006, 0.05, 0.012, paint, 'white', 0, 0, 0.3);
  pipeHole(u, 0, z);
  pipeHole(u, 2.982, z, true);
  // The line, from the ceiling hole down beside the pipe to the car.
  const cx = u - 0.075,
    cz = z + 0.004;
  thread(u - 0.022, 2.98, z, cx, 0.068, cz, 0xd8ceb8, 0.00035);
  // The car, at rest on the boards, and everything that rides with it.
  mover(
    cx,
    0,
    cz,
    (m, s) => m.makeTranslation(0, s * 2.88, 0),
    {
      title: ['Send the car up', 'Let the car down'],
      sound: 'metal',
      time: 5,
      reach: 0.6,
      kind: 'hoist',
      then(up) {
        if (up) tell('small-48-3-hoist', 'The house hoist', 'Sent the short lease’s sardine-tin car up the gas pipe at 48 Hudson to the floor above.');
      },
    },
    () =>
      group(cx, 0, cz, pi / 2, () => {
        // The tin: floor, four sides, the lid rolled back on its key.
        box(0, 0.0006, 0, 0.105, 0.0012, 0.075, 0xc9ccc8, 'white', 0, 0, 0, 'metal');
        for (const s of [-1, 1]) {
          box(s * 0.052, 0.011, 0, 0.0012, 0.022, 0.075, 0xb9bcb8, 'white', 0, 0, 0, 'metal');
          box(0, 0.011, s * 0.037, 0.105, 0.022, 0.0012, 0xb9bcb8, 'white', 0, 0, 0, 'metal');
        }
        slip('p48tin', 0, 0.012, 0.0378, 0.06, 0xd9b44a);
        add('pole', 0.046, 0.025, 0, 0.012, 0.072, 0.012, 0xc9ccc8, 'white', pi / 2, 0, 0, 'alloy');
        add('pole', 0.058, 0.025, 0, 0.002, 0.08, 0.002, 0x9a9c98, 'white', pi / 2, 0, 0, 'alloy');
        hoop(0.058, 0.025, 0.044, 0.006, 0x9a9c98, 0, 0, 'alloy');
        // The slings and the match they hang from.
        for (const [a, b] of [[-0.045, -0.03], [-0.045, 0.03], [0.04, -0.03], [0.04, 0.03]])
          thread(a, 0.022, b, 0, 0.066, 0, 0xd8ceb8, 0.0002);
        add('box', 0, 0.067, 0, 0.0024, 0.0024, 0.05, 0xd8b98a, 'white', 0, 0, 0, 'petal');
        ball(0, 0.067, 0.026, 0.004, 0.005, 0.004, 0x8a2a1e, 'white', 'petal');
        // The bell, off a cat's collar, on the line above the car.
        ball(0.002, 0.082, 0, 0.011, 0.011, 0.011, 0xc8a24a, 'white', 'alloy');
        box(0.002, 0.077, 0, 0.0115, 0.0012, 0.002, 0x3a2a10, 'white', 0, 0, 0, 'alloy');
        // The load: a packet in brown paper, tied, and the waybill.
        box(-0.018, 0.0085, -0.006, 0.05, 0.014, 0.036, 0xa8835a, 'white', 0, 0.1, 0, 'petal');
        thread(-0.043, 0.016, -0.006, 0.007, 0.016, -0.006, 0xe8e0d0, 0.0003);
        slip('p48hoist', 0.03, 0.0028, 0.006, 0.034, 0xeee6d2, 0.3, -pi / 2);
      }),
  );
  // Their lamp at the foot of the pipe, and its light on the boards.
  thimble(u - 0.02, 0, z + 0.05);
  pool(u - 0.06, z + 0.04, 0.12);
}
