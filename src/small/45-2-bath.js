// 45, second floor, Lou Byrne's bathroom: under the rolltop bath, at 8 mm.
// The slip nut where the waste meets the tub has wept for years. Each drop
// leaves a little lime behind, so a straw of calcite hangs from the nut and
// a mound has grown on the boards under it, in a ring of scale where the
// water spreads and dries. A drop swells on the straw and falls every
// few seconds. A silverfish grazes the paper of a soap wrapper nearby.
// Built in the storey's frame (flats.js galley: tub at u -4.34, its waste
// at z -7.292, the casting 13.2 cm clear of the floor).
import { animateParts, ball, line, plane, pole, ring as torus } from '../render.js';
import { pi, found, region } from './kit-45-47.js';

const ring = (x, y, z, r, c, mode) => torus(x, y, z, r, r * 0.15, c, pi / 2, 0, mode);
const lime = 0xe9e2d2,
  scale = 0xcfc4ae;

export function bathDrip() {
  // The waste pipe stands at (-4.34, -7.292), 3.1 cm round; the tip of the
  // straw hangs 5.6 cm out from its middle, toward the room.
  const X = -4.34 + 0.056,
    Z = -7.292,
    tip = 0.104;
  // The slip nut, a little proud of the pipe, crusted where it weeps.
  pole(-4.34, 0.122, Z, 0.04, 0.014, 0x8a6a40, 'white', 'metal');
  for (let k = 0; k < 7; k++) {
    const a = -0.5 + k * 0.17;
    ball(-4.34 + 0.041 * Math.cos(a), 0.116, Z + 0.041 * Math.sin(a), 0.006, 0.004, 0.006, k % 2 ? lime : scale, 'white', 'porcelain');
  }
  // The straw: a hollow tube of calcite, thicker at the root.
  for (let k = 0; k < 5; k++) {
    const y = 0.114 - k * 0.002;
    pole(X, y, Z, 0.0018 - k * 0.00018, 0.0024, k % 2 ? lime : 0xf2ecde, 'white', 'porcelain');
  }
  // Below it, on the boards: the ring of scale, the wet, and the mound.
  ring(X, 0.0004, Z, 0.022, scale);
  ring(X + 0.004, 0.0003, Z - 0.002, 0.03, 0xbdb39c);
  pole(X, 0.0003, Z, 0.019, 0.0006, 0x6f7a78, 'white', 'dew');
  for (let k = 0; k < 6; k++) {
    const r = 0.007 - k * 0.0011;
    ball(X, 0.0008 + k * 0.0009, Z, r * 2, 0.0024, r * 2, k % 2 ? lime : 0xf4efe2, 'white', 'porcelain');
  }
  // Three more mounds, the old ones, where the straw dripped before the
  // nut was last tightened (a quarter turn, by the look of the scratches).
  for (const [dx, dz, s] of [
    [-0.011, 0.012, 0.6],
    [0.012, 0.016, 0.45],
    [0.004, -0.017, 0.35],
  ])
    ball(X + dx, 0.0009 * s, Z + dz, 0.008 * s, 0.002 * s, 0.008 * s, scale, 'white', 'porcelain');
  for (let k = 0; k < 3; k++) line(-4.34 + 0.04 * Math.cos(1.2 + k * 0.2), 0.129, Z + 0.04 * Math.sin(1.2 + k * 0.2), -4.34 + 0.04 * Math.cos(1.32 + k * 0.2), 0.13, Z + 0.04 * Math.sin(1.32 + k * 0.2), 0.0002, 0xd8b878);

  // The drop: it swells on the tip for four seconds, lets go, and a ring
  // runs out over the wet. Built at rest on the tip.
  const period = 4.6;
  animateParts(
    X,
    tip,
    Z,
    (m) => {
      const t = (performance.now() / 1000) % period;
      if (t < 4.2) {
        const s = 0.35 + 0.65 * (t / 4.2);
        m.makeScale(s, s * (1 + 0.25 * (t / 4.2) ** 3), s);
        m.setPosition(0, -0.0012 * s, 0);
      } else {
        // Ten centimetres of free fall take a seventh of a second.
        const fall = 4.9 * (t - 4.2) ** 2;
        m.makeScale(0.8, 1.3, 0.8);
        m.setPosition(0, fall < tip - 0.004 ? -fall : -0.12, 0);
      }
    },
    () => ball(X, tip - 0.0016, Z, 0.0032, 0.0036, 0.0032, 0xd8e4e6, 'white', 'glass'),
    1.2,
  );
  animateParts(
    X,
    0.0007,
    Z,
    (m) => {
      const t = ((performance.now() / 1000) % period) - 4.34;
      const s = t < 0 || t > 0.5 ? 1 : 0.4 + 5 * t;
      m.makeScale(s, 1, s);
      if (t < 0 || t > 0.5) m.setPosition(0, -0.01, 0);
    },
    () => ring(X, 0.0007, Z, 0.004, 0xeef6f6, 'glass'),
    1.2,
  );

  // A soap wrapper the silverfish has been at: its edge grazed lacy.
  plane(-4.1, 0.0004, -7.36, 0.045, 0.03, 0xe6dcc4, 'white', 0.4, -pi / 2);
  for (let k = 0; k < 6; k++) ball(-4.122 + k * 0.007, 0.0005, -7.346 + (k % 2) * 0.002, 0.004, 0.0006, 0.003, 0x3a342c);
  // The silverfish: a tapered body of scales, long feelers, three tails.
  const fx = -4.13,
    fz = -7.33;
  for (let k = 0; k < 9; k++) {
    const w = 0.0028 * (1 - k / 11);
    ball(fx + 0.0012 * k, 0.0011, fz - 0.0011 * k, w, 0.0016, w * 1.3, 0xaab0b4, 'white', 'alloy');
  }
  for (const s of [-1, 1]) {
    line(fx - 0.001, 0.0013, fz + 0.001, fx - 0.008 + s * 0.004, 0.003, fz + 0.009 - s * 0.002, 0.00012, 0x7a7670);
    for (let k = 0; k < 3; k++) line(fx + 0.002 * k, 0.001, fz - 0.002 * k, fx + 0.002 * k + s * 0.003, 0.0002, fz - 0.002 * k + s * 0.003, 0.00012, 0x8a8680);
  }
  for (let k = -1; k < 2; k++) line(fx + 0.011, 0.0011, fz - 0.011, fx + 0.017 + k * 0.002, 0.0012, fz - 0.017 + k * 0.002, 0.0001, 0x8a8680);
  found(region([X - 0.05, Z - 0.05], [X + 0.05, Z + 0.05], [0.008], 0.05), '45-2-drip', 'Under Lou’s bath', 'You stood under the bath at 45 at 8 mm and watched a drop fall on the stone it has been building.');
}
