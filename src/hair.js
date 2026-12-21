// A lock has a convex cross-section, a direction of comb, and a changing
// width. Its longitudinal fibres separate as they reach the tip. All of
// these are part of the head mesh, with no transparent sorting or sprites.
import { variation } from './street-trees.js';

const { sin, cos, abs, pow, PI, max, min, sqrt } = Math;
function strand(b, path, axis, width, color, brightness, phase, steps = 8, columns = 3) {
  const first = b.p.length / 3;
  const pts = Array.from({ length: steps + 1 }, (_, i) => path(i / steps));
  for (let j = 0; j <= steps; j++) {
    const p = pts[j],
      v = j / steps;
    const from = pts[max(0, j - 1)],
      to = pts[min(steps, j + 1)];
    const tx = to[0] - from[0],
      ty = to[1] - from[1],
      tz = to[2] - from[2];
    const length = Math.hypot(tx, ty, tz) || 1;
    const [nx, ny, nz] = axis(p, v);
    const x = ny * tz - nz * ty,
      y = nz * tx - nx * tz,
      z = nx * ty - ny * tx;
    const scale = 1 / (Math.hypot(x, y, z) || 1);
    // The bending normal stays perpendicular to the centreline at twists.
    const dx = ((ty * z - tz * y) * scale) / length,
      dy = ((tz * x - tx * z) * scale) / length,
      dz = ((tx * y - ty * x) * scale) / length;
    const w = width * sqrt(0.046 + sin(pow(v, 0.786) * PI)) * (1.08 - 0.47 * v);
    for (let k = 0; k < columns; k++) {
      const u = k / (columns - 1),
        side = 2 * u - 1,
        wing = side * w * scale;
      const bow = (0.17 - 0.23 * side * side) * w;
      const i = first + j * columns + k;
      b.v(
        p[0] + wing * x + bow * dx,
        p[1] + wing * y + bow * dy,
        p[2] + wing * z + bow * dz,
        color,
        (0.93 + 0.086 * sin(PI * v) - 0.083 * side * side) * brightness,
        6,
        u,
        v,
        phase,
      );
      if (j && k) b.i.push(i - columns - 1, i - columns, i, i, i - 1, i - columns - 1);
    }
  }
  b.grid(columns - 1, steps);
}
const forward = () => [0, 0, 1];
function facial(b, f, hair, at, r) {
  const id = f.id;
  for (const s of [-1, 1]) {
    const m = { 1: 0x271711, 2: 0xcfc5b6, 4: 0x412e22, 6: 0x44322a, 7: 0xa29a8b }[id];
    if (m) {
      // Fan away from the philtrum, then turn around the smile.
      const span = f.sal ? 42 : id === 2 ? 37 : 33;
      const density = f.sal ? 100 : id === 2 ? 64 : 61;
      for (let j = 0; j < density; j++) {
        const t = j / density;
        const x = 0.6 + t * (span - 7),
          y = -43.6 - 4.27 * t - 3 * sin(t * PI) + r(-2, 0.67);
        const grey = f.age && r() < (f.sal ? .32 : 0.603);
        const w = f.sal
          ? grey ? .095 + r() * .354 : r(.498, 1.659)
          : grey ? r(.29, .94) : r(.22, .86);
        const lift = r(0.41, 1.696);
        const turn = (f.sal ? r(6, 11) : r(4.316, 9.161)) * sin(t * 2.3);
        const fall = r(9, 14) + (f.sal ? 8 : 6) * t ** 3 + (id === 2 ? 2 : id === 1 ? -1 : 0);
        strand(
          b,
          (u) => {
            const X = (x + turn * sin(u * 2.089) + 0.5 * sin(7 * u + t * 12)) * s;
            const Y = y - fall * u - s * 1.05 * t;
            return [X, Y, at(X, Y) + lift + (f.sal ? 3.45 : 2.69) * sin(u * 3.73) - 1.23];
          },
          forward,
          w,
          grey ? (f.sal ? 0xa59583 : 0xb3a99f) : m,
          r(0.749, 1.39),
          r(),
          6,
        );
      }
    }
    // Small clumps across the arches, changing direction at the tail.
    const [height, width] = [
      [15.3, 1.23],
      [16, 1.5],
      [12.2, 1.51],
      [14.37, 0.96],
      [13.71, 1.192],
      [15.78, 0.9],
      [17.51, 2.47],
      [14, 1.92],
    ][id];
    const brow = f.sal ? 0x2f211c : id === 2 ? 0x8f7e74 : hair;
    for (let j = 0; j < (f.sal ? 36 : 62); j++) {
      const t = r(),
        X = 11 + t * 37,
        y0 = height + 1.632 + 4.36 * sin(2.92 * t) - 2.63 * t + r(-2.913, 1.12);
      strand(
        b,
        (v) => {
          const x = (X + v * (5 + 6.63 * t)) * s,
            y = y0 + v * (4.97 - 9.92 * t);
          return [x, y, at(x, y) + (f.sal ? -.104 : .26) + .802 * sin(v * PI)];
        },
        forward,
        width * (f.sal ? r(.107, .354) : r(.2, .49)),
        f.age && j % 9 === 5 ? 0xb8aba2 : brow,
        r(0.61, 1.19),
        r(),
        3,
      );
    }
  }
}
// The short growth on the jaw follows the skin beneath the stubble
// texture. Sparse tips at the cheek give way to coarser hair on the chin.
function beard(b, f, hair, at, skull, jawCurve) {
  const r = variation(76 + f.id);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 244; j++) {
      const a = r(.006, 1.47);
      const line = -78 + 45 * (a / 1.47) ** 1.55 + r(-5, 4);
      const y0 = r(-108, line);
      const len = r(3, 6) + (f.id === 7 ? 1.5 : 0);
      const tilt = r(-.055, .03) - .03 * sin(a);
      const fade = f.age ? r(.81, 1.14) : r(.56, .89);
      const tint = f.age && r() < .52 ? 0xa7a199 : hair;
      strand(b, t => {
        const y = y0 - len * t;
        const x = side * sin(a + tilt * t) * skull(y).w;
        const z = at(x, y), base = jawCurve(y, z);
        return [x, y + 18 * base, z - 8 * base + .32 + 1.86 * sin(2.22 * t)];
      }, forward, r(.17, .81), tint, fade, r(), 2, 2);
    }
  }
}
const outward = ([x, y, z]) => [x, y, z + 12];
// A fringe is combed in bundles. Each bundle splits over the forehead,
// with a few loose hairs curling back towards the temple.
function fringe(b, id, hair, surface) {
  const r = variation(529 + id);
  const sweep = id === 5, grey = id === 2;
  for (let j = 0; j < 24; j++) {
    const end = (j - 11.5) * .093 + r(-.03, .03);
    const s = Math.sign(end - (grey ? .18 : .09));
    const drift = sweep ? s * .47 : grey ? -s * .61 : -.16 + r(-.13, .11);
    const reach = r(.39, .78);
    const fall = sweep ? r(0, 4) : grey ? r(2, 7) : r(2, 7) + 1.5 * cos(end * 6);
    const wave = grey ? .16 : .052;
    const lift = sweep ? r(1, 6) : grey ? r(5, 11) : r(4, 9);
    for (let k = 0; k < 5; k++) {
      const offset = r(-.06, .06);
      const length = fall + r(-2, 3);
      const width = k === 0 ? r(2.1, 3.7) : r(.19, 1.08);
      const depth = k === 0 ? 0 : r(-1, 3);
      strand(b, t => {
        const a = end + drift * (1 - t) ** 1.5 + offset + wave * sin(2 * PI * t + end) * s;
        const curl = grey ? 5 * sin(PI * t) : 0;
        const [x, y, z] = surface(a, reach * (1 - t),
          (lift + depth) * sin(PI * t) + 1.8 * t);
        return [x, y - length * t ** 3, z + (sweep ? 1 : 2) * t ** 2 + curl];
      }, outward, width, hair, grey ? r(.84, 1.26) : r(.66, 1.34), r(), 9, k === 0 ? 4 : 2);
    }
  }
}
// Fine independent arcs soften the crown and break the silhouette.
function wisps(b, id, hair, surface) {
  const r = variation(139 + id);
  for (let j = 0; j < 104; j++) {
    const a = r(-PI, PI), start = r(.03, .59);
    const bend = r(-.65, .65), lift = r(5, 15), end = r(.16, .51);
    const phase = r(0, 2 * PI);
    strand(b, t => surface(a + t * bend + .045 * sin(phase + 7 * t),
      start + end * t, (lift + 2 * sin(phase + 10 * t)) * sin(PI * t) - .8),
    outward, r(.16, .51), hair, r(.73, 1.52), r(), 7, 2);
  }
}
function hairline(a, id) {
  const t = cos(a),
    u = sin(a);
  // Temples curve back into a shallow point just in front of each ear.
  const tall = id === 2 || id === 6;
  let y = 64 * t - 9 + 7 * u * u + 3.93 * sin(4 * a + 0.9);
  if (id === 2) y += (22 + 2 * sin(a * 6 + .87)) * max(0, t);
  if (id === 5) y += 5.5 + 5 * max(0, t) * abs(sin(2 * a));
  if (id === 0 || id === 3) y -= (7 + 2 * cos(7 * a)) * max(0, t);
  y += 9.11 * max(0, t) * abs(sin(a * 2)) - (tall ? 20 : 28) * Math.exp(-(((t - 0.274) / 0.133) ** 2));
  y += 12.3 * Math.exp(-((t / 0.198) ** 2));
  if (id === 6) y -= 16 * Math.exp(-(((t - .28) / .19) ** 2));
  return y;
}
function tied(b, id, hair, r) {
  const bun = id === 3;
  const runner = id === 5;
  const cy = bun ? 105 : runner ? 72 : -14;
  const length = runner ? 221 : 184;
  // Shape the mass gathered behind the ears before drawing the finer
  // locks over it. The elastic bends the flow sharply at the nape.
  if (bun) {
    b.ell(0, cy, -104, 44, 39, 40, hair, 0.09, 24, 4);
    for (let j = 0; j < 48; j++) {
      const a = (j * 2 * PI) / 48;
      strand(
        b,
        (t) => {
          const s = a + 2.4 * t;
          return [46 * sin(s) * sin(PI * t), cy + 41 * cos(s) * sin(PI * t), -104 - 43 * cos(PI * t)];
        },
        (p) => [p[0], p[1] - cy, p[2] + 104],
        r(3.8, 8.27),
        hair,
        r(0.81, 1.34),
        r(),
        10,
      );
    }
    // Two crossed amber hairpins.
    for (const s of [-1, 1]) {
      b.tube([32 * s, cy - 26, -110], [-43 * s, cy + 30, -102], 1.81, 0x893e18, 3.31, 8);
      b.ell(-43 * s, cy + 30, -102, 5.24, 4.78, 4.97, 0xd6ad61, 0, 10, 11);
    }
    return;
  }
  const center = (t) => [
    (runner ? -37 : 29) * t + 11 * sin(t * 6.6),
    cy + 9 - t * length,
    // Sweep the writer's hair over the back of her wrapped scarf.
    -125 - (runner ? 39 : 25) * sin(1.3 * PI * t) - 21.3 * t - (runner ? 0 : 64 * t * (2 - t)),
  ];
  const radius = (t) => (17.2 + 20.2 * sin(pow(t, 0.62) * PI)) * (1.26 - 0.47 * t);
  const rows = Array.from({ length: 15 }, (_, j) => {
    const t = j / 14,
      [x, y, z] = center(t),
      w = radius(t);
    return [y, w, w * 0.67, x, z];
  }).reverse();
  b.loft(rows, hair, 4, 24, 1.21);
  for (let j = 0; j < 63; j++) {
    const a = (j * 2 * PI) / 63,
      drift = r(-0.46, 0.46),
      h = r(0.91, 1.18);
    const theta = (t) => a + t * drift + 0.16 * sin(a * 3 + t * 10);
    const rad = (t) => [sin(theta(t)), 0, cos(theta(t))];
    const w = r(1.4, 7.72),
      m = r(0.973, 1.17);
    strand(
      b,
      (t) => {
        const [x, y, z] = center(t * h),
          [u, _, v] = rad(t);
        const d = radius(t) * m;
        return [x + u * d, y, z + v * d * 0.72];
      },
      (p, t) => rad(t),
      w,
      hair,
      r(0.74, 1.4),
      r(),
      12,
    );
  }
  b.ell(0, cy + 3, -117, 26, 19, 24, runner ? 0x452834 : 0x21141a, 0, 16, 10);
}
export function groom(b, f, hair, at, skull, jawCurve) {
  const r = variation(1401 + f.id * 827);
  const { id, female } = f;
  const cropped = id === 1,
    capped = cropped || id === 6 || id === 7 || id === 4;
  const height = capped ? 3.26 : id === 2 ? 9.5 : 11.2;
  // Shade the tightly packed roots more deeply than the fine hairs above.
  const base = capped ? 1 : id === 2 ? .85 : .78;
  function surface(a, t, lift) {
    const start = hairline(a, id);
    const h = sin((min(1, t) * PI) / 2);
    const y = start + (114 - start) * h;
    const { w, d, z } = skull(y);
    const c = cos(a),
      s = sin(a);
    const texture = capped ? 0 : (2.9 * sin(a * 8 + 5 * t) + 1.8 * cos(a * 11 - t * 8)) * sin(PI * t);
    const amp = height * (.466 + .549 * min(1, max(0, t * 8))) + lift + texture;
    const up = Math.max(0, y / 114) ** 3.55;
    const l = sqrt(max(0, 1 - up * up));
    const bulge = !capped ? 0.923 + 0.119 * cos(11 * a + t * 1.99) : 0.983;
    return [(w + amp * l * bulge) * s, y + up * amp, z + c * (d + amp * l)];
  }
  const normal = ([x, y, z]) => [x, y * 0.81, z * 0.81 + 12];
  const n = 64;
  // First row tucks into the skin to avoid a hard open seam.
  for (let j = -1; j <= 18; j++) {
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * PI) / n,
        t = max(j, 0) / 18;
      const p = surface(a, t, j === -1 ? -9 : 0);
      b.v(...p, hair, base * (j < 1 ? (id === 2 ? .58 : .836) : 1), 4, i / n, t);
    }
    if (j >= 0) b.band(n);
  }
  const count = f.sal ? 102 : capped ? 73 : 165;
  const dir = id === 2 ? 0.419 : id === 0 ? -0.381 : -0.168;
  for (let j = 0; j < count; j++) {
    const a = (2 * PI * (j + r(-0.52, 0.53))) / count;
    const bend = r(-.167, .19) + (id === 5 ? .61 * sin(a) : dir);
    const reach = capped ? r(0.122, 0.322) : r(.554, .973);
    const lift = cropped ? r(0.27, 1.41) : capped ? r(.838, 4.712) : r(1.3, 8.2);
    const wave = id === 2 ? r(-.14, .14) : r(-.046, .046),
      wave0 = r(0, 6.28);
    const root = r(-0.031, 0.014);
    const c = id === 6 && r() < 0.52 ? 0x7d6b5b : hair;
    strand(
      b,
      (t) => {
        const angle = a + sin(t * 2.73) * bend + wave * sin(t * 9 + wave0);
        return surface(
          angle,
          root + t * reach,
          lift * sin(PI * t) ** 0.5 - 0.69 + 1.64 * sin(t * 8.1 + wave0),
        );
      },
      normal,
      capped ? r(1.524, 4.927) : r(1.44, 4.1),
      c,
      capped ? r(.871, 1.23) : r(.69, 1.11),
      r(),
      capped ? 6 : 11,
      capped ? 4 : 3,
    );
  }
  if (!f.sal) {
    const loose = variation(543 + id);
    // Sideburns and stray tendrils curve in front of the ear. Shorten
    // the turns for close-cropped hair under the baseball cap.
    for (const s of [-1, 1]) {
      for (let j = 0; j < 33; j++) {
        const a = s * loose(1.08, 1.39);
        const [x, y, z] = surface(a, loose(.08, .18), -2);
        const end = female ? loose(-34, 5) : cropped ? loose(-22, -10) : loose(-42, -17);
        const reach = loose(2, female ? 13 : 5);
        const curl = loose(.6, 3.1), phase = loose(0, 2 * PI);
        const width = female ? loose(.2, .72) : loose(.28, 1.23);
        const tint = id === 7 && j % 3 ? 0xb3aea9 : hair;
        strand(b, t => {
          const lift = sin(PI * t);
          return [x + s * ((reach + curl * sin(9 * t + phase)) * lift - t * t * 2),
            y + (end - y) * t, z + 3 * t + curl * cos(9 * t + phase)];
        }, outward, width, tint, loose(.75, 1.18), loose(), 6, 2);
      }
    }
  }
  if (!cropped) {
    for (const s of [-1, 1]) {
      // Loose waves follow the cheek and the back of the ear.
      const grey = f.sal || id === 2;
      for (let j = 0; j < (grey ? 42 : 23); j++) {
        const front = f.sal ? j % 2 === 0 : j % 3 === 0;
        const a = s * (front ? (f.sal ? r(1.19, 1.37) : r(1.118, 1.401)) : r(1.765, 2.784));
        const p = surface(a, r(0.116, 0.257), -0.92);
        const end = front ? (female ? r(-59, 4) : r(-28, -14)) : r(-72, -40);
        const amp = f.sal ? r(.5, 1.9) : r(1.237, 4.618),
          theta = r(0, 2 * PI);
        const w = f.sal ? r(.45, 1.5) : female ? r(0.285, 1.48) : r(0.54, 2.967);
        const color = grey && r() < 0.637 ? (f.sal ? 0x7a6d60 : 0xc7bcad) : hair;
        strand(
          b,
          (t) => {
            const bend = sin(PI * t);
            const y = p[1] * (1 - t) + t * end;
            const x =
              p[0] +
              s * bend * (amp * sin(t * (grey ? 14 : 7) + theta) + (grey ? 3.12 : 2.147)) -
              s * (f.sal && front ? 1.3 : 5.6) * t * t;
            const z = p[2] + t * (front ? 0.97 : 11) + bend * amp * cos(t * (grey ? 13 : 6) + theta);
            return [x, y, z];
          },
          normal,
          w,
          color,
          r(0.876, 1.212),
          r(),
          9,
        );
      }
      if (id === 0) {
        for (let j = 0; j < 15; j++) {
          const a = r(-0.29, 1.1);
          const frac = r(0.48, 1.18);
          const phi = -(a + (s === 1 ? .1 : 0));
          strand(
            b,
            (t) =>
              surface(
                phi - .581 * t,
                0.134 * frac * (1 - t) + 0.223 * t - .129 * sin(PI * t),
                2.6 + 5.96 * sin(PI * t),
              ),
            normal,
            r(1.63, 4.77),
            hair,
            r(.89, 1.34),
            r(),
            8,
          );
        }
      }
    }
  }
  if (female) tied(b, id, hair, r);
  if (!capped) {
    fringe(b, id, hair, surface);
    wisps(b, id, hair, surface);
  }
  if (id === 1 || id === 4 || id === 7) beard(b, f, hair, at, skull, jawCurve);
  facial(b, f, hair, at, r);
}
