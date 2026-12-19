import { flowerPot } from '../../../assets/household.js';
import { add, pole, ball, line, pi } from '../../../render.js';

export function plant(scale = 1, pot = 0xb5653f, leaf = 0x3e6b34, kind = 'rubber') {
  flowerPot(0, 0, 0, 0.18 * scale, 0.35 * scale, pot);
  const H = 1.75 * scale,
    base = 0.291 * scale;
  const stems = [];
  for (let k = 0; k < 3; k++) {
    const a = k * 2.1 + 0.4,
      tip = [Math.cos(a) * 0.12 * scale, H * (0.75 + 0.12 * k), Math.sin(a) * 0.12 * scale];
    stems.push(tip);
    line(0, base, 0, ...tip, 0.012 * scale, 0x5b4630);
  }
  for (let k = 0; k < 27; k++) {
    const t = Math.min(1, k / 24),
      a = k * 2.39,
      [tx, ty, tz] = stems[k % 3],
      joint = 0.52 * scale + t * (ty - 0.52 * scale),
      y = joint + 0.084 * scale,
      r = (0.14 + 0.22 * Math.sin(t * 3.0)) * scale;
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      u = (joint - base) / (ty - base);
    line(tx * u, joint, tz * u, x, y, z, 0.004 * scale, 0x546339);
    const rubber = kind === 'rubber';
    add(
      'ball',
      x,
      y,
      z,
      (rubber ? 0.11 : 0.09) * scale,
      0.023 * scale,
      (rubber ? 0.2 : 0.17) * scale,
      leaf,
      'white',
      -0.21,
      pi / 2 - a,
      0,
      'leaf',
    );
  }
}
