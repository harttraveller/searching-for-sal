import { add, line, pi, pole, ring } from '../../../render.js';
import { loft, pipe } from '../../profiles.js';

export function signalLantern() {
  const iron = 0x343535,
    brass = 0xb68143;
  const tank = loft('oilTank', [
    [0, 0],
    [0, 0.066],
    [0.006, 0.07],
    [0.013, 0.07],
    [0.018, 0.064],
    [0.042, 0.061],
    [0.052, 0.052],
    [0.054, 0.031],
    [0.063, 0.026],
    [0.063, 0],
  ]);
  add(tank, 0, 0, 0, 1, 1, 1, iron);
  const lens = loft('signalLens', [
    [0.06, 0.032],
    [0.07, 0.041],
    [0.082, 0.046],
    [0.11, 0.047],
    [0.149, 0.04],
    [0.168, 0.031],
    [0.179, 0.03],
  ]);
  add(lens, 0, 0, 0, 1, 1, 1, 0xbe2718, 'white', 0, 0, 0, 'porcelain');
  for (let j = 0; j < 6; j++)
    ring(0, 0.081 + j * 0.01, 0, 0.046 - Math.max(0, j - 3) * 0.0015, 0.002, 0xe44122, pi / 2);
  for (const [y, r, h] of [
    [0.172, 0.046, 0.009],
    [0.18, 0.035, 0.011],
    [0.199, 0.044, 0.006],
    [0.207, 0.029, 0.011],
  ])
    pole(0, y, 0, r, h, iron);
  pole(0, 0.19, 0, 0.029, 0.013, 0x141312);
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6;
    pole(0.031 * Math.sin(a), 0.19, 0.031 * Math.cos(a), 0.003, 0.015, iron);
  }
  for (const s of [-1, 1]) {
    const guard = pipe(
      'lanternGuard',
      [
        [0.04, 0.028, 0],
        [0.064, 0.069, 0],
        [0.062, 0.158, 0],
        [0.028, 0.186, 0],
      ],
      0.006,
    );
    add(guard, 0, 0, 0, 1, 1, 1, iron, 'white', 0, s < 0 ? pi : 0);
    line(s * 0.06, 0.166, -0.009, s * 0.06, 0.166, 0.009, 0.006, brass);
    line(s * 0.055, 0.064, 0, s * 0.061, 0.167, 0, 0.002, brass);
  }
  const handle = pipe(
    'lanternBail',
    [
      [-0.06, 0.166, 0.008],
      [-0.071, 0.273, 0.008],
      [0, 0.325, 0.008],
      [0.071, 0.273, 0.008],
      [0.06, 0.166, 0.008],
    ],
    0.003,
  );
  add(handle, 0, 0, 0, 1, 1, 1, iron);
  pole(0, 0.054, 0.048, 0.012, 0.013, brass, 'white', 'metal');
}
