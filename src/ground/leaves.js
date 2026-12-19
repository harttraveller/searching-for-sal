// Leaves where the wind has put them. Four trees feed the street: the
// London planes in the pits (big tan palmate leaves, curling as they dry),
// a honey locust in the yard of 47 (a rain of small gold leaflets), the
// ginkgo at Perry (yellow fans) and an oak somewhere upwind (russet,
// lobed, leathery). They lie in drifts against whatever stops them, the
// kerb, the foot of a stoop, the setts round a pit, a parked tyre, and
// only a scatter between.
import { add } from '../render.js';
import { leanLeaves } from '../leaf-litter.js';

const { sin, cos, abs, floor, PI } = Math;
function variation(seed) {
  let s = seed >>> 0;
  return (a = 0, b = 1) => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return a + ((b - a) * s) / 4294967296;
  };
}
// Is (x, z) in one of the drift bands along the kerbs and frontages?
// Stretches of 1.3 m along each band carry a drift or do not.
const band = (z, salt) => abs(sin(floor(z / 1.3) * 12.9898 + salt * 4.1) * 43758.5453) % 1 < 0.45;
// The old even scatter (life.js) keeps one leaf in three, and those that
// fall in a drift band, and every leaf round the dry one at -1.47 -7.15.
export function keepLeaf(x, z, i) {
  if (i % 3 === 0) return true;
  if (abs(x + 1.47) < 1.2 && abs(z + 7.15) < 1.2) return true;
  const kerb = abs(x - 1.48) < 0.25 || abs(x - 9.72) < 0.25,
    gutter = abs(x - 1.82) < 0.2 || abs(x - 9.45) < 0.2,
    front = x < -3.35 || x > 14.9;
  return (kerb || gutter || front) && band(z, kerb ? 1 : gutter ? 2 : 3) && i % 3 === 1;
}

const plane = [0xb08a52, 0x9e7442, 0xc49a5c, 0x8c6235, 0xb5874a, 0xa47d4e],
  oak = [0x8a4a24, 0x7a4020, 0x9c5a2c, 0x6e3c1e],
  ginkgo = [0xf1c232, 0xe7b324, 0xf6d24c],
  locust = [0xd8a82a, 0xc99a22, 0xe2b844, 0xb8862a, 0x9c8a3a];

// One drift: leaves heaped along a line from (x, z), 'len' long at bearing
// 'yaw' (0 runs toward +z), thinning over 'width' to the open side
// ('open' = +1 or -1 across the line). 'mix' weights the four trees.
function drift(r, x, z, len, yaw, width, open, n, mix, y = 0, wet = false) {
  const c = cos(yaw),
    s = sin(yaw);
  const [wp, wo, wg] = mix;
  n = Math.round(n * 0.8);
  for (let i = 0; i < n; i++) {
    const t = r(0, len),
      d = width * r(0, 1) ** 1.8,
      px = x + s * t + c * d * open,
      pz = z + c * t - s * d * open;
    const pile = (1 - d / width) * (1 - abs(t / len - 0.5) * 1.4);
    const lay = y + 0.0003 + 0.006 * pile * r(0, 1);
    // Wet blades rest on the water instead of cutting through the road.
    // A 22 cm maple leaf at full tilt needs as much headroom as the pile.
    const tilt = wet ? Math.min(pile * 0.35, (lay - y + 0.0005) / 0.16) : pile * 0.35;
    const tiltX = tilt * r(-1, 1),
      tiltZ = tilt * r(-1, 1),
      a = r(0, 2 * PI),
      p = r(0, 1);
    // Wet leaves in the gutter are darker and flatter, in the same batch
    // as the dry ones.
    const mode = 'petal',
      soak = (c) => (wet ? ((c >> 1) & 0x7f7f7f) + 0x10100c : c);
    if (p < wp) {
      const k = r(0.11, 0.22);
      add('mapleLeanDome', px, lay, pz, k, k * (wet ? 0.03 : r(0.08, 0.22) * (i % 3 ? 1 : 1.5)), k, soak(plane[i % 6]), 'maple', tiltX, a, tiltZ, mode);
    } else if (p < wp + wo) {
      const k = r(0.075, 0.12);
      add('oakLeanDome', px, lay, pz, k, k * (wet ? 0.03 : r(0.1, 0.2)), k, soak(oak[i % 4]), 'oakLeaf', tiltX, a, tiltZ, mode);
    } else if (p < wp + wo + wg) {
      const k = r(0.045, 0.07);
      add('fanLeanDome', px, lay, pz, k, k * (wet ? 0.03 : r(0.1, 0.18)), k, soak(ginkgo[i % 3]), 'fan', tiltX, a, tiltZ, mode);
    } else {
      // A honey locust leaflet: 2 to 3 cm, folded a little along its rib.
      const l = r(0.018, 0.03);
      // The ginkgo's fan, drawn narrow, in the same batch.
      add('fanLeanDome', px, lay + 0.0006, pz, l * 0.45, l * 0.12, l, soak(locust[i % 5]), 'fan', tiltX, a, tiltZ, mode);
    }
  }
}
export function leafDrifts() {
  leanLeaves();
  const r = variation(70431);
  const P = [0.55, 0.12, 0.08],
    L = [0.2, 0.05, 0.05],
    G = [0.25, 0.08, 0.5];
  // In front of 44 and 45, round the start of the walk.
  drift(r, -3.92, 7.4, 2.3, 0, 0.45, 1, 70, P); // the foot of 44's frontage
  drift(r, 1.45, 7.6, 3.4, 0, 0.32, -1, 85, [0.45, 0.1, 0.05]); // the pavement side of the kerb
  drift(r, 0.47, 11.6, 1.2, 0, 0.22, -1, 45, P); // against the pit's west setts
  drift(r, 0.5, 11.48, 1.05, PI / 2, 0.24, 1, 40, P); // and its north end
  drift(r, 1.83, 9.0, 3.2, 0, 0.12, 1, 60, [0.4, 0.1, 0.05], -0.1172, true); // wet in the gutter
  drift(r, 9.8, 9.2, 2.6, 0, 0.28, 1, 70, L); // the east kerb at 45
  drift(r, 15.2, 13.2, 1.9, 0, 0.4, -1, 55, L); // Tiny Town's step
  // Held back against the front tyre of the red car at 45 (8.574 7.41),
  // where the east gutter runs south to its basin.
  drift(r, 9.22, 9.22, 0.42, PI / 2, 0.3, -1, 55, [0.5, 0.2, 0.05], -0.1185, true);
  // Down the block.
  drift(r, 1.45, -3.2, 2.8, 0, 0.3, -1, 60, P);
  drift(r, -3.92, -2.0, 1.6, 0, 0.42, 1, 45, [0.4, 0.3, 0.1]);
  drift(r, 1.84, -6.3, 2.2, 0, 0.12, 1, 40, P, -0.1172, true);
  drift(r, 9.8, -8.4, 3.0, 0, 0.3, 1, 65, L);
  drift(r, 9.6, -0.5, 2.4, 0, 0.18, -1, 40, L, -0.1172, true);
  drift(r, -3.92, -12.6, 2.0, 0, 0.4, 1, 45, G);
  drift(r, 1.45, -15.0, 2.6, 0, 0.3, -1, 55, G);
  drift(r, 15.2, -14.4, 2.2, 0, 0.42, -1, 50, [0.3, 0.2, 0.1]);
  drift(r, 9.8, -19.6, 2.0, 0, 0.3, 1, 45, G);
}
