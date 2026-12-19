import { pipe } from '../assets/profiles.js';
import { cutout } from '../assets/miniatures.js';
// 49 Hudson, the top landing: Stop 6 is under this house, and Mr Hogan
// there supplies the east side's lampmen with wicks and oil. His store on
// the top landing is a hole in the skirting where the board was cut for a
// gas pipe long gone: a sewing-machine bobbin wound with wick, a perfume
// sampler of lamp oil with its stopper tied on, a gauge of card for
// cutting wick to the half inch, and his book of what went out. His own
// lamp burns at the mouth of it all night, the only light at the foot of
// this wall when the hall globes are off.
import { add, box, group, pi, plane, pole } from '../render.js';
import { found, hoop, lamp, mouth, note, pool, slip, thread, wash, worn } from './kit-49-51.js';

note(
  'p49oil',
  'hogan lampman',
  'WICK & OIL · east · Oct.|Mon 26  Okafor  wick 2 in.  oil 1 dr.|Tue 27  Liu  wick 1 in.|Thu 29  Dunne  oil 2 dr.|Thu 29  Okafor  wick 1/2 in.|in hand: wick 31 in., oil 9 dr.|Hogan, Stop 6',
  0.7,
  20,
);

// Built in the wall's own frame: the skirting's face at z = 0, the
// landing toward +z, x along the wall.
function store() {
  mouth(0, 0, 0.05, 0.034);
  // Inside the mouth, the bobbin of wick on its side and the sampler.
  // A bobbin is 21 mm across and 9 mm long; lying, its axis along the wall.
  for (const s of [-1, 1])
    add('pole', -0.004 + s * 0.0042, 0.0108, 0.012, 0.0215, 0.0008, 0.0215, 0xb8babc, 'white', 0, 0, pi / 2, 'alloy');
  add('pole', -0.004, 0.0108, 0.012, 0.0185, 0.0076, 0.0185, 0xe8dcc0, 'white', 0, 0, pi / 2, 'petal');
  group(0.03, 0, 0.012, 0.3, () => {
    pole(0, 0.019, 0, 0.0042, 0.038, 0xe9e2c8, 'white', 'glass');
    pole(0, 0.009, 0, 0.0038, 0.018, 0xc89a3a, 'white', 'glass');
    pole(0, 0.0405, 0, 0.003, 0.005, 0x2a2622, 'white', 'porcelain');
    thread(0, 0.04, 0.003, 0, 0.034, 0.004, 0x9a2a24, 0.0003);
  });
  // The wick gauge, a slip of card with notches, and offcuts of wick.
  const rule = cutout(
    'wickRule',
    [
      [-14, -5],
      [14, -5],
      [14, 5],
      [13.5, 5],
      [12.7, 2],
      [12, 5],
      [0.8, 5],
      [0, 2],
      [-0.8, 5],
      [-12, 5],
      [-12.7, 2],
      [-13.5, 5],
      [-14, 5],
    ],
    0.64,
  );
  group(-0.035, 0, 0.02, 0.2, () => {
    add(rule, 0, 0, 0, 0.001, 0.001, 0.001, 0xd8ccae, 'white', 0, 0, 0, 'petal');
    for (let i = -8; i <= 8; i++)
      box(
        i * 0.0015875,
        0.00068,
        -0.0032,
        0.00019,
        0.00008,
        i % 4 ? 0.0018 : 0.0035,
        0x443129,
        'white',
        0,
        0,
        0,
        'petal',
      );
  });
  for (let k = 0; k < 3; k++) {
    const wick = pipe(
      'wickClipping',
      [
        [0.001, 0, -0.006],
        [0, 0, -0.002],
        [0.001, 0.00013, 0.001],
        [0, 0, 0.005],
      ],
      0.00044,
      10,
      6,
    );
    for (let s = 0; s < 2; s++)
      add(
        wick,
        -0.03 + k * 0.006 + 0.00055 * s,
        0.00055,
        0.034 + k * 0.004,
        1,
        1,
        0.84 + k * 0.1,
        0xece4d0,
        'white',
        0,
        0.4 + k * 0.3,
        0,
        'petal',
      );
  }
  // The book, open, a playing card's size, pinned to the skirting.
  slip('p49oil', 0.075, 0.05, 0.002, 0.05, 0xefe7d2, 0, -0.04);
  for (const dy of [0.085, 0.02]) pole(0.075, dy, 0.003, 0.0011, 0.002, 0xa0a0a0, 'white', 'alloy');
  lamp(-0.06, 0, 0.03);
  pool(-0.05, 0.05, 0.14);
  wash(-0.04, 0.06, 0.0015, 0.09);
  // An oil drip on the boards, darker where it soaked.
  plane(0.03, 0.0004, 0.03, 0.016, 0.012, 0x3a2a1a, 'white', 0.4, -pi / 2, 0, 'petal');
  worn(0.12, 0.02, 0.5, 0.02);
}
// In the landing's group: the street-side wall of the corridor, its face
// at z -8.005, facing the corridor (-z); u along it.
export const oilAt = 0.62;
export function oilStore() {
  group(oilAt, 0, -8.008, pi, store);
  found(oilAt, 0, -8.06, 0.2, 0.071, 'small-49-hall-oil', 'Hogan’s store', 'Found the lampmen’s store of wick and oil in the skirting of the top landing at 49 Hudson, lit by Mr Hogan’s lamp.');
}
