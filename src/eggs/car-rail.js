import { stain } from '../assets/miniatures.js';
// In the travel lane outside 49, a pothole has opened down to the old
// paving: a few granite setts and a length of the grooved rail of the
// Hudson Street car line, closed in 1936 and paved over, its roll mark
// still on the head where the asphalt has gone. World frame, from street().
import { add, box, canvas, plane, pi } from '../render.js';
import { egg, every } from './kit.js';

const X = 6.32,
  Z = -12.6,
  road = -0.12;
export function carRail() {
  canvas('eggRail', 512, 40, (c, w, h) => {
    c.fillStyle = '#6f6a63';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#9a948b';
    c.font = 'bold 22px Georgia';
    c.textBaseline = 'middle';
    c.fillText('CAMBRIA  ·  1896  ·  91 LB  ·  N.Y.C. RY.  ·  ||||', 14, h / 2 + 1);
  });
  // The pothole: broken asphalt edge, darker bed, setts.
  stain(X, road + 0.001, Z, 0.538, 0.532, 0x292726, 0.3);
  for (let i = 0; i < 72; i++) {
    const a = i * 2.4,
      d = 0.461 + 0.068 * Math.sin(i * 17) + 0.033 * Math.cos(i * 11);
    add(
      'pebble',
      X + d * Math.cos(a),
      road + 0.001,
      Z + d * Math.sin(a),
      0.05 + 0.027 * Math.cos(i * 7),
      0.007,
      0.039,
      i % 3 ? 0x46413e : 0x5e5551,
      'stone',
      0,
      a,
      0,
      'petal',
    );
  }
  for (let k = 0; k < 7; k++) {
    const u = -0.3 + (k % 4) * 0.19,
      v = k < 4 ? -0.14 : 0.15;
    if (k % 4 === 2) continue;
    box(X + u, road + 0.002, Z + v, 0.17, 0.004, 0.11, [0x77736e, 0x86827b, 0x6c6863][k % 3], 'stone', 0.02 * k);
  }
  // The rail: a bright worn head and its groove, along the street.
  box(X + 0.05, road + 0.0026, Z, 0.055, 0.005, 0.86, 0x8d8a85, 'white', 0, 0, 0, 'alloy');
  box(X + 0.088, road + 0.0022, Z, 0.022, 0.004, 0.86, 0x1c1a18, 'white', 0, 0, 0, 'alloy');
  plane(X + 0.05, road + 0.0052, Z, 0.4, 0.03, 0xffffff, 'eggRail', pi / 2, -pi / 2, 0, 'alloy');
  every((s) => {
    if (s.h > 0.071 || Math.abs(s.feet - road) > 0.03) return;
    if (Math.abs(s.x - (X + 0.05)) < 0.04 && Math.abs(s.z - Z) < 0.42)
      egg('car-rail', 'The car line', 'Stood on the old car rail in the pothole outside 49.');
  });
}
