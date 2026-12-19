import { stain } from '../assets/miniatures.js';
// 49 Hudson, second floor, June Lee's: in the corner past the street end of
// her piano, a knot has dropped out of a floorboard and left a hole
// straight down into the joist bay over the Night Owl. Stop 6 of the
// short lease is under this house, and its card says quiet while the
// band plays: the listener on the rota sits here on a matchbox, an ear to
// the bell of a toy trumpet set over the knot, and pulls the bell wire
// that runs down the hole when the set ends. The rota is pinned to the
// skirting. At seven centimetres the hole carries the club below.
import { add, ball, box, group, pi, plane, pole } from '../render.js';
import { touch } from '../touch.js';
import { lens } from '../lens.js';
import { found, hoop, lamp, mouth, note, pool, printed, slip, thread, wash, worn } from './kit-49-51.js';

note(
  'p49rota',
  'hogan lampman',
  'STOP 6 · the band|Thu 29  June Lee Trio|9.00 – 10.10 · 11.00 – 12.10|no carriage under 49 while|they play. Listen at the knot,|ring down when they stop.|Thu Hogan · Fri Okafor',
  0.74,
  22,
);
printed('p49match', '*THE NIGHT OWL|49 HUDSON ST.|JAZZ NIGHTLY', 1.5, 26, 'Georgia', 'bold');

// The opening phrase of what comes up through the boards: the trio's
// pianist at the sound check, the piano alone, rubato.
const phrase = [
  [62, 0],
  [65, 380],
  [69, 640],
  [72, 900],
  [70, 1500],
  [69, 1800],
  [65, 2350],
];

export function knotHole() {
  // In the building's frame: the west wall's face at u -4.785, the piano's
  // street end at about z -2.0.
  const x = -4.585,
    z = -1.72;
  // The hole: a dark oval in the board, the grain's ring round it.
  stain(x, 0.0006, z, 0.016, 0.017, 0x080605);
  hoop(x, 0.0007, z, 0.0175, 0x5a3a22, -pi / 2, 0, 'petal');
  hoop(x, 0.0007, z, 0.022, 0x7a5232, -pi / 2, 0, 'petal');
  // The trumpet: a tin toy's bell, enamel worn off the lip, laid over it.
  group(x, 0.0, z, 0.4, () => {
    add('cap', 0, 0.011, 0, 0.034, 0.022, 0.034, 0xc8a346, 'white', 0, 0, 0, 'alloy');
    pole(0, 0.026, 0, 0.0038, 0.012, 0xb89038, 'white', 'alloy');
    hoop(0, 0.0005, 0, 0.0168, 0x9a2220, pi / 2, 0, 'alloy');
    add('pole', 0.008, 0.033, 0, 0.0055, 0.018, 0.0055, 0xb89038, 'white', 0, 0, pi / 2.4, 'alloy');
  });
  // The bell wire, out of the hole, along the boards to a cat's bell
  // hung on a pin in the skirting.
  thread(x + 0.006, 0.001, z + 0.012, -4.76, 0.042, z + 0.09, 0x8c7a5a, 0.0003);
  ball(-4.757, 0.035, z + 0.09, 0.0085, 0.0085, 0.0085, 0xc9a548, 'white', 'alloy');
  pole(-4.765, 0.044, z + 0.09, 0.0006, 0.006, 0x9a9a9a, 'white', 'alloy');
  // The listener's seat: a matchbox from the club, on its side.
  group(x + 0.035, 0, z - 0.06, -0.3, () => {
    box(0, 0.007, 0, 0.053, 0.014, 0.036, 0xe9dcc0, 'white', 0, 0, 0, 'petal');
    slip('p49match', 0, 0.0142, 0, 0.044, 0x1d2a40, 0, -pi / 2);
    box(0.0275, 0.007, 0, 0.0012, 0.0125, 0.034, 0x6a4a2e, 'white', 0, 0, 0, 'petal');
  });
  // A folded handkerchief for a cushion against the cold of the boards.
  box(x + 0.09, 0.0018, z - 0.01, 0.05, 0.0034, 0.04, 0xd8d2c6, 'white', 0.5, 0, 0, 'petal');
  // The rota, pinned to the skirting, and the lamp that lights it.
  slip('p49rota', -4.781, 0.058, z + 0.03, 0.05, 0xece2c6, pi / 2, -0.04);
  for (const dy of [0.087, 0.03]) pole(-4.779, dy, z + 0.03, 0.0011, 0.002, 0xa0a0a0, 'white', 'alloy');
  lamp(-4.725, 0, z - 0.04);
  pool(-4.715, z - 0.04, 0.11);
  wash(-4.782, 0.05, z - 0.04, 0.07, undefined, pi / 2);
  // The way they come: a mouse hole at the corner by the street wall, and a
  // path worn along the skirting from it to the knot.
  mouth(-4.78, -0.42, 0.034, 0.028, pi / 2);
  worn(-4.715, -0.46, -4.715, z + 0.12);
  // Listening.
  touch(
    x,
    0.03,
    z,
    0.03,
    0.4,
    'Listen at the knot hole',
    (audio, notify) => {
      const at = performance.now();
      for (const [m, t] of phrase) setTimeout(() => audio.piano(m), t);
      notify(
        'Through the boards from the Night Owl: the piano alone, finding its way into a tune, and stopping.',
        4200,
      );
      return at;
    },
    () => lens.height < 0.1,
  );
  found(
    x,
    0,
    z,
    0.22,
    0.071,
    'small-49-2-stop6',
    'The knot hole',
    'Found the matchbox by the knot hole in June Lee’s floor where the short lease listen for the band in the Night Owl below.',
  );
}
