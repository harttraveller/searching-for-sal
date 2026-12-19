// The access door in the foot of the Brass & Bell sidewalk clock, on the
// shop side. Behind it: the winding square of the going train, the crank
// on its hook, an oil can, and the shop's card of windings tucked in the
// door's frame. Built in the clock's frame; the base is a 0.344 m cube
// centred at y 0.484, and the door is on its +x face.
import { box, pole, plane, add } from '../render.js';
import { swing, worked } from '../works.js';
import { paper, papers } from './papers.js';

export function clockDoor(paint, brass) {
  papers();
  const x = 0.1735,
    y = 0.49,
    w = 0.2,
    h = 0.27;
  // A projecting service hatch contains the full depth of the oil can.
  const face = x + 0.051;
  for (const s of [-1, 1]) {
    box(x + 0.024, y, 0.105 * s, 0.055, h + 0.026, 0.012, paint);
    box(x + 0.024, y + 0.141 * s, 0, 0.055, 0.012, 0.2, paint);
    pole(face, y + 0.096 * s, -0.1, 0.008, 0.045, brass, 'white', 'alloy');
  }
  // The cavity: a dark back, and what is kept in it.
  plane(x + 0.0008, y, 0, w - 0.012, h - 0.012, 0x14130f, 'white', Math.PI / 2, 0, 0, 'sign');
  box(x + 0.004, y + 0.03, 0, 0.01, 0.028, 0.028, 0x9a8650, 'white', 0, 0, 0, 'alloy');
  box(x + 0.008, y + 0.03, 0, 0.012, 0.011, 0.011, 0x6d5c34, 'white', 0, 0, 0, 'metal');
  // The crank on a hook, its handle worn bright.
  add('pole', x + 0.006, y - 0.045, 0.06, 0.008, 0.11, 0.008, 0x3c3a36, 'white', 0, 0, 0, 'metal');
  add('pole', x + 0.012, y - 0.1, 0.06, 0.012, 0.03, 0.012, 0xb79a5c, 'white', 0, 0, Math.PI / 2, 'alloy');
  box(x + 0.006, y + 0.012, 0.06, 0.01, 0.014, 0.014, 0x2a2824);
  // An oil can, the long spout.
  pole(x + 0.022, y - 0.103, -0.06, 0.019, 0.04, 0x8c6c3a, 'white', 'metal');
  add('pole', x + 0.022, y - 0.07, -0.05, 0.003, 0.05, 0.003, 0x8c6c3a, 'white', 0.3, 0, 0, 'metal');
  // The windings card, tucked behind the frame at the top.
  paper('tag', x + 0.0025, y + 0.088, -0.03, 0.1, 0.055, Math.PI / 2, 0, 0.04);
  let first = true;
  swing(
    face,
    y,
    -w / 2,
    1.85,
    {
      title: ['Open the little door', 'Shut the little door'],
      sound: 'cupboard',
      reach: 2.7,
      kind: 'cupboard',
      // The base's solid stands proud of the door: aim just outside it.
      hit: [0.226, y, 0, 0.02, h, w],
      then(open) {
        if (!open || !first) return;
        first = false;
        worked.listen?.('egg', {
          id: 'clock-winder',
          name: 'Winding day',
          line: 'Opened the foot of the sidewalk clock and found the crank and the card of the Mondays it was wound.',
        });
      },
    },
    () => {
      box(face, y, 0, 0.01, h, w, paint);
      box(face + 0.008, y + 0.02, w / 2 - 0.03, 0.008, 0.02, 0.02, brass, 'white', 0, 0, 0, 'alloy');
      for (const d of [-1, 1])
        add('nut', face + 0.006, y + d * 0.11, -w / 2 + 0.02, 0.012, 0.004, 0.012, brass, 'white', 0, 0, Math.PI / 2);
    },
  );
}
