// Workings along both pavements, where the map of what answers was dead.
// The four corner signal poles (skyline.js) each carry a pedestrian push
// button, the city's kind: a yellow box, a steel disc, the printed plate
// above it. It clicks in and out. The walk signal does not change for it.
import { add, box, group, plane } from '../render.js';
import { label } from '../block.js';
import { posed } from './kit.js';

const steel = 0x8d8f8a,
  yellow = 0xd59129;
function button(x, z, face) {
  group(x, 1.06, z, face, () => {
    // Clamped round the pole, its face toward the crossing's pavement.
    box(0, 0, 0.1, 0.1, 0.17, 0.065, yellow, 'white', 0, 0, 0, 'metal');
    box(0, 0, 0.074, 0.11, 0.05, 0.03, steel, 'white', 0, 0, 0, 'metal');
    add('pole', 0, -0.03, 0.135, 0.06, 0.008, 0.06, 0x5e605b, 'white', Math.PI / 2, 0, 0, 'metal');
    plane(
      0,
      0.16,
      0.134,
      0.1,
      0.14,
      0xffffff,
      label('crossPlate', 'TO CROSS|PUSH BUTTON|WAIT FOR|WALK SIGNAL', '#f1efe6', '#1e1f1c', 'Arial', 0.72),
      0,
      0,
      0,
      'sign',
    );
    box(0, 0.16, 0.13, 0.108, 0.148, 0.006, yellow, 'white', 0, 0, 0, 'metal');
    posed(
      0,
      -0.03,
      0.14,
      { title: ['Press the button', 'Press it again'], reach: 2.8, time: 0.22, sound: 'button', kind: 'street-pose', hit: [0, -0.01, 0.14, 0.12, 0.2, 0.05] },
      (m, t) => m.makeTranslation(0, 0, -0.006 * Math.sin(t * Math.PI)),
      () => add('pole', 0, -0.03, 0.141, 0.045, 0.01, 0.045, 0xb9bbb5, 'white', Math.PI / 2, 0, 0, 'alloy'),
    );
  });
}
export function pavementAnswers() {
  // Poles at x 0.3 and 10.9; z -23.71 at Perry, 17.78 at Charles.
  for (const x of [0.3, 10.9]) {
    button(x, -23.71, 0);
    button(x, 17.78, Math.PI);
  }
}
