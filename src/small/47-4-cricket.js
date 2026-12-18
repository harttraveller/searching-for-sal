// 47, fourth floor, at the foot of the flue casing: a house cricket, at
// 8 mm. Crickets keep to warm masonry in old houses, and this one has come
// up the chase from the pizzeria's oven to the warm floor at its foot. To
// someone eight millimetres tall she is the size of a horse: a female (the
// spike of her ovipositor behind), her feelers longer than her body,
// sweeping the air, her palps working at a crumb of crust.
// Built in the storey's frame at (x, z), facing 'yaw'.
import { animateParts, ball, group, line } from '../render.js';
import { around, found, pi } from './kit-45-47.js';

const tan = 0xb08a5a,
  dark = 0x5a3e22,
  pale = 0xd8b88a;

export function cricket47(x, z, yaw) {
  group(x, 0, z, yaw, () => {
    // Head, the shield behind it, the body in segments, all on six legs.
    ball(0, 0.0042, 0.009, 0.0042, 0.0044, 0.0046, dark);
    ball(0, 0.0047, 0.0055, 0.0052, 0.0036, 0.0042, tan);
    for (let k = 0; k < 6; k++) ball(0, 0.0043 - k * 0.0002, 0.002 - k * 0.0021, 0.0056 - k * 0.0003, 0.0036, 0.003, k % 2 ? tan : pale);
    for (const s of [-1, 1]) {
      // The wings folded flat on her back; the eyes.
      ball(s * 0.0012, 0.0062, -0.0035, 0.0028, 0.0008, 0.011, 0x8a6a40, 'white', 'petal');
      ball(s * 0.0018, 0.0052, 0.0105, 0.0014, 0.0016, 0.0014, 0x1a1208);
      // Fore and middle legs.
      line(s * 0.002, 0.0035, 0.0055, s * 0.0045, 0.0005, 0.0095, 0.00035, tan);
      line(s * 0.0022, 0.0034, 0.002, s * 0.0058, 0.0005, 0.0025, 0.00035, tan);
      // The hind leg: a thick thigh folded up, the shin back down, spines.
      line(s * 0.0024, 0.0036, -0.002, s * 0.0042, 0.0072, -0.0085, 0.0009, pale);
      line(s * 0.0042, 0.0072, -0.0085, s * 0.0046, 0.0005, -0.0055, 0.00035, tan);
      for (let k = 0; k < 4; k++) line(s * 0.0044, 0.0056 - k * 0.0012, -0.0078 + k * 0.0006, s * 0.0052, 0.0058 - k * 0.0012, -0.0076 + k * 0.0006, 0.00012, dark);
      // Two cerci, and between them the ovipositor.
      line(s * 0.0008, 0.0034, -0.0105, s * 0.0028, 0.0042, -0.0175, 0.00018, tan);
      // The palps, working.
      animateParts(
        s * 0.001,
        0.0025,
        0.0112,
        (m) => {
          const t = performance.now() / 1000;
          m.makeRotationX(0.3 * Math.sin(t * 7 + s));
        },
        () => line(s * 0.001, 0.0025, 0.0112, s * 0.0014, 0.0006, 0.0128, 0.0002, pale),
        0.5,
      );
      // The feelers, sweeping slowly, each in five joints.
      animateParts(
        s * 0.0012,
        0.0058,
        0.0112,
        (m) => {
          const t = performance.now() / 1000;
          m.makeRotationY(0.25 * Math.sin(t * 0.9 + s * 1.3) + 0.1 * Math.sin(t * 2.3));
        },
        () => {
          let p = [s * 0.0012, 0.0058, 0.0112];
          for (let k = 1; k <= 6; k++) {
            const q = [s * (0.0012 + k * 0.004), 0.0058 + 0.004 * Math.sin(k * 0.5), 0.0112 + k * 0.0045];
            line(p[0], p[1], p[2], q[0], q[1], q[2], 0.00011, dark);
            p = q;
          }
        },
        0.6,
      );
    }
    line(0, 0.0033, -0.0105, 0, 0.0028, -0.026, 0.0002, dark);
    // The crumb of crust she is at.
    ball(0.0005, 0.0018, 0.016, 0.006, 0.0036, 0.0052, 0xc89a5a);
    ball(0.0012, 0.0024, 0.0158, 0.004, 0.0022, 0.0034, 0xe8cf9e);
  });
  found(around(x, z, 0.06, [0.008], 0.03), '47-4-cricket', 'By the warm flue', 'You came face to face with a house cricket at the foot of Luca’s flue at 8 mm.');
  void pi;
}
