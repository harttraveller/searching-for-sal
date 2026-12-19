// Workings along both pavements, where the map of what answers was dead.
// The four corner signal poles (skyline.js) each carry a pedestrian push
// button, the city's kind: a yellow box, a steel disc, the printed plate
// above it. It clicks in and out. The walk signal does not change for it.
import { spring, loft } from '../assets/profiles.js';
import { add, ball, box, group, line, plane, ring } from '../render.js';
import { label } from '../block.js';
import { flicked, posed } from './kit.js';

const steel = 0x8d8f8a,
  yellow = 0xd59129;
function button(x, z, face) {
  group(x, 1.06, z, face, () => {
    box(0, 0.123, 0.112, 0.032, 0.183, 0.035, steel);
    for (const s of [-1, 1]) {
      line(0, 0.16 + 0.047 * s, 0.051, 0, 0.16 + 0.047 * s, 0.127, 0.008, steel);
      for (const t of [-1, 1]) ball(0.047 * t, 0.16 + 0.067 * s, 0.135, 0.007, 0.007, 0.004, steel);
    }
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
      {
        title: ['Press the button', 'Press it again'],
        reach: 2.8,
        time: 0.22,
        sound: 'button',
        kind: 'street-pose',
        hit: [0, -0.01, 0.14, 0.12, 0.2, 0.05],
      },
      (m, t) => m.makeTranslation(0, 0, -0.006 * Math.sin(t * Math.PI)),
      () => add('pole', 0, -0.03, 0.141, 0.045, 0.01, 0.045, 0xb9bbb5, 'white', Math.PI / 2, 0, 0, 'alloy'),
    );
  });
}
// A shop's door bell on its coil spring, screwed inside the door head on
// the latch side of the propped leaf: flicked, it swings and rings until
// the spring stills it. In the shop's own frame (block.js: local +z to the
// street), for the five shops whose leaf stands open.
const doors = [
  // [id, door x, set back, head height, hinge side]
  [0, 0, 0.23, 2.361, 1],
  [4, 0.22, 0.246, 2.341, 1],
  [5, 0.08, 0.134, 2.572, -1],
  [6, 0, 0.37, 2.627, -1],
  [7, -0.25, 0.328, 2.464, -1],
];
const brassBell = 0xc79a45;
function doorBell(x, y, z) {
  // The bracket out from the head, the spring, the bell under it.
  line(x, y, z, x, y - 0.012, z - 0.07, 0.006, 0x3b3328, 'pole', 'white', 'metal');
  flicked(
    x,
    y - 0.012,
    z - 0.07,
    {
      title: ['Flick the shop bell', 'Flick the bell again'],
      axis: 'x',
      amp: 0.55,
      swings: 5,
      time: 1.8,
      reach: 1.9,
      sound: 'bell',
      kind: 'street-flick',
      hit: [0, y - 0.1, z - 0.07, 0.12, 0.18, 0.12].map((v, k) => (k === 0 ? x : v)),
    },
    () => {
      add(spring('doorbellSpring', 6, 0.011, 0.0022, 0.066), x, y - 0.08, z - 0.07, 1, 1, 1, 0x6d6252);
      line(x, y - 0.009, z - 0.07, x, y - 0.154, z - 0.07, 0.0024, 0x57433b);
      add(
        loft('doorChime', [
          [0, 0.032],
          [0.002, 0.036],
          [0.006, 0.036],
          [0.013, 0.031],
          [0.038, 0.025],
          [0.051, 0.019],
          [0.059, 0.007],
          [0.067, 0.006],
          [0.067, 0],
          [0.053, 0],
          [0.042, 0.017],
          [0.01, 0.027],
          [0, 0.032],
        ]),
        x,
        y - 0.144,
        z - 0.07,
        1,
        1,
        1,
        brassBell,
      );
      ball(x, y - 0.155, z - 0.07, 0.016, 0.016, 0.016, 0x4a3d28, 'white', 'metal');
    },
  );
}
export function pavementAnswers() {
  for (const [id, door, back, head, s] of doors) {
    const left = id % 2 === 0,
      zc = 2 - (Math.floor(id / 2) - 1) * 10;
    group(left ? -4 : 15.35, 0, zc, left ? Math.PI / 2 : -Math.PI / 2, () => doorBell(door - 0.48 * s, head - 0.04, -back + 0.02));
  }
  // Poles at x 0.3 and 10.9; z -23.71 at Perry, 17.78 at Charles.
  for (const x of [0.3, 10.9]) {
    button(x, -23.71, 0);
    button(x, 17.78, Math.PI);
  }
}
