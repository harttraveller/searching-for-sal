import { add, box, group, line, pole } from '../../../render.js';
import { loft, pipe } from '../../profiles.js';

// Rubber wellingtons moulded continuously from ankle to toe. The shaft
// narrows just above the instep, then flares out around the calf.
export function boots(x, z, col, h = 0.32, s = 1, tilt = 0) {
  const rubber = 0x231e1b,
    welt = 0x896442;
  const shaft = loft('wellington' + h, [
    [0.023, 0.047, 0.135, 0.05],
    [0.039, 0.049, 0.136, 0.05],
    [0.06, 0.049, 0.13, 0.047],
    [0.071, 0.047, 0.112, 0.03],
    [0.085, 0.045, 0.085, 0.003],
    [0.102, 0.044, 0.065, -0.017],
    [0.119, 0.042, 0.054, -0.026],
    [0.132, 0.043, 0.055, -0.026],
    [h * 0.8, 0.054, 0.063, -0.026],
    [h, 0.057, 0.064, -0.026],
    [h, 0.051, 0.058, -0.026],
    [h - 0.02, 0.05, 0.057, -0.026],
    [0.125, 0.037, 0.048, -0.026],
    [0.091, 0, 0, -0.026],
  ]);
  for (const k of [-1, 1])
    group(
      x + k * 0.075 * s,
      0,
      z + (k > 0 ? 0.03 : 0),
      tilt * k,
      () => {
        add(shaft, 0, 0, 0, 1, 1, 1, col);
        add('round', 0, 0.02, 0.05, 0.106, 0.018, 0.284, rubber);
        add('round', 0, 0.03, 0.05, 0.105, 0.004, 0.281, welt);
        add('round', 0, 0.007, -0.039, 0.084, 0.014, 0.09, rubber);
        for (let j = 0; j < 7; j++) {
          const w = 0.047 * Math.sqrt(1 - ((0.015 + j * 0.018) / 0.142) ** 2);
          for (const side of [-1, 1])
            box((side * w) / 2, 0.006, 0.065 + j * 0.018, w, 0.012, 0.01, rubber, 'white', side * 0.23);
        }
        const cuff = loft('rainCuff', [
          [-0.021, 0.057, 0.064],
          [-0.02, 0.059, 0.066],
          [0, 0.059, 0.066],
          [0.002, 0.057, 0.064],
          [0.002, 0.05, 0.057],
          [-0.004, 0.05, 0.057],
        ]);
        add(cuff, 0, h, -0.026, 1, 1, 1, rubber);
        const stripe = loft('rainTrim', [
          [0, 0.0595, 0.0665],
          [0.003, 0.0595, 0.0665],
        ]);
        add(stripe, 0, h - 0.016, -0.026, 1, 1, 1, welt);
        const tab = pipe(
          'bootPull',
          [
            [0, -0.02, -0.09],
            [0, 0.018, -0.098],
            [0, 0.022, -0.08],
            [0, -0.014, -0.082],
          ],
          0.003,
        );
        add(tab, 0, h, 0, 3, 1, 1, welt);
        for (const [y, Y, d, D] of [
          [0.12, h * 0.8, 0.043, 0.054],
          [h * 0.8, h - 0.019, 0.054, 0.057],
        ])
          line(k * d, y, -0.026, k * D, Y, -0.026, 0.0015, rubber);
        pole(0, 0.119, -0.026, 0.037, 0.002, rubber);
      },
      s,
    );
}
