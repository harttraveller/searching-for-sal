import { add, ball, pole, line, ring, pi } from '../../../render.js';
import { paint } from '../../../toys/kit.js';

export function lamp() {
  pole(0, 0.01, 0, 0.065, 0.02, paint.brass, 'white', 'metal');
  ring(0, 0.022, 0, 0.05, 0.005, 0x9a7330, pi / 2, 0, 'metal');
  pole(0, 0.2, 0, 0.008, 0.36, paint.brass, 'white', 'metal');
  for (let k = 0; k < 3; k++) ball(0, 0.08 + 0.1 * k, 0, 0.024, 0.016, 0.024, 0xe0b45c, 'white', 'metal');
  // A green cased-glass shade over a warm bulb.
  add('cap', 0, 0.39, 0, 0.23, 0.11, 0.23, 0x2f6a46, 'white', 0, 0, 0, 'porcelain');
  ring(0, 0.336, 0, 0.115, 0.006, paint.brass, pi / 2, 0, 'metal');
  ball(0, 0.37, 0, 0.07, 0.075, 0.07, 0xffd98e, 'white', 'glow');
  line(0.05, 0.33, 0, 0.05, 0.24, 0, 0.0015, paint.ink);
  ball(0.05, 0.236, 0, 0.009, 0.016, 0.009, paint.brass, 'white', 'metal');
}
