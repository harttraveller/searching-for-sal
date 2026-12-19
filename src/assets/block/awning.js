import { add, box, ball, plane, pole, line, pi } from '../../render.js';
import { iron, brass, cream, glow, label } from '../../props.js';

export function awning(sign, color, striped) {
  const segments = 22;
  for (let j = 0; j < segments; j++) {
    const x = ((j + 0.5) * 9.4) / segments - 4.7;
    box(
      x,
      3.385,
      0.914,
      9.4 / segments + 0.002,
      0.056,
      1.98,
      striped && j % 2 ? cream : color,
      'white',
      0,
      0.4,
    );
  }
  box(0, 2.83, 1.81, 9.42, 0.5, 0.07, color);
  box(0, 2.59, 1.85, 9.43, 0.03, 0.021, brass);
  box(0, 3.067, 1.85, 9.43, 0.02, 0.021, brass);
  if (striped)
    for (let s of [-1, 1])
      for (let n = 0; n < 4; n++) {
        box((4.623 - n * 0.194) * s, 2.836, 1.857, 0.117, 0.432, 0.014, cream);
      }
  plane(
    0,
    2.852,
    1.864,
    7.564,
    0.42,
    0xffffff,
    label(sign, sign, null, cream, 'Georgia', sign.includes('H U D') ? 11 : 13),
    0,
    0,
    0,
    'sign',
  );
  box(0, 2.715, 0.072, 9.46, 0.092, 0.19, color);
  // The rear spar rides in two cheeks at each bracket. A continuous
  // hem rod tensions the canvas along the front of the valance.
  line(-4.715, 3.75, 0.083, 4.715, 3.75, 0.083, 0.044, iron);
  line(-4.715, 2.989, 1.83, 4.715, 2.989, 1.83, 0.032, color);
  for (const x of [-4.64, -2.4, 0, 2.4, 4.64]) {
    for (const s of [-1, 1])
      box(x + s * 0.038, 3.657, 0.115, 0.017, 0.269, 0.208, iron);
    line(x - 0.058, 3.586, 0.192, x + 0.058, 3.586, 0.192, 0.021, brass);
    line(x - 0.042, 2.932, 1.763, x + 0.042, 2.932, 1.763, 0.029, brass);
    line(x, 2.713, 0.109, x, 2.93, 1.801, 0.024, iron);
    line(x, 3.586, 0.192, x, 2.939, 1.764, 0.019, iron);
    add('pole', x, 2.713, 0.174, 0.105, 0.036, 0.105, iron, 'white', pi / 2);
    box(x, 2.86, 1.66, 0.026, 0.204, 0.026, iron);
  }
  box(0, 2.773, 1.66, 9.32, 0.021, 0.023, iron);
  if (striped || sign.includes('Coffee'))
    for (let k = 0; k < 21; k++) {
      const x = k * 0.45 - 4.5,
        y = 2.69 - 0.18 * Math.abs(Math.sin(x * 1.4));
      ball(x, y, 1.66, 0.083, 0.115, 0.083, 0xffd787, 'white', 'glow');
      pole(x, y + 0.057, 1.66, 0.024, 0.038, iron);
      pole(x, y + 0.042, 1.66, 0.029, 0.012, brass);
      line(x, y + 0.04, 1.66, x, 2.78, 1.66, 0.012, iron);
      glow(x, y, 1.66, 0.45);
    }
}
