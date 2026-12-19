import { add, box, group, line, pi, ring } from '../../../render.js';
import { eased } from '../../../edges.js';
import { mover } from '../../../works.js';

const steel = 0xc3cac9,
  rubber = 0x24262b;

export function wheel(x, y, z, r, col = rubber, along = 'z') {
  group(
    x,
    y,
    z,
    along === 'z' ? pi / 2 : 0,
    () => {
      ring(0, 0, 0, 0.84, 0.16, col);
      ring(0, 0, 0, 0.68, 0.06, steel);
      for (let k = 0; k < 6; k++) {
        const a = (k * pi) / 3;
        line(0, 0, 0, 0.68 * Math.sin(a), 0.68 * Math.cos(a), 0, 0.053, steel);
      }
      line(0, 0, -0.24, 0, 0, 0.24, 0.21, steel);
      line(0, 0, -0.39, 0, 0, 0.39, 0.104, rubber);
    },
    r,
  );
}

export function scooter(col, spin = false) {
  eased(0, 0.068, 0.403, 0.099, 0.022, 0.393, col, 0, 0, 0, 'porcelain');
  eased(0, 0.08, 0.403, 0.084, 0.004, 0.36, rubber);
  for (const s of [-1, 1]) {
    box(s * 0.033, 0.0823, 0.403, 0.003, 0.001, 0.342, steel);
    line(s * 0.014, 0.05, 0.66, s * 0.028, 0.069, 0.58, 0.008, col);
    line(s * 0.014, 0.05, 0.14, s * 0.014, 0.114, 0.132, 0.007, col);
    line(s * 0.014, 0.114, 0.132, 0, 0.124, 0.131, 0.008, col);
    line(s * 0.092, 0.78, 0.06, s * 0.17, 0.78, 0.06, 0.016, rubber);
    for (let k = 0; k < 6; k++) ring(s * (0.1 + k * 0.012), 0.78, 0.06, 0.016, 0.0015, col, 0, pi / 2);
  }
  for (let j = 0; j < 8; j++) {
    const a = j * 0.22 - 0.84;
    box(0, 0.05 + Math.cos(a) * 0.058, 0.66 + Math.sin(a) * 0.058, 0.029, 0.006, 0.014, steel, 'white', 0, a);
  }
  line(0, 0.067, 0.239, 0, 0.146, 0.129, 0.018, col);
  line(-0.045, 0.081, 0.217, 0.045, 0.081, 0.217, 0.013, steel);
  line(0, 0.117, 0.132, 0, 0.78, 0.06, 0.012, steel);
  line(0, 0.119, 0.132, 0, 0.431, 0.098, 0.017, col);
  line(0, 0.415, 0.1, 0, 0.446, 0.096, 0.021, rubber);
  line(-0.159, 0.78, 0.06, 0.159, 0.78, 0.06, 0.012, steel);
  line(0, 0.755, 0.063, 0, 0.79, 0.059, 0.018, col);
  line(0.033, 0.061, 0.47, 0.092, 0.004, 0.49, 0.005, steel);
  wheel(0, 0.05, 0.66, 0.05);
  const front = () => wheel(0, 0.05, 0.14, 0.05);
  if (spin)
    mover(
      0,
      0.05,
      0.14,
      (m, s) => m.makeRotationX(s * pi * 6),
      { title: ['Spin the wheel', 'Spin the wheel'], sound: 'drawer', time: 1.4, kind: 'thing', reach: 1.3 },
      front,
    );
  else front();
}
