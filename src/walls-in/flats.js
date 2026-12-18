// The walls of the twenty-four flats, dressed by household. Called once a
// flat in the flat's own frame and section (x = u along the street wall,
// z = minus the depth behind it, y up from the floor): from flat() in
// flats.js for the second floor and from suites() for the two above.
//
// What every flat gets is read from the room as built: the door from the
// hall (its casing worn where hands land, a crack from the corner of its
// head, the switch and the bloom round it), the street windows (a leak
// down one pier, from a lintel that let water in), the party walls (the
// picture rail under the cornice). What only one flat has is in 'own'
// below: the household's story, a ghost of what hung there, and a fault.
import { pi } from '../render.js';
import { entrances, studioLobby } from '../geography.js';
import { baysFor } from '../addresses.js';
import { lightSwitch } from '../works.js';
import { begin, end, mark, stories, gen } from './sheet.js';
import { rooms } from './rooms.js';
import * as K from './kit.js';
import { found } from '../small/kit-48-50.js';

const side = 4.865, // the party walls' plaster face
  back = 7.88, // the flats' side of the hall wall
  front = 0.131; // the street wall's inner face
const rails = [0x8a6d4e, 0xd8cdb6, 0x6d5a44, 0xcfc2a6, 0x7a8478, 0xd2c6ae, 0x5e4c3c, 0xc9bda2];

// Walls in the flat's frame. Each runs from a to b along the face; x on the
// face is measured from the wall's own origin (see onWall in kit.js).
//   E: x = side, face looks -x; along-wall x = z (so from -7.8 to -0.2)
//   W: x = -side, face looks +x; along-wall x = depth (0.2 to 7.8)
//   B: z = -back, face looks +z; along-wall x = u
//   F: z = -front, face looks -z; along-wall x = -u
function on(wall, fn) {
  if (Array.isArray(wall)) K.onWall(...wall, fn);
  else if (wall === 'E') K.onWall(side, 0, -pi / 2, fn);
  else if (wall === 'W') K.onWall(-side, 0, pi / 2, fn);
  else if (wall === 'B') K.onWall(0, -back, 0, fn);
  else K.onWall(0, -front, pi, fn);
}

// The household's own marks, flat by flat: 'b:j' (b = 0 for 44 … 7 for 51,
// j = 1 for the second floor). Each entry is a list of [wall, kind, ...].
//   story  x y          the household's words (sheet.js 'words')
//   ghost  x y w h      a picture's ghost and its nail
//   holes  x y
//   patch  x y w h
//   mantel x [w h]
//   scuff  x y w
//   chairs x [w]
//   arc    x y w        a bed-head rubbed on the wall
//   crack  x y dir [s]
//   seam   x y w [roll]
//   tape   x y w h
//   outlet x y [scorched]
//   thermo x y
//   bell   x y
//   sticker x y
//   lucy   x            Lucy Bell's heights (47, second floor)
// Flats whose words are placed by hand in 'own'.
const noWords = new Set([]);
export const own = {
  // 49, second floor: the pier by the bathroom passage, and the stain
  // where the bath upstairs ran over.
  '5:1': [
    [[-1.66, -7.53, -pi / 2], 'grime', 0, 1.2, 0.34, 0.6],
    [[0, -7.79, 0], 'leak', -1.6, 2.45, 0.6],
  ],
  // 45, third floor: the twins' star behind the door, at a third-grader's
  // reach; 45, fourth floor: the same star at their grandmother's.
  '1:2': [['B', 'sticker', 1.53 - 0.78, 0.62]],
  '1:3': [['B', 'sticker', -0.36 - 0.8, 0.55]],
  // 44, second floor: the maid's bell push of 1888 by the door, painted
  // over with every coat since.
  '0:1': [['B', 'bell', -0.64 + 1.18, 1.52, 0xe2d2b6]],
  // 47, second floor: Sol Bell measured Lucy every June on the bathroom
  // casing, from three to twelve; the strip is the casing's living-room face.
  '3:1': [
    [[-1.662, -6.089, pi / 2], 'lucy', 0],
    [[-1.662, -6.089, pi / 2], 'egg', 0, 0, 0.5, 0.6, 0.34, 'lucy-heights', 'Every June', 'Read Lucy Bell’s heights on the bathroom casing at 47, pencilled by her father every June from 1997 to 2006.'],
  ],
  // The thinner rooms: what came down when the last tenants left.
  '3:2': [
    ['E', 'ghost', -3.25, 1.6, 0.5, 0.62],
    ['E', 'holes', -4.5, 1.55, 3],
    ['W', 'scuff', 3.35, 0.9, 0.7],
  ],
  '6:2': [
    ['W', 'ghost', 4.0, 1.55, 0.6, 0.75],
    ['W', 'holes', 6.2, 1.6, 4],
    ['W', 'chairs', 5.2],
    ['E', 'ghost', -1.2, 1.65, 0.45, 0.55],
    ['E', 'patch', -2.8, 1.95, 0.3, 0.25],
  ],
  '5:3': [
    // The lobby by the Morgue sign: an older notice's tape and pins
    // left beside it, and hands at the door.
    [[0, -6.49, pi], 'tape', -0.62, 1.86, 0.22, 0.3],
    [[0, -6.49, pi], 'grime', -0.86, 1.15, 0.28, 0.5],
    [[0, -6.49, pi], 'story', 17, -0.62, 1.5],
    ['B', 'holes', 2.1, 1.55, 5],
    ['F', 'ghost', -2.45, 1.6, 0.45, 0.55],
  ],
  // The critic's walls. 44, fifth floor: hands round the bathroom door
  // on the pier beside it, and the calendar that hung there.
  '0:3': [
    ['E', 'ghost', -0.57, 1.55, 0.35, 0.45],
    [[2.38, -5.69, -pi / 2], 'grime', -0.05, 1.02, 0.34, 0.42],
    [[2.38, -5.69, -pi / 2], 'story', 2, 0.0, 1.36],
    [[2.38, -5.69, -pi / 2], 'ghost', 0.02, 1.62, 0.2, 0.27],
  ],
  '2:2': [['W', 'ghost', 0.57, 1.6, 0.35, 0.45]],
};

function item(wall, kind, a) {
  on(wall, () => {
    if (kind === 'story') mark(stories[a[0]], a[1], a[2], 0.003, 0.16, 0.128);
    else if (kind === 'ghost') K.ghost(...a);
    else if (kind === 'holes') K.holes(...a);
    else if (kind === 'patch') K.patch(...a);
    else if (kind === 'mantel') K.mantel(...a);
    else if (kind === 'scuff') K.scuff(...a);
    else if (kind === 'chairs') K.chairs(...a);
    else if (kind === 'arc') K.arc(...a);
    else if (kind === 'crack') K.crack(...a);
    else if (kind === 'seam') K.seam(...a);
    else if (kind === 'tape') K.tape(...a);
    else if (kind === 'outlet') K.outlet(...a);
    else if (kind === 'thermo') K.thermostat(...a);
    else if (kind === 'bell') K.bell(...a);
    else if (kind === 'sticker') K.sticker(...a);
    else if (kind === 'grime') K.grime(...a);
    else if (kind === 'lucy') mark('lucy', a[0], 1.125, 0.003, 0.066, 0.75);
    else if (kind === 'rail') K.rail(...a);
    else if (kind === 'aside') K.aside(...a);
    else if (kind === 'switch') lightSwitch(a[0], a[1], 0.004, 0, { into: 1.5, within: 3.2 });
    else if (kind === 'bloom') K.bloom(...a);
    else if (kind === 'wire') K.wire(a[0]);
    else if (kind === 'leak') K.leak(...a);
    else if (kind === 'egg') found(...a);
  });
}

export function wallsInFlat(b, j) {
  const key = b + ':' + j,
    n = (b * 3 + j - 1) % 24,
    doors = entrances[b][j - 1];
  begin(key);
  // The hall door: hands on the casing at the latch, a crack from the
  // corner of the head on the hinge side, the bloom round the switch.
  for (const [number, e] of doors.entries()) {
    if (e.side) continue;
    const hinge = number ? 1 : -1,
      latch = -hinge;
    K.onWall(e.u, -e.depth + 0.06, 0, () => {
      K.edge(latch * 0.526, 0.032, b === 1 && j === 2);
      K.edge(hinge * 0.526, 0.032);
      if (e.depth === 7.94 && (n + number) % 3 !== 1) K.crack(hinge * 0.62, 2.43, hinge, 0.34 + 0.1 * ((n * 7) % 3));
    });
  }
  // A leak down the pier beside one street window, in the older houses.
  const bays = baysFor(b, j);
  if ([0, 1, 2, 4].includes(b) || j === 3) {
    const k = (n * 5) % bays.length,
      dir = k === bays.length - 1 ? -1 : 1;
    on('F', () => K.leak(-(bays[k] + dir * 0.93), 2.12, 0.4));
  }
  // A picture rail on the party walls, under the cornice, one hook left.
  on('E', () => K.rail(-7.75, -0.25, 2.62, rails[b], -2.2 - (n % 5) * 0.6));
  on('W', () => K.rail(0.25, 7.75, 2.62, rails[b], null));
  byRule(b, j, n, doors);
  for (const [wall, kind, ...a] of own[key] ?? []) item(wall, kind, a);
  end();
}

// What the room holds, surveyed once from the built world (rooms.js): the
// bare spans of each wall between 0.9 and 2.2 m, and the switches. The
// common wear is laid into those spans by rule, the widest first, so that
// nothing is hung behind a wardrobe or across a picture.
const along = { E: (d) => -d, Wst: (d) => d, back: (u) => u, front: (u) => -u };
const wallOf = { E: 'E', Wst: 'W', back: 'B', front: 'F' };
function byRule(b, j, n, doors) {
  const room = rooms[b + ':' + j];
  if (!room) return;
  const r = gen(4441 + n * 97);
  const spans = [];
  for (const [k, list] of Object.entries(room.spans))
    for (const [a, c] of list) {
      // Keep off the window reveals and the door's own casing.
      const x0 = along[k](a),
        x1 = along[k](c);
      let parts = [[Math.min(x0, x1) + 0.15, Math.max(x0, x1) - 0.15]];
      // On the hall wall, never in a doorway or a recessed door's lobby.
      if (k === 'back')
        for (const e of doors) {
          const [z0, z1] = e.side ? [-1.7, 1.7] : [e.u - 0.78, e.u + 0.78];
          parts = parts.flatMap(([p, q]) => (q <= z0 || p >= z1 ? [[p, q]] : [[p, z0], [z1, q]].filter(([m, o]) => o - m > 0.2)));
        }
      for (const [lo, hi] of parts) spans.push({ wall: wallOf[k], lo, hi, k });
    }
  const usable = spans.filter((q) => q.hi - q.lo > 0.5 && q.k !== 'front').sort((p, q) => q.hi - q.lo - (p.hi - p.lo));
  const take = (min) => {
    const i = usable.findIndex((q) => q.hi - q.lo >= min);
    return i < 0 ? null : usable.splice(i, 1)[0];
  };
  // The household's words, in the bare span nearest the door from the hall.
  const door = doors.find((e) => !e.side);
  let near = null;
  if (door)
    for (const q of spans)
      if (q.wall === 'B' && q.hi - q.lo > 0.25) {
        const x = Math.max(q.lo + 0.1, Math.min(q.hi - 0.1, door.u));
        if (!near || Math.abs(x - door.u) < Math.abs(near[1] - door.u)) near = [q, x];
      }
  const say = (q, x) => on(q.wall, () => mark(stories[n], x, 1.32, 0.003, 0.16, 0.128));
  if (!noWords.has(b + ':' + j)) {
    if (near && Math.abs(near[1] - door.u) < 2.2) say(near[0], near[1]);
    else {
      const q = take(0.6);
      if (q) say(q, q.lo + 0.2);
    }
  }
  // A picture's ghost in the widest bare span: a long tenancy's change of
  // mind. Its holes beside it, three filled and one not.
  const g = take(0.9);
  if (g) {
    const w = 0.34 + 0.3 * r(),
      h = 0.42 + 0.34 * r(),
      x = g.lo + (g.hi - g.lo) * (0.35 + 0.3 * r());
    on(g.wall, () => {
      K.ghost(x, 1.5 + 0.12 * r(), w, h);
      if (x + w / 2 + 0.85 < g.hi) K.holes(x + w / 2 + 0.2, 1.58, n);
      else if (x - w / 2 - 0.85 > g.lo) K.holes(x - w / 2 - 0.85, 1.58, n);
    });
  }
  // A patch of newer plaster high on the next widest; or a crack opened again.
  const p = take(0.7);
  if (p) {
    const x = (p.lo + p.hi) / 2;
    on(p.wall, () => (n % 3 ? K.patch(x, 2.05, 0.55 + 0.2 * r(), 0.38) : K.seam(x, 2.15, Math.min(1.2, p.hi - p.lo), 0.12)));
  }
  // The ghost of the mantel the 1950s took out, in the houses that had them.
  const m = [0, 1, 2, 3, 4].includes(b) && j < 3 && take(1.6);
  if (m) on(m.wall, () => K.mantel((m.lo + m.hi) / 2, 1.42, 1.0));
  // Furniture shoved against the wall at chair-back height.
  const s = take(0.8);
  if (s) on(s.wall, () => K.scuff((s.lo + s.hi) / 2, 0.92, Math.min(0.9, s.hi - s.lo - 0.2)));
  // A switch by the door from the hall where the flat had none, and the
  // grey of hands round every switch on that wall.
  const inBack = (u) => room.spans.back.some(([a, c]) => u > a + 0.05 && u < c - 0.05);
  for (const [number, e] of doors.entries()) {
    if (e.side || e.depth !== 7.94) continue;
    const latch = number ? -1 : 1,
      has = room.sw.some(([u, , d]) => Math.hypot(u - e.u, d - e.depth) < 1.6);
    const x = e.u + latch * 0.82;
    if (!has && inBack(x)) on('B', () => {
      lightSwitch(x, 1.32, 0.004, 0, { into: 1.5, within: 3.2 });
      K.bloom(x, 1.3);
    });
  }
  for (const [u, y, d] of room.sw) if (Math.abs(d - back) < 0.08) on('B', () => K.bloom(u, y - 0.02));
  // One flat in each house keeps something behind a picture.
  if (j === 1 + (b % 3)) {
    const q = take(0.6);
    if (q) on(q.wall, () => K.aside(q.lo + 0.3, 1.45, 0.24, 0.3, 'print' + ((b + 3) % 8), b % 2 ? 'hole' : 'safe'));
  }
  // An outlet in a bare span, one of them burned once.
  const o = take(0.5);
  if (o) on(o.wall, () => K.outlet(o.lo + 0.15, 0.42, n % 6 === 2));
}
