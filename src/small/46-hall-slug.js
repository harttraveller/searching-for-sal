// 46 Hudson, the ground-floor hall: a slug come in from the yard, 8 mm.
// The yard door stands fifteen centimetres off its sill. On wet nights a
// leopard slug comes in under it, crosses the tiles and goes up under the
// skirting of the end wall, where it is cool, and leaves its road behind:
// a ribbon of slime that dries to a silver film and shines when a lamp is
// on. It is resting now at the skirting, its mantle spotted, its tentacles
// out. At 8 mm the trail is a glazed river as wide as a street.
// Building frame at the hall's ground floor. The yard door is at u 3.70.
import { add, animateParts, ball, group, line, pi } from '../render.js';
import { found, seeded } from './kit-44-46.js';

export function slug46() {
  const r = seeded(4609);
  // The road, from under the door to the end wall, in short glazed spans.
  const path = (u) => [3.7 + 1.12 * u * u, -10.85 + 1.0 * u - 0.15 * Math.sin(pi * u)];
  let [px, pz] = path(0);
  for (let k = 1; k <= 26; k++) {
    const [nx, nz] = path(k / 26);
    const len = Math.hypot(nx - px, nz - pz),
      yaw = Math.atan2(nx - px, nz - pz);
    add('box', (px + nx) / 2, 0.0003, (pz + nz) / 2, 0.011 + 0.002 * r(), 0.0004, len + 0.004, 0xb8c0c4, 'white', 0, yaw, 0, 'dew');
    px = nx;
    pz = nz;
  }
  // A few grains of the yard's grit carried in on it.
  for (let k = 0; k < 10; k++) {
    const [gx, gz] = path(r() * 0.4);
    add('pebble', gx + 0.006 * (r() - 0.5), 0.0005, gz, 0.0012, 0.0009, 0.0011, 0x6a6258, 'white', 0, r() * 3, 0, 'petal');
  }
  // The slug, resting along the skirting, head toward the street.
  const sx = 4.835,
    sz = -9.8;
  group(sx, 0, sz, 0, () => {
    // A smooth body of long overlapping ellipsoids, tapering to the tail.
    for (let k = 0; k < 9; k++) {
      const u = k / 8,
        w = 0.0075 * Math.sin(pi * (0.12 + 0.8 * u)) + 0.002;
      add('ball', 0, w * 0.55, -0.05 + u * 0.1, w, w * 0.95, 0.022, 0x9c9282, 'white', 0, 0, 0, 'dew');
    }
    // The mantle, a saddle over the front third, raised and darker.
    add('ball', 0, 0.0085, 0.026, 0.0082, 0.0055, 0.019, 0x7c7262, 'white', 0, 0, 0, 'dew');
    // Its leopard marks: spots on the back, three broken bands on the mantle.
    for (let k = 0; k < 16; k++) ball(0.009 * (r() - 0.5), 0.0105, -0.04 + 0.06 * r(), 0.0016, 0.0006, 0.0028, 0x2a2018, 'white', 'petal');
    for (const s of [-1, 0, 1])
      for (let k = 0; k < 4; k++) ball(s * 0.0045, 0.0136 - Math.abs(s) * 0.0012, 0.013 + 0.008 * k, 0.0011, 0.0006, 0.0032, 0x231a14, 'white', 'petal');
    // The keel along the tail.
    line(0, 0.0105, -0.046, 0, 0.0108, 0.004, 0.0009, 0x8a8070, 'pole', 'white', 'dew');
  });
  // The tentacles, the upper pair slowly feeling the air.
  animateParts(
    sx,
    0.006,
    sz + 0.06,
    (m, t) => m.makeRotationX(0.25 * Math.sin(t * 0.6)).premultiply(m.clone().makeRotationY(0.2 * Math.sin(t * 0.37))),
    () => {
      for (const s of [-1, 1]) {
        line(sx + s * 0.002, 0.006, sz + 0.06, sx + s * 0.007, 0.019, sz + 0.074, 0.0011, 0x4a4036, 'pole', 'white', 'dew');
        ball(sx + s * 0.007, 0.019, sz + 0.074, 0.0028, 0.0028, 0.0028, 0x2a2420, 'white', 'dew');
        line(sx + s * 0.003, 0.003, sz + 0.066, sx + s * 0.005, 0.0015, sz + 0.074, 0.0007, 0x4a4036, 'pole', 'white', 'dew');
      }
    },
    0.2,
  );
  found('46-hall-slug', 'The road in', 'Walked the silver road a slug left across the hall of 46 Hudson from the yard door.', 3.95, 0, -10.6, 0.25, 0.009);
}
