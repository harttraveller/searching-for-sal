import { cutout, disc } from '../assets/miniatures.js';
// 50 Hudson, second floor, Artie North's: behind the radiator under the
// window, in the warm slot between its ribs and the wall, the short lease
// dry and press the paper they take from his basket. They cut the margins
// off his spoiled pages, damp the strips, hang them over a thread between
// two pencil stubs to dry in the heat, and press them flat under a nut off
// a bed frame. Margin is all they take; on the strip at the top of the
// press the scissors have caught the first letters of each typed line.
// One strip, blown up, hangs over the top rib into the room.
import { add, ball, box, group, line, pi, plane, pole } from '../render.js';
import { slide } from '../works.js';
import { touch } from '../touch.js';
import { lens } from '../lens.js';
import { typed } from '../handwriting.js';
import { baysFor } from '../addresses.js';
import { cell, found, hoop, note, pool, seam, slip, tag, thimble, thread } from './kit-48-50.js';

const margin = 0xf2ecdc;

note(
  'p50margin',
  'o pell sec',
  'MARGIN · 50 – 2F (Mr North)|from the basket only, by leave|Oct.: 25 sheets, 4 strips a sheet|Minutes (Sec.) .......... 60|Lending shelf, binding ... 24|In hand ................... 16|O. Pell, Sec.',
  0.7,
  22,
);
cell('p50strip', 0.62, (c, w, h) => {
  c.font = typed(19);
  const lines = ['SEVEN    THE LO', '', 'At four-thirty th', 'crossed Hudson l', 'curtain. Sal lef', 'at $4.80 and got', 'on the corner of', 'had nobody in th'];
  lines.forEach((t, i) => c.fillText(t, w * 0.52, 30 + i * 27));
});

export function behindRadiator() {
  // The radiator stands under the second window from the west wall, its
  // ribs from z -0.382 to -0.250; the wall's face is at -0.131.
  const rx = baysFor(6, 1)[1],
    z = -0.19;
  // The line and the strips drying on it.
  for (const x of [rx - 0.25, rx + 0.05]) {
    ball(x, 0.004, z, 0.012, 0.008, 0.012, 0x9a8f7c, 'white', 'petal');
    add('pole', x, 0.03, z, 0.007, 0.055, 0.007, 0xd9a441, 'white', 0, 0, 0, 'petal');
    add('cap', x, 0.061, z, 0.007, 0.008, 0.007, 0x3a2a1a, 'white', 0, 0, 0, 'petal');
  }
  thread(rx - 0.25, 0.052, z, rx + 0.05, 0.05, z, 0xd8ceb8, 0.0003);
  for (let k = 0; k < 6; k++) {
    const x = rx - 0.22 + k * 0.045;
    for (const s of [-1, 1])
      plane(x, 0.036, z + s * 0.0012, 0.024, 0.032, margin, 'white', k % 2 ? 0.7 : -0.6, s * 0.05, 0, 'petal');
  }
  // The press: cut strips stacked square, the nut on top. The nut lifts.
  const px = rx + 0.16;
  for (let k = 0; k < 9; k++)
    box(
      px,
      0.0004 + k * 0.0007,
      z - 0.004,
      0.024,
      0.0006,
      0.044,
      k % 3 ? margin : 0xece4d0,
      'white',
      0.02 * (k % 2),
      0,
      0,
      'petal',
    );
  tag('p50strip', px, 0.0068, z - 0.004, 0.022, pi / 2, -pi / 2);
  slide(
    px,
    0.0065,
    z - 0.004,
    [0, 0.03, 0],
    { title: ['Lift the weight', 'Set the weight down'], sound: 'metal', reach: 0.6, time: 0.5, kind: 'press' },
    () => {
      add(
        cutout('pressNut', disc(16, 6), 16, [[0, 0, 9.4]]),
        px,
        0.0065,
        z - 0.004,
        0.001,
        0.001,
        0.001,
        0x585957,
        'white',
        0,
        0,
        0,
        'alloy',
      );
      for (let k = 0; k < 7; k++) hoop(px, 0.008 + k * 0.00215, z - 0.004, 0.0095, 0x4d4e52, pi / 2, 0, 'alloy');
    },
  );
  // The count, propped on the wall.
  slip('p50margin', rx - 0.06, 0.027, -0.1335, 0.036, 0xeee6d2, 0, -0.06);
  touch(
    rx - 0.06,
    0.027,
    -0.135,
    0.02,
    0.2,
    'Read the card',
    (audio, notify) => {
      notify(
        'MARGIN · 50 – 2F (Mr North), from the basket only, by leave. Oct.: 25 sheets, 4 strips a sheet. Minutes (Sec.) 60. Lending shelf, binding 24. In hand 16. O. Pell, Sec.',
        8000,
      );
    },
    () => lens.height < 0.1,
  );
  // Their lamp, at the dark end by the valve.
  thimble(rx - 0.32, 0, -0.17);
  pool(rx - 0.25, -0.19, 0.12);
  // The light out of the open end, and the strip on the top rib.
  seam(rx + 0.44, -0.19, 0.1, pi / 2, 0.08);
  // A second lamp at the open end, a porch light for the way in.
  thimble(rx + 0.41, 0, -0.17, 0.9);
  pool(rx + 0.48, -0.2, 0.07, 0xffa850);
  group(rx - 0.08, 0.405, -0.316, 0, () => {
    plane(0, 0.0015, 0, 0.026, 0.12, margin, 'white', 0, -pi / 2, 0, 'petal');
    plane(0, -0.022, 0.06, 0.026, 0.045, margin, 'white', 0, -0.15, 0, 'petal');
    plane(0, -0.018, -0.06, 0.026, 0.04, margin, 'white', pi, 0.2, 0, 'petal');
  });
  found(
    rx - 0.08,
    0,
    z,
    0.2,
    0.071,
    'small-50-2-margins',
    'Behind the radiator',
    'Went in behind Artie North’s radiator at seven centimetres, where the short lease dry and press the margins of his spoiled pages.',
  );
}
