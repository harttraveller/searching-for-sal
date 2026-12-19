import { membrane, insectFeet } from '../assets/minuscule.js';
// 50 Hudson, fourth floor, in Dee Ruiz's darkroom, on the bench in front
// of the trays, for the eight-millimetre visitor who has climbed it: a
// splash of stop bath, which is dilute acetic acid, has dried at its edge
// and still stands in the middle as a flat drop. Vinegar flies come to it
// from the fruit bowl in the kitchen. One stands at the edge with its
// mouthparts down in the liquid, drinking; another has walked in and is
// held flat on its back by the skin of the drop, its wings stuck to the
// surface, unable to lift the weight of water that wetting them puts on.
import { add, animateParts, ball, group, line, pi, plane } from '../render.js';
import { touch } from '../touch.js';
import { lens } from '../lens.js';
import { tell } from './kit-48-50.js';

const tan = 0xb0804a,
  eye = 0xb8201a,
  wing = 0xe8eef0;

// A vinegar fly, 2.5 mm, in the frame of its body: head to +x.
function fly(drinking) {
  // Thorax, abdomen with its dark bands, head, the red eyes.
  ball(0, 0.0009, 0, 0.0011, 0.0009, 0.0009, tan, 'white', 'petal');
  for (let k = 0; k < 4; k++)
    ball(
      -0.00072 - k * 0.00035,
      0.0008,
      0,
      0.0005,
      0.0008 - k * 0.0001,
      0.00085 - k * 0.0001,
      k % 2 ? 0x2a1a10 : tan,
      'white',
      'petal',
    );
  ball(0.00075, 0.0009, 0, 0.0005, 0.0006, 0.0008, tan, 'white', 'petal');
  for (const s of [-1, 1]) {
    ball(0.0008, 0.001, s * 0.00029, 0.00042, 0.00055, 0.00028, eye, 'white', 'petal');
    // Wings, folded flat over the back.
    group(0.00007, 0.00128, s * 0.00016, pi + s * 0.19, () => membrane(wing), 0.399, 0, 0.06);
  }
  group(0, 0, 0, 0, () => insectFeet(0x53321c, 0.73), 0.00095);
  if (drinking) line(0.00081, 0.00082, 0, 0.0014, 0.0001, 0, 0.00009, 0x7a5a3a, 'pole', 'white', 'petal');
}

export function vinegarFly() {
  const top = 0.9015,
    cx = 3.42,
    cz = -4.665;
  group(cx, top, cz, 0.3, () => {
    // The dried rim of the splash, crusted, and the flat drop within.
    for (let k = 0; k < 28; k++) {
      const a = (k / 28) * 2 * pi;
      plane(Math.cos(a) * 0.012, 0.0002, Math.sin(a) * 0.0095, 0.0029, 0.0008, 0xd8d2c0, 'white', -a + pi / 2, -pi / 2, 0, 'petal');
    }
    add('ball', 0, 0, 0, 0.022, 0.0036, 0.017, 0xd4e0e4, 'white', 0, 0, 0, 'dew');
    // The drinker, at the edge, its head to the liquid; it shifts on its
    // feet now and then.
    animateParts(
      -0.0115,
      0,
      0.002,
      (m, t) => {
        const q = Math.sin((t ?? performance.now() / 1000) * 0.7);
        m.makeRotationY(0.15 * Math.sign(q) * Math.min(1, Math.abs(q) * 3));
      },
      () => group(-0.0115, 0, 0.002, 0.1, () => fly(true)),
      2,
    );
    // The one held in the skin of the drop, on its back.
    group(0.003, 0.0026, -0.002, 2.1, () => group(0, 0.0009, 0, 0, () => fly(false), 1, 0, pi));
  });
  touch(cx - 0.008, top + 0.001, cz, 0.006, 0.06, 'Look at the flies', (audio, notify) => {
    notify('A splash of stop bath, which is weak acetic acid: vinegar. Vinegar flies find it. One drinks at the edge. The other walked in and the skin of the drop has it on its back, its wings stuck to the surface, too weak to lift the water that wets them.', 9000);
    tell('small-50-4-flies', 'The stop bath', 'Climbed Dee Ruiz’s darkroom bench at eight millimetres and watched a vinegar fly drink at a splash of stop bath.');
  }, () => lens.height < 0.02);
}
