import { armSkin } from './sal.js';
import { panel, stitch } from './wardrobe.js';
import { variation } from './street-trees.js';

const { sin, cos, PI, abs, max, exp } = Math;
const brass = 0xb58a49,
  ink = 0x221d1b;
const gauss = (v, w) => exp((-v * v) / (w * w));

// Trouser creases and blouse folds run across the limb on the bias.
// The central shoulder cap slopes into the clavicle, away from the cuff.
function piece(b, rows, tint, side, mode, amount, seam, peak = 0, ny = 30, trouser = false, sleeve = false) {
  const base = rows[0][0],
    length = rows.at(-1)[0] - base;
  const contour = (t, u, extra = 0) => {
    let y = base + u * length,
      k = 0;
    while (k < rows.length - 2 && rows[k + 1][0] < y) k++;
    const [y0, w, d, x = 0, z = 0] = rows[k],
      [y1, r, q, X = 0, Z = 0] = rows[k + 1];
    const v = (y - y0) / (y1 - y0),
      a = PI * 2 * t,
      s = sin(a),
      c = cos(a);
    const edge = gauss(y - peak, 64),
      wave = y + 32 * sin(a * 1.94 + y * 0.006) + 28 * s;
    const diagonal = 3.63 * sin(wave * 0.109) * sin(1.6 * a + y * 0.028) + 3 * sin(wave * 0.258 + a * 0.92);
    let wrinkle =
      amount * (1.632 * sin(7 * a - y * 0.014) + 0.871 * sin(11 * a + 0.0078 * y) + edge * diagonal);
    const warp = 2.7 * amount * sin(3 * a + 1.17) + 1.13 * amount * cos(11 * a) + edge * sin(a) * 3;
    // Let tension from the fly continue over each moving thigh.
    let denim = 1;
    if (trouser) {
      const bias = y - 52 * side * s;
      const pull = gauss(y + 71, 77);
      const folds = pull * (3.7 * sin(.102 * bias) + 2.1 * sin(.174 * bias + .5));
      wrinkle += folds;
      denim = 1 + .029 * folds - .18 * pull - .12 * max(0, -side * s);
    }
    // The outside elbow stretches. Fabric bunches on the inside of
    // the joint, then hangs in longer channels toward the cuff.
    if (sleeve) {
      const upper = peak < -120;
      const toward = s * side;
      // Bias folds meet in a chevron away from the long shoulder seam.
      // A tighter shaded valley follows the broad, rounded face of each fold.
      const ridge = (u, w) => gauss(u, w) - .86 * gauss(u + w, .56 * w);
      const along = (upper ? 1 : -1) * (y - peak);
      const fan = 38 * toward - 15 * c + 5 * sin(2 * a + side);
      const elbow = 8 * ridge(along + .7 * fan + 33, 14)
        + 9 * ridge(along - .64 * fan - 14, 16)
        + 7 * ridge(along + .25 * fan - 64 - 14 * c, 17);
      const pleat = upper
        ? 5.5 * ridge(along - 112 - 49 * toward + 23 * c, 23)
        : 5.7 * ridge(along - 121 + 27 * c + 13 * toward, 19);
      const tension = 3 * sin(5 * a + .012 * y) + 1.7 * cos(9 * a - .018 * y);
      const compression = amount * (elbow * (.59 + .23 * c) + .75 * pleat);
      const dart = gauss(toward + .23, .075) * (upper ? gauss(y + 11, 107) : 0);
      wrinkle = compression + tension - 2.7 * dart + .66 * sin(11 * a + .009 * y);
      denim = (.95 + .033 * compression - .27 * dart) * (1 - .42 * max(0, -toward) ** 2 - .079 * edge);
    }
    const shade = mode === 1 ? 1 - .36 * max(0, -side * s) ** 2 - .11 * edge : denim;
    return [
      x + (X - x) * v + s * (w + (r - w) * v + wrinkle + extra),
      y + warp,
      z + (Z - z) * v + c * (d + (q - d) * v + wrinkle + extra),
      (0.992 + 0.021 * wrinkle - 0.064 * edge) * shade,
    ];
  };
  panel(b, sleeve ? 32 : 24, ny, contour, tint, mode);
  for (const u of [0, 1]) {
    const [_, , , cx = 0, cz = 0] = u ? rows.at(-1) : rows[0];
    panel(
      b,
      24,
      1,
      (t, v) => {
        const [x, y, z] = contour(t, u);
        return [cx + (x - cx) * v, y, cz + (z - cz) * v, 0.68];
      },
      tint,
      mode,
    );
  }
  if (seam) {
    const angle = side < 0 ? 0.728 : 0.272;
    stitch(b, ny, (t) => contour(angle, t, 1.1), seam, 1.147);
    stitch(b, 43, (t) => contour(angle + 0.009, t, 1.27), seam, 0.739, 0.722);
  }
  return contour;
}
function cuff(b, s, shirt, fit, id, at) {
  const runner = id === 5,
    sal = id === 6;
  if (sal) {
    // Two overlapping turns, rounded right around the sleeve.
    for (let k = 0; k < 2; k++) {
      const roll = (t, v) => {
        const a = (v - .5) * PI;
        const u = (.031 + k * .056) + .037 * sin(a) + .005 * sin(4 * PI * t);
        const [x, y, z, shade] = at(t, u, 3 + (k ? 10 : 9) * cos(a));
        return [x, y, z, shade * (.59 + .46 * cos(a))];
      };
      panel(b, 36, 8, roll, shirt, 1);
      stitch(b, 46, (t) => roll(t, .73), 0x90642a, .63, .68);
    }
    return;
  }
  const atHem = (t, v) => {
    const u = v * (runner ? .112 : .145);
    const roll = 2.7 * sin(PI * v) + 1.31 * sin(3 * PI * v);
    return at(t, u, 4.7 + roll);
  };
  const c = runner ? 0x222229 : shirt;
  panel(b, 32, 8, atHem, c, runner ? 10 : 3);
  const trim = [0x905338, 0x304a63, 0x35231c, 0x39392d, 0x191a1d, 0x171416, 0xc18c28, 0x20342a][id];
  // Return the cuff inwards to the dark knitted lining.
  panel(b, 32, 4, (t, v) => {
    const [x, y, z] = atHem(t, 0);
    return [x * (1 - .3 * v), y - sin(v * PI) * 3, z * (1 - .3 * v), .92 - .63 * v];
  }, c);
  for (const v of [0, 0.976]) stitch(b, 32, (t) => atHem(t, v), trim, 1.26);
  stitch(b, 39, (t) => atHem(t, 0.158), trim, 0.71, 0.739);
  if (!runner) {
    const side = s < 0 ? 0.753 : 0.247;
    const p = atHem(side, 0.443).slice(0, 3);
    b.ell(...p, 4.72, 6.12, 6.28, id === 1 || id === 2 ? brass : ink, 0, 12, 11);
  }
}
function bunchedCuff(b, end, w, shade, skin, id, s) {
  if (id === 5 && s < 0) return;
  const r = w * 40;
  b.loft([[end - 14, r * .83, r * .94, 0, 0, .58],
    [end - 12, r, r * 1.08], [end - 7, r * 1.03, r * 1.11],
    [end + 5, r, r * 1.08]], shade, 10, 24);
  if (id === 1) {
    // Both hands pivot at the wrist, unlike the grips defined relative
    // to the larger props. End the forearm within the heel of the palm.
    b.loft([[-280, 4, 5], [-270, 15, 18, 0, 0, .86], [-262, 20, 23, 0, 0, .73],
      [-246, 26, 28, 0, 0, .64]], skin, 8, 18);
  } else if (id < 4 || id === 7) {
    b.loft([[end - 31, 3, 4], [end - 25, 16, 19], [end - 15, 24, 26, 0, 0, .73],
      [end, 27, 31, 0, 0, .65]], skin, 8, 18);
  }
}
function timepiece(b, smart) {
  const h = smart ? -251 : -219;
  // Worn on the outside of a wrist with a real face and radial indices.
  b.loft(
    [
      [h - 13, 42, 49],
      [h - 11, 44, 52],
      [h + 12, 44, 52],
      [h + 14, 42, 48],
    ],
    smart ? ink : 0x55301d,
    3,
    24,
  );
  const mount = (x, r, depth, c, m = 11) => b.ell(-x, h, 0, depth, r, r, c, 0, 20, m);
  mount(42, 19.9, 6.5, smart ? 0x363638 : brass);
  mount(46, 17, 4, smart ? 0x10151b : 0x261f19, 0);
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    const point = (r) => [-50.42, h + cos(a) * r, sin(a) * r];
    b.tube(
      point(14.86),
      point(i % 3 === 0 ? 10.81 : 12.73),
      i % 3 ? 0.59 : 0.84,
      smart ? 0x739999 : 0xeaddbd,
      0.6,
      5,
    );
  }
  for (let i = 0; i < 2; i++)
    b.tube(
      [-50.63, h, 0],
      [-50.72, h + (i ? 11 : -6), i ? 5 : 5.74],
      1.147,
      smart ? 0x87cfdb : 0xebd6b2,
      0.69,
      5,
    );
  b.ell(-51, h, 0, 0.62, 1.37, 1.37, brass, 0, 6, 11);
}
// Sew the chevron to the curved outside of Sal’s sleeve.
function sleeveBadge(b, sleeve) {
  const at = (x, y, depth) => sleeve(.142 + .002 * x, .585 + y / 271, depth);
  const base = (u, v) => {
    const x = 2 * u - 1;
    return at(x * (27 - 6 * (1 - v) ** 3), -34 + 60 * v + (14 - 21 * v) * x * x, 2);
  };
  panel(b, 12, 10, base, 0x55431e);
  for (const k of [0, 1]) {
    stitch(b, 18, (t) => base(t, k), 0x967231, 1.45);
    stitch(b, 18, (t) => base(k, t), 0x967231, 1.45);
  }
  panel(b, 12, 3, (u, v) => at((u - .5) * 32, 11 - 34 * abs(u - .5) + 8 * v, 3.2), 0xc18a31);
  panel(b, 6, 4, (u, v) => at((u - .5) * 16 * v, 19 * v - 17, 3.2), 0xb78734);
}
export function sleeve(upper, lower, id, s, skin, shirt) {
  const sal = id === 6;
  const w = [0.916, 1.014, 0.971, 0.938, 0.991, 0.797, 1.095, 0.954][id];
  const suit = (rows) => rows.map(([y, x, z, ...rest]) => [y, x * w, z * w, ...rest]);
  const shade = [0x936547, 0x2b435b, 0x3f3029, 0x474933, 0x19191c, 0x581a20, 0xa16a27, 0x253429][id];
  const cap = [
    [-137, 65, 74],
    [-70, 70, 82],
    [-40, 72, 82],
    [-12, 68, 79, -3 * s],
    [8, 62, 73, -8 * s],
    [28, 54, 63, -13 * s],
    [38, 48, 53, -19 * s],
    [52, 38, 43, -26 * s],
    [58, 31, 31, -31 * s],
    [64, 11, 14, -41 * s],
  ];
  if (sal) {
    armSkin(lower, s, skin);
    const top = piece(
      upper,
      suit([[-207, 66, 74], [-188, 68, 75], [-171, 64, 75], ...cap]),
      shirt,
      s,
      1,
      0.55,
      shade,
      -156,
      27,
    );
    cuff(upper, s, shirt, w, id, top);
    if (s < 0) timepiece(lower, false);
    else sleeveBadge(upper, top);
  } else {
    const top = piece(
      upper,
      suit([
        [-349, 3, 4],
        [-343, 28, 33],
        [-333, 41, 46],
        [-322, 49, 53],
        [-312, 53, 58],
        [-288, 58, 61],
        [-257, 61, 65],
        [-236, 57, 61],
        [-208, 64, 71],
        ...cap,
      ]),
      shirt,
      s,
      3,
      id === 4 ? .65 : 1,
      shade,
      -238,
      53, false, true,
    );
    // Set-in sleeve seam follows the curved cap over the shoulder.
    const seam = (t, extra) => {
      const h = t * PI, a = .25 - .247 * cos(h);
      return top(a * s, .54 + .445 * sin(h) ** .43, extra);
    };
    stitch(upper, 48, (t) => seam(t, 1.5), shade, 1.65);
    stitch(upper, 56, (t) => seam(t, 2.5), shirt, .91, .68);
    const end = id === 5 && s < 0 ? -229 : id === 1 ? -251 : -264;
    const low = piece(
      lower,
      suit([
        [end, 42, 45],
        [-211, 46, 49],
        [-173, 49, 53],
        [-119, 51, 59],
        [-86, 52, 59],
        [-54, 57, 63],
        [-38, 58, 62],
        [-11, 59, 65],
        [11, 54, 62],
        [28, 45, 54],
        [37, 34, 43],
        [44, 23, 29],
        [48, 2, 3],
      ]),
      shirt,
      s,
      3,
      id === 4 ? .71 : 1,
      shade,
      -71,
      45, false, true,
    );
    lower.ell(0, 0, 0, 58 * w, 58 * w, 63 * w, shirt, 0, 18, 3);
    // Ribbing fills the inside of the open sleeve while the hand turns.
    bunchedCuff(lower, end, w, shade, skin, id, s);
    cuff(lower, s, shirt, w, id, low);
    if (s < 0 && id === 5) {
      lower.loft(
        [
          [-273, 28, 33],
          [-222, 32, 37],
        ],
        skin,
        8,
      );
      timepiece(lower, true);
    }
  }
}

export function legsCloth(upper, lower, id, s, pants) {
  const w = [0.929, 1.018, 1.036, 0.899, 1.042, 0.898, 1.083, 0.982][id];
  const trim = [0x4e5e6e, 0x514b45, 0x917150, 0x252030, 0x282323, 0x748d96, 0x181725, 0x495567][id];
  const cut = (rows) => rows.map(([y, x, z, ...rest]) => [y, x * w, z * w, ...rest]);
  const upperLeg = piece(
    upper,
    cut([
      [-455, 33, 39],
      [-442, 48, 56],
      [-422, 62, 70],
      [-391, 64, 76],
      [-372, 67, 79],
      [-325, 72, 81],
      [-242, 76, 88],
      [-163, 82, 93],
      [-98, 86, 99],
      [-46, 86, 93, -s * 2],
      [-16, 86, 91, -s * 3],
      [36, 79, 81, -s * 9],
      [56, 53, 69, -s * 16],
    ]),
    pants,
    s,
    3,
    0.884,
    trim,
    -367,
    46,
    true,
  );
  const low = piece(
    lower,
    cut([
      [-408, 63, 72],
      [-393, 67, 73],
      [-379, 66, 73],
      [-362, 68, 73],
      [-334, 64, 72],
      [-297, 58, 63],
      [-233, 63, 72, 0, -7],
      [-171, 65, 73, 0, -9],
      [-113, 65, 71, 0, -8],
      [-63, 62, 67, 0, -3],
      [-37, 64, 71],
      [8, 62, 68],
      [42, 51, 53],
      [58, 26, 31],
    ]),
    pants,
    s,
    3,
    0.946,
    trim,
    -355,
    35,
  );
  if (id === 0) {
    const boot = piece(
      lower,
      cut([
        [-411, 71, 82],
        [-349, 77, 89],
        [-215, 81, 94, 0, -10],
        [-155, 83, 97, 0, -9],
        [-142, 84, 98, 0, -8],
      ]),
      0x4a2b20,
      s,
      13,
      0.316,
      0x271813,
      -364,
      16,
    );
    stitch(lower, 36, (t) => boot(t, 0.861, 1.6), 0x9a6c46, 1.112, 0.631);
    stitch(lower, 24, (t) => boot(t, 0.986, 1.9), 0x321d14, 2.693);
    return;
  }
  // Turned-back hem and the two rows of contrasting thread on jeans.
  const rolled = id === 5 || id === 1 || id === 7;
  const hem = (t, u) => low(t, (rolled ? 0.083 : 0.045) * u, 3.1 + 1.46 * sin(u * PI));
  panel(lower, 23, 4, hem, rolled ? trim : pants);
  for (const u of [0, 1]) stitch(lower, 26, (t) => hem(t, u), trim, 1.76);
  stitch(lower, 59, (t) => hem(t, 0.296), rolled ? 0xb09a76 : trim, 0.722, 0.611);
  if (rolled) {
    const r = variation(2143 + id + 3 * s);
    for (let j = 0; j < 33; j++) {
      const a = r(0.384, 0.647),
        [x, y, z] = hem(a, 0);
      lower.tube(
        [x, y, z],
        [x + r(-3, 3), y - r(1.68, 9.5), z - r(2, 6)],
        r(0.263, 0.941),
        j % 6 ? trim : 0xac9d8e,
        0.216,
        4,
      );
    }
  }
  if (id === 2) {
    // The pressed crease resumes on the far side of the bent knee.
    stitch(upper, 22, (t) => upperLeg(0.0002, 0.143 + t * 0.618, 1.17), trim, 0.917);
    stitch(lower, 20, (t) => low(0.0002, 0.16 + t * 0.642, 1.04), trim, 0.953);
  }
}
