// Paper patterns follow the fitted shape, including the seam allowance.
// y is height from the sole. Angles measure distance around the front.
import { variation } from './street-trees.js';

const { sin, cos, abs, PI, pow, exp, max, min } = Math;
function smoothstep(x, lo, hi) {
  const t = min(1, max(0, (x - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
}
const gauss = (x, w) => exp(-(x * x) / (w * w));
const ink = 0x221e1c,
  brass = 0xbc904d,
  leather = 0x513221;
export function panel(b, cols, rows, point, colour, mode = 3) {
  for (let row = 0; row <= rows; row++) {
    for (let k = 0; k <= cols; k++) {
      const u = k / cols,
        v = row / rows;
      const [x, y, z, light = 1] = point(u, v);
      const i = b.p.length / 3;
      b.v(x, y, z, colour, light, mode, u, v);
      if (k && row) b.i.push(i - cols - 2, i - cols - 1, i, i, i - 1, i - cols - 2);
    }
  }
  b.grid(cols, rows);
}
export function stitch(b, count, at, colour, r = 1.14, run = 1, mode = 3) {
  for (let k = 0; k < count; k++) {
    b.tube(at(k / count).slice(0, 3), at((k + run) / count).slice(0, 3), r, colour, r, 5, mode);
  }
}
function button(b, p, r, col, metal = false) {
  const [x, y, z] = p;
  b.ell(x, y, z, r, r, 2.86, col, 0, 12, metal ? 11 : 0);
  b.ell(x, y, z + 1.23, r * 0.726, r * 0.737, 1.87, metal ? col : 0x382e24, 0, 10, metal ? 11 : 0);
  if (!metal) {
    for (const s of [-1, 1]) b.ell(x + s * r * 0.301, y + s * 0.67, z + 2.63, 0.985, 0.985, 0.93, ink, 0, 6);
    b.tube([x - 1.93, y - 0.48, z + 3.27], [x + 1.93, y + 0.48, z + 3.27], 0.566, 0x9d8668, 0.542, 5);
  }
}
function neckline(b, id, skin) {
  if (id === 6) {
    // Follow the two tendons from just behind the jaw to the notch
    // between the collarbones. The lower rings tuck inside the T-shirt.
    panel(b, 52, 36, (u, v) => {
      const a = (u - .5) * 2 * PI, c = cos(a), y = 1422 + 210 * v;
      const nape = smoothstep(y, 1485, 1650);
      const flare = 25 * (1 - smoothstep(y, 1430, 1526)) - 14 * nape;
      const front = max(0, c);
      const tendon = gauss(abs(a) - .26 - .0074 * (y - 1460), .19) * gauss(y - 1515, 59);
      const throat = gauss(a, .28) * gauss(y - 1510, 12);
      const fold = gauss(y - 1482 - 17 * (1 - c), 3.9) + .6 * gauss(y - 1504 - 13 * (1 - c), 4);
      const relief = 6.1 * tendon + 4.7 * throat - 1.96 * fold * front;
      const shade = .97 - .43 * smoothstep(y + 23 * front, 1491, 1572) - .124 * fold * front + .081 * tendon;
      return [(74 + flare + relief) * sin(a), y, (72 + flare + relief) * c + 4 + 36 * nape, shade];
    }, skin, 8);
    return;
  }
  const w = [0.88, 1.08, 0.931, 1, 0.978, 0.847, 1.16, 0.95][id];
  // Leave the base under the collar and slope the nape forward into
  // the skull, keeping the last ring buried as the head turns.
  b.loft(
    [
      [1422, 97, 97],
      [1457, 87, 78, 0, -7],
      [1486, 73, 64, 0, -8],
      [1514, 60, 59, 0, -2, 0.966],
      [1539, 59, 59, 0, 6, 0.879],
      [1567, 58, 61, 0, 15, 0.836],
      [1593, 59, 62, 0, 22, 0.786],
      [1614, 58, 59, 0, 29, 0.766],
      [1632, 52, 53, 0, 37, 0.765],
      [1645, 32, 34, 0, 49, 0.765],
    ].map(([y, x, z, ...rest]) => [y, x * w, z * w, ...rest]),
    skin,
    8,
    34,
    0.534,
  );
  if (id === 2) b.ell(0, 1502, 46 * w, 19, 23, 8, skin, 0, 14, 8);
}
// Across the grain, at each station the side seam relaxes and the front
// follows the chest. Bias folds run diagonally from the waist to the arm.
function cutCoat(id) {
  const sal = id === 6,
    seated = id === 0 || id === 7;
  const hem = [851, 922, 881, 880, 911, 941, 984, 913][id];
  const size = [0.917, 1.045, 1.012, 0.968, 1.022, 0.863, 1.037, 0.972][id];
  const depth = [0.951, 0.996, 1.032, 1.045, 0.983, 0.876, 1.064, 0.954][id];
  const waist = [0.931, 0.979, 0.994, 0.947, 0.988, 0.884, 1.112, 1.064][id];
  const lock = [1341, 1406, 1318, 1411, 1345, 1407, 1397, 1397][id];
  const stations = [
    [hem, 204, 169, 0],
    [hem + 13, 207, 166, 0],
    [hem + 38, 205, 154, 0],
    [max(1053, hem + 56), 185, 137, 1],
    [1116, 177 * waist, 134 * waist, 2],
    [1186, 172 * waist, 128 * waist, 2],
    [1241, 178, 130, 2],
    [1314, 193, 138, 4],
    [1361, 205, 140, 0],
    [1409, 214, 132, -3],
    [1438, 208, 118, -5],
    [1468, 187, 101, -9],
    [1483, 161, 91, -10],
    [1498, 123, 78, -9],
    [1511, 85, 70, -9],
    [1516, 61, 59, -9],
  ];
  const opening = (y, s = 1) => {
    const v = smoothstep(y, lock, 1532);
    const hemline = (1 - smoothstep(y, hem, 1021)) * (seated ? 0.286 : id === 2 ? 0.109 : 0);
    if (sal) return .032 + .94 * (max(0, y - lock) / (1532 - lock) * .44 + v * .56);
    return (id === 1 || id === 5 ? 0.489 : 0.727) * v + hemline + 0.036;
  };
  function point(a, y, extra = 0) {
    let j = 0;
    while (j < stations.length - 2 && stations[j + 1][0] < y) j++;
    const [y0, w0, d0, z0] = stations[j],
      [y1, w1, d1, z1] = stations[j + 1];
    const t = (y - y0) / (y1 - y0),
      w = (w0 + t * (w1 - w0)) * size,
      d = (d0 + t * (d1 - d0)) * depth;
    const offset = (z0 + t * (z1 - z0)) * depth;
    const s = sin(a),
      c = cos(a),
      edge = abs(s);
    const wave =
      sin(a * 6.66 - 0.00511 * y) + 0.78 * sin(a * 12.077 + 0.0113 * y) + 0.36 * sin(a * 23 + 0.019 * y);
    const buckle = gauss(y - 1098 - 65 * cos(2 * a - 0.1), 121);
    const drift = y + 76 * s + 4.58 * sin(8.114 * a + y * 0.021);
    const bias = 0.497 * sin(0.073 * drift) + 0.689 * sin(0.157 * drift);
    const crease = wave * 1.563 + max(edge * 0.58, buckle) * (2.84 * wave + 2.71 * bias);
    // The fabric gathers in diagonal ridges above the belt. Each
    // trough has a tighter radius and receives less sky than the roll.
    let fold = crease - 11 * gauss(abs(a) - 1.71, .227) * gauss(y - 1302, 103);
    let gather = 0;
    if (sal) {
      const height = y + 24 * s + 14 * sin(3 * a + y * .009);
      const roll = (h, width) => gauss(h, width) - .84 * gauss(h + width, .49 * width);
      gather = (8 * roll(height - 1024, 16) + 7 * roll(height - 1072 + 18 * s, 19)
        + 5 * roll(height - 1137 - 24 * c, 23)) * (.52 + .67 * edge);
      fold = .47 * fold + gather + 3 * wave * gauss(y - 1137, 126)
        + 11 * gauss(y - 1070, 112) - 17 * gauss(y - hem, 20);
      // Diagonal tension from the shoulder to the placket and the soft
      // break above the belt are carried through the button band.
      const pull = gauss(edge - .52, .34);
      const biasFold = (6 * roll(y - 1191 - 121 * edge - 34 * s, 25)
        + 4.7 * roll(y - 1282 - 87 * edge + 26 * s, 21)) * pull;
      fold += biasFold;
      gather += biasFold;
    } else {
      const height = y - hem + 17 * s + 13 * sin(3 * a + .006 * y + id);
      const roll = (d, w) => gauss(d, w) - .86 * gauss(d + w, .47 * w);
      const tension = smoothstep(edge, .03, .51) * (1 - .51 * edge);
      const lifted = id === 2 || seated;
      const bunch = lifted ? 1.17 : id === 4 ? .67 : 1;
      // Weight hangs vertically at the side seams, with two diagonal
      // tension lines running from the bent arm down toward the placket.
      gather = bunch * (
        (.26 + .67 * edge) * (7 * roll(height - 76 - 15 * c, 21)
          + 9 * roll(height - 139 + 33 * c, 21))
        + tension * (11 * roll(y - 1097 - 127 * edge + 34 * s, 27)
          + 8 * roll(y - 1233 - 76 * edge - 28 * s, 23)));
      const seam = gauss(abs(a) - .095, .05) * gauss(y - 1110, 198);
      const drape = 4.8 * sin(12 * a + .012 * y) * gauss(y - 1291, 139) * edge;
      // The fitted hoodie flares just enough to clear the trouser pockets.
      const hemTurn = id === 5 ? 8 + 14 * edge : id === 4 || seated ? -3 : -9;
      fold = .47 * fold + gather + drape - 3.8 * seam + hemTurn * gauss(y - hem, 41);
    }
    const belly = sal
      ? 27 * gauss(y - 1116, 147) * max(0, c)
      : id === 7
        ? 11.3 * gauss(y - 1137, 151) * max(0, c)
        : 0;
    const x = s * (w + fold + extra),
      z = c * (d + fold + extra + belly) + offset;
    const rise = (gauss(y - hem, 61) + gauss(y - 1267, 104) * 0.166) * (5 * sin(a * 3) + 3 * sin(a * 9));
    const light =
      1 +
      0.0148 * crease -
      0.163 * gauss(y - hem, 8) -
      0.236 * gauss(abs(a) - 1.52, 0.68) * gauss(y - 1253, 223);
    if (sal) {
      const shadow = gauss(y - 1463, 48) * gauss(abs(x) - 91, 48) * max(0, c);
      const armpit = gauss(abs(a) - 1.47, .46) * gauss(y - 1302, 132);
      return [x, y + rise * .6 + .47 * gather, z,
        (light + .037 * gather) * (1 - .47 * shadow - .27 * armpit)];
    }
    const underArm = gauss(abs(a) - 1.4, .51) * gauss(y - 1278, 138);
    const collarShade = gauss(y - 1448, 71) * gauss(abs(x) - 73, 58) * max(c, 0);
    const seam = gauss(abs(x) - 12, 8) * max(c, 0) * gauss(y - 1148, 234);
    const scarf = id === 0 || id === 3 ? gauss(abs(x) - 68, 75) * gauss(y - 1328, 162) * max(c, 0) : 0;
    return [x, y + rise + .43 * gather, z,
      max(.21, (light + .045 * gather) * (1 - .46 * underArm - .37 * collarShade - .25 * seam - .38 * scarf))];
  }
  return { hem, lock, size, depth, opening, point };
}
function collar(b, id, j, shirt, trim) {
  const { point, opening, lock } = j;
  const sal = id === 6,
    high = id === 1 || id === 5 || id === 7;
  for (const s of [-1, 1]) {
    if (id === 5) continue; // The hoodie has a bound edge in place of a lapel.
    // Fall of the lapel cut back into a notch. The roll has real
    // thickness so the shadow edge stays in place from the side.
    const place = (u, t, under = 0) => {
      if (sal) {
        // Each leaf rolls from the neckband down to a pointed tip.
        const y = 1468 + 57 * t - u * (42 - 12 * t) + 8 * sin(PI * u);
        const x = 65 + 11 * t + u * (69 - 41 * t) + 6 * sin(PI * t);
        const z = 130 - 95 * t + 12 * sin(PI * t) - 17 * u + 15 * sin(PI * u) - under;
        return [s * x, y, z, .93 + .19 * sin(PI * u)];
      }
      const Y = lock + (1507 - lock) * t;
      const dart = high ? 1 : 1 - .62 * max(0, 1 - abs(16 - 21 * t));
      const sweep = high ? .037 + .24 * t : .025 + .49 * sin(t * 2.26);
      const scarfed = id === 0 || id === 3;
      const y = Y + (high ? -3 : 6) * u + pow(t, 4) * (scarfed ? -26 : 24);
      const angle = opening(min(1514, Y)) + sweep * dart * u;
      const [x, base, z, l] = point(
        s * angle,
        min(1514, y),
        9 + 18 * sin(u * PI) * sin(PI * t * 0.71) - under,
      );
      // The backpack pad runs under the lower lapel. The notch lets the
      // collar turn back toward the neck without exposing a sliver of webbing.
      const roll = id === 4 ? 45 * sin(t * PI) * (u + .57 * sin(PI * u)) : 0;
      return [x, base + max(0, y - 1514), z + 3.21 * t + roll, max(.51, l) * (.85 + .39 * u)];
    };
    if (sal) {
      // Close the stand behind the turned collar from the neckline
      // out to the shoulder. Its inner edge stays under the leaf.
      panel(b, 12, 18, (u, v) => {
        const [x, y, z] = place(.035, v, 4);
        const [X, Y, Z] = point(s * (.49 + v * .55), 1433 + 80 * v);
        return [x + u * (X - x), y + u * (Y - y), z + u * (Z - z), .52 + .26 * u];
      }, shirt, 1);
    }
    panel(b, 7, 21, (u, v) => place(u, v, 5), trim);
    panel(b, 7, 21, (u, v) => place(u, v), shirt, sal ? 1 : 3);
    for (const k of [0, 1]) panel(b, 1, 21, (u, v) => place(k, v, u * 5), trim);
    for (const k of [0, 1]) panel(b, 7, 1, (u, v) => place(u, k, v * 5), trim);
    stitch(b, 41, (t) => place(0.936, t), sal ? 0x855f27 : trim, 0.811, 0.716);
    stitch(b, 26, (t) => place(0.005, t), trim, 1.728);
    if (id === 4 || id === 3) {
      button(b, place(.69, .67, -2), 5.7, 0x89613b, true);
    }
  }
  const band = (u, v) => {
    const a = (u - 0.5) * (2 * PI - 1.271);
    const fade = smoothstep(abs(a), 2.04, 2.501);
    const c = cos(a);
    const y = 1487 + v * (sal ? 43 : high ? 51 : 45) - fade * (id === 5 || id === 0 || id === 3 ? 29 : 7);
    const rx = (sal ? 87 : 79) - 6 * v + 2.1 * sin(4 * a);
    return [rx * sin(a), y - 11 * c, -c * ((sal ? 84 : 81) - 10 * v) - 6, 0.72 + 0.29 * v];
  };
  panel(b, 32, 6, band, shirt, sal ? 1 : 3);
  stitch(b, 38, (t) => band(t, 1), trim, 2.41);
}
function centre(b, id, j, shirt, trim, skin) {
  const { point, opening, hem, lock } = j,
    sal = id === 6;
  const zip = id === 1 || id === 3 || id === 5 || id === 7;
  const under = [0x44372e, 0x706f72, 0x4d3424, 0xceb789, 0x5b5755, 0x214751, 0xe8d9b8, 0x443d35][id];
  const vest = (u, v, d = 0) => {
    const y = hem + v * ((sal ? lock : 1515) - hem),
      a = (u * 2 - 1) * (opening(y) + 0.078);
    const p = point(a, y, (sal ? -10 : -5) + d);
    if (!sal) p[3] *= (.96 - .34 * abs(2 * u - 1) ** 3) * (1 - .43 * smoothstep(y, 1454, 1510));
    return p;
  };
  panel(b, 12, 42, vest, sal ? 0x71512b : under, 3);
  if (sal) {
    // Turned ribbing and the undershirt share a continuous neckline.
    const chest = (u, y, extra) => {
      const a = (u - .5) * 1.66;
      return [(106 + extra) * sin(a), y + 33 * (1 - cos(a)),
        (106 + extra + .34 * (1460 - y)) * cos(a), .48 + .4 * cos(a)];
    };
    panel(b, 32, 10, (u, v) => chest(u, 1375 + v * 84, 0), under, 3);
    const rib = (u, v) => chest(u, 1448 + v * 14, 2 + 1.4 * sin(PI * v));
    panel(b, 32, 5, rib, under, 10);
    stitch(b, 32, (t) => rib(t, 1), 0xcab691, 1.45);
  } else {
    // The chin drops forward over the neck when reading. Scoop out the
    // front of the knit and leave the back high at the nape.
    const scoop = id === 2 || id === 7 ? 43 : id === 0 ? 31 : 12;
    const start = b.p.length;
    b.loft(
      [
        [1449, 76, 76],
        [1488, 76, 75, 0, 0, .77],
        [1497, 78, 77, 0, 0, .91],
        [1512, 73, 73, 0, 0, .76],
        [1517, 76, 75, 0, 0, .93],
        [1533, 72, 69, 0, 0, .78],
        [1537, 66, 65, 0, 0, .69],
        [1535, 54, 56, 0, 0, .48],
      ],
      under,
      10,
      28,
      1.52,
    );
    for (let i = start; i < b.p.length; i += 3) {
      const y = b.p.data[i + 1], z = b.p.data[i + 2];
      b.p.data[i + 1] -= scoop * smoothstep(z, -44, 62) * smoothstep(y, 1449, 1527);
    }
    if (id === 4) {
      const placket = (u, v) => point(.083 * (2 * u - 1), lock + v * 159, -1.3);
      panel(b, 4, 17, placket, under);
      for (const u of [0, 1]) stitch(b, 14, t => placket(u, t), trim, .88);
    }
    if (id === 2 || id === 4) {
      for (let i = 0; i < 2; i++) button(b, point(-0.014, lock + 54 + i * 71, 1.6), 5, 0x906d48);
    }
  }
  for (const s of [-1, 1]) {
    const at = (u, t, add = 0) => {
      if (sal && t > .82) {
        // Curl the top of the button band out over the T-shirt.
        const q = (t - .82) / .18;
        const y = lock + 70 * q;
        const [x, h, z] = point(s * (opening(y) - u * .065), y, 4 + 4 * sin(u * PI));
        return [x * (1 - q) + s * q * (76 - 21 * u), h,
          z + 19 * q + 4 * sin(q * PI), .88 + .08 * u];
      }
      const y = hem + (sal ? t / .82 * (lock - hem) : t * (lock + 26 - hem));
      return point(
        s * (opening(y) - u * 0.065),
        y,
        3 + max(-0.31, 3 * sin(u * PI)) + add + (s === 1 ? 1.312 : 0),
      );
    };
    panel(b, 3, sal ? 72 : 31, at, zip ? trim : shirt, sal ? 1 : 3);
    stitch(b, sal ? 72 : 31, (t) => at(0.74, t), sal ? 0x704922 : trim, zip ? 2.23 : 1.2);
    if (zip) {
      const tape = id === 5 ? 0xe6ceaa : 0xbe9463;
      stitch(b, 56, (t) => at(0.899, t, 0.9), tape, 1.318, 0.628, 11);
      if (s > 0) {
        b.tube(at(0.93, 0.99).slice(0, 3), at(0.89, 0.93, 9).slice(0, 3), 2.939, brass, 3.44, 7, 11);
        b.ell(...at(0.85, 0.923, 9).slice(0, 3), 4.6, 6.34, 2.3, brass, 0, 8, 11);
      }
    } else {
      stitch(b, 62, (t) => at(0.18, t, 1.6), sal ? 0x946724 : trim, 0.648, 0.62);
    }
  }
  if (!zip) {
    const count = sal ? 6 : 5;
    for (let i = 0; i < count; i++) {
      const y = sal ? 1007 + 75 * i : hem + 53 + ((lock - hem - 86) * i) / (count - 1);
      if (sal) {
        const [x, h, z] = point(.004, y, 9.58);
        b.ell(x, h - 1, z - 2, 7.5, 7.6, 2.1, 0x6d481e);
        b.ell(x, h, z, 6.6, 6.6, 2.5, 0xe1c593);
        for (const dx of [-1.55, 1.55]) {
          for (const dy of [-1.55, 1.55]) b.ell(x + dx, h + dy, z + 2.3, 1, 1, .5, ink, 0, 6);
        }
      } else button(b, point(.004, y, 9.58), 10.42, id === 2 || id === 4 ? 0x6a5749 : ink);
    }
  }
  collar(b, id, j, shirt, trim);
}

function pockets(b, id, j, shirt, trim) {
  const { point, hem } = j;
  if (id !== 6)
    for (const s of [-1, 1]) {
      const at = (u, v) => {
        const y = max(998, hem + 86) + u * 108 - 24 * v;
        const a = s * (0.415 + 0.584 * u + 0.162 * v);
        const p = point(a, y, 7 + 6 * sin(v * PI));
        p[3] *= .71 + .34 * sin(PI * v);
        return p;
      };
      panel(b, 15, 6, at, shirt);
      stitch(b, 18, (t) => at(t, 0), trim, 3.31);
      for (const v of [.13, .87]) stitch(b, 28, (t) => at(t, v), trim, 1.11, .72);
      if (id !== 5) button(b, at(0.61, 0.5), 6.1, 0x6b5545);
    }
  if (![6, 7, 1, 3].includes(id)) return;
  const sal = id === 6;
  const s = id === 3 ? -1 : 1;
  const at = (u, v, t = 0) => {
    const a = s * (0.18 + (sal ? .663 : .539) * u);
    const y = (sal ? 1192 : 1191) + v * 123 + 29 * abs(u - 0.5) * (1 - v);
    return point(a, y, 4.68 + 3 * sin(u * PI) + t);
  };
  panel(b, 11, 10, at, shirt, sal ? 1 : 3);
  for (const i of [0, 1]) stitch(b, 22, (t) => at(i, t), trim, 0.792, 0.648);
  stitch(b, 22, (t) => at(t, 0.028), trim, 0.754, 0.687);
  if (!sal) {
    const lid = (u, v) => at(u, 0.776 + v * 0.279 + 0.091 * abs(u - 0.5), 3.61);
    panel(b, 9, 5, lid, trim);
    stitch(b, 11, (t) => lid(t, 1), shirt, 2.14);
    button(b, lid(0.5, 0.36), 7.44, brass, true);
    return;
  }
  // A printed trip log folded in thirds. One ragged blue carbon copy
  // remains in the pocket. Thumb crease and two mismatched staples.
  const slip = (u, v) => {
    const a = 0.389 + u * 0.37;
    const y = 1305.6 + v * 43 + u * 4.8 + 1.3 * sin(u * 10.71);
    return point(a, y, 4.027 + 1.41 * sin(u * 13 + 3.1 * v));
  };
  panel(b, 12, 6, slip, 0xfffbee, 19);
  stitch(b, 2, (t) => slip(0.643 + t * 0.234, 0.913), brass, 0.928);
  panel(b, 12, 3, (u, v) => at(u, 0.892 + 0.118 * v, 1.81), shirt, 1);
  stitch(b, 29, (t) => at(t, 0.906, 2.08), trim, 0.736, 0.682);
  const pen = (y, r = 8) => point(0.289, y, r).slice(0, 3);
  b.tube(pen(1312), pen(1374), 5.43, 0x182033, 5.37, 12);
  b.ell(...pen(1374), 5.54, 3.39, 5.53, brass, 0, 10, 11);
  b.tube(pen(1355), pen(1361), 5.51, brass, 5.51, 12, 11);
  b.tube(pen(1371, 13), pen(1295, 15), 1.947, brass, 1.84, 7, 11);
  b.ell(...pen(1295, 15), 2.24, 2.74, 2.24, brass, 0, 8, 11);
}
function scarf(b, id, point) {
  const c = id === 0 ? 0x531a2a : 0x953d1d;
  const edge = id === 0 ? 0x733041 : 0x984322;
  const random = variation(230 + id);
  for (let layer = 0; layer < 3; layer++) {
    const at = (u, v) => {
      const a = u * PI * 2 + 0.596 * layer;
      const sag = 21 * cos(a) - 12 * sin(a * 2 + layer * 1.451) +
        (id === 0 ? 11 : 5) * smoothstep(cos(a), .25, 1);
      const w = 117 - layer * 10 + 15 * sin(PI * v) + 2.45 * sin(5 * PI * v) + 6 * cos(a * 5 + v);
      const y = 1411 + 36 * layer + 70 * v - sag + 9 * sin(a * 3 - layer);
      return [w * sin(a), y, (w + 21) * cos(a) + 8, 0.59 + .46 * sin(PI * v) + .086 * sin(4 * PI * v)];
    };
    panel(b, 43, 11, at, c);
    if (layer === 2) panel(b, 43, 7, (u, v) => {
      const [x, y, z] = at(u, 1);
      const r = 1 - .48 * v;
      return [x * r, y + 6 * sin(v * PI) - 18 * v, z * r, .89 - .56 * v];
    }, c);
    for (let i = 0; i <= 1; i++) stitch(b, 44, (t) => at(t, i), c, 2.66);
  }
  const long = id === 0;
  for (const s of long ? [-1, 1] : [1]) {
    const base = long ? (s > 0 ? 1087 : 1192) : 1225;
    const at = (u, t) => {
      const a = s * (.105 + .493 * u + .126 * sin(2.91 * t) - .112 * t);
      const y = base + t * (1457 - base) + 9.54 * u + 4 * sin(u * PI * 3);
      const [x, y0, z] = point(a, y, 29 + 11 * gauss(y - 1380, 77) + 5.8 * sin(4.11 * PI * u + .019 * y));
      return [x, y0, z, .94 + .17 * cos(u * PI * 3.8 + .016 * y) - .4 * smoothstep(y, 1341, 1418)];
    };
    panel(b, 13, 22, at, c);
    for (const i of [0, 1]) stitch(b, 22, (t) => at(i, t), c, 2.479);
    for (const v of [0.036, 0.057, 0.079]) stitch(b, 15, (t) => at(t, v), edge, 1.31);
    for (let j = 0; j < 29; j++) {
      const [x, y, z] = at(j / 28, 0);
      const length = random(49, 79);
      const slant = random(-4, 7);
      b.tube([x, y, z], [x + slant, y - length, z + 3], 1.67, j % 5 ? c : edge, 0.63, 5, 3);
    }
  }
}
function hood(b, shirt) {
  const at = (u, v) => {
    const a = (u - 0.5) * 5.27,
      w = 109 + 45 * sin(v * 2.92);
    const y = 1346 + 154 * v + 57 * (1 - cos(a)) * (1 - v);
    return [w * sin(a), y + 14 * sin(4 * a + 2 * v), -109 * cos(a) - 67 + 29 * v, 0.799 + 0.272 * v];
  };
  panel(b, 38, 13, at, shirt);
  for (let k = 0; k < 2; k++) stitch(b, 41, (t) => at(t, k), k ? 0x4b191d : shirt, 5.61);
  for (let s of [-1, 1]) {
    // Roll the hood edge forward to the eyelet and down to the zip.
    const fold = (t) => [
      s * (13 + 95 * sin(1.82 * t)), 1423 + 89 * sin(1.89 * t),
      117 - 131 * t ** 2,
    ];
    stitch(b, 28, fold, shirt, 12);
    const [x, y, z] = fold(.31);
    const cord = (t) => [x - s * (8 * t + 4 * sin(PI * t)), y - (174 + 8 * s) * t, z + 11 + 18 * sin(1.94 * t)];
    b.ell(...cord(0), 6.2, 6.2, 4, brass, 0, 12, 11);
    stitch(b, 16, cord, 0xe2d6b9, 2.96);
    b.tube(cord(0.92), cord(1), 2.73, ink, 2.93, 6);
  }
}

function satchel(b, j) {
  for (const s of [-1, 1]) {
    const over = (u, t, d = 0) => {
      const a = s * (125 + 16 * gauss(t - .31, .13) + (u - .5) * 46);
      const angle = PI * t;
      const pad = sin(PI * u);
      return [
        a * (1 + .101 * cos(3.4 * t)),
        1321 + sin(angle) * (182 + pad * 4) - 14 * (u - .5),
        (139 + 14 * sin(angle) + 4 * pad) * cos(angle) - 5 + d - 26 * (u - .5),
        .76 + .16 * pad,
      ];
    };
    panel(b, 6, 32, over, leather);
    for (const u of [0, 1]) {
      stitch(b, 32, (t) => over(u, t), 0x513323, 2.23);
      stitch(b, 45, (t) => over(.09 + .82 * u, t, 1), 0x895a3f, .76, .72);
    }
    // Narrow webbing feeds through one brass slide on the shoulder pad.
    const belt = (u, t) => {
      const a = over(.15 + .7 * u, 0);
      const p = j.point(s * (.628 + .177 * u + 1.42 * t * t), 1321 - 240 * t, 16);
      const blend = smoothstep(t, .02, .47);
      return [a[0] + (p[0] - a[0]) * blend, p[1] + (a[1] - 1321) * (1 - blend),
        a[2] + (p[2] - a[2]) * blend, p[3] * .84];
    };
    panel(b, 3, 22, belt, 0x462b1a);
    for (let i = 0; i < 2; i++) stitch(b, 30, (t) => belt(i, t), 0x885940, .91, .73);
    for (const t of [.012, .04]) stitch(b, 6, (u) => over(u, t, 2), brass, 2.4, 1, 11);
    for (const u of [0, 1]) stitch(b, 3, (v) => over(u, .012 + .028 * v, 2), brass, 2.4, 1, 11);
    button(b, over(.5, .095, 1.7), 5, 0x895a3f);
  }
  b.loft(
    [
      [946, 96, 61, 0, -172],
      [963, 143, 91, 0, -188],
      [1123, 159, 101, 0, -197],
      [1262, 152, 104, 0, -201],
      [1329, 142, 103, 0, -194],
      [1369, 116, 89, 0, -181],
      [1382, 71, 52, 0, -171],
    ],
    0x524333,
    3,
    28,
    1.261,
  );
  b.loft(
    [
      [968, 93, 43, 0, -255],
      [1001, 116, 51, 0, -266],
      [1114, 113, 46, 0, -268],
      [1133, 97, 43, 0, -269],
    ],
    leather,
    3,
    21,
  );
  for (const side of [-1, 1]) {
    const strap = (u, t) => [
      side * 75 + 24 * (u - 0.5),
      1026 + 326 * t,
      -310 + 37 * abs(t - 0.39) + 44 * max(0, t - 0.72),
    ];
    panel(b, 3, 15, strap, 0x462b1a);
    for (const t of [0.28, 0.33]) stitch(b, 5, (u) => strap(u, t), brass, 2.3);
    for (let k = 0; k < 3; k++) b.ell(...strap(0.5, 0.098 + 0.057 * k), 2.6, 2.6, 2.6, brass, 0, 8, 11);
    stitch(b, 27, (t) => [143 * side, 961 + 392 * t, -190 - 43 * sin(t * PI)], ink, 4);
  }
}
function keys(b) {
  b.loft(
    [
      [944, 185, 137],
      [950, 193, 139],
      [981, 194, 139],
      [992, 185, 136],
    ],
    0x422719,
  );
  for (const s of [-1, 1]) {
    b.loft([[938, 10, 5, 89 * s, 122], [949, 11, 7, 89 * s, 127],
      [985, 11, 8, 89 * s, 126], [998, 10, 6, 89 * s, 120]], 0x312d38, 3);
  }
  // The belt edge and keeper sit just proud of the trouser waistband.
  for (const y of [949, 979]) {
    stitch(b, 64, (t) => [194 * sin(t * PI * 2), y, 140 * cos(t * PI * 2)], 0x694129, .67, .69);
  }
  const at = (t) => [34 * cos(t * 2 * PI), 965 + 17 * sin(t * 2 * PI), 142];
  stitch(b, 30, at, brass, 3.416, 1, 11);
  b.tube([-27, 964, 142], [18, 967, 143], 2.462, brass, 1.91, 7, 11);
  b.loft(
    [
      [947, 15, 9, -108, 117],
      [1003, 15, 9, -108, 117],
    ],
    leather,
  );
  stitch(b, 21, (t) => [-108 + 17 * sin(t * 2 * PI), 937 + 17 * cos(t * 2 * PI), 125], brass, 1.524, 1, 11);
  for (let s of [-1, 1]) {
    const key = (t) => [-108 + s * (6.846 + 13 * t), 911 - 36 * t, 127 + 6 * t];
    const c = s > 0 ? brass : 0xb1b4b6;
    b.ell(...key(-0.12), 10.68, 10.68, 2.8, c, 0.21 * s, 10, 11);
    b.tube(key(0), key(1), 3.423, c, 3.24, 7, 11);
    for (let i = 0; i < 3; i++) {
      const p = key(0.645 + 0.162 * i);
      b.tube(p, [p[0] + s * (i === 1 ? 8 : 6), p[1], p[2]], 2.17, c, 1.759, 6, 11);
    }
  }
}
export function jacket(b, id, skin, shirt) {
  const j = cutCoat(id);
  const { point, opening, hem, size } = j;
  const trim = [0x90613b, 0x1e2d3e, 0x38241b, 0x394026, 0x1e1d1c, 0x522029, 0xa77926, 0x293629][id];
  neckline(b, id, skin);
  for (const s of [-1, 1]) {
    const around = (u, t, offset = 0) => {
      const y = hem + t * (1515 - hem),
        start = opening(y, s);
      return point((start + (PI - start) * u) * s, y, offset);
    };
    panel(b, id === 6 ? 44 : 31, id === 6 ? 78 : 64, around, shirt, id === 6 ? 1 : 3);
    for (let k = 0; k < 2; k++) {
      panel(b, 22, 2, (u, v) => around(u, k, -v * 13), trim);
      stitch(b, 32, (t) => around(t, k), trim, 1.23);
    }
    if (id !== 6) {
      const welt = (u, v) => around(u, .012 + .038 * v, 2 + 2 * sin(PI * v));
      panel(b, 34, 4, welt, shirt);
      stitch(b, 58, (u) => welt(u, .78), trim, .9, .69);
      // Curved shoulder yoke with a double row of topstitching.
      for (const v of [.84, .85]) {
        stitch(b, 46, (u) => around(.18 + .81 * u, v + .045 * sin(PI * u), 1), trim, .91, .74);
      }
    }
    stitch(b, 47, (t) => around(0.0121, id === 6 ? .87 * t : t, .94), trim, 1.341);
    stitch(b, 43, (t) => around(0.434, t, 0.24), trim, 1.161);
    stitch(b, 46, (t) => around(t, 0.0191), trim, 0.713, 0.729);
  }
  // Lined neck and hem. Fill the section even looking straight upwards.
  for (const y of [hem, 1506]) {
    panel(
      b,
      47,
      2,
      (t, v) => {
        const [x, yy, z] = point(2 * PI * t, y, -6);
        return [x * v, yy, z * v, 0.617];
      },
      trim,
    );
  }
  centre(b, id, j, shirt, trim, skin);
  pockets(b, id, j, shirt, trim);
  if (id === 6) keys(b);
  if (id === 0 || id === 3) scarf(b, id, point);
  if (id === 4) satchel(b, j);
  if (id === 5) hood(b, shirt);
  return size;
}
