// The commons on three floors, at 8 mm: something alive in a drift of
// dust, drawn at its true size and going about its business. Each is told
// once, when a visitor at 8 mm comes within a few centimetres of it.
import { add, ball, line, animateParts, group, pi } from '../render.js';
import { egg, every, at } from '../eggs/kit.js';

const { sin, cos, hypot } = Math;
// A creature that walks a small closed path round (x, z): 'reach' metres
// across, one lap in 'lap' seconds of the block's clock, pausing as it goes.
function walker(x, z, reach, lap, phase, build) {
  animateParts(
    x,
    0,
    z,
    (m, t) => {
      const s = (t / lap + phase) * 2 * pi;
      // Stop and go: a real walker pauses to feel ahead.
      const go = s + 0.6 * sin(s * 3);
      const px = reach * 0.5 * sin(go),
        pz = reach * 0.35 * sin(go * 2);
      const heading = Math.atan2(reach * 0.5 * cos(go), reach * 0.7 * cos(go * 2));
      m.makeRotationY(heading);
      m.setPosition(px, 0, pz);
    },
    () => group(x, 0, z, 0, build),
    0.5,
  );
}
function legs(n, len, r, c, spread = 1) {
  for (let k = 0; k < n; k++) {
    const side = k % 2 ? 1 : -1,
      row = Math.floor(k / 2) - (n / 2 - 1) / 2;
    const z0 = row * len * 0.45 * spread;
    const hip = [side * len * 0.15, len * 0.35, z0],
      knee = [side * len * 0.47, len * (0.46 + 0.09 * cos(k)), z0 + row * len * 0.12],
      foot = [side * len * 0.71, len * 0.056, z0 + row * len * 0.25];
    line(...hip, ...knee, r, c, 'twig', 'white', 'petal');
    line(...knee, ...foot, r * 0.75, c, 'twig', 'white', 'petal');
    line(...foot, side * len * 0.81, len * 0.027, foot[2] + row * len * 0.04, r * 0.43, c, 'twig', 'white', 'petal');
  }
}
const kinds = {
  // Dust mites in the felt: a third of a millimetre, eight legs, a pale
  // bag of a body with fine hairs, eating the skin that falls with the dust.
  mites(x, z, r) {
    for (let k = 0; k < 5; k++) {
      const a = k * 1.3,
        d = 0.004 + k * 0.0016;
      walker(x + cos(a) * d, z + sin(a) * d, 0.003, 70 + k * 9, k * 0.21, () => {
        ball(0, 0.00012, 0, 0.0002, 0.00016, 0.0003, 0xe8dcc4, 'white', 'petal');
        legs(8, 0.00026, 0.000015, 0xd8ccb4);
      });
    }
  },
  // A carpet beetle's larva under the edge of the rug: four millimetres,
  // banded brown, a brush of long hairs at its tail, eating the wool.
  larva(x, z) {
    walker(x, z, 0.012, 160, 0.1, () => {
      for (let k = 0; k < 9; k++) {
        const c = k % 2 ? 0x6a4428 : 0x8a5a34;
        ball(0, 0.0006, -0.0018 + k * 0.00045, 0.0012 - abs(k - 4) * 0.00008, 0.0009, 0.0006, c, 'white', 'fur');
      }
      for (let k = 0; k < 10; k++) {
        const a = -0.7 + k * 0.15;
        line(0, 0.0007, -0.0019, sin(a) * 0.0016, 0.0012 + 0.0004 * cos(k), -0.0019 - cos(a) * 0.0022, 0.00003, 0xc89a6a, 'twig', 'white', 'fur');
      }
      legs(6, 0.0007, 0.00004, 0x8a6a4a, 0.5);
    });
  },
  // A booklouse from the shelves: a millimetre long, soft and pale, a big
  // head; it lives on the mould in the paste of old bindings.
  louse(x, z) {
    for (let k = 0; k < 2; k++)
      walker(x + k * 0.006, z - k * 0.004, 0.01, 40 + k * 17, k * 0.4, () => {
        ball(0, 0.00028, -0.0002, 0.00045, 0.0003, 0.0007, 0xe6dcc6, 'white', 'petal');
        ball(0, 0.0003, 0.00042, 0.00038, 0.00032, 0.00034, 0xd8c8a8, 'white', 'petal');
        for (const s of [-1, 1]) line(s * 0.0001, 0.00035, 0.0006, s * 0.0005, 0.0004, 0.0012, 0.00001, 0xc8b898, 'twig', 'white', 'petal');
        legs(6, 0.0004, 0.00002, 0xd8ccb4);
      });
  },
};
const abs = Math.abs;
const names = {
  mites: ['dust-mites', 'In the felt', 'Watched dust mites feeding in the dust under a bed at 44.'],
  larva: ['carpet-beetle', 'Under the edge', 'Found a carpet beetle larva working its way along the dust at 45.'],
  louse: ['booklouse', 'Off the shelves', 'Followed two booklice across the dust in the chess players’ flat at 50.'],
};
export function commons(kind, drifts, { r }) {
  const where = drifts[0];
  if (!where || !kinds[kind]) return;
  const [x, z] = [where[0] + 0.02, where[1] + 0.015];
  kinds[kind](x, z, r);
  const [X, Y, Z] = at(x, 0, z);
  const [id, name, line] = names[kind];
  every((s) => {
    if (s.h > 0.012 || Math.abs(s.feet - Y) > 0.03) return;
    if (hypot(s.x - X, s.z - Z) < 0.045) egg('floors-' + id, name, line);
  });
}
