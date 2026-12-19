import { add, box, capture, group, line, pi, plane, pole, ball, tintPart } from '../render.js';
import { worked } from '../works.js';
import { brass } from '../props.js';

// The green lamp, in the desk's frame where counter.js stood it.
export function bankersLamp(x, y, z, yaw) {
  let bulb, shade, pool;
  group(x, y, z, yaw, () => {
    // A brass foot and pillar, the pull chain.
    pole(0, 0.008, 0, 0.13, 0.016, brass, 'white', 'metal');
    add('cap', 0, 0.03, 0, 0.11, 0.03, 0.11, brass, 'white', 0, 0, 0, 'metal');
    line(0, 0.03, 0, 0, 0.27, 0, 0.009, brass, 'pole', 'white', 'metal');
    line(-0.11, 0.3, 0.03, 0.11, 0.3, 0.03, 0.007, brass, 'pole', 'white', 'metal');
    for (const s of [-1, 1]) line(s * 0.11, 0.3, 0.03, s * 0.11, 0.32, 0.04, 0.006, brass, 'pole', 'white', 'metal');
    line(0.06, 0.33, 0.06, 0.065, 0.2, 0.09, 0.0016, brass, 'pole', 'white', 'metal');
    ball(0.065, 0.195, 0.09, 0.008, 0.014, 0.008, brass, 'white', 'metal');
    group(0, 0.345, 0.045, 0, () => {
      // The cased-glass shade, a half round, lit from within; its white
      // lining and the long bulb under it.
      shade = capture(() => add('pole', 0, 0.012, 0, 0.085, 0.27, 0.125, 0x1f6e44, 'white', 0, 0, pi / 2, 'glow'));
      add('pole', 0, 0.011, 0, 0.08, 0.262, 0.118, 0xf2ead8, 'white', 0, 0, pi / 2);
      box(0, -0.028, 0, 0.268, 0.012, 0.13, 0x112018);
      bulb = capture(() => box(0, -0.03, 0, 0.2, 0.026, 0.05, 0xffd99a, 'white', 0, 0, 0, 'glow'));
      for (const s of [-1, 1]) add('pole', s * 0.136, 0.012, 0, 0.09, 0.004, 0.13, brass, 'white', 0, 0, pi / 2, 'metal');
    }, 1, -0.2);
    // Its light on the desk under the shade.
    pool = capture(() => {
      plane(0, 0.0035, 0.1, 0.62, 0.48, 0xffbf6a, 'white', 0, -pi / 2, 0, 'warmpool');
      plane(0, 0.004, 0.08, 0.36, 0.28, 0xffd08a, 'white', 0, -pi / 2, 0, 'warmpool');
    });
  });
  // The lamp is its own switch (works.js wire()): the shade's glow joins
  // the bulb's lamp, and the pool follows them out.
  worked.hear((kind, lamp) => {
    if (kind !== 'lamp' || !lamp?.glows) return;
    if (!lamp.glows.some((g) => bulb.includes(g) || shade.includes(g))) return;
    for (const p of pool) tintPart(p, lamp.on ? 1 : 0);
  });
}
