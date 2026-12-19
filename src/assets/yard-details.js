// Profiled sheet metal and folded stock used by small street props.
import * as T from 'three';
import { add, shapes, group, canvas, ring, pi } from '../render.js';
import { sectioned, sweep, mm } from './wildlife.js';

export function cutout(key, outline, holes, thickness, bevel = 0.00035) {
  if (!shapes[key]) {
    const path = new T.Shape(outline.map((a) => new T.Vector2(...a)));
    for (const hole of holes) {
      const p = new T.Path();
      if (typeof hole[0] === 'number') p.absellipse(hole[0], hole[1], hole[2], hole[3] ?? hole[2], 0, 2 * pi, false);
      else {
        for (const pt of hole) p.lineTo(...pt);
        p.closePath();
      }
      path.holes.push(p);
    }
    const g = (shapes[key] = new T.ExtrudeGeometry(path, {
      depth: thickness - 2 * bevel,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 2,
      curveSegments: 12,
    }));
    g.translate(0, 0, -thickness / 2 + bevel);
  }
  return key;
}
export function lid(y, k = 1) {
  const edge = Array.from({ length: 52 }, (_, i) => [0.035 * Math.cos((i * pi) / 26), 0.035 * Math.sin((i * pi) / 26)]);
  group(
    0,
    y,
    0,
    0,
    () => {
      // Coffee is visible below the real opening and through the vent.
      const cover = cutout(
        'coffeeSip',
        edge,
        [
          [0.026, 0, 0.0056, 0.0025],
          [-0.024, 0, 0.001],
        ],
        0.0016,
        0.00022,
      );
      add(cover, 0, 0, 0, 1, 1, 1, 0xf1ece1, 'white', -pi / 2);
      add('round', 0, -0.004, 0, 0.071, 0.002, 0.071, 0x351f14);
      mm(() =>
        sectioned(
          'pressRim',
          [
            [-17, 42],
            [-17, 45],
            [-13, 46],
            [-12, 45],
            [-8, 43],
            [-6, 39],
            [1, 37],
            [2, 35],
            [1, 34],
            [-1, 34],
            [-7, 37],
            [-14, 42],
            [-17, 42],
          ],
          0xf1ece1,
          'white',
          52,
        ),
      );
      ring(0, 0.0006, 0, 0.017, 0.00059, 0xdcd7cd, pi / 2);
    },
    k,
  );
}
export function vapour() {
  if (!shapes.coffeeSteam) {
    const g = (shapes.coffeeSteam = new T.PlaneGeometry(1, 1, 3, 14));
    const { position: p, uv } = g.attributes;
    for (let i = 0; i < p.count; i++) {
      const u = uv.getX(i),
        v = uv.getY(i);
      p.setXYZ(i, (u - 0.5) * (0.006 + 0.011 * v) + 0.004 * Math.sin(v * 8), 0.066 * v, 0.004 * Math.cos(v * 8));
    }
    g.computeVertexNormals();
    canvas('coffeeSteam', 64, 160, (c, w, h) => {
      const glow = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      glow.addColorStop(0, '#fffdfa54');
      glow.addColorStop(1, '#f7f6fa00');
      c.fillStyle = glow;
      c.fillRect(0, 0, w, h);
    });
  }
  add('coffeeSteam', 0, 0, 0, 1, 1, 1, 0xffffff, 'coffeeSteam', 0, 0, 0, 'scar');
}

export function coil(key, x, y, z, r, h, n, thickness, c) {
  group(x, y, z, 0, () => {
    const pts = Array.from({ length: n * 10 + 1 }, (_, j) => {
      const a = (pi * j) / 5;
      return [r * Math.sin(a), (h * j) / (n * 10), r * Math.cos(a), thickness];
    });
    sweep(key, pts, c, 'white', 7, 20 * n);
  });
}

export function labelArc(key, x, y, z, r, w, h, map, a = 0) {
  if (!shapes[key]) shapes[key] = new T.CylinderGeometry(r, r, h, 22, 1, true, (-0.5 * w) / r, w / r);
  add(key, x, y, z, 1, 1, 1, 0xffffff, map, 0, a, 0, 'label');
}

export function milkCrate(side, h, c) {
  const r = side / 2,
    bar = 0.01;
  for (let j = -6; j <= 6; j++) {
    add('box', (j * side) / 13, -0.006, 0, bar, 0.012, side, c);
    add('box', 0, -0.006, (j * side) / 13, side, 0.012, bar, c);
  }
  for (let i = 0; i < 4; i++)
    group(0, 0, 0, (i * pi) / 2, () => {
      for (let j = 0; j <= 8; j++) {
        const len = j >= 3 && j <= 5 ? h - 0.068 : h;
        add('box', (j * (side - 0.012)) / 8 - r + 0.006, -len / 2, r - 0.006, 0.012, len, 0.012, c);
      }
      for (let j = 0; j <= 5; j++) add('box', 0, -0.006 - (j * (h - 0.08)) / 5, r - 0.006, side, 0.012, 0.011, c);
      add('box', 0, -h + 0.011, r - 0.006, side, 0.022, 0.016, c);
    });
}

export function yaleBlade(c) {
  const outline = [
    [-4, -61],
    [-4, -28],
    [-6, -28],
    [-6, -23],
    [-10, -18],
    [-12, -12],
    [-11, -6],
    [-7, -1],
    [0, 0],
    [7, -1],
    [11, -6],
    [12, -12],
    [10, -18],
    [6, -23],
    [6, -28],
    [4, -28],
    [6, -32],
    [2, -36],
    [5, -39],
    [5, -42],
    [1, -45],
    [6, -49],
    [3, -52],
    [5, -56],
    [0, -62],
  ];
  add(
    cutout('smallYale', outline, [[0, -5, 3]], 2.2, 0.22),
    0,
    0,
    0,
    0.001,
    0.001,
    0.001,
    c,
    'white',
    0,
    0,
    0,
    'metal',
  );
  for (const s of [-1, 1]) add('box', -0.002, -0.042, 0.0011 * s, 0.001, 0.036, 0.0005, 0x73552b);
}

// Lathed cross sections perpendicular to the drape, in millimetres. The two
// widths are in the path plane and across it respectively. Rotate the
// plane for a sock hanging over a rail. Pinch both widths to close a toe.
export function stocking(key, rows, c, map = 'white', over = false) {
  if (!shapes[key]) {
    const curve = new T.CatmullRomCurve3(rows.map(([x, y, a, b]) => new T.Vector3(x, y)));
    const n = 32,
      steps = (rows.length - 1) * 5,
      g = (shapes[key] = new T.PlaneGeometry(1, 1, n, steps)),
      p = g.attributes.position;
    let len = 0;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps,
        mid = curve.getPoint(u),
        d = curve.getTangent(u);
      if (i) len += mid.distanceTo(curve.getPoint((i - 1) / steps));
      const j = Math.min(rows.length - 2, Math.floor(i / 5)),
        v = i / 5 - j;
      const a = T.MathUtils.lerp(rows[j][2], rows[j + 1][2], v),
        b = T.MathUtils.lerp(rows[j][3], rows[j + 1][3], v);
      for (let l = 0; l <= n; l++) {
        const angle = (l * 2 * pi) / n,
          k = i * (n + 1) + l;
        const r = 1 + 0.06 * Math.sin(5 * angle + u * 3) + 0.038 * Math.sin(10 * angle - u * 2);
        const offset = r * a * Math.sin(angle),
          z = b * r * Math.cos(angle);
        const x = mid.x - offset * d.y;
        p.setXYZ(k, over ? -z : x, mid.y + offset * d.x, over ? x : z);
        g.attributes.uv.setXY(k, l / n, len);
      }
    }
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i) / len);
    g.computeVertexNormals();
  }
  add(key, 0, 0, 0, 0.001, 0.001, 0.001, c, map, 0, 0, 0, 'velvet');
}

export function clothesPin(x, k = 1) {
  mm(
    () => {
      for (const s of [-1, 1]) {
        const profile = [
          [3, 26],
          [10, 26],
          [13, 7],
          [13, -2],
          [11, -4],
          [12, -9],
          [9, -49],
          [6, -51],
          [1, -48],
          [1, -42],
          [4, -39],
          [4, -34],
          [1, -31],
          [1, -19],
          [5, -15],
          [5, -10],
          [2, -7],
          [6, -4],
          [6, 1],
          [3, 6],
        ];
        const key = cutout(
          'pinJaw' + s,
          profile.map(([z, y]) => [z * s, y]),
          [],
          11,
          0.6,
        );
        add(key, 0, 0, 0, 1, 1, 1, 0xd7b789, 'white', 0, pi / 2);
        sweep(
          'pinWire' + s,
          [
            [-6 * s, -2, 5 * s, 1],
            [-6 * s, -9, 11 * s, 1],
            [0, -10, 11 * s, 1],
            [6 * s, -10, 11 * s, 1],
          ],
          0x6f6d6a,
        );
      }
      group(6, -2, 0, 0, () => coil('pinCoil', 0, 0, 0, 5, 12, 5, 1, 0x6f6d6a), 1, 0, pi / 2);
    },
    x,
    0,
    0,
    0,
    k,
  );
}

// Cut and gathered panels. Each row gives height, half width, pleat depth,
// forward offset and lateral offset. Map woven checks in physical units.
export function frock(key, rows, c, map = 'white', repeat = 0) {
  if (!shapes[key]) {
    const n = 38,
      g = (shapes[key] = new T.PlaneGeometry(1, 1, n, rows.length - 1)),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const j = Math.floor(i / (n + 1)),
        u = (2 * (i % (n + 1))) / n - 1,
        [y, w, d, z = 0, x = 0] = rows[j];
      const f = d * (0.7 * Math.sin(13 * u + y * 0.01) + 0.3 * Math.sin(21 * u - y * 0.05));
      p.setXYZ(i, x + w * u, y + 0.3 * f, z + f);
      if (repeat) g.attributes.uv.setXY(i, (x + w * u) / repeat, y / repeat);
    }
    g.computeVertexNormals();
  }
  add(key, 0, 0, 0, 0.001, 0.001, 0.001, c, map, 0, 0, 0, 'velvet');
}
