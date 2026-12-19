import { loft } from '../assets/profiles.js';
import { label } from '../props.js';
// A bench and a litter basket on the west kerb in front of Lenox Books,
// where the two sidewalks had nothing to sit on. Someone feeds the pigeons
// from the bench: a bag of seed on the slats, husks under it. The basket
// is the Sanitation wire kind, nearly full; a visitor of 7 cm climbs its
// mesh and stands on what was thrown away.
import { add, box, group, line, plane, point, pole, ring, solid } from '../render.js';
import { handhold } from '../perches.js';
import { nook } from '../feats.js';

const iron = 0x22282a,
  slat = 0x7a5a3a;
export function benchAndBasket() {
  // The bench, its back to the road, facing the shop fronts.
  group(0.78, 0, -16.35, -Math.PI / 2, () => {
    const L = 1.52;
    // Solids stop under the seat line, so a small visitor can stand on it.
    solid(0, 0.233, 0.02, L, 0.466, 0.46);
    solid(0, 0.7, -0.22, L, 0.44, 0.06);
    for (const s of [-1, 0.999]) {
      const x = s * 0.66;
      // Cast end frames: a leg front and back, an arm.
      line(x, 0, 0.2, x, 0.44, 0.17, 0.035, iron, 'pole', 'white', 'metal');
      line(x, 0, -0.18, x, 0.44, -0.17, 0.035, iron, 'pole', 'white', 'metal');
      line(x, 0.44, -0.2, x, 0.88, -0.26, 0.03, iron, 'pole', 'white', 'metal');
      line(x, 0.62, 0.2, x, 0.62, -0.2, 0.028, iron, 'pole', 'white', 'metal');
      line(x, 0.44, 0.2, x, 0.62, 0.2, 0.028, iron, 'pole', 'white', 'metal');
      box(x, 0.44, 0, 0.04, 0.03, 0.42, iron, 'white', 0, 0, 0, 'metal');
    }
    for (let k = 0; k < 5; k++) box(0, 0.455, -0.16 + 0.08 * k, L, 0.026, 0.066, k % 2 ? slat : 0x80603e, 'wood');
    for (let k = 0; k < 4; k++) box(0, 0.56 + 0.09 * k, -0.2 - 0.016 * k, L, 0.07, 0.024, slat, 'wood', 0, -0.17);
    // The plaque on the back rail, and the seed: a brown bag, rolled down.
    const sack = loft(
      'seedPacket',
      [
        [0, 0],
        [0, 0.05, 0.039],
        [0.009, 0.059, 0.042],
        [0.049, 0.057, 0.039],
        [0.068, 0.049, 0.019, 0.003],
        [0.076, 0.052, 0.007, 0.007],
        [0.08, 0, 0, 0.008],
      ],
      12,
    );
    group(0.36, 0.468, 0.136, 0.2, () => {
      add(sack, 0, 0, 0, 1, 1, 1, 0xc89756);
      line(-0.056, 0.074, 0.009, 0.056, 0.074, 0.009, 0.007, 0x9b6738);
      plane(
        0,
        0.032,
        0.041,
        0.057,
        0.027,
        0xffffff,
        label('seedMix', 'MILLET', '#eddcb4', '#394535', 'Georgia', 2.6),
        0,
        0,
        0,
        'sign',
      );
    });
    for (let k = 0; k < 9; k++)
      add(
        'pebble',
        0.31 + 0.013 * k,
        0.471,
        0.09 + 0.01 * Math.sin(k * 3),
        0.006,
        0.003,
        0.004,
        0xc9b07a,
        'white',
        k,
        k,
      );
    // Under it, husks and a few whole seeds spilled through the slats.
    for (let k = 0; k < 46; k++) {
      const a = k * 2.399,
        r = 0.02 + 0.011 * Math.sqrt(k);
      add(
        'pebble',
        0.3 + r * Math.cos(a),
        0.0015,
        0.12 + r * Math.sin(a),
        0.007,
        0.0025,
        0.004,
        k % 5 ? 0x3b352c : 0xd7c49a,
        'white',
        a,
        k,
      );
    }
    // A 7 cm visitor can climb onto the seat.
    handhold('bench', point(0, 0, 0), point(1, 0, 0), 1.4, 0.4, 0.468, false, -0.3, 0.02);
  });
  // The litter basket.
  group(0.74, 0, -17.6, -Math.PI / 2, () => {
    const r = 0.29,
      h = 0.82,
      green = 0x2f4a3b;
    pole(0, 0.012, 0, r + 0.002, 0.024, green, 'white', 'metal');
    for (const y of [0.06, 0.3, 0.55, h - 0.01])
      ring(0, y, 0, r, y > 0.7 ? 0.012 : 0.006, green, Math.PI / 2, 0, 'metal');
    for (let k = 0; k < 28; k++) {
      const a = (k / 28) * 2 * Math.PI;
      box(r * Math.sin(a), h / 2, r * Math.cos(a), 0.006, h - 0.02, 0.006, green, 'white', a, 0, 0, 'metal');
    }
    // The fill, nearly to the rim: a bag liner, a cup, a paper, a box.
    const top = 0.72;
    solid(0, top / 2 - 0.0005, 0, 2 * r + 0.02, top - 0.001, 2 * r + 0.02);
    pole(0, top / 2, 0, r - 0.023, top, 0x2c312c);
    const cup = loft('wasteCup', [
      [0, 0.043],
      [0.101, 0.06],
      [0.103, 0.059],
      [0.103, 0.056],
      [0.003, 0.04],
      [0.003, 0],
    ]);
    add(cup, -0.12, top, -0.06, 1, 1, 1, 0xeee8dc);
    const sleeve = loft('wasteSleeve', [
      [0.03, 0.05],
      [0.07, 0.056],
    ]);
    add(sleeve, -0.12, top, -0.06, 1, 1, 1, 0x8a5a36);
    plane(0.05, top + 0.006, -0.12, 0.2, 0.25, 0xffffff, 'edition0', 0.6, -Math.PI / 2 + 0.08, 0.05, 'paper');
    box(0.11, top + 0.012, 0.0, 0.2, 0.022, 0.2, 0xb9925d, 'white', -0.3, 0.1, 0.05);
    handhold('litter basket', point(0, 0, 0), point(1, 0, 0), 2 * r - 0.04, 2 * r - 0.04, top, true, 0, 0.03);
    const a = point(-0.25, 0.6, -0.25),
      b = point(0.25, 0.9, 0.25);
    nook(
      'litter-top',
      'On the rubbish',
      'Climbed the wire litter basket on Hudson at 7 cm and stood on what was thrown away.',
      [a.x, a.y, a.z, b.x, b.y, b.z],
      {
        size: 0.071,
      },
    );
  });
}
