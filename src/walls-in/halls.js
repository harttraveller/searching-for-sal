// The walls of the eight stair halls, landing by landing. Called from
// landingOf in landings.js in the landing's group (x = u, z = minus the
// depth behind the street wall, y up from this floor). The hall is a
// 'stairs' section: nothing here is a fine contact for small visitors.
//
// Nothing goes on a tread, a walking line, a doorway or the capping of a
// wall string; wall fittings keep out of the 0.4 m beside each door frame
// between 0.9 and 1.5 m, where the switches and letter boxes are.
import { pi } from '../render.js';
import { plans, entrances, studioLobby } from '../geography.js';
import { begin, end, mark, gen } from './sheet.js';
import { rooms } from './rooms.js';
import * as K from './kit.js';

const flatsFace = 8.003, // the hall side of the flats' wall
  dadoTop = 1.092;

// The flats' wall of a landing between its doors, as [a, b] in u.
function segments(id, j) {
  if (!j) return [[-4.85, 4.85]];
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
  return out.filter(([a, b]) => b - a > 0.3);
}
// Stand on the flats' wall, facing the hall: x along it is minus u.
const flats = (fn) => K.onWall(0, -flatsFace, pi, fn);

// What each landing carries besides the common wear: [where, kind, ...].
export const ownHall = {
  // 46, second-floor landing, beside the door the critic stood at: the
  // ghost of the old brass number, a pram's knocks, hands.
  '2:1': [
    ['F', 'ghost', -1.62, 1.68, 0.13, 0.17, false],
    ['F', 'scuff', -1.8, 0.55, 0.5],
    ['F', 'grime', -2.2, 1.15, 0.45, 0.6],
  ],
};

export function wallsInHall(id, j) {
  if (j > 3) return;
  const p = plans[id];
  // All four landings of a hall are one shape: one draw call a hall.
  if (j === 0) begin('h' + id);
  const segs = segments(id, j);
  flats(() => {
    for (const [k, [a, b]] of segs.entries()) {
      const len = b - a;
      // The top of the dado knocked about by a century of furniture,
      // worse at the end nearer the stair.
      if (len > 1.2 && j > 0) K.chips(-(a + b) / 2, dadoTop + 0.004, Math.min(len - 0.8, 1.4));
      // A gas bracket's stub, capped, from before the house was wired.
      if (len > 0.9 && j > 0 && (id + j + k) % 2 === 0) K.gas(-(a + len * 0.82), 2.0);
    }
  });
  // A crack from the head of each flat door, on the hall side.
  if (j > 0)
    for (const [number, e] of entrances[id][j - 1].entries()) {
      if (e.side || (id + j + number) % 3 === 0) continue;
      const hinge = number ? 1 : -1;
      flats(() => K.crack(-(e.u + hinge * 0.62), 2.43, -hinge, 0.3 + 0.08 * ((id + j) % 3)));
    }
  byRule(id, j);
  for (const [where, kind, ...a] of ownHall[id + ':' + j] ?? [])
    (where === 'F' ? flats : (fn) => K.onWall(...where, fn))(() => {
      if (kind === 'notice') K.notice(...a);
      else if (kind === 'rub') K.rub(...a);
      else if (kind === 'grime') K.grime(...a);
      else if (kind === 'seam') K.seam(...a);
      else if (kind === 'scuff') K.scuff(...a);
      else if (kind === 'crack') K.crack(...a);
      else if (kind === 'gas') K.gas(...a);
      else if (kind === 'patch') K.patch(...a);
      else if (kind === 'tape') K.tape(...a);
      else if (kind === 'ghost') K.ghost(...a);
    });
  if (j === 3) end();
}

// The hall's walls as surveyed (rooms.js 'h' rows): bare spans between 1.1
// and 2.3 m on the flats' wall, the rear wall and the two end walls.
const face = {
  flatsW: (fn) => K.onWall(0, -flatsFace, pi, fn),
  rear: (fn) => K.onWall(0, -10.917, 0, fn),
  sideP: (fn) => K.onWall(4.849, 0, -pi / 2, fn),
  sideN: (fn) => K.onWall(-4.849, 0, pi / 2, fn),
};
const along = { flatsW: (u) => -u, rear: (u) => u, sideP: (d) => -d, sideN: (d) => d };
// The super's papers, house by house: which, and on which landing.
const papers = [
  ['prams', 0, 'paint', 2],
  ['prams', 0, 'wash', 1],
  ['paint', 0, 'boiler', 3],
  ['wash', 2, 'boiler', 0],
  ['paint', 0, 'wash', 3],
  ['wash', 1, 'prams', 0],
  ['boiler', 0, 'wash', 2],
  ['wash', 3, 'prams', 0],
];
function byRule(id, j) {
  const spans = rooms['h' + id + ':' + j];
  if (!spans) return;
  const r = gen(7717 + id * 31 + j * 7);
  const list = [];
  // Keep clear of each door frame by 0.4 m, where the switch plates and
  // the letter boxes go.
  // Ground-floor openings are cut by shopBack, not the flat entrances.
  // Corner shops have a wider opening extending to the end of the wall.
  const { entry, street } = plans[id];
  const zones = j
    ? entrances[id][j - 1].map((e) => (e.side ? [-studioLobby - 0.5, studioLobby + 0.5] : [e.u - 0.97, e.u + 0.97]))
    : [[street < 0 ? -4.85 : entry - 0.97, street > 0 ? 4.85 : entry + 0.97]];
  const clip = (a, c) => {
    let out = [[a, c]];
    for (const [z0, z1] of zones)
      out = out.flatMap(([p, q]) => (q <= z0 || p >= z1 ? [[p, q]] : [[p, Math.min(q, z0)], [Math.max(p, z1), q]].filter(([m, n]) => n - m > 0.3)));
    return out;
  };
  for (const [k, ss] of Object.entries(spans))
    for (const [a, c] of k === 'flatsW' ? ss.flatMap(([a, c]) => clip(a, c)) : ss) {
      const x0 = along[k](a),
        x1 = along[k](c);
      list.push({ k, lo: Math.min(x0, x1) + 0.1, hi: Math.max(x0, x1) - 0.1 });
    }
  list.sort((p, q) => q.hi - q.lo - (p.hi - p.lo));
  // The rear wall is bare brick: no ghost, crack or tape on it.
  const take = (min, pref = ['flatsW', 'sideN', 'sideP'], strict = true) => {
    let i = list.findIndex((q) => q.hi - q.lo >= min && pref.includes(q.k));
    if (i < 0 && !strict) i = list.findIndex((q) => q.hi - q.lo >= min);
    return i < 0 ? null : list.splice(i, 1)[0];
  };
  // The super's paper for this landing, under two drawing pins, and the
  // tape corners of the one it replaced.
  const [pa, ja, pb, jb] = papers[id];
  for (const [key, at] of [
    [pa, ja],
    [pb, jb],
  ])
    if (at === j) {
      const q = take(0.5, ['flatsW', 'rear', 'sideN', 'sideP'], false);
      if (q) {
        const x = q.lo + 0.25 + (q.hi - q.lo - 0.5) * 0.3 * r();
        face[q.k](() => {
          K.notice(key, x, 1.55, 0.21);
          if (q.k !== 'rear' && q.hi - x > 0.5) K.tape(x + 0.31, 1.62, 0.24, 0.32);
        });
      }
    }
  // The corner every wardrobe has gone round, rubbed dark at shoulder height.
  for (const k of ['sideN', 'sideP']) {
    const s = spans[k]?.find(([a]) => a < 8.2);
    if (s) face[k](() => K.rub(along[k](8.08), 1.25, 0.22, 1.3));
  }
  // The rear brick round the yard window: the bell wire of 1888 down its
  // jamb to nothing, and
  // the stain where the gutter overflowed.
  const rs = (spans.rear ?? []).slice().sort((p, q) => p[0] - q[0]);
  for (let k = 1; k < rs.length; k++) {
    const g0 = rs[k - 1][1],
      g1 = rs[k][0];
    if (g1 - g0 < 0.9 || g1 - g0 > 2.6) continue;
    const side = (id + j) % 2 ? g1 + 0.16 : g0 - 0.16;
    face.rear(() => {
      K.wire([[side, 3.1, 0.008], [side, 1.98, 0.008], [side + ((id + j) % 2 ? 0.05 : -0.05), 1.96, 0.008]], 0x3a3029);
    });
    break;
  }
  if (rs.length) {
    const w = rs.reduce((p, q) => (q[1] - q[0] > p[1] - p[0] ? q : p));
    if (w[1] - w[0] > 1.0 && (id + j) % 3 !== 1) face.rear(() => K.leak(w[0] + (w[1] - w[0]) * 0.6, 2.5, 0.55));
  }
  // A ghost of the board or the mirror that hung here, and a long crack.
  const g = take(0.7);
  if (g) face[g.k](() => K.ghost(g.lo + (g.hi - g.lo) * (0.3 + 0.4 * r()), 1.75, 0.4 + 0.2 * r(), 0.5, (id + j) % 2 === 0));
  const c = take(0.9);
  if (c) face[c.k](() => K.seam((c.lo + c.hi) / 2, 2.3 + 0.2 * r(), Math.min(1.3, c.hi - c.lo), (r() - 0.5) * 0.3));
  // Hands along the wall where people steady themselves at the turn.
  const h = take(0.6, ['sideN', 'sideP', 'flatsW']);
  if (h) face[h.k](() => K.grime((h.lo + h.hi) / 2, 1.2, Math.min(0.9, h.hi - h.lo), 0.5));
}
