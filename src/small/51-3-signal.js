// 51 Hudson, third floor, Dario Cole's room: by the party wall, where the
// pipe chase comes up beside the skirting from Stop 8, the short lease
// keep a signal for the hand carriers on the risers: their lamp behind a
// flag of two colour filters on a bent pin, red for the gauge under four
// pounds (carry by hand), blue for the tubes running. The filters are
// offcuts from Dario's bin of theatre gels, numbers still on the margin.
// The flag turns on its pin; the light on the boards turns with it.
import { ball, box, group, pi, plane, pole } from '../render.js';
import { mover } from '../works.js';
import { cell, found, lamp, mouth, note, slip, tag, thread, worn } from './kit-49-51.js';

note(
  'p51signal',
  'okafor lampman',
  'SIGNAL · 51 – 3F chase|red: gauge under 4 lb,|carry by hand|blue: tubes running|turn at the whistle only|gel from Mr Cole’s bin, 27 & 80|Okafor',
  0.72,
  22,
);
cell('p51gel', 3, (c, w, h) => {
  c.font = `bold ${Math.round(h * 0.6)}px Arial`;
  c.fillText('ROSCOLUX 27  MEDIUM RED', 8, h * 0.72);
});
// Dario's room: the party wall's face at u 4.785.
export const signalAt = [4.695, -3.1];

export function signal() {
  const [x, z] = signalAt;
  lamp(x, 0, z);
  // The flag: a hairpin bent into a frame either side of the lamp, a
  // square of red gel in front (toward the room, -u), blue behind.
  const flag = (front, col, deep) => {
    const s = front ? -1 : 1;
    plane(x + s * 0.022, 0.03, z, 0.032, 0.036, col, 'white', pi / 2, 0, 0, 'glass');
    for (const dz of [-0.016, 0.016]) pole(x + s * 0.022, 0.03, z + dz, 0.0004, 0.037, 0x2a2a2c, 'white', 'alloy');
    for (const h of [0.0115, 0.0483])
      box(x + s * 0.022, h, z, 0.001, 0.001, 0.033, 0x37312b, 'white', 0, 0, 0, 'alloy');
    for (const t of [-1, 1])
      box(x + s * 0.022, 0.006, z + t * 0.016, 0.001, 0.012, 0.001, 0x37312b, 'white', 0, 0, 0, 'alloy');
    box(x + s * 0.011, 0.0482, z, 0.022, 0.0008, 0.0008, 0x2a2a2c, 'white', 0, 0, 0, 'alloy');
    // Its colour thrown on the boards beyond it.
    plane(
      x + s * (0.022 + deep / 2),
      0.0012,
      z,
      deep,
      0.11,
      front ? 0x701410 : 0x102a78,
      'white',
      0,
      -pi / 2,
      0,
      'warmpool',
    );
  };
  mover(
    x,
    0,
    z,
    (m, s) => m.makeRotationY(s * pi),
    {
      title: ['Turn the flag to blue', 'Turn the flag to red'],
      sound: 'metal',
      time: 0.7,
      reach: 0.4,
      kind: 'signal',
    },
    () => {
      flag(true, 0xe8202a, 0.16);
      flag(false, 0x2a5aff, 0.16);
      // The gel's margin, with its number.
      tag('p51gel', x - 0.0235, 0.0135, z, 0.03, -pi / 2);
    },
  );
  // The pivot: a pin driven into a cork from a wine bottle.
  pole(x, 0.054, z, 0.0005, 0.012, 0x2a2a2c, 'white', 'alloy');
  // The card, and the whistle: a split goose quill tied to the pipe.
  slip('p51signal', 4.78, 0.045, z + 0.07, 0.045, 0xefe6d0, -pi / 2, -0.04);
  mouth(4.78, z - 0.09, 0.034, 0.03, -pi / 2);
  group(4.765, 0.05, z - 0.09, 0, () => {
    pole(0, 0, 0, 0.0016, 0.04, 0xe8e0c8, 'white', 'porcelain');
    ball(0, 0.021, 0, 0.002, 0.002, 0.002, 0x5a4a3a, 'white', 'porcelain');
  });
  thread(4.765, 0.03, z - 0.09, 4.765, 0.001, z - 0.09, 0x9a2a24, 0.0003);
  worn(4.715, z - 0.1, 4.715, z - 0.32);
  found(
    x - 0.04,
    0,
    z,
    0.2,
    0.071,
    'small-51-3-signal',
    'The signal',
    'Found the short lease’s signal lamp in Dario Cole’s room, a flag of red and blue theatre gel to tell the carriers on the risers whether the tubes are running.',
  );
}
