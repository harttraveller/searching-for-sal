import { stain } from '../assets/miniatures.js';
// Ground and lamplight for the yards, shared by the yard modules.
//
// pool(): the yard lamps light nothing (illumination.js makes lamps only
// in the shops and halls), so the warm light a lamp throws on the wall or
// the flags under it is painted: a soft radial gradient on one shared
// 96 × 96 sheet, laid as a plane in mode 'scar' (unlit, alpha-blended,
// drawn in the camera pass only, nothing baked, no collision). Stack two
// for a brighter centre.
//
// The rest breaks up the flags: bluestone stepping stones, a gravel strip,
// a bed of earth cut into the paving, brick laid flat, moss in the joints,
// drifts of leaves, and a puddle that holds the sky.
import { box, add, plane, pole, ball, pi, canvas, group, animateParts } from '../render.js';
import { swing } from '../works.js';
import { variation } from '../street-trees.js';

// animateParts() and swing() turn their parts about (x, y, z) but draw
// them where the build puts them in the enclosing frame. These two build
// relative to the pivot instead, so a part can be drawn about (0, 0, 0).
export const spin = (x, y, z, pose, build, radius) => animateParts(x, y, z, pose, () => group(x, y, z, 0, build), radius);
export const hinge = (x, y, z, angle, options, build) => swing(x, y, z, angle, options, () => group(x, y, z, 0, build));

let made = false;
function sheets() {
  if (made) return;
  made = true;
  canvas('yardPool', 96, 96, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,196,118,0.40)');
    g.addColorStop(0.35, 'rgba(255,178,98,0.22)');
    g.addColorStop(0.7, 'rgba(240,150,80,0.07)');
    g.addColorStop(1, 'rgba(240,150,80,0)');
    c.clearRect(0, 0, w, h);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  // A wisp of steam: soft white, thinning upward.
  canvas('yardSteam', 64, 128, (c, w, h) => {
    const r = variation(7733);
    c.clearRect(0, 0, w, h);
    for (let k = 0; k < 26; k++) {
      const y = h * (0.91 - k / 36),
        x = w / 2 + Math.sin(k * 0.55) * w * 0.12 + r(-3, 3),
        s = 7 + k * 0.49,
        a = 0.2 * (1 - k / 30);
      const g = c.createRadialGradient(x, y, 0, x, y, s);
      g.addColorStop(0, `rgba(240,238,232,${a})`);
      g.addColorStop(1, 'rgba(240,238,232,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }
  });
  // Pea gravel, grey and buff, with the odd dark stone.
  canvas('yardGravel', 100, 100, (c, w, h) => {
    const r = variation(7731);
    c.fillStyle = '#6d665c';
    c.fillRect(0, 0, w, h);
    for (let k = 0; k < 900; k++) {
      const x = r(0, w),
        y = r(0, h),
        s = r(0.8, 2.6),
        v = Math.floor(r(70, 175));
      c.fillStyle = k % 9 ? `rgb(${v + 12},${v + 6},${v - 6})` : '#3b3631';
      c.beginPath();
      c.ellipse(x, y, s, s * r(0.6, 1), r(0, 3), 0, 2 * Math.PI);
      c.fill();
    }
  });
}

// A pool of lamplight. 'face': 'floor' (lies on y), or a yaw in radians
// for a pool standing on a wall, facing that way.
export function pool(x, y, z, size, face = 'floor') {
  sheets();
  if (face === 'floor') plane(x, y, z, size, size, 0xffffff, 'yardPool', 0, -pi / 2, 0, 'scar');
  else plane(x, y, z, size, size * 0.9, 0xffffff, 'yardPool', face, 0, 0, 'scar');
}
// Steam rising from a vent or a door: two crossed sheets, h tall, its
// foot at (x, y, z).
export function steam(x, y, z, h = 1.1) {
  sheets();
  for (const yaw of [0.3, 1.35, 2.4]) plane(x, y + h / 2, z, h * (.38 + yaw * .05), h * (1 + .08 * Math.sin(yaw * 3)), 0xffffff, 'yardSteam', yaw, 0, 0, 'scar');
}
// A strip of gravel from (x0, z0) to (x1, z1), 'wide' across, in square
// tiles so the pebbles keep their size.
export function gravel(x0, z0, x1, z1, wide) {
  sheets();
  const len = Math.hypot(x1 - x0, z1 - z0),
    n = Math.max(1, Math.round(len / wide)),
    yaw = Math.atan2(x1 - x0, z1 - z0);
  for (let k = 0; k < n; k++) {
    const t = (k + 0.5) / n;
    plane(x0 + (x1 - x0) * t, 0.0025 + k * 0.0001, z0 + (z1 - z0) * t, wide, len / n + 0.01, 0xffffff, 'yardGravel', yaw, -pi / 2);
  }
}
// Bluestone stepping stones along a polyline, a stride apart, laid 12 mm
// proud: a step for the 8 mm visitor.
export function steppers(points, seed) {
  const r = variation(seed);
  for (let k = 0; k + 1 < points.length; k++) {
    const [a, b] = points[k],
      [c, d] = points[k + 1],
      len = Math.hypot(c - a, d - b),
      n = Math.max(1, Math.round(len / 0.62));
    for (let j = 0; j < n; j++) {
      const t = j / n,
        x = a + (c - a) * t + r(-0.05, 0.05),
        z = b + (d - b) * t + r(-0.05, 0.05),
        w = r(0.42, 0.55);
      add('pole', x, 0.006, z, w, 0.012, w * r(0.7, 0.85), [0x7d8996, 0x86909a, 0x74808c][j % 3], 'stone', 0, r(0, 3), 0);
      // Moss round the edge where feet never go.
      for (let m = 0; m < 5; m++) {
        const a2 = r(0, 2 * pi);
        ball(x + Math.cos(a2) * w * 0.5, 0.001, z + Math.sin(a2) * w * 0.42, 0.05, 0.012, 0.03, 0x344a1c, 'white', 'bryum');
      }
    }
  }
}
// A bed of bare earth cut into the paving, with a brick edge laid flat.
export function bed(x, z, w, d) {
  plane(x, 0.003, z, w, d, 0x3a2b20, 'humus', 0, -pi / 2);
  for (const s of [-1, 1]) {
    for (const side of [0, 1]) {
      const len = side ? w : d + 0.22,
        n = Math.round(len / 0.216),
        pitch = len / n;
      for (let i = 0; i < n; i++) {
        const a = pitch * (i + 0.5) - len / 2;
        box(
          x + (side ? a : (s * (w + 0.11)) / 2),
          0.003,
          z + (side ? (s * (d + 0.11)) / 2 : a),
          side ? pitch - 0.004 : 0.107,
          0.006,
          side ? 0.107 : pitch - 0.004,
          [0x874638, 0x954936, 0x985844][i % 3],
          'stone',
        );
      }
    }
  }
}
// Old brick laid flat on the flags, a terrace w by d, turned by yaw.
export function bricks(x, z, w, d, yaw = 0) {
  plane(x, 0.003, z, w, d, 0xc4806a, 'brick', yaw, -pi / 2);
}
// Moss along the joints of a yard's flags: n across, m deep, in x from
// xmin to xmax. The joint lines are those pavers() in yards.js lays.
export function mossJoints(n, m, xmin, xmax, seed) {
  const r = variation(seed);
  for (let i = 1; i < n; i++) {
    const x = -5 + (i * 10) / n;
    if (x < xmin || x > xmax) continue;
    for (let j = 0; j < m; j++) {
      if (r() < 0.35) continue;
      const z = -(10.994 + ((j + 0.5) * 7.01) / m),
        len = (7.01 / m) * r(0.4, 0.95);
      plane(x, 0.0018, z, 0.022, len, 0x2a3816, 'white', 0, -pi / 2, 0, 'bryum');
    }
  }
  for (let j = 1; j < m; j++) {
    const z = -(10.994 + (j * 7.01) / m);
    for (let i = 0; i < n; i++) {
      const x = -5 + ((i + 0.5) * 10) / n;
      if (x < xmin || x > xmax || r() < 0.4) continue;
      plane(x, 0.0019, z, (10 / n) * r(0.4, 0.9), 0.022, 0x2f3d18, 'white', 0, -pi / 2, 0, 'bryum');
    }
  }
}
// Leaves blown into a corner or along a wall: n leaves within a radius.
export function drift(x, z, rx, rz, n, seed, colours = [0xb8261b, 0xc65a27, 0x9a6a2a, 0xd59a35, 0x7a4a2a]) {
  const r = variation(seed);
  for (let k = 0; k < n; k++) {
    const u = r(-1, 1) * Math.sqrt(r()),
      v = r(-1, 1) * Math.sqrt(r()),
      s = r(0.06, 0.13);
    plane(x + u * rx, 0.003 + r(0, 0.012), z + v * rz, s, s, colours[k % colours.length], 'maple', r(0, 6.28), -pi / 2 + r(-0.25, 0.25), r(-0.25, 0.25));
  }
}
// A rain puddle that holds the sky: overlapping discs in mode rainpool.
export function puddle(x, z, size, seed) {
  const r = variation(seed);
  stain(x, 0.002, z, size * 0.93, size * 0.78, 0x596a71, r(-0.5, 0.5), 'dew', 0.001);
  for (let k = 0; k < 5; k++) {
    const a = k * 1.6,
      s = size * r(0.02, 0.09);
    stain(x + size * Math.cos(a), 0.002, z + size * 0.79 * Math.sin(a), s, s * 0.7, 0x607076, a, 'dew');
  }
}
