import * as T from 'three';
import { box, add, pi, shapes, group } from './render.js';
import { farCity } from './far/city.js';
import { river, glassTowers } from './far/river.js';
import { bulkhead, jersey } from './far/plan.js';

const brick = [0xbf8674, 0x9c5943, 0x96725d, 0xe2b897, 0xb68876, 0x9c7364, 0xdfc9ac, 0x8e5341, 0xd6b58d];
const blue = [0x7e8a94, 0x8a949c, 0x939a9f, 0x646c74, 0x77818a, 0xb8ad9e];
const bright = 0xe0c29c,
  slate = 0x594c46;
const paint = (x, z, w, d, h, c, mode = 'tenement', base = 0, kind = 'box') =>
  add(kind, x, base + h / 2, z, w, h, d, c, 'white', 0, 0, 0, mode);
const cap = (x, z, w, d, h, c, y = 0, kind) => paint(x, z, w, d, h, c, 'crown', y, kind);

function form(kind, lower, upper) {
  // Independent facets let the glass on alternate sides pick up the sunset.
  const vertices = [],
    uv = [];
  function face(a, b, c) {
    vertices.push(...a, ...b, ...c);
    uv.push(0, 0, 1, 0, 0.5, 1);
  }
  const p = lower.map(([x, z]) => [x, -0.5, z]);
  const t = upper.map(([x, z]) => [x, 0.5, z]);
  for (let i = 0; i < p.length; i++) {
    const j = (i + 1) % p.length;
    face(p[i], t[i], p[j]);
    face(p[j], t[i], t[j]);
    face(t[i], [0, 0.5, 0], t[j]);
  }
  const g = (shapes[kind] = new T.BufferGeometry());
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
}
function landmarks() {
  const footprint = [
    [-0.5, -0.5],
    [0.5, -0.5],
    [0.5, 0.5],
    [-0.5, 0.5],
  ];
  form(
    'oneWorld',
    footprint.flatMap((x) => [x, x]),
    [
      [-0.49, 0],
      [0, -0.49],
      [0, -0.49],
      [0.49, 0],
      [0.49, 0],
      [0, 0.49],
      [0, 0.49],
      [-0.49, 0],
    ],
  );
  form('yards', footprint, [
    [-0.436, -0.424],
    [0.386, -0.5],
    [0.503, 0.403],
    [-0.411, 0.503],
  ]);
  const pts = shapes.yards.attributes.position;
  for (let i = 0; i < pts.count; i++) if (pts.getY(i) > 0.4) pts.setY(i, 0.509 - 0.261 * (0.5 + pts.getX(i)));
  shapes.yards.computeVertexNormals();

  // Herald Square, north-east of Hudson: limestone piers, setbacks, lantern.
  group(1241, 0, -1932, -0.278, () => {
    let y = 0;
    for (const [w, d, h] of [
      [129, 80, 56],
      [94, 75, 29],
      [87, 69, 32],
      [74, 55, 47],
      [61, 49, 138],
      [49, 43, 17],
      [32, 31, 11],
      [22, 21, 16],
    ]) {
      paint(0, 0, w, d, h, 0xb59276, 'tenement', y);
      for (let i = -4; i <= 4; i++) cap(i * w * 0.1135, 0, w * 0.032, d + 2.2, h + 1.2, bright, y);
      for (let i = -2; i <= 2; i++) cap(0, i * d * 0.183, w + 2, d * 0.043, h + 0.9, 0xceac89, y);
      cap(0, 0, w + 1, d + 1, 1.74, 0xffdfb8, y + h - 1.671);
      y += h;
    }
    for (let [w, h] of [
      [14, 17],
      [11, 16],
      [7, 25],
      [3, 38],
      [1.8, 12],
    ]) {
      cap(0, 0, w, w, h, w > 6 ? bright : 0x694a32, y, 'pole');
      y += h;
    }
  });
  // A second stepped tower to the north, its crown a stack of arches under
  // a needle.
  group(705, 0, -2580, 0.31, () => {
    let y = 0;
    for (const [w, h] of [
      [58, 70],
      [46, 60],
      [38, 95],
      [30, 22],
    ]) {
      paint(0, 0, w, w, h, 0xa99a88, 'tenement', y);
      cap(0, 0, w + 1, w + 1, 1.2, 0xcfc2ae, y + h - 1.2);
      y += h;
    }
    for (const [w, h] of [
      [24, 9],
      [18, 9],
      [12, 9],
      [6, 8],
    ]) {
      cap(0, 0, w, w, h, 0xc8c6c0, y, 'tankCap');
      y += h - 2;
    }
    cap(0, 0, 1.4, 1.4, 48, 0xb9b6ae, y, 'pole');
  });
  // North from the crosswalk are the angular towers of Hudson Yards.
  for (const [x, z, w, d, h, rotation] of [
    [-156, -1942, 91, 76, 388, 0.44],
    [3, -2027, 84, 89, 327, -0.234],
    [-75, -2121, 70, 64, 281, 0.082],
    [-296, -2016, 88, 75, 296, 2.31],
    [175, -2169, 64, 59, 323, 0.87],
  ]) {
    group(x, 0, z, rotation, () => {
      paint(0, 0, w, d, h, 0x88939c, 'curtainwall', 0, 'yards');
      if (h === 388) {
        cap(36, 13, 62, 37, 7, 0x9eabb3, 285);
        cap(0, 0, 9, 13, 45, 0xa08470, h - 63);
      }
    });
  }
  // Downtown: a single faceted tower rises to a radio antenna.
  group(-171, 0, 2462, 0.142, () => {
    paint(0, 0, 72, 72, 59, 0x85909a, 'curtainwall');
    paint(0, 0, 72, 72, 358, 0x7d8c99, 'curtainwall', 59, 'oneWorld');
    cap(0, 0, 47, 47, 7, 0xb0b9c3, 414, 'pole');
    for (let j = 0; j < 3; j++) cap(0, 0, 41 - j * 5, 41 - j * 5, 1.8, 0x687985, 416 + 6 * j, 'pole');
    cap(0, 0, 5.8, 5.8, 83, 0xa5a095, 417, 'pole');
    cap(0, 0, 2.2, 2.2, 41, 0x46414a, 500, 'pole');
    paint(139, -27, 69, 74, 317, 0x7e8b96, 'curtainwall');
    paint(131, -27, 47, 59, 53, 0x7a8288, 'curtainwall', 300);
    paint(226, 168, 64, 63, 292, 0x8b939e, 'curtainwall');
    paint(-179, 144, 62, 62, 228, 0x7a838e, 'curtainwall');
  });
}
export function distantTank(x, z, h, close) {
  let k = close ? 'ledge' : 'crown';
  const beam = (u, y, v, w, H, d, c = 0x39312f, kind = 'box') =>
    paint(x + u, z + v, w, d, H, c, k, h + y, kind);
  for (let s of [-1, 1]) {
    for (let t of [-1, 1]) {
      beam(0.934 * s, 0.24, 0.932 * t, 0.151, 2.51, 0.151);
      if (close) box(x + 0.934 * s, h + 1.411, z, 0.079, 0.083, 3.012, 0x373132, 'white', 0, t * 0.889, 0, k);
    }
    beam(0.949 * s, 2.677, 0, 0.213, 0.179, 3.27);
    beam(0, 0.173, s * 0.948, 3.36, 0.172, 0.326);
  }
  beam(0, 0, 0, 0.302, 2.821, 0.312, 0x8b8177, 'pole');
  beam(0, 2.841, 0, 3.359, 3.647, 3.359, 0x7c6958, 'pole');
  for (let m = 0; m < 6; m++) beam(0, 2.981 + 0.661 * m, 0, 3.408, 0.066, 3.408, 0x352f2e, 'pole');
  beam(0, 6.446, 0, 3.624, 0.729, 3.624, 0x463938, 'tankCap');
  beam(0, 7.161, 0, 0.156, 0.388, 0.156, 0x624f3c, 'pole');
}
export function horizon() {
  shapes.tankCap ??= new T.CylinderGeometry(0.052, 0.5, 1, 40);
  landmarks();
  let seed = 76325;
  const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const pick = (xs) => xs[Math.floor(r() * xs.length)];
  // The blocks round the block out to about 1.9 km, the river, its shores,
  // the bridges and what moves on the water and in the air: src/far/.
  farCity();
  glassTowers();
  river();
  const clusters = [
    // x, z, radius, buildings, max height
    [1240, -2324, 694, 97, 265],
    [-45, -2243, 692, 67, 223],
    [539, -1915, 255, 51, 201],
    [2127, -1633, 743, 90, 150],
    [2309, -7, 971, 50, 80],
    [221, 2735, 612, 68, 246],
    // Jersey City, south-west across the river; Hoboken stays low (far/river.js).
    [-2500, 2050, 620, 55, 190],
    [1766, 1767, 677, 45, 130],
  ];
  for (const [X, Z, radius, count, tall] of clusters) {
    for (let k = 0; k < count; k++) {
      const x = X + radius * (r() - 0.5) * 2,
        z = Z + radius * (r() - 0.5) * 2;
      const w = 31 + 55 * r(),
        h = 49 + (tall - 44) * r() ** 2;
      // Nothing stands in the river.
      if (x < bulkhead - w / 2 && x > jersey(z) + w / 2) {
        continue;
      }
      const glass = r() > 0.63,
        color = pick(glass ? blue : brick),
        style = glass ? 'curtainwall' : 'tenement';
      paint(x, z, w, w * 0.778, h, color, style);
      if (!glass && r() < 0.8) {
        paint(x, z, w * 0.786, w * 0.65, h * 0.133, color, style, h);
        if (r() < 0.53) cap(x, z, w * 0.5, w * 0.45, h * 0.067, color, h * 1.13);
        if (r() < 0.38) cap(x, z, 1.34, 1.34, h * 0.311, slate, h * 1.119);
      } else if (r() < 0.49) cap(x, z, w * 0.75, w * 0.614, 7.242, 0x65615d, h);
    }
  }
  // Ground beneath the neighbouring blocks and beyond the back yards.
  const ground = (x, z, w, d, h, c, y) => paint(x, z, w, d, h, c, 'ledge', y);
  for (let s of [-1, 1]) {
    // Leave the actual basement and yard footprints clear down to grade.
    // (Past them the ground is far/river.js's disc.)
    ground(5.625 + s * 49.59, 0, 43.82, 38, 1, 0x5d5549, -1.213);
  }
  ground(5.625, 0, 754, 754, 2, 0x423f40, -10);
}
