import { add, pole, solid, group, pi } from '../../render.js';

// The base of each rebound post is bolted to the painted hatching.
// A few have taken a hit, their collars following the bent stalk.
export function delineators() {
  for (const [z, lean] of [
    [-20.3, 0.019],
    [-16.47, 0.173],
    [-11.849, -0.025],
    [-7.63, 0.037],
    [-1.255, -0.091],
    [2.389, 0.02],
    [5.89, null],
    [9.263, 0.017],
    [15.386, 0.037],
  ]) {
    group(3.084, -0.12, z, 0, () => {
      pole(0, 0.016, 0, 0.144, 0.032, 0x312f2e);
      pole(0, 0.04, 0, 0.079, 0.045, 0x857e6f);
      for (let j = 0; j < 3; j++) {
        const a = (j * pi) / 1.5;
        add(
          'nut',
          0.111 * Math.cos(a),
          0.038,
          0.111 * Math.sin(a),
          0.022,
          0.012,
          0.022,
          0xa69d8e,
          'white',
          0,
          a,
          0,
          'metal',
        );
      }
      solid(0, 0.024, 0, 0.23, 0.043, 0.23);
      if (lean === null) {
        pole(0, 0.071, 0, 0.041, 0.033, 0xc7bba5);
        pole(0, 0.088, 0, 0.034, 0.004, 0x312e29);
        for (let i = 0; i < 8; i++) {
          const a = (i * pi) / 4;
          add(
            'cap',
            0.038 * Math.sin(a),
            0.094 + 0.004 * Math.sin(i),
            0.038 * Math.cos(a),
            0.019,
            0.024 + 0.012 * Math.cos(i),
            0.012,
            0xded5bc,
            'white',
            -0.374,
            a,
          );
        }
        solid(0, 0.073, 0, 0.081, 0.063, 0.081);
        return;
      }
      const a = Math.sin(lean),
        b = Math.cos(lean);
      const rubber = (t, h, d, c, mode) =>
        add('hub', 0, 0.05 + b * t, a * t, d, h, d, c, 'white', lean, 0, 0, mode);
      rubber(0.367, 0.734, 0.079, 0xe2decf);
      rubber(0.739, 0.013, 0.075, 0xc7baa4);
      for (const t of [0.468, 0.619]) rubber(t, 0.082, 0.082, 0xb9bbb9, 'metal');
      for (const t of [0.032, 0.046, 0.06, 0.074, 0.088]) rubber(t, 0.012, 0.094, 0xc5baa7);
      for (let i = 0; i < 3; i++)
        solid(
          0,
          0.05 + b * (i + 0.5) * 0.245,
          a * (i + 0.5) * 0.245,
          0.075,
          b * 0.245,
          0.082 + 0.245 * Math.abs(a),
        );
    });
  }
}
