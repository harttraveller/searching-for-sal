import * as T from 'three';
import { add, shapes } from '../render.js';
import { C, blocks } from './plan.js';

// The middle distance: every block between the streets of plan.js filled
// the way a Manhattan block is, a wall of separate buildings round its
// edge and the yards inside. Near the block each house is its own: a
// frontage of 7 to 11 m, a height of its own, a cornice, a shopfront band,
// and on the roof a bulkhead, a chimney or a water tank. Farther out the
// lots are wider and the roofs plainer; past about 800 m a block is two or
// three masses. Heights follow the neighbourhood: the low Village round
// Hudson Street, taller lofts and new glass toward the river, Chelsea
// rising to the north.
//
// Everything is drawn by the far city's shaders (horizon.js): mode
// 'tenement' (windows by the metre, lit after dusk by windowShare, each
// window by its own point), 'curtainwall' for glass and 'crown' for what
// has no windows. Those modes are never culled and fitted into the back of
// the depth range, so all of it is a handful of draw calls and no work on
// the processor once built. Nothing here is solid or walkable.

let seed = 1;
const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const pick = (xs) => xs[Math.floor(r() * xs.length)];
const between = (a, b) => a + (b - a) * r();

const bricks = [0x9c5943, 0x8f4a36, 0xa8705a, 0x96725d, 0xb68876, 0x7d4636, 0xbf8674, 0x8e5341, 0x9c7364, 0xc49a7a];
const stones = [0xd6c3a5, 0xc9b28f, 0xbfae97, 0xe2d2b5, 0xa89a88];
const lofts = [0x8a6f5c, 0x9d8a74, 0x7a6a60, 0xb59a7c, 0x6e5c52];
const glass = [0x7d8790, 0x8a9096, 0x6c737a, 0x959a9c, 0x7a8288];
const cornices = [0xd8c5a6, 0x5a4a40, 0x3d3532, 0xcbb593, 0x7a6450, 0xe4d6bc];
const shopfronts = [0x2f2a2a, 0x3b2f28, 0x24292f, 0x4a2b25, 0x2c3a33, 0x55483a];

const body = (x, z, w, d, y, h, c, mode = 'tenement') => add('box', x, y + h / 2, z, w, h, d, c, 'white', 0, 0, 0, mode);
const crown = (x, z, w, d, y, h, c, kind = 'box') => add(kind, x, y + h / 2, z, w, h, d, c, 'white', 0, 0, 0, 'crown');
// A lamp of the far city: a crown piece in colour 0xff00bb is dark by day
// and lit after dusk; bb from 0.6 to 0.95 is its own switch point against
// windowShare (gpu/horizon.js).
const lamp = (t) => 0xff0000 | Math.round((0.605 + 0.34 * t) * 255);

// What the neighbourhood builds at (x, z): storeys and the palette.
function quarter(x, z) {
  const dx = x - C;
  // West of Hudson Street the Village stays four to six storeys to the
  // river; the tall city is to the north and the south, far off (horizon.js).
  if (dx < 0 && z > -560) return { low: 4, high: 6, tall: 0, glass: 0, walls: dx < -150 ? [...lofts, ...bricks] : bricks };
  if (z < -560) return { low: 5, high: 10, tall: 0.06, glass: 0.03, walls: [...bricks, ...lofts] };
  if (dx > 650 || z > 650) return { low: 5, high: 9, tall: 0.05, glass: 0.02, walls: [...bricks, ...stones] };
  return { low: 4, high: 6, tall: 0.03, glass: 0, walls: bricks };
}

// One house: (x, z) the middle of its footprint, `face` the unit vector
// out of its street front (for the shopfront band), `fine` the detail.
function house(x, z, w, d, face, q, fine, far) {
  const tall = r() < q.tall;
  // No glass in the low Village round the block; a few new towers beyond.
  const glassy = !tall && !fine && r() < q.glass;
  const storeys = glassy
    ? Math.round(between(8, 18))
    : tall
      ? Math.round(between(9, 14))
      : Math.round(between(q.low, q.high + 0.49));
  const H = 1.3 + storeys * 3.25;
  if (glassy) {
    body(x, z, w, d, -0.3, H + 0.3, pick(glass), 'curtainwall');
    crown(x, z, w * 0.6, d * 0.5, H, 3.4, 0x5d5a58);
    return H;
  }
  const wall = tall ? pick(stones) : pick(q.walls);
  if (tall && fine) {
    // A pre-war block: a base to the street wall, then a setback tower.
    const base = 1.3 + Math.round(between(5, 8)) * 3.25;
    body(x, z, w, d, -0.3, base + 0.3, wall);
    crown(x, z, w + 0.5, d + 0.5, base - 0.6, 0.7, pick(cornices));
    body(x, z, w * 0.7, d * 0.65, base, H - base, wall);
    crown(x, z, w * 0.7 + 0.4, d * 0.65 + 0.4, H - 0.5, 0.6, pick(cornices));
    crown(x, z, w * 0.3, d * 0.3, H, 4.2, 0x6c5a4c);
  } else body(x, z, w, d, -0.3, H + 0.3, wall);
  if (!fine) {
    // Past 600 m the haze has taken cornices and tanks: the mass alone.
    if (far > 600) return H;
    if (r() < 0.4) crown(x, z, w + 0.4, d + 0.4, H - 0.6, 0.65, pick(cornices));
    if (r() < 0.22) crown(x + between(-0.25, 0.25) * w, z + between(-0.25, 0.25) * d, 3.4, 3.4, H, 3.3, 0x5a4638, far < 420 ? 'farDrum' : 'box');
    return H;
  }
  // The cornice, the parapet behind it, and the shop band at the foot.
  crown(x, z, w + 0.55, d + 0.55, H - 0.75, 0.75, pick(cornices));
  // The shop band is seen only down the near streets, not over the roofs.
  if (far < 210 && r() < 0.75) {
    const fx = face[0],
      fz = face[1];
    const sw = fx ? 0.5 : w + 0.06,
      sd = fz ? 0.5 : d + 0.06;
    const ox = x + fx * (w / 2 + 0.1),
      oz = z + fz * (d / 2 + 0.1);
    crown(ox, oz, sw, sd, -0.3, 4.1, pick(shopfronts));
    // The shop's own light, after dusk: a strip of lit glass in the band.
    if (r() < 0.45) crown(ox + fx * 0.28, oz + fz * 0.28, fx ? 0.1 : w * 0.7, fz ? 0.1 : d * 0.7, 0.5, 2.4, lamp(r()));
  }
  const roof = r();
  const ux = between(-0.3, 0.3) * w,
    uz = between(-0.3, 0.3) * d;
  if (roof < 0.28) {
    // A water tank on its steel legs, the cone of its lid.
    const th = between(3.2, 4.4);
    crown(x + ux, z + uz, 3.2, 3.2, H, 2.2, 0x2f2a28);
    crown(x + ux, z + uz, 3.6, 3.6, H + 2.2, th, pick([0x6b5544, 0x5a4638, 0x7c6958, 0x4a3c33]), 'farDrum');
    if (far < 170) crown(x + ux, z + uz, 3.9, 3.9, H + 2.2 + th, 1.3, 0x3f3431, 'farCone');
  } else if (roof < 0.7) {
    crown(x + ux, z + uz, between(2.6, 3.6), between(3, 4.4), H, between(2.3, 3), pick([0x7c6556, 0x8e7a6a, 0x6a5d55]));
  }
  if (r() < 0.3) crown(x - ux * 1.2, z - uz * 1.2, 0.8, between(0.8, 2.6), H, between(1, 2.2), pick([0x7a4636, 0x5e4a40, 0x8a8078]));
  return H;
}

// Houses along one street face of a block: from a to b along the axis,
// footprint depth d, the face pointing along `face`.
function frontage(block, side, d, fine, lot, far) {
  const [x0, x1, z0, z1] = block;
  const alongX = side === 'n' || side === 's';
  // The north and south faces run the whole width; east and west fill in
  // between them.
  let a = alongX ? x0 : z0 + d,
    b = alongX ? x1 : z1 - d;
  if (b - a < 4) return;
  const face = side === 'n' ? [0, -1] : side === 's' ? [0, 1] : side === 'w' ? [-1, 0] : [1, 0];
  const n = Math.max(1, Math.round((b - a) / lot));
  let at = a;
  for (let i = 0; i < n; i++) {
    const end = i === n - 1 ? b : at + ((b - a) / n) * between(0.75, 1.25);
    const w = Math.min(end, b) - at;
    if (w < 3) break;
    const mid = at + w / 2;
    const depth = d * between(0.8, 1);
    let x, z, fw, fd;
    if (alongX) {
      x = mid;
      fw = w - 0.05;
      fd = depth;
      z = side === 'n' ? z0 + depth / 2 : z1 - depth / 2;
    } else {
      z = mid;
      fd = w - 0.05;
      fw = depth;
      x = side === 'w' ? x0 + depth / 2 : x1 - depth / 2;
    }
    house(x, z, fw, fd, face, quarter(x, z), fine, far);
    at += w;
  }
}

function block(b) {
  const [x0, x1, z0, z1, distance] = b;
  const W = x1 - x0,
    D = z1 - z0;
  const fine = distance < 250;
  if (distance > 820) {
    // Far off: one mass for the block, its roof line broken once.
    const q = quarter((x0 + x1) / 2, (z0 + z1) / 2);
    const cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2;
    const tall = r() < q.tall,
      glassy = r() < q.glass;
    const storeys = tall ? between(10, 16) : between(q.low, q.high + 1);
    const H = 1.3 + storeys * 3.25;
    body(cx, cz, W - 1, D - 1, -0.3, H + 0.3, glassy ? pick(glass) : pick(q.walls), glassy ? 'curtainwall' : 'tenement');
    if (r() < 0.45 && distance < 1200) body(cx + between(-0.25, 0.25) * W, cz, W * 0.4, D * 0.7, H, between(3, 10), pick(q.walls));
    return;
  }
  if (!fine) {
    // The middle distance: houses on the two long street fronts, built
    // through the block (no yards to see from a roof this far off).
    const lot = between(18, 30);
    if (W >= D) {
      frontage([x0, x1, z0, (z0 + z1) / 2], 'n', D / 2, false, lot, distance);
      frontage([x0, x1, (z0 + z1) / 2, z1], 's', D / 2, false, lot, distance);
    } else {
      // (frontage() keeps the east and west rows off the corners: widen.)
      frontage([x0, (x0 + x1) / 2, z0 - W / 2, z1 + W / 2], 'w', W / 2, false, lot, distance);
      frontage([(x0 + x1) / 2, x1, z0 - W / 2, z1 + W / 2], 'e', W / 2, false, lot, distance);
    }
    return;
  }
  const lot = between(7, 10.5);
  const d = Math.min(fine ? between(14, 19) : between(17, 24), Math.min(W, D) / 2);
  if (Math.min(W, D) < 2 * d + 4) {
    // A narrow block is built through: one row of houses facing its
    // longer streets.
    if (W >= D) frontage([x0, x1, z0, z1], 'n', D, fine, lot, distance);
    else frontage([x0, x1, z0 - W, z1 + W], 'w', W, fine, lot, distance);
    return;
  }
  for (const side of ['n', 's', 'w', 'e']) frontage([x0, x1, z0, z1], side, d, fine, lot, distance);
}

function cityShapes() {
  seed = 61331;
  shapes.farDrum ??= new T.CylinderGeometry(0.5, 0.5, 1, 7, 1);
  shapes.farCone ??= new T.ConeGeometry(0.5, 1, 7, 1);
}

export function farCity() {
  cityShapes();
  for (const b of blocks(1900)) block(b);
}
