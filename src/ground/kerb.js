import { stain } from '../assets/miniatures.js';
// The kerb and the gutter. The kerb is granite (its stones are tinted one
// by one in block.js): steel angle on the arris of the last stones at each
// corner, where the turning trucks bite; tar splashed on its face when the
// road was last surfaced; green overspray from the bike lane at its foot;
// and mica, a scatter of flakes in the stone that catch the low sun. The
// gutter carries a ribbon of silt against the kerb, the water still
// running from the shower down to the catch basin at 44, and leaves held
// against a parked tyre.
import { add, box, plane } from '../render.js';
import { silver } from '../moss.js';

const { sin, cos, abs, PI } = Math;
function variation(seed) {
  let s = seed >>> 0;
  return (a = 0, b = 1) => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return a + ((b - a) * s) / 4294967296;
  };
}
export const kerbFace = [1.66, 9.64];
export const gutterTop = -0.1175;

export function kerbAndGutter() {
  const r = variation(5521);
  // Steel angle on the corner stones (k = -11 and 8 on both sides).
  for (const side of [0, 1])
    for (const k of [-11, 8]) {
      const x = side ? 9.646 : 1.654;
      box(x, -0.004, k * 1.91, 0.012, 0.012, 1.9, 0x4c4a48, 'white', 0, 0, 0, 'metal');
      for (let j = -2; j <= 2; j++)
        box(x, -0.004, k * 1.91 + j * 0.4, 0.016, 0.004, 0.016, 0x6a4a34, 'white', 0, 0, 0, 'metal');
    }
  // Silt against the kerb, in overlapping soft-edged lenses.
  for (const side of [0, 1]) {
    const face = kerbFace[side],
      out = side ? -1 : 1;
    for (let z = -21.6; z < 16.4; z += r(0.16, 0.3)) {
      const w = r(0.035, 0.1),
        l = r(0.25, 0.6);
      plane(
        face + out * (w * 0.4 + r(0, 0.02)),
        gutterTop + 0.0004,
        z,
        w,
        l,
        [0x5f574c, 0x6e6455, 0x565049, 0x77695a][Math.floor(r(0, 4))],
        'pool',
        r(-0.08, 0.08),
        -PI / 2,
      );
    }
  }
  // Tar splashed on the kerb's road face, and the bike lane's green.
  for (const side of [0, 1]) {
    const face = kerbFace[side] + (side ? -0.0012 : 0.0012),
      ry = side ? -PI / 2 : PI / 2;
    for (let z = -21.5; z < 16.5; z += r(0.4, 1.6)) {
      const s = r(0.012, 0.05);
      plane(face, r(-0.1, -0.03), z, s * r(0.6, 1.6), s, 0x15120f, 'pool', ry);
      if (r() < 0.4) plane(face, r(-0.11, -0.06), z + r(-0.05, 0.05), 0.006, r(0.02, 0.05), 0x15120f, 'pool', ry);
    }
  }
  for (let z = -20; z < 15; z += r(0.08, 0.5)) {
    const s = r(0.003, 0.012);
    plane(1.668 + r(0, 0.04), gutterTop + 0.0007, z, s, s, 0x2f8a64, 'pool', 0, -PI / 2);
  }
  // The last of the shower, running in the gutter to the basin at 44.
  for (let z = 12.4, x = 1.712; z > 6.42; ) {
    const l = r(0.22, 0.42),
      w = r(0.03, 0.055);
    stain(
      x + w * 0.35,
      gutterTop + 0.00065 + 0.00005 * Math.sin(z),
      z - l / 2,
      w * 0.58,
      l * 0.72,
      0x47505a,
      r(-0.03, 0.03),
      'rainpool',
    );
    z -= l * 0.92;
    x = 1.7 + 0.012 * sin(z * 3.1);
  }
}
// Drawn only for an eye below 25 cm (the 'below' section, groundWorks):
// from a standing height a flake is less than a pixel.
export function micaFlakes() {
  const r = variation(5150);
  // Mica in the granite: dense on the stones in front of 44 and 45, thin
  // elsewhere. Each flake a millimetre or two, tilted a little.
  const flake = (x, z) => {
    const s = r(0.0006, 0.0019);
    add('pole', x, 0.0022, z, s, 0.0002, s * r(0.6, 1), [0xd8d2c4, 0xc9c2b0, 0x9a948a][Math.floor(r(0, 3))], 'white', r(-0.25, 0.25), r(0, PI), r(-0.25, 0.25), 'metal');
  };
  for (let i = 0; i < 900; i++) flake(1.505 + r(0, 0.15), r(5.7, 13.4));
  for (let i = 0; i < 500; i++) flake(9.645 + r(0, 0.15), r(5.7, 13.4));
  for (let i = 0; i < 400; i++) flake(1.505 + r(0, 0.15), r(-21, 15));
}
// Moss in patches on the damp, shaded side of things: the north ends of
// the pits' setts, the foot of the frontages, joints near the basin.
export function mossPatches() {
  const r = variation(9917);
  // Half as many cushions as first drawn, each a little bigger: the
  // patches read the same from a stride away at a third of the cost.
  const clump = (x, z, n, spread, y = 0, big = 1.2) => {
    n = Math.ceil(n / 2);
    for (let i = 0; i < n; i++) {
      const a = r(0, 2 * PI),
        d = spread * r(0, 1) ** 0.7,
        s = r(0.006, 0.026) * big * (1 - (0.5 * d) / spread);
      silver(x + d * cos(a), y, z + d * sin(a) * 0.6, s * r(0.7, 1.1), s * r(0.6, 0.95), s * 0.37, [0x617d29, 0x648334, 0x7f9a3e, 0x52692a, 0x8a9a4a][i % 5]);
    }
  };
  // North (-z) ends of the pits, against the setts, out of the sun.
  for (const [bx, bz, sc] of [
    [1.06, -0.84, 1],
    [1.06, -11.2, 1],
    [1.06, 12.35, 1],
    [10.6, 10.2, 0.93],
    [10.6, 1.9, 0.93],
    [10.6, -6.12, 0.93],
  ]) {
    const zn = bz - 0.815 * sc - 0.03;
    clump(bx - 0.25, zn, 14, 0.12);
    clump(bx + 0.2, zn - 0.01, 9, 0.08);
  }
  // The foot of 44's frontage and of 45's, in the joint.
  clump(-3.98, 10.5, 16, 0.14);
  clump(-3.98, 8.6, 10, 0.1);
  clump(15.27, 11.47, 14, 0.12);
  // Round the catch basin at 44, where the water stands.
  clump(1.62, 6.6, 10, 0.06, 0.002, 0.85);
  clump(-0.26, 6.68, 12, 0.08);
  // The bluestone's joints in front of 50.
  for (let i = 0; i < 6; i++) clump(-3.6 + r(0, 3.3), -21 + r(0, 7), 8, 0.1);
}
