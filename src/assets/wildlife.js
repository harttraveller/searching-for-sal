// Dimensions in millimetres. +Z is forward. Keep sections in each animal's
// local coordinates so the same landmarks drive its flight and rest poses.
import * as T from 'three';
import { add, group, shapes, canvas } from '../render.js';
import { loft, tubeMesh } from './profiles.js';

const { sin, cos, PI } = Math;
export const mm = (build, x = 0, y = 0, z = 0, a = 0, k = 1) => group(x, y, z, a, build, k / 1000);
export function sectioned(name, sections, c, map = 'white', n = 26) {
  if (!shapes[name]) {
    loft(name, sections, n);
    // Duplicate only the seam vertices. The interpolated UV across the
    // final sector must cover the last strip, not the entire coat.
    const g = shapes[name],
      idx = Array.from(g.index.array);
    const end = g.attributes.position.count;
    for (const [key, attr] of Object.entries(g.attributes)) {
      const a = Array.from(attr.array);
      for (let i = 0; i < end; i += n) {
        for (let j = 0; j < attr.itemSize; j++) a.push(key === 'uv' && j === 0 ? 1 : attr.array[i * attr.itemSize + j]);
      }
      g.setAttribute(key, new T.Float32BufferAttribute(a, attr.itemSize));
    }
    for (let j = (n - 1) * 6; j < idx.length; j += 6 * n)
      for (let i = j; i < j + 6; i++) if (idx[i] % n === 0) idx[i] = end + idx[i] / n;
    g.setIndex(idx);
  }
  add(name, 0, 0, 0, 1, 1, 1, c, map);
}

// Variable-radius sweep. Keep the cross sections perpendicular to the
// centreline even at the bends of a curled tail or digit.
export function sweep(name, points, c, map = 'white', sides = 10, steps = points.length * 3) {
  if (!shapes[name]) {
    const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
    const g = new T.TubeGeometry(curve, steps, 1, sides);
    const p = g.attributes.position,
      uv = g.attributes.uv;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const t = curve.getUtoTmapping(u) * (points.length - 1),
        j = Math.min(points.length - 2, Math.floor(t));
      const r = T.MathUtils.lerp(points[j][3], points[j + 1][3], t - j);
      const v = curve.getPointAt(u);
      for (let k = 0; k <= sides; k++) {
        const id = i * (sides + 1) + k;
        const a = new T.Vector3().fromBufferAttribute(p, id).sub(v).multiplyScalar(r).add(v);
        p.setXYZ(id, a.x, a.y, a.z);
        uv.setXY(id, k / sides, u);
      }
    }
    g.computeVertexNormals();
    // Close the roots as well. A raised leg can expose its mating face.
    const index = Array.from(g.index.array);
    for (const base of [0, steps * (sides + 1)])
      for (let i = 1; i < sides - 1; i++) {
        if (base) index.push(base, base + i + 1, base + i);
        else index.push(0, i, i + 1);
      }
    g.setIndex(index);
    shapes[name] = tubeMesh(g);
  }
  add(name, 0, 0, 0, 1, 1, 1, c, map);
}

// Dappled down, drawn in imbricated rows over the field marks.
const maps = new Set();
export function coat(name, colors, marks = () => {}, fur = false) {
  if (!maps.has(name)) {
    maps.add(name);
    canvas(
      name,
      512,
      448,
      (c, w, h) => {
        const base = c.createLinearGradient(0, 0, 0, h);
        colors.forEach((v, i) => base.addColorStop(i / (colors.length - 1), v));
        c.fillStyle = base;
        c.fillRect(0, 0, w, h);
        marks(c, w, h);
        let a = 4223;
        const random = () => (a = Math.imul(16807, a) >>> 0) / 4294967296;
        if (!fur)
          for (let j = 22; j >= -2; j--)
            for (let i = -1; i <= 27; i++) {
              const x = (i + (j % 2) / 2) * 20,
                y = j * 20 + 8 * random();
              const g = c.createLinearGradient(x, y, x, y + 33);
              g.addColorStop(0, '#26152400');
              g.addColorStop(0.7, '#15081027');
              g.addColorStop(1, '#fffada2b');
              c.fillStyle = g;
              c.beginPath();
              c.ellipse(x, y, 12, 33, random() * 0.27 - 0.135, 0, PI * 2);
              c.fill();
            }
        for (let i = 0; i < (fur ? 11000 : 3200); i++) {
          const x = random() * w,
            y = random() * (h + 20) - 20;
          c.strokeStyle = i % 2 ? '#ffeddc23' : '#130d1623';
          c.lineWidth = 0.5 + random();
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + (random() - 0.5) * 10, y + random() * 16 + 3);
          c.stroke();
        }
      },
      false,
      65536,
    );
  }
  return name;
}

export function oval(x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) {
  shapes.wildOval ??= new T.SphereGeometry(0.5, 18, 12);
  add('wildOval', x, y, z, w, h, d, c, 'white', rx, ry, rz);
}

export function vane(x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) {
  if (!shapes.flightFeather) {
    const g = (shapes.flightFeather = new T.PlaneGeometry(1, 1, 4, 9));
    const { position: p, uv } = g.attributes;
    for (let i = 0; i < p.count; i++) {
      const x = uv.getX(i) - 0.5,
        t = uv.getY(i);
      p.setXYZ(i, x * sin(PI * t) ** 0.37 * (1.19 - 0.38 * t), 0.25 - 1.5 * x * x - 0.52 * (t - 0.55) ** 2, t - 0.5);
    }
    g.computeVertexNormals();
    canvas('flightFeather', 96, 288, (ctx, w, h) => {
      ctx.fillStyle = '#fffefa';
      ctx.fillRect(0, 0, w, h);
      for (let j = 0; j < 69; j++) {
        ctx.strokeStyle = j % 3 ? '#4f384035' : '#473a3265';
        ctx.beginPath();
        ctx.moveTo(0, 5 * j + 28);
        ctx.lineTo(48, 5 * j);
        ctx.lineTo(w, 5 * j + 28);
        ctx.stroke();
      }
      ctx.fillStyle = '#77685866';
      ctx.fillRect(46, 0, 4, 266);
      ctx.fillStyle = '#fffbdfba';
      ctx.fillRect(46, 0, 2, 262);
      ctx.fillStyle = '#ffe6b86a';
      ctx.fillRect(0, 0, 6, h);
      ctx.fillRect(w - 5, 0, 5, h);
    });
  }
  add('flightFeather', x, y, z, w, h, d, c, 'flightFeather', rx, ry, rz);
}

// Leading edge, secondaries and separated outer primaries of an extended wing.
export function fan(s, base, tip, bar) {
  oval(s * 25, 0, 0, 61, 6, 27, base, 0, 0.02 * s);
  for (let j = 0; j < 19; j++) {
    const a = 0.11 + j * 0.09,
      reach = j < 10 ? 37 : 39 + 14 * sin((j - 10) * 0.34);
    vane(
      s * (7 + j * 2.38 + 0.5 * reach * sin(a)),
      0.5 - 0.1 * j,
      6 - 0.5 * reach * cos(a),
      12,
      3,
      reach,
      j < 10 ? base : tip,
      0,
      -s * a,
    );
  }
  for (let j = 0; j < 14; j++) {
    vane(s * (6 + j * 3.65), 3.4 - 0.018 * (j - 6) ** 2, 1, 9, 2, 24, j % 4 ? base : bar, 0, -s * (0.14 + 0.059 * j));
  }
}

export function digits(x, y, z, c) {
  group(x, y, z, 0, () => {
    for (const a of [-0.55, 0, 0.55, PI])
      group(
        0,
        0,
        0,
        a,
        () => {
          sweep(
            'birdToe',
            [
              [0, 0, 0, 1.35],
              [0, 0.35, 4, 0.95],
              [0, -0.33, 8, 0.81],
              [0, 0, 11, 0.59],
            ],
            c,
            'white',
            7,
            7,
          );
          sweep(
            'birdNail',
            [
              [0, 0.05, 10.7, 0.66],
              [0, -0.05, 12, 0.51],
              [0, -1.32, 13, 0],
            ],
            0x49332d,
            'white',
            6,
            5,
          );
        },
        a === 0 ? 1 : a === PI ? 0.78 : 0.89,
      );
  });
}

export function bill(x, y, z, c, k = 1) {
  group(
    x,
    y,
    z,
    0,
    () => {
      sweep(
        'birdMaxilla',
        [
          [0, 1, -3, 4.8],
          [0, 1, 1, 4.6],
          [0, 0.72, 5, 3.2],
          [0, -0.4, 10, 1.4],
          [0, -1.8, 12, 0],
        ],
        c,
        'white',
        14,
      );
      sweep(
        'birdJaw',
        [
          [0, -2.7, -3, 3.4],
          [0, -3.1, 2, 2.85],
          [0, -3, 5, 2.3],
          [0, -1.9, 11, 0],
        ],
        0x59504a,
      );
      for (const s of [-1, 1]) oval(3.72 * s, 2.3, 2.2, 1, 1.35, 2.2, 0x231811, 0, -s * 0.3);
    },
    k,
  );
}

export function songBody(chick = false) {
  const field = coat(
    chick ? 'chickBreast' : 'sparrowBreast',
    chick
      ? ['#687078', '#85868c', '#b29577', '#e2ccac', '#f6ead4']
      : ['#4d3625', '#704b2c', '#9e8464', '#dacdb3', '#ded5bd'],
  );
  sectioned(
    'songBreast',
    [
      [13, 0, 0, 7],
      [15, 11, 19, 6],
      [20, 18, 28, 3],
      [26, 22, 35, 0],
      [34, 24, 40, 0],
      [42, 24, 39, 4],
      [50, 21, 32, 9],
      [58, 17, 23, 17],
      [65, 10, 14, 22],
      [69, 0, 0, 23],
    ],
    0xffffff,
    field,
  );
  for (let j = -3; j <= 3; j++)
    vane(j * 3.2, 35 - 0.65 * Math.abs(j), -57, 10, 3, 68 - Math.abs(j), chick ? 0x565960 : 0x795639, 0.03, -0.055 * j);
}

export function songFace(chick = false, male = true) {
  const field = coat(
    chick ? 'chickCap' : male ? 'houseSparrow' : 'henSparrow',
    chick
      ? ['#1a1517', '#282425', '#282427', '#fff4dd', '#e6e2d0', '#2c2022']
      : male
        ? ['#898581', '#726e63', '#42241b', '#dbcdb8', '#c7bba1', '#45352b']
        : ['#926f49', '#876949', '#bea17b', '#d7bb91', '#b29a76'],
    (c, w, h) => {
      if (!chick)
        for (const s of [-1, 1]) {
          c.fillStyle = male ? '#8d4424' : '#60472c';
          c.beginPath();
          c.ellipse(w / 2 + s * 90, 158, 75, male ? 59 : 20, -s * 0.34, 0, 2 * PI);
          c.fill();
        }
      if (chick || male)
        for (const x of [0, w]) {
          c.fillStyle = '#242023';
          c.beginPath();
          c.ellipse(x, h, 103, 185, 0, 0, 2 * PI);
          c.fill();
        }
    },
  );
  sectioned(
    'songSkull',
    [
      [42, 0, 0, 23],
      [46, 11, 13, 25],
      [52, 16, 17, 27],
      [59, 18, 20, 28],
      [66, 18, 20, 28],
      [72, 16, 18, 28],
      [78, 11, 13, 27],
      [81, 6, 7, 27],
      [82, 0, 0, 27],
    ],
    0xffffff,
    field,
  );
  for (const s of [-1, 1]) {
    oval(s * 15.6, 66, 37, 5.1, 7.7, 7.8, chick ? 0x52443c : 0x392d28, 0, -s * 0.5);
    oval(s * 16.25, 66, 37.5, 5.1, 6.3, 6.15, 0x100d0c, 0, -s * 0.5);
    oval(s * 17.79, 67.42, 39.33, 1.27, 1.27, 1.27, 0xfff7ee);
  }
  bill(0, 62, 46, chick ? 0x282529 : male ? 0x39302a : 0xb29164, chick ? 0.8 : 1.15);
}

export function songWing(chick = false, spread = false, angle = 0.25, feet = false) {
  const base = chick ? 0x8b8990 : 0x946137,
    tip = chick ? 0x54565e : 0x543622;
  for (const s of [-1, 1]) {
    if (spread) group(16 * s, 45, 0, 0, () => fan(s, base, tip, 0xddc7a4), 1, 0, s * angle);
    else {
      oval(s * 19, 40, -6, 15, 29, 60, base, -0.22, 0.11 * s);
      for (let j = 0; j < 9; j++) {
        const a = j / 8;
        vane(
          s * (13 + 10 * sin(a * PI)),
          53 - 24 * a,
          -23,
          13,
          4,
          71 - 9 * a,
          j % 2 ? base : tip,
          -0.23,
          s * 0.26,
          -s * (0.4 + 2.1 * a),
        );
      }
      for (let row = 0; row < 4; row++)
        for (let j = 0; j < 6; j++) {
          const a = 0.38 + j * 0.42;
          vane(
            s * (15 + 12 * sin(a)),
            42 + 14 * cos(a) - row * 1.3,
            12 - row * 8,
            10,
            3,
            26,
            row === 1 ? 0xe2d6c1 : j % 2 ? base : tip,
            -0.26,
            0.13 * s,
            -s * a,
          );
        }
    }
    if (feet) {
      const x = s * 10,
        c = chick ? 0x564843 : 0xca8b6f;
      group(x, 0, 0, 0, () =>
        sweep(
          'songHock',
          [
            [0, 24, 1, 2.4],
            [0, 11, -3, 1.7],
            [0, 2, 5, 1.35],
            [0, 1.4, 6, 1],
          ],
          c,
        ),
      );
      digits(x, 1.37, 6, c);
    }
  }
}

export function cockSparrow(x, y, z) {
  mm(
    () => {
      songBody();
      songFace();
      songWing(false, false, 0, true);
    },
    x,
    y - 0.034,
    z,
    PI / 2,
    1.06,
  );
}

export function pigeonHead() {
  mm(() => {
    const neck = coat('pigeonNeck', ['#626b7d', '#49576a', '#424957', '#354c5c', '#39746a', '#59415d', '#747686']);
    sectioned(
      'rockDove',
      [
        [91, 0, 0, 23],
        [100, 30, 32, 32],
        [120, 41, 49, 40],
        [140, 41, 48, 49],
        [157, 37, 43, 59],
        [174, 33, 39, 71],
        [189, 32, 37, 76],
        [200, 30, 34, 76],
        [210, 24, 27, 76],
        [217, 15, 17, 76],
        [220, 0, 0, 76],
      ],
      0xffffff,
      neck,
    );
    for (const s of [-1, 1]) {
      oval(s * 29.4, 189, 89, 8, 15, 15, 0xaa8d7c, 0, -s * 0.38);
      oval(s * 31.4, 189, 90, 6, 11.5, 11.5, 0xee903b, 0, -s * 0.38);
      oval(s * 33, 189, 90.7, 4.5, 7, 7, 0x161217);
      oval(s * 34.6, 190.6, 92.3, 1.9, 1.9, 1.9, 0xfff9da);
    }
    group(
      0,
      180,
      110,
      0,
      () => {
        bill(0, 0, 0, 0x302935, 2);
        for (const s of [-1, 1]) oval(s * 4, 6, 3, 10, 9, 15, 0xd8d3cf, 0.27);
      },
      1,
      0.13,
    );
  });
}

export function pigeonBreast(c) {
  mm(() =>
    sectioned(
      'doveBreast',
      [
        [48, 0, 0, 12],
        [52, 24, 44, 9],
        [66, 42, 78, 4],
        [86, 51, 94, 0],
        [106, 54, 100, -5],
        [126, 52, 96, -7],
        [145, 45, 73, 0],
        [159, 29, 43, 20],
        [166, 0, 0, 34],
      ],
      c,
      coat('doveGrey', ['#dfdbdc', '#faf9ff', '#f4f3fd', '#b5aebb']),
    ),
  );
}

// A mackerel tabby's stripes narrow at the sides and dissolve into the bib.
export function brindle() {
  return coat(
    'wildTabby',
    ['#665d56', '#948677', '#a69682', '#c1ad99'],
    (c, w, h) => {
      for (let i = 0; i < 9; i++) {
        c.fillStyle = '#534944';
        c.beginPath();
        const y = 55 * i + 20;
        c.moveTo(40, y);
        c.bezierCurveTo(233, y - 88, 252, y + 54, 472, y - 7);
        c.bezierCurveTo(245, y + 112, 215, y - 46, 40, y);
        c.fill();
      }
      for (const x of [0, w]) {
        c.beginPath();
        c.ellipse(x, h * 0.63, 62, 300, 0, 0, 2 * PI);
        c.fillStyle = '#e2d6be';
        c.fill();
      }
    },
    true,
  );
}

export function bands(name, a, b, n = 6) {
  return coat(
    name,
    [a, a],
    (c, w, h) => {
      c.fillStyle = b;
      for (let j = 0; j < n; j++) c.fillRect(0, (j * h) / n, w, (h / n) * 0.43);
    },
    true,
  );
}
export function paw(x, y, z, c) {
  group(x, y, z, 0, () => {
    oval(0, 0, 0, 32, 21, 31, c);
    for (let j = -1; j <= 1; j++) oval(10 * j, -3, 12 - 2 * Math.abs(j), 11, 15, 17, c, 0.13, j * 0.09);
  });
}

export function catFace(asleep = false) {
  const cap = coat(
    'wildCatCap',
    ['#685b51', '#968777', '#9f9081', '#ddcdb2'],
    (c, w, h) => {
      for (const x of [0, w]) {
        c.fillStyle = '#443937';
        for (let j = -2; j <= 2; j++) {
          c.beginPath();
          c.moveTo(x + j * 14 - 11, 0);
          c.lineTo(x + j * 34, 187 - Math.abs(j) * 20);
          c.lineTo(x + j * 14 + 11, 0);
          c.fill();
        }
      }
    },
    true,
  );
  sectioned(
    'wildCatSkull',
    [
      [-37, 0, 0, 13],
      [-33, 19, 22, 12],
      [-25, 31, 33, 9],
      [-13, 42, 40, 3],
      [0, 44, 41, 0],
      [12, 41, 39, -1],
      [25, 33, 31, -2],
      [35, 18, 17, -2],
      [39, 0, 0, 0],
    ],
    0xffffff,
    cap,
  );
  for (const s of [-1, 1]) {
    oval(s * 8, -15, 39, 23, 22, 21, 0xede0c7);
    if (asleep) {
      sweep(
        'closedLid' + s,
        [
          [10 * s, 9, 37, 0],
          [18 * s, 6, 36.5, 1.4],
          [27 * s, 9, 30.5, 0],
        ],
        0x251f19,
      );
    } else {
      group(19 * s, 7, 34, -0 + s * 0.41, () => {
        oval(0, 0, 0, 19, 15, 8, 0x241f1b);
        oval(0, 0, 1, 16, 12.8, 8.4, 0xc59945);
        oval(0, 0, 4.4, 3, 11.7, 2.4, 0x18130e);
        oval(-2.5, 2.8, 4.8, 2.4, 2.4, 1.2, 0xfffbec);
      });
    }
    for (let j = -1; j <= 1; j++) {
      sweep(
        'wildWhisker' + s + j,
        [
          [s * 12, -15 + j * 3, 46, 0.55],
          [s * 37, -13 + 6 * j, 54, 0.41],
          [s * 74, -18 + 12 * j, 48, 0],
        ],
        0xf5e8d1,
        'white',
        5,
        8,
      );
      oval(s * 12, -15 + j * 3, 46, 1.65, 1.65, 1.65, 0x715846);
    }
  }
  sectioned(
    'wildCatNose',
    [
      [-13, 0, 0, 48],
      [-10, 4, 2, 48],
      [-7, 6, 3.5, 47],
      [-5, 4, 2.7, 46],
      [-4, 0, 0, 46],
    ],
    0xb4786b,
    'white',
    12,
  );
}
export function catEar(s) {
  sectioned(
    'wildEar' + s,
    [
      [-18, 0, 0],
      [-13, 15, 10, -2],
      [-4, 18, 11, 0],
      [8, 14, 8, 0, 4 * s],
      [21, 8, 5, 0, 9 * s],
      [29, 3, 3, 1, 12 * s],
      [32, 0, 0, 1, 13 * s],
    ],
    0x817365,
  );
  sectioned(
    'wildEarLining' + s,
    [
      [-10, 0, 0, 6],
      [-5, 13, 4, 8],
      [7, 10, 3, 6, 4 * s],
      [19, 5, 2, 4, 9 * s],
      [27, 0, 0, 4, 12 * s],
    ],
    0xba8b7e,
  );
}

// A folded rectangle following a measured cross-section, with a rolled hem.
export function clothFold(key, profile, width, c, map = 'white', wave = 0.003) {
  if (!shapes[key]) {
    const g = (shapes[key] = new T.PlaneGeometry(1, 1, 36, profile.length - 1));
    const p = g.attributes.position;
    // Distribute print along the fabric itself. Narrow rolled hems
    // should not consume as much texture as the large flat panels.
    const distances = [0];
    for (let j = 1; j < profile.length; j++) {
      const [y, z] = profile[j],
        [y0, z0] = profile[j - 1];
      distances.push(distances[j - 1] + Math.hypot(y - y0, z - z0));
    }
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        j = Math.floor(i / 37);
      const [y, z] = profile[j];
      g.attributes.uv.setY(i, 1 - distances[j] / distances[profile.length - 1]);
      const f = wave * (0.56 * sin(14 * x) + 0.44 * cos(43 * x + 0.65 * j));
      p.setXYZ(i, x * width, y + f, z + f * 1.2);
    }
    g.computeVertexNormals();
  }
  add(key, 0, 0, 0, 1, 1, 1, c, map, 0, 0, 0, 'velvet');
}

// Pendant ears fold outward from the root. Coordinates in the dog's frame,
// nose towards +X, origin at the ear hinge.
export function dogEar(s, c) {
  sectioned(
    'houndEar' + s,
    [
      [-92, 0, 0, 17 * s, -14],
      [-88, 15, 6, 17 * s, -15],
      [-76, 24, 8, 20 * s, -13],
      [-54, 29, 9, 21 * s, -11],
      [-23, 32, 10, 16 * s, -5],
      [-8, 29, 13, 9 * s, 1],
      [0, 23, 12, -2 * s, 3],
      [8, 16, 8, -8 * s, 4],
      [13, 0, 0, -10 * s, 6],
    ],
    c,
    coat('houndUnder', ['#fffdf3', '#dcc1ae', '#f4d6bd'], undefined, true),
  );
  sweep(
    'earFold' + s,
    [
      [20, 3, 1 * s, 4],
      [22, -13, 10 * s, 7],
      [18, -32, 16 * s, 7],
      [13, -56, 21 * s, 5],
      [6, -72, 20 * s, 0],
    ],
    c,
  );
}

export function dogHead(wire) {
  const fur = coat(
    wire ? 'wirehair' : 'wagonCoat',
    wire
      ? ['#574534', '#7a6149', '#967f67', '#b4a68e', '#ae9477']
      : ['#86532d', '#a16b39', '#b67b45', '#d8ad7a', '#eed7b7'],
    undefined,
    true,
  );
  group(0, 0, 0, PI / 2, () => {
    sectioned(
      'houndSkull',
      [
        [-62, 0, 0, 104],
        [-59, 17, 53, 109],
        [-52, 29, 86, 99],
        [-39, 41, 102, 87],
        [-21, 49, 112, 79],
        [-7, 53, 110, 78],
        [3, 54, 96, 66],
        [12, 52, 75, 49],
        [24, 46, 62, 48],
        [40, 33, 45, 50],
        [50, 21, 26, 51],
        [54, 0, 0, 49],
      ],
      0xffffff,
      fur,
      34,
    );
    for (const s of [-1, 1]) {
      oval(33 * s, 16, 104, 15, 18, 17, 0x352417);
      oval(35 * s, 16, 108, 12, 14, 14, 0x18100e);
      oval(38 * s, 19, 113, 3.5, 3.5, 3.5, 0xfff6de);
      oval(8 * s, -11, 198, 8, 6, 5, 0x0c0908, 0, 0.35 * s);
      sweep(
        'houndLip' + s,
        [
          [29 * s, -34, 137, 0],
          [26 * s, -40, 157, 1.7],
          [20 * s, -39, 174, 2.1],
          [0, -38, 190, 1.1],
        ],
        0x442e24,
      );
      if (wire) {
        sweep(
          'houndBrow' + s,
          [
            [42 * s, 22, 82, 2],
            [32 * s, 31, 96, 8],
            [22 * s, 30, 108, 6],
            [17 * s, 27, 120, 0],
          ],
          0xb4a68e,
        );
        for (let j = 0; j < 10; j++) {
          const z = 135 + j * 5,
            x = (31 - j * 0.9) * s;
          sweep(
            'houndBeard' + s + j,
            [
              [x * 0.72, -23, z, 6],
              [x, -39, z + 6, 5],
              [x, -56 - (j % 4) * 4, z + 9, 0],
            ],
            j % 2 ? 0xc2b09a : 0xae987f,
            'white',
            6,
            6,
          );
        }
      }
    }
    oval(0, -12, 189, 35, 24, 22, 0x211b19);
  });
}

// Curled petals, each one scooped at the centre and lifted at the edges.
export function bloom(x, y, z, c, k = 1) {
  if (!shapes.marigoldPetal) {
    const g = (shapes.marigoldPetal = new T.PlaneGeometry(1, 1, 4, 5));
    const { position: p, uv } = g.attributes;
    for (let i = 0; i < p.count; i++) {
      const t = uv.getY(i),
        u = uv.getX(i) - 0.5;
      p.setXYZ(i, u * (0.42 + 0.68 * t), t * (1 - t) + u * u * 0.66 + 0.12 * cos(u * 2 * PI) * t, t - 0.23 * u * u);
    }
    g.computeVertexNormals();
  }
  group(
    x,
    y,
    z,
    0,
    () => {
      for (let j = 0; j < 25; j++) {
        const u = j / 25;
        add(
          'marigoldPetal',
          0,
          j * 0.00031,
          0,
          0.0085,
          0.005,
          0.021 - 0.011 * u,
          j % 4 ? c : 0xc96a1b,
          'white',
          -0.26 - 0.74 * u,
          j * 2.4,
          sin(j) * 0.32,
        );
      }
      oval(0, 0.014, 0, 0.012, 0.006, 0.012, 0xdb7e12);
    },
    k,
  );
}
