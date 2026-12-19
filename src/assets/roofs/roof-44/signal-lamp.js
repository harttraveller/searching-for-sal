import { ball, box, group, line, ring, pi } from '../../../render.js';
import { swing } from '../../../works.js';
import { egg } from '../../../eggs/kit.js';
import { cell, slip } from '../../../roofs/kit.js';

export function signalLamp() {
  // The short lease's lamp 2, on the front coping, shown to 45.
  const x = -1.5,
    y = 0.792,
    z = -0.13;
  group(x, y, z, 0, () => {
    // A sardine tin on its side, its key still curled on the strip.
    box(0, 0.0125, 0, 0.075, 0.025, 0.045, 0xc9c6bb, 'white', 0, 0, 0, 'metal');
    box(0, 0.025, 0.002, 0.07, 0.002, 0.04, 0x9b958a, 'white', 0, 0, 0, 'metal');
    ball(0, 0.012, 0.024, 0.009, 0.012, 0.009, 0xffe0a0, 'white', 'glow');
    ball(0, 0.012, 0.022, 0.016, 0.02, 0.014, 0xe8eef0, 'white', 'glass');
    ring(0, 0.012, 0.026, 0.011, 0.002, 0xc39049, 0, 0, 'metal');
    for (const s of [-1, 1]) {
      box(0.024 * s, 0.012, 0.023, 0.017, 0.015, 0.002, 0x5f5b52, 'white', 0, 0, 0, 'metal');
      for (let j = -1; j < 2; j++)
        box(0.024 * s, 0.012 + j * 0.004, 0.024, 0.016, 0.002, 0.002, 0xada797, 'white', 0, 0, 0, 'metal');
    }
    line(0.065, 0.048, -0.004, 0.024, 0.022, -0.008, 0.0008, 0x17161a);
    // The cell it runs on, in its strap.
    box(0.058, 0.024, -0.004, 0.026, 0.048, 0.017, 0x23211f);
    box(0.058, 0.05, -0.004, 0.02, 0.005, 0.012, 0xb0aca0, 'white', 0, 0, 0, 'metal');
    line(0.05, 0.05, -0.004, 0.02, 0.02, 0.0, 0.0008, 0xb7442a);
    // Its lamp book, under a pebble.
    slip('w44lamp', -0.07, 0.001, -0.02, 0.05, 0xe7dcc2, 0.2, -pi / 2);
    ball(-0.07, 0.006, -0.035, 0.014, 0.01, 0.012, 0x77706a, 'stone');
  });
  // The shutter, a flap of tin hinged above the bulb; the cord runs from it
  // over the inner edge of the coping and down to a key ring on the tar.
  let first = true;
  swing(
    x,
    y + 0.028,
    z + 0.03,
    -1.2,
    {
      axis: 'x',
      title: ['Pull the cord', 'Let the cord go'],
      sound: 'metal',
      kind: 'thing',
      time: 0.18,
      reach: 1.7,
      hit: [x, 0.03, -0.272, 0.05, 0.06, 0.03],
      then: (open) => {
        if (open && first) {
          first = false;
          egg(
            'roof-44-lamp',
            'Lamp two',
            'Pulled the cord of the short lease’s signal lamp on the front coping of 44.',
          );
        }
      },
    },
    () => box(x, y + 0.012, z + 0.033, 0.05, 0.03, 0.002, 0xa8a398, 'white', 0, 0, 0, 'metal'),
  );
  line(x, y + 0.03, z + 0.02, x, y + 0.004, -0.262, 0.0007, 0xcfc4a8);
  line(x, y + 0.004, -0.262, x, 0.04, -0.252, 0.0007, 0xcfc4a8);
  ring(x, 0.026, -0.258, 0.014, 0.0016, 0xb9b6ad, 0, 0, 'metal');
}
