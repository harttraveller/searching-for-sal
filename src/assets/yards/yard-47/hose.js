import { pipe } from '../../profiles.js';
import { vessel, stain } from '../../miniatures.js';
import { add, box, ball, pole, plane, line, ring, group, pi, point } from '../../../render.js';
import { blade } from '../../../vines.js';
import { touch } from '../../../touch.js';
import { worked } from '../../../works.js';
import { puddle, spin } from '../../../yards/yard-ground.js';

// The tap by the bin bay, the green hose off it in loose loops across the
// flags, and the brass nozzle lying where it was put down, dripping.
export function hose() {
  const X = 2.78,
    Z = -11.09;
  box(X, 0.6, Z - 0.02, 0.05, 0.05, 0.04, 0xb08a4a, 'white', 0, 0, 0, 'metal');
  line(X, 0.6, Z - 0.04, X, 0.58, Z - 0.12, 0.022, 0xb08a4a, 'pole', 'white', 'metal');
  pole(X, 0.642, Z - 0.03, 0.009, 0.045, 0xa88549, 'white', 'metal');
  pole(X, 0.555, Z - 0.12, 0.017, 0.047, 0xb08a4a, 'white', 'metal');
  line(X, 0.32, Z, X, 0.32, Z - 0.25, 0.09, 0x4b5241, 'pole', 'white', 'metal');
  add(
    pipe(
      'hoseInlet',
      [
        [0, 0.54, -0.12],
        [0, 0.49, -0.12],
        [0.08, 0.42, -0.125],
        [0.1, 0.32, -0.13],
      ],
      0.011,
    ),
    X,
    0,
    Z,
    1,
    1,
    1,
    0x27442c,
    'white',
    0,
    0,
    0,
    'vinyl',
  );
  let on = false;
  const handle = spin(
    X,
    0.645,
    Z - 0.03,
    (m) => {
      m.makeRotationY(on ? -pi / 2 : 0);
      return true;
    },
    () => box(0, 0.017, 0, 0.07, 0.01, 0.014, 0x2a5a8a, 'white'),
  );
  // A reel of hose on the wall below the tap, the rest run out.
  group(X, 0.32, Z - 0.1, 0, () => {
    for (let k = 0; k < 6; k++) ring(0, 0, -0.03 - k * 0.022, 0.1, 0.011, 0x27442c, 0, 0, 'vinyl');
  });
  const path = [
    [X + 0.095, 0.32, Z - 0.24],
    [X + 0.069, 0.232, Z - 0.24],
    [X, 0.12, Z - 0.26],
    [X - 0.1, 0.01, Z - 0.5],
    [X - 0.5, 0.01, Z - 1.3],
    [X - 0.2, 0.01, Z - 2.1],
    [X - 0.9, 0.01, Z - 2.6],
    [X - 1.6, 0.01, Z - 2.4],
    [X - 1.9, 0.01, Z - 3.1],
    [X - 1.4, 0.01, Z - 3.7],
  ];
  add(
    pipe(
      'gardenHose',
      path.map(([x, y, z]) => [x - X, y, z - Z]),
      0.011,
      106,
    ),
    X,
    0,
    Z,
    1,
    1,
    1,
    0x27442c,
    'white',
    0,
    0,
    0,
    'vinyl',
  );
  const [nx, , nz] = path[path.length - 1];
  group(nx, 0.015, nz, -0.69, () => {
    vessel(0, 0, 0, 0.015, 0.16, 0xc79a4a, 'sleeve', 'metal', 'white', -pi / 2);
    for (const z of [-0.013, -0.022, -0.031, -0.14]) ring(0, 0, z, 0.015, 0.002, 0x967034, 0, 0, 'metal');
    stain(0.04, -0.013, -0.32, 0.18, 0.13, 0x7f9095, 0.3, 'dew');
    blade(0.1, -0.009, -0.35, 0.04, 0.03, 0.8, -1.45, 0x6a7a2a);
    // Water from the nozzle when the tap is on, a drip when it is shut.
    const run = spin(
      0,
      0,
      -0.16,
      (m, t) => {
        m.makeTranslation(0, on ? 0 : -1.5, 0);
        return true;
      },
      () => {
        line(0, 0, 0, 0.0, -0.009, -0.12, 0.012, 0xb9cdd2, 'pole', 'white', 'dew');
        plane(0.04, -0.0095, -0.16, 0.12, 0.3, 0xa9bcc2, 'white', 0.3, -pi / 2, 0, 'dew');
      },
    );
    const drip = spin(
      0,
      -0.004,
      -0.162,
      (m, t) => {
        const p = (t % 1.7) / 1.7,
          swell = 0.2 + 0.8 * Math.min(1, p * 1.3);
        m.makeScale(swell, swell, swell);
        if (on) m.setPosition(0, -1.5, 0);
        return false;
      },
      () => ball(0, -0.002, 0, 0.007, 0.008, 0.007, 0xc9dade, 'white', 'dew'),
      6,
    );
    const at = point(0, 0.05, -0.2);
    // Kept for the tap's own touch below.
    hose.parts = { run, drip, at };
  });
  touch(
    X,
    0.62,
    Z - 0.06,
    0.06,
    1.7,
    () => (on ? 'Turn off the tap' : 'Turn on the tap'),
    (audio) => {
      on = !on;
      handle.asleep = false;
      hose.parts.run.asleep = false;
      audio.hand('metal', on);
      const p = hose.parts.at;
      audio.fixture('tap', on, [p.x, p.y, p.z]);
      worked.listen?.('tap', { id: 'yard-47' });
    },
  );
}
