// Each house's own hand in its stair hall, by cheap means: what the dado
// is made of, the colour the super last had left over and patched with,
// a chair or a console by the stair on the ground floor, and the face the
// freight lift's shaft shows the hall.
//
// Called from landingOf in landings.js, in the landing's group (x = u,
// z = -depth, y above this floor).
import * as T from 'three';
import { add, shapes, box, pole, ball, line, ring as torus, group, pi, solid } from '../render.js';
import { plans, entrances, studioLobby, floors } from '../geography.js';
// One thickness for every ring, so they share one shape and one batch.
const ring = (x, y, z, r, t, c, rx = 0, ry = 0) => torus(x, y, z, r, r * 0.15, c, rx, ry);

const top = 1.08;
// What the dado is, house by house (44 … 51).
const dados = [
  // 44, 1888 Old Law: beaded matchboard, painted brown over brown.
  { kind: 'match', col: 0x5f4a37, alt: 0x584432, cap: 0x3e2f23 },
  // 45, 1852 brownstone: lincrusta, varnished nearly black, a gilt line.
  { kind: 'emboss', map: 'oldTin', col: 0x4a2c1e, line: 0x9a7a3a, cap: 0x2e1a12 },
  // 46, 1836: plain paint, a hand-lined band the super redoes every lease.
  { kind: 'paint', col: 0x7a887c, band: 0x3c4a40, cap: 0x5a2618 },
  // 47, 1899 dumbbell: white glazed tile with a green band and cap.
  { kind: 'tile', col: 0xd9d3c3, grout: 0x9a9384, band: 0x2c5646, w: 0.152, h: 0.152 },
  // 48, 1829 Federal: grey-blue paint over raised panels.
  { kind: 'panel', col: 0x6c7a83, mould: 0x7d8b94, cap: 0x4d5960 },
  // 49, 1873 Second Empire: oxblood anaglypta with a gilt line.
  { kind: 'emboss', map: 'saloonTin', col: 0x5a1e1c, line: 0xa88a46, cap: 0x2e1410 },
  // 50, 1926: buff tile in a running bond, black base and cap.
  { kind: 'tile', col: 0xc8b28a, grout: 0x8a7a60, band: 0x1f1e1d, w: 0.152, h: 0.076, bond: true },
  // 51, 1906 New Law: marble slabs with a green marble base.
  { kind: 'marble', col: 0xdcd7cb, joint: 0xa8a294, base: 0x2f3a33 },
];
// Paint the super had over from a job elsewhere on the block, and patched
// the hall with where the plaster was cut for the risers.
const leftover = [0xb06a52, 0x3a5444, 0xd8b4a6, 0xcfc49a, 0x9aaab2, 0xd2bf94, 0xb39a74, 0xa9b9a2];

// A run of dado along a wall, centred at the group's origin, 'len' long,
// its back at z = 0 and facing +z.
function run(d, len, base = 0, notch = null) {
  const y0 = base,
    y1 = top,
    h = y1 - y0,
    cy = (y0 + y1) / 2;
  if (len < 0.05) return;
  if (d.kind === 'match') {
    const n = Math.max(1, Math.floor(len / 0.093)),
      w = len / n;
    for (let k = 0; k < n; k++) box(-len / 2 + (k + 0.5) * w, cy, 0.006, w - 0.005, h, 0.008, k % 2 ? d.alt : d.col);
    box(0, y1 + 0.012, 0.012, len, 0.03, 0.024, d.cap, 'wood');
  } else if (d.kind === 'emboss') {
    box(0, cy, 0.004, len, h, 0.006, d.col, d.map);
    box(0, y1 - 0.06, 0.0075, len, 0.008, 0.002, d.line);
    box(0, y1 + 0.012, 0.012, len, 0.034, 0.026, d.cap, 'wood');
  } else if (d.kind === 'paint') {
    box(0, cy, 0.003, len, h, 0.004, d.col);
    for (const y of [y1 - 0.09, y1 - 0.12]) box(0, y, 0.0055, len, 0.007, 0.001, d.band);
    box(0, y1 + 0.012, 0.012, len, 0.03, 0.024, d.cap, 'wood');
  } else if (d.kind === 'tile') {
    // One tile at No. 50 is modeled separately with a mouse run.
    if (notch === null) box(0, cy, 0.004, len, h, 0.006, d.col);
    else box(0, cy + 0.05, 0.004, len, h - 0.1, 0.006, d.col);
    const rows = Math.floor((h - 0.1) / d.h);
    for (let r = 1; r <= rows; r++) box(0, y0 + 0.1 + r * d.h, 0.0072, len, 0.003, 0.001, d.grout);
    const cols = Math.floor(len / d.w);
    for (let c = 1; c < cols; c++)
      for (let r = 0; r < (d.bond ? rows : 1); r++) {
        const x = -len / 2 + c * d.w + (d.bond && r % 2 ? d.w / 2 : 0);
        if (x > len / 2 - 0.01) continue;
        const hh = d.bond ? d.h : rows * d.h;
        box(x, y0 + 0.1 + r * d.h + hh / 2, 0.0072, 0.003, hh, 0.001, d.grout);
      }
    if (notch === null) box(0, y0 + 0.05, 0.006, len, 0.1, 0.01, d.band);
    else for (const s of [-1, 1]) {
      const edge = s * len / 2, stop = notch + s * 0.076;
      box((edge + stop) / 2, 0.05, 0.006, Math.abs(edge - stop), 0.1, 0.01, d.band);
    }
    box(0, y1 - 0.03, 0.009, len, 0.06, 0.016, d.band);
  } else if (d.kind === 'panel') {
    box(0, cy, 0.003, len, h, 0.004, d.col);
    const n = Math.max(1, Math.round(len / 0.8)),
      w = len / n;
    for (let k = 0; k < n; k++) {
      const x = -len / 2 + (k + 0.5) * w,
        pw = w - 0.16,
        ph = h - 0.34;
      for (const s of [-1, 1]) {
        box(x + (s * pw) / 2, y0 + 0.2 + ph / 2, 0.008, 0.02, ph, 0.008, d.mould);
        box(x, y0 + 0.2 + (s > 0 ? ph : 0), 0.008, pw + 0.02, 0.02, 0.008, d.mould);
      }
    }
    box(0, y1 + 0.012, 0.014, len, 0.04, 0.028, d.cap, 'wood');
    box(0, y0 + 0.08, 0.012, len, 0.16, 0.022, d.cap, 'wood');
  } else if (d.kind === 'marble') {
    const n = Math.max(1, Math.round(len / 0.9)),
      w = len / n;
    for (let k = 0; k < n; k++) {
      const x = -len / 2 + (k + 0.5) * w;
      box(x, cy + 0.07, 0.008, w - 0.004, h - 0.14, 0.014, k % 2 ? d.col : 0xe2ddd2);
      // A grey vein or two, wandering across each slab.
      for (let v = 0; v < 2; v++) line(x - w * 0.4, y0 + 0.3 + 0.35 * v + 0.05 * k, 0.0153, x + w * 0.38, y0 + 0.45 + 0.3 * v - 0.04 * (k % 3), 0.0153, 0.0016, 0xa8a49a, 'box');
    }
    box(0, y0 + 0.07, 0.012, len, 0.14, 0.022, d.base);
    box(0, y1 + 0.01, 0.016, len, 0.03, 0.03, d.col);
  }
}

// The flats' wall of an upper landing, between and beyond its doors.
function flatSegments(id, j) {
  const doors = entrances[id][j - 1],
    out = [];
  let edge = -4.85;
  if (doors[0].side) return [[-4.85, -studioLobby - 0.07], [studioLobby + 0.07, 4.85]];
  for (const e of doors) {
    const gap = 0.526 + 0.06 + (e.depth < 7.9 ? 0.12 : 0.05);
    out.push([edge, e.u - gap]);
    edge = e.u + gap;
  }
  out.push([edge, 4.85]);
  return out.filter(([a, b]) => b - a > 0.1);
}

export function hallDecor(id, j) {
  if (j > 3) return;
  const p = plans[id],
    d = dados[id],
    dir = p.dir;
  // The end wall beyond the flights, the whole depth of the hall; the wall
  // at the lift's end, only the corridor in front of the shaft.
  const bay = p.turn ? p.divide : 9.12;
  for (const [s, d0, d1] of [
    [-dir, 8.04, 10.9],
    [dir, 8.04, bay - 0.04],
  ]) {
    group(s * 4.849, 0, -(d0 + d1) / 2, (-s * pi) / 2, () => {
      const notch = id === 6 && j === 2 && s === -dir ? dir * (10.75 - (d0 + d1) / 2) : null;
      run(d, d1 - d0, 0, notch);
    });
  }
  if (j > 0) for (const [a, b] of flatSegments(id, j)) group((a + b) / 2, 0, -8.003, pi, () => run(d, b - a, 0.16));
  // The patch of leftover paint over a filled crack, high on the flats'
  // wall (on the ground floor, on the end wall).
  const c = leftover[id],
    k = (id * 5 + j * 3) % 4;
  if (j > 0) {
    const seg = flatSegments(id, j).sort((a, b) => b[1] - b[0] - (a[1] - a[0]))[0];
    const u = seg[0] + (seg[1] - seg[0]) * (0.3 + 0.12 * k);
    group(u, 0, -8.0015, pi, () => patch(c, k));
  } else group(-dir * 4.8515, 0, -8.7, (dir * pi) / 2, () => patch(c, k));
  if (j === 0) hallChair(id);
}
function patch(c, k) {
  const w = 0.46 + 0.14 * k,
    h = 0.32 + 0.09 * ((k + 1) % 3);
  if (!shapes.putty) {
    const shape = new T.Shape();
    for (let j = 0; j < 52; j++) {
      const a = (j * pi) / 26,
        r = 0.47 + 0.029 * Math.cos(11 * a) + 0.016 * Math.sin(21 * a);
      shape[j ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a));
    }
    shapes.putty = new T.ShapeGeometry(shape);
  }
  add('putty', 0, 2.05 + 0.07 * k, 0.0035, w, h, 1, c, 'white', 0, 0, 0.71 * k);
}

// By the stair on the ground floor of the four straight-stair houses, on
// the flats' side of the corridor, clear of the shop door and the stair.
function hallChair(id) {
  const p = plans[id];
  if (p.turn) return;
  const u = p.dir * 1.0;
  group(u, 0, -8.04, pi, () => {
    if (id === 0) {
      // A bentwood chair, the cane seat gone and a board put in.
      pole(0, 0.46, 0.24, 0.2, 0.025, 0x3a2416, 'wood');
      for (const [x, z] of [
        [-0.15, 0.1],
        [0.15, 0.1],
        [-0.17, 0.38],
        [0.17, 0.38],
      ])
        line(x, 0.01, z, x * 0.8, 0.45, 0.06 + z * 0.7, 0.012, 0x3a2416);
      ring(0, 0.72, 0.08, 0.18, 0.012, 0x3a2416, 0.12, 0);
      for (const s of [-1, 1]) line(s * 0.122, 0.45, 0.13, s * 0.18, 0.72, 0.08, 0.012, 0x3a2416);
      solid(0, 0.45, 0.24, 0.44, 0.9, 0.44);
    } else if (id === 2) {
      // A pine settle, scrubbed like the treads, a cushion on it.
      box(0, 0.44, 0.2, 0.92, 0.04, 0.38, 0xc9a678, 'wood');
      box(0, 0.75, 0.02, 0.92, 0.6, 0.03, 0xbf9b6c, 'wood');
      for (const s of [-1, 1]) box(s * 0.44, 0.38, 0.2, 0.04, 0.76, 0.38, 0xb38f62, 'wood');
      box(0.15, 0.5, 0.2, 0.42, 0.07, 0.32, 0x7a2f28, 'white');
      solid(0, 0.45, 0.2, 0.94, 0.9, 0.4);
    } else if (id === 5) {
      // A walnut console on a single carved leg, a marble top, a brass
      // dish for keys and the mail nobody claims.
      box(0, 0.86, 0.17, 0.9, 0.035, 0.34, 0xe2ddd2, 'stone');
      box(0, 0.8, 0.15, 0.86, 0.08, 0.3, 0x3a2216, 'wood');
      pole(0, 0.4, 0.22, 0.05, 0.76, 0x3a2216, 'wood');
      box(0, 0.03, 0.15, 0.5, 0.06, 0.24, 0x3a2216, 'wood');
      pole(-0.22, 0.885, 0.17, 0.09, 0.015, 0xb08a46);
      for (let k = 0; k < 3; k++) box(0.18, 0.882 + k * 0.004, 0.16 + k * 0.01, 0.24, 0.003, 0.11, 0xe9e2d0, 'white', 0.1 * k);
      solid(0, 0.45, 0.17, 0.92, 0.9, 0.36);
    } else if (id === 7) {
      // An oak hall seat with a box under the lid for galoshes.
      box(0, 0.23, 0.2, 0.8, 0.46, 0.38, 0x6b4a2e, 'wood');
      box(0, 0.47, 0.2, 0.84, 0.03, 0.4, 0x7a5636, 'wood');
      box(0, 0.85, 0.02, 0.84, 0.76, 0.03, 0x6b4a2e, 'wood');
      for (let k = 0; k < 3; k++) ball(-0.25 + k * 0.25, 1.1, 0.04, 0.03, 0.03, 0.03, 0xb08a46);
      solid(0, 0.45, 0.2, 0.86, 0.9, 0.42);
    }
  });
}
