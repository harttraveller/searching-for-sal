import { flagHeight } from './ripples.js';
import { paneHeight } from './subgrade.js';
import { rampHeight } from './curb.js';
import { roofProfile, valley } from './eaves.js';
import { raisedTar } from './bitumen.js';
import { gardenHeight } from './garden-height.js';
// Storefronts use local +Z towards the street, local +X to the right on approach.
export const top = 4.1,
  roof = 13.55,
  floors = [0, top, 7.25, 10.4, roof];
// The yard masonry and the painting on it share this cross section.
export const yardWall = {
  depth: 17.962, thickness: 0.182,
  piers: [-3, -1, 1, 3], pierWidth: 0.284, pierDepth: 0.288,
};
export function address(x, z) {
  const left = x < 5.675,
    i = Math.max(-1, Math.min(2, Math.round((2 - z) / 10)));
  return {
    left,
    i,
    center: 2 - i * 10,
    u: (left ? -1 : 1) * (z - 2 + i * 10),
    depth: left ? -4 - x : x - 15.35,
  };
}
export function world(i, left, u, depth) {
  return [left ? -4 - depth : 15.35 + depth, 2 - 10 * i + (left ? -u : u)];
}
export const building = (i, left) => 2 * (i + 1) + Number(!left);
export const floorIndex = (y) => (y < top / 2 ? 0 : y < 5.675 ? 1 : y < 8.825 ? 2 : y < 11.975 ? 3 : 4);

// The stair survey. Everything along a flight is measured in v = u * dir,
// the direction of ascent. A flight is a run of real risers: riser k stands
// at foot + k * going, and its tread's nosing overhangs it by `nose`.
// A straight stair climbs one flight a storey in one lane along the rear
// wall; every flight tops out at `end`, so the taller ground storey's flight
// starts further back. A return stair climbs two half flights a storey: the
// near one up to a half landing beyond `end`, the far one back along the
// rear wall. A shared railing parts the two lanes.
export const nose = 0.025,
  stringCap = 0.045,
  stringPath = 0.1,
  spineWidth = 0.1,
  halfLanding = 1.19,
  hallWall = 4.86,
  rearFace = 10.92;
function plan(street, entry, dir, end, turn, width, ground, upper) {
  const divide = turn ? 8.78 : rearFace - width;
  const lane = turn ? (rearFace - divide - spineWidth) / 2 : rearFace - divide;
  const spine = turn ? [divide + lane, divide + lane + spineWidth] : null;
  const steps = [0, 1, 2, 3].map((j) => {
    const [n, going] = j ? upper : ground;
    const rise = (floors[j + 1] - floors[j]) / (turn ? 2 : 1) / n;
    return { n, going, rise, run: (n - 1) * going };
  });
  const starts = steps.map((s) => end - s.run);
  // The wall string's capping is a path for the smallest visitors; on a
  // straight stair it is wider, to pass the hinges of the yard door.
  const flights = [];
  for (let j = 0; j < 4; j++) {
    const s = steps[j];
    if (!turn)
      flights.push({ j, ...s, d0: divide, d1: rearFace, foot: starts[j], sign: 1, base: floors[j], wall: [rearFace - 1.5 * stringPath, rearFace], open: divide });
    else {
      flights.push({ j, ...s, d0: divide, d1: spine[0], foot: starts[j], sign: 1, base: floors[j], wall: [spine[0] - stringPath, spine[0]], open: divide });
      flights.push({ j, ...s, d0: spine[1], d1: rearFace, foot: end, sign: -1, base: floors[j] + s.n * s.rise, wall: [rearFace - stringPath, rearFace], open: spine[1], far: true });
    }
  }
  const near = divide + lane / 2;
  return {
    street,
    entry,
    dir,
    end,
    turn,
    divide,
    lane,
    spine,
    steps,
    starts,
    flights,
    hall: (8 + divide) / 2,
    near,
    far: turn ? rearFace - lane / 2 : near,
  };
}
// Lanes: straight stairs as wide as the hall allows with a corridor of 1.2 m
// or more; a return stair's two lanes share what the corridor to the flat
// doors leaves. Risers: [count, going] for the ground storey and the upper
// ones (for a return stair, per half flight). The eight are not alike: the
// 1829 Federal house and the 1836 Greek Revival one are steep, the 1926
// apartment house is easy.
export const plans = [
  plan(-1, -4.01, 1, 2.19, false, 1.5, [22, 0.255], [17, 0.255]), // 44  Side B
  plan(1, 4.03, -1, 0.18, true, 0, [11, 0.26], [9, 0.26]), // 45  Tiny Town
  plan(0, 0.73, -1, 2.19, false, 1.45, [22, 0.25], [17, 0.25]), // 46  Hudson Market
  plan(0, -0.82, 1, 0.94, true, 0, [11, 0.26], [9, 0.26]), // 47  Luca's
  plan(0, -3.18, -1, 1.85, true, 0, [11, 0.25], [9, 0.25]), // 48  Village Coffee
  plan(1, 4.08, -1, 2.19, false, 1.6, [22, 0.26], [17, 0.26]), // 49  Night Owl
  plan(-1, -4.07, 1, 0.89, true, 0, [12, 0.28], [9, 0.28]), // 50  Lenox Books
  plan(0, -1.17, 1, 2.19, false, 1.65, [22, 0.25], [18, 0.27]), // 51  Brass & Bell
];
export const stairDirection = (i, left) => plans[building(i, left)].dir;
// Horizontal distance to the open end of a flight, viewed from the landing
// of `level`. Both flights of a dog-leg open on the same side.
export function stairPortal(p, up, level = up ? 0 : 1) {
  const atStart = up || p.turn;
  const direction = atStart ? -p.dir : p.dir;
  const foot = up ? p.starts[level] : p.turn ? p.starts[Math.max(0, level - 1)] : p.end;
  const end = p.dir * foot;
  return { direction, end, approach: end + direction * (atStart ? 0.62 : 0.59) };
}
// The bay for a freight lift in each straight-stair hall, beyond the head
// of the flights, the same on every storey: [v0, v1, depth0, depth1].
export const liftBay = plans.map((p) => (p.turn ? null : [3.24, hallWall, rearFace - 1.8, rearFace]));
// Height of a tread above the foot of its flight, x past the first riser.
// The two small sizes meet every riser as the wall it is. The two large
// ones take it in a stride: a short slope across the nosing, flat treads
// either side. The slope keeps every step of the walk under the 16.1 cm a
// body may rise at once.
export function treadHeight(x, f, h) {
  const { n, rise, going } = f;
  if (h <= 0.2) return rise * Math.min(n, Math.max(0, Math.floor((x + nose) / going) + 1));
  const s = h > 1 ? 0.2 : 0.115;
  const q = x + nose + 0.6 * s,
    m = Math.floor(q / going);
  if (m < 0) return 0;
  if (m >= n) return n * rise;
  return rise * (m + Math.min(1, (q - m * going) / s));
}
// The top of the wall string, the small sizes' way up: it runs parallel to
// the nosings, `stringCap` above them, eases down to the floor at the foot
// and dies into the landing at the head.
export function stringTop(x, f) {
  if (x > f.run + 0.03) return f.n * f.rise;
  const y = f.rise + stringCap + ((x + nose) * f.rise) / f.going;
  return Math.max(0, Math.min(f.n * f.rise + stringCap, y));
}
// The service door is in the short bay beside the first riser.
// Where the door stood before the stairs were rebuilt; the yard is laid out round it.
export const yardDoor = [-4.147, 3.997, 3.697, -3.057, 2.517, 4.127, -3.817, -3.607];
export const yardOpen = [false, true, false, false, true, false, false, false];
// The openings in a house's rear wall, as back() in yards.js cuts them:
// the yard door, the sash over it on each upper storey, with solid masonry
// behind the lift. [u0, u1, y0, y1] each. From indoors a
// yard can be seen through these and through nothing else (render.js).
const rears = [];
export function rearOpenings(id) {
  if (rears[id]) return rears[id];
  const p = plans[id],
    x = yardDoor[id],
    out = [[x - 0.536, x + 0.536, 0, 2.363]];
  for (let k = 1; k < 4; k++) {
    const mid = floors[k] + 1.589;
    out.push([x - 0.473, x + 0.473, mid - 0.876, mid + 0.876]);
  }
  return (rears[id] = out);
}
export const frontPost = 3.48;
// Stair headhouses are set at slightly different heights. A beam over
// the exit is the lintel for the roof door, clear of every landing.
export const roofDoor = [0.847, -0.329, -1.096, 1.381, -0.434, -0.787, 1.11, -1.229];
export const headroom = [2.943, 2.463, 2.617, 3.137, 2.452, 2.794, 2.919, 2.64];
// At the top only the exit end of the last flight needs a landing.
export const headhouses = plans.map(({ turn, dir, starts, end }) => {
  const lo = starts[3] - (turn ? 1.237 : 0.165),
    hi = end + (turn ? 1.348 : 1.05);
  const a = dir > 0 ? lo : -hi,
    b = dir > 0 ? hi : -lo;
  return { a, b, w: b - a, center: (a + b) * 0.5, lo, hi };
});
export const backWall = 7.94;
export const doorHalfWidth = 0.526;
export const studioLobby = 0.825;
export const studioEnd = 6.4;
const door = (u, closed, depth = backWall, side = 0) => ({ u, closed, depth, side });
// Flats are ordered left to right as seen from the street. Some doors are
// recessed, and two turn ninety degrees into a common vestibule at no. 49.
export const entrances = [
  [[door(-0.64, true)], [door(-0.27, false, 7.57), door(1.54, true)], [door(-1.61, true), door(1.4, false)]],
  [[door(-0.59, false, 7.58)], [door(1.53, false)], [door(-0.36, true)]],
  [[door(0.79, true, 7.61)], [door(-0.85, false), door(1.83, true, 7.52)], [door(1.61, false)]],
  [[door(-1.01, true)], [door(-0.4, false, 7.42)], [door(-0.74, false)]],
  [[door(-0.87, false)], [door(1.31, true, 7.36)], [door(0.48, true)]],
  [
    [door(0.49, true, 7.6)],
    [door(-0.32, true), door(1.47, false)],
    [door(-studioLobby, true, 7.16, -1), door(studioLobby, false, 7.16, 1)],
  ],
  [[door(0.83, true)], [door(-0.15, false)], [door(-0.93, true, 7.47)]],
  [[door(0.95, false, 7.49)], [door(1.48, false, 7.28)], [door(-0.32, true)]],
];
// The openings in the wall between the rooms and the stair hall, at depth
// backWall, as [u0, u1, y0, y1]: the shop's back passage, and on each storey
// above it the flats' doorways, taken at the full height of the storey. The
// eye in a room sees the hall, and anything beyond it, only through these.
const hallGaps = [];
export function hallOpenings(id) {
  if (hallGaps[id]) return hallGaps[id];
  const { entry, street } = plans[id],
    out = [[street < 0 ? -4.82 : entry - 0.56, street > 0 ? 4.82 : entry + 0.56, 0, 2.374]];
  for (let j = 1; j < 4; j++)
    for (const e of entrances[id][j - 1]) {
      const mid = e.side ? 0 : e.u,
        w = e.side ? studioLobby : doorHalfWidth + (e.depth < backWall ? 0.06 : 0);
      out.push([mid - w, mid + w, floors[j], floors[j] + 3.15]);
    }
  return (hallGaps[id] = out);
}
export function inHall({ i, left, u, depth }, feet) {
  if (depth >= backWall) {
    if (feet < roof) return depth <= 11.02;
    const { a, b } = headhouses[building(i, left)];
    return u >= a && u <= b;
  }
  if (depth <= 0 || floorIndex(feet) === 4) return false;
  const id = building(i, left);
  if (feet < top) return u * plans[id].street > frontPost;
  return entrances[id][floorIndex(feet) - 1].some((e) =>
    e.side ? Math.abs(u) < studioLobby && depth > studioEnd : Math.abs(u - e.u) < 0.56 && depth > e.depth,
  );
}

// The slate comes below the midpoint between the flat roof and the
// attic floor. Preserve the side of the slate on which we arrived.
export function onSlate(room, from) {
  // The eaves descend as low as some of the furniture well inside the room.
  // Compare with the slope here, allowing one step along the slates.
  return (
    room.i === 1 &&
    room.left &&
    room.depth >= valley &&
    room.depth < 5.12 &&
    from > 11.29 &&
    from >= roof + (roofProfile(4, room.u, room.depth) ?? 0) - 0.17
  );
}
// Floor rectangles of every landing, [v0, v1, depth0, depth1, y]. A
// landing stops short of the foot of each flight so the flight, not the
// floor, answers there (its string eases down onto the floor).
function landingsOf(p, id) {
  const { divide, end, starts, turn, spine, steps } = p;
  const W = 4.93,
    R = 10.95,
    out = [];
  for (let j = 0; j < 5; j++) {
    const y = floors[j];
    if (j === 4) {
      const { lo, hi } = headhouses[id];
      out.push([lo, hi, backWall, divide, y]);
      if (turn) out.push([lo, starts[3] - 0.05, divide, R, y]);
      else out.push([lo, starts[3] - 0.4, divide, R, y], [end + 0.05, hi, divide, R, y]);
      continue;
    }
    out.push([-W, W, backWall, divide, y]);
    if (turn) {
      out.push([-W, starts[j] - 0.4, divide, spine[1], y]);
      out.push([-W, (j ? starts[j - 1] : starts[0]) - 0.05, spine[1], R, y]);
      out.push([end + halfLanding, W, divide, R, y]);
      // The half landing: the far flight's own foot carries the far lane
      // up to its first nosing.
      const half = y + steps[j].n * steps[j].rise;
      out.push([end + 0.05, end + halfLanding, divide, spine[1], half], [end + 0.15, end + halfLanding, spine[1], rearFace, half]);
    } else out.push([-W, starts[j] - 0.4, divide, R, y], [end + 0.05, W, divide, R, y]);
  }
  return out;
}
let landingRects;
// What a visitor of height h stands on at (v, depth) in a stair hall: the
// surface nearest the feet among the flights and landings found there.
// Nothing found is a drop, which no one takes.
export function stairFloor(id, v, depth, from, h) {
  landingRects ??= plans.map(landingsOf);
  const p = plans[id];
  let best = NaN,
    gap = Infinity;
  if (h <= 0.2) {
    for (const f of p.flights) {
      if (depth < f.wall[0] || depth > f.wall[1]) continue;
      const x = (v - f.foot) * f.sign;
      if (x < -0.42 || x > f.run + 0.05) continue;
      const y = f.base + stringTop(x, f);
      // Only a string within reach: the strings of the flights stacked
      // above and below pass under and over the landings.
      if (Math.abs(y - from) < Math.min(gap, 0.2)) (gap = Math.abs(y - from)), (best = y);
    }
    if (gap < Infinity) return best;
  }
  for (const f of p.flights) {
    if (depth < f.d0 || depth > f.d1) continue;
    const x = (v - f.foot) * f.sign;
    if (x < -0.42 || x > f.run + 0.05) continue;
    const y = f.base + treadHeight(x, f, h);
    if (Math.abs(y - from) < gap) (gap = Math.abs(y - from)), (best = y);
  }
  for (const r of landingRects[id])
    if (v >= r[0] && v <= r[1] && depth >= r[2] && depth <= r[3] && Math.abs(r[4] - from) < gap)
      (gap = Math.abs(r[4] - from)), (best = r[4]);
  return best;
}
// The flight under the feet, if any: the nearest one whose run covers the
// spot (half landings belong to the flight below them).
export function flightAt(room, from, p = plans[building(room.i, room.left)]) {
  const v = room.u * p.dir;
  let best = null,
    gap = Infinity;
  for (const f of p.flights) {
    if (room.depth < f.d0 || room.depth > f.d1) continue;
    const x = (v - f.foot) * f.sign;
    if (x < 0 || x > f.run) continue;
    const y = f.base + treadHeight(x, f, 1.75);
    if (Math.abs(y - from) < gap) (gap = Math.abs(y - from)), (best = f);
  }
  if (p.turn && v > p.end && v < p.end + halfLanding && room.depth > p.divide && room.depth < rearFace)
    for (const f of p.flights)
      if (!f.far && Math.abs(f.base + f.n * f.rise - from) < gap) (gap = Math.abs(f.base + f.n * f.rise - from)), (best = f);
  return best;
}
export const onFlight = (room, from = 0) => !!flightAt(room, from);
export const flightIndex = (room, from) => flightAt(room, from)?.j ?? 0;
export function elevation(x, z, from = 0, h = 1.75) {
  if (x >= -4 && x <= 15.35) {
    if (x <= -4 - valley && from > 11.29 && Math.abs(z + 8) <= 5 && h <= 0.071)
      return roof + roofProfile(4, -z - 8, -4 - x);
    if (x > 1.66 && x < 9.64) return -0.12;
    return (
      flagHeight(x, z) ??
      paneHeight(x, z) ??
      gardenHeight(x, z) ??
      (z < -21.82 || z > 16.1 ? rampHeight(x < 5 ? 1.66 - x : x - 9.64, z) : 0)
    );
  }
  const room = address(x, z);
  const id = building(room.i, room.left);
  if (room.depth >= backWall && room.depth <= 10.95 && Math.abs(room.u) <= 4.93) {
    const v = room.u * plans[id].dir,
      { lo, hi } = headhouses[id];
    if (floorIndex(from) < 4 || (v >= lo && v <= hi)) return stairFloor(id, v, room.depth, from, h);
  }
  if (floorIndex(from) === 4 || onSlate(room, from))
    return roof + (roofProfile(id, room.u, room.depth) ?? raisedTar(id, room.u, room.depth));
  return floors[floorIndex(from)];
}
