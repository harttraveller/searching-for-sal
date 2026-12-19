// The floors of the twenty-four flats: what lies on the boards between
// and under the furniture, seen at 7 cm and 8 mm, and the two or three
// things each household left on the floor today. Called once for each
// flat, last of everything in its room, in the room's own frame (x = u,
// z = -depth, y above the boards), so every solid of the room is known.
//
// What goes where is decided by rule from the room's own solids (a thing
// whose underside is lifted off the boards has a drift under it; a heavy
// thing on the boards has dust along its foot), by the boards themselves
// (the joints and the joists are where the shader draws them), and by
// hand for each household: its lost thing, what falls into its joints,
// what it left on the floor.
import { point, solids, pi } from '../render.js';
import { fineFits } from '../contact.js';
import { entryPaths } from '../route.js';
import { everyMover } from '../works.js';
import { places } from '../homes/places.js';
import { decal, laid, drift, felt, tuft, grain, fallen, lost, left as things } from './kit.js';
import { commons } from './commons.js';

const { sin, cos, hypot, floor, abs, min, max } = Math;
function generator(seed) {
  let s = seed >>> 0 || 1;
  return (a = 0, b = 1) => a + (b - a) * ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}
// Each household: what falls into its joints, the thing lost in its
// drift, and what it left on the floor today (with where: 'door' beside
// the flat door, 'open' in the open floor, 'wall' along a wall).
// Index: id * 3 + j - 1 (id 0 = 44 ... 7 = 51; j 1, 2, 3 = floors 2, 3, 4).
const households = [
  // 44: Ruth Ellison, film editor.
  { falls: ['staple', 'pin', 'thread', 'crumb'], lost: ['film', 'tubeCap'], things: [['shoes', 'door', 0x3a2a22], ['cable', 'wall']], hair: 0x8a8a86 },
  // 44: Clara (architect) and Theo (sound recordist).
  { falls: ['lead', 'staple', 'crumb', 'string'], lost: ['peel', 'lead'], things: [['roll', 'open'], ['cable', 'wall', 0x1c1c1e], ['shoes', 'door', 0x6a4a2a]], hair: 0x2a1f1a },
  // 44: Ken and Zoe, the dog's tag under the bed a year after.
  { falls: ['crumb', 'pin', 'thread', 'string'], lost: ['tag', 'list'], things: [['oranges', 'door'], ['shoes', 'open', 0x1a1716]], hair: 0x5a4030, commons: 'mites' },
  // 45: Lou Byrne, the Monday wash.
  { falls: ['pin', 'thread', 'crumb'], lost: ['peg', 'button'], things: [['basket', 'open'], ['slippers', 'wall']], hair: 0xb8b4ac },
  // 45: the Parks and the twins.
  { falls: ['crumb', 'bead', 'rice', 'thread'], lost: ['marble', 'crumb'], things: [['fort', 'open'], ['shoes', 'door', 0x2a4a8a], ['bowl', 'open', 0xe8d0a0]], hair: 0x1a1412 },
  // 45: Mrs Park, cutting flying geese.
  { falls: ['pin', 'needle', 'thread', 'pin', 'thread'], lost: ['thimble', 'pin'], things: [['basket', 'open', [0xc8423a, 0xe8c85a, 0x3a6a9a, 0xf0e8d8]], ['slippers', 'door']], hair: 0xc8c4bc, commons: 'larva' },
  // 46: Iris Mora, painter.
  { falls: ['crumb', 'staple', 'thread'], lost: ['tubeCap', 'tack'], things: [['shoes', 'door', 0x4a3a2a], ['cable', 'wall']], hair: 0x3a2a22 },
  // 46: Imani (bakery) and Jules (nights at the hospital).
  { falls: ['rice', 'crumb', 'rice', 'pin'], lost: ['nozzle', 'receipt'], things: [['clogs', 'door'], ['bag', 'door', 0x2a3a4a], ['paper', 'open']], hair: 0x1a1412 },
  // 46: Fern Dalton, illustrator, and her pots.
  { falls: ['crumb', 'lead', 'thread'], lost: ['acorn', 'lead'], things: [['can', 'open'], ['shoes', 'door', 0x5a4a2a]], hair: 0x8a6a4a, rings: 3 },
  // 47: Sol Bell, cab nights and clockwork.
  { falls: ['staple', 'crumb', 'pin'], lost: ['wheel', 'receipt'], things: [['shoes', 'door', 0x1a1716], ['paper', 'open']], hair: 0x6a6a68 },
  // 47: Bea and Otis, a boat by parcel post, two fish in a tank.
  { falls: ['flake', 'flake', 'crumb', 'thread'], lost: ['grommet', 'flake'], things: [['parcel', 'open'], ['shoes', 'door', 0xc83a3a]], hair: 0x2a1f1a },
  // 47: Vera, retired from the ferry.
  { falls: ['crumb', 'thread', 'pin'], lost: ['button', 'receipt'], things: [['slippers', 'open'], ['paper', 'open']], hair: 0xd0ccc4 },
  // 48: Mina Adler, tailor.
  { falls: ['pin', 'pin', 'needle', 'thread', 'sequin'], lost: ['chalk', 'thimble'], things: [['basket', 'open', [0x3a6a3a, 0x8a2a2a, 0xe8e0d0, 0x2a2a3a]], ['slippers', 'door']], hair: 0xa8a4a0 },
  // 48: Ari and Luis, two instruments.
  { falls: ['string', 'crumb', 'thread'], lost: ['endpin', 'string'], things: [['music', 'open'], ['shoes', 'door', 0x2a2420]], hair: 0x2a1f1a },
  // 48: Celeste, dressing forms for a benefit.
  { falls: ['sequin', 'sequin', 'bead', 'pin', 'thread'], lost: ['hairpin', 'sequin'], things: [['pointe', 'open'], ['bag', 'door', 0x8a2a4a]], hair: 0x3a2418 },
  // 49: June Lee, the piano.
  { falls: ['string', 'crumb', 'thread'], lost: ['washers', 'pencil'], things: [['music', 'open'], ['slippers', 'door']], hair: 0x141012 },
  // 49: Kay and Rosie, printing.
  { falls: ['staple', 'staple', 'crumb', 'pin'], lost: ['tack', 'staple'], things: [['roll', 'open'], ['shoes', 'door', 0x2a2a2a]], hair: 0x5a3a22 },
  // 49: Hal and Mel, the paper. Hal's pencil went under the stove.
  { falls: ['lead', 'staple', 'crumb'], lost: ['pencil', 'lead'], things: [['paper', 'open'], ['shoes', 'door', 0x3a2418], ['cable', 'wall', 0x1c1c1e]], hair: 0x8a8682 },
  // 50: Artie North and his Royal.
  { falls: ['staple', 'crumb', 'thread'], lost: ['spool', 'pencil'], things: [['slippers', 'door'], ['paper', 'open']], hair: 0x9a968e },
  // 50: Gia and Gita, chess by the river.
  { falls: ['crumb', 'thread', 'pin'], lost: ['cap', 'receipt'], things: [['paper', 'open'], ['shoes', 'door', 0x6a2a2a]], hair: 0x2a1f1a, commons: 'louse' },
  // 50: Dee Ruiz, darkroom.
  { falls: ['staple', 'crumb', 'thread'], lost: ['clip', 'film'], things: [['cable', 'wall', 0x1c1c1e], ['shoes', 'door', 0x1a1716]], hair: 0x1a1412 },
  // 51: Ed Vega, dispatcher, Mets scorer.
  { falls: ['lead', 'crumb', 'staple'], lost: ['stub', 'pencil'], things: [['paper', 'open'], ['shoes', 'door', 0x2a2420]], hair: 0x4a4440 },
  // 51: Dario (lights) and Nina (dancer).
  { falls: ['sequin', 'pin', 'thread', 'crumb'], lost: ['gel', 'hairpin'], things: [['tape', 'open'], ['pointe', 'wall'], ['bag', 'door', 0x2a2a2a]], hair: 0x1a1412 },
  // 51: Asha, the sky.
  { falls: ['crumb', 'thread', 'wax'], lost: ['lensCap', 'wax'], things: [['blanket', 'open'], ['shoes', 'door', 0x3a3a42]], hair: 0x2a1f1a },
];

export function floorsFlat(id, j) {
  const n = id * 3 + j - 1,
    home = households[n];
  if (!home) return;
  const r = generator(7919 + n * 104729);
  const p0 = point(0, 0, 0),
    ax = point(1, 0, 0).sub(p0),
    az = point(0, 0, 1).sub(p0);
  const floorY = p0.y;
  const room = (X, Z) => [(X - p0.x) * ax.x + (Z - p0.z) * ax.z, (X - p0.x) * az.x + (Z - p0.z) * az.z];
  const worldOf = (x, z) => [p0.x + ax.x * x + az.x * z, p0.z + ax.z * x + az.z * z];
  const left = p0.x < 5,
    i = Math.round((2 - p0.z) / 10);

  // The room's solids, in the room's frame.
  const boxes = [];
  for (const s of solids) {
    if (s.max.y < floorY + 0.004 || s.min.y > floorY + 2.7) continue;
    const [ax0, az0] = room(s.min.x, s.min.z),
      [ax1, az1] = room(s.max.x, s.max.z);
    const x0 = min(ax0, ax1),
      x1 = max(ax0, ax1),
      z0 = min(az0, az1),
      z1 = max(az0, az1);
    if (x1 < -4.95 || x0 > 4.95 || z1 < -8.1 || z0 > 0.05) continue;
    boxes.push({ x0, x1, z0, z1, lo: s.min.y - floorY, hi: s.max.y - floorY });
  }
  const standing = boxes.filter((b) => b.lo < 0.4);
  const inRoom = (x, z, m) => x > -4.75 + m && x < 4.75 - m && z < -0.2 - m && z > -7.75 + m;
  const hide = places[n] ? [places[n][1], -places[n][2]] : null;
  const doors = entryPaths({ i, left }, j).map((d) => room(d.inside[0], d.inside[1]));
  const clearOf = (x, z, rad) =>
    standing.every((b) => x + rad < b.x0 || x - rad > b.x1 || z + rad < b.z0 || z - rad > b.z1);
  // Nothing of another hand within 'rad': no solid, no small place's
  // contacts, no hiding place, no doorway's line.
  const free = (x, z, rad, doorGap = 0.85) => {
    if (!inRoom(x, z, rad)) return false;
    if (!clearOf(x, z, rad)) return false;
    if (hide && hypot(x - hide[0], z - hide[1]) < rad + 0.75) return false;
    for (const [dx, dz] of doors) if (hypot(x - dx, z - dz) < rad + doorGap) return false;
    for (let k = 0; k < 7; k++) {
      const a = (k / 6) * 2 * pi,
        d = k ? rad + 0.12 : 0;
      const [X, Z] = worldOf(x + cos(a) * d, z + sin(a) * d);
      if (!fineFits(X, Z, floorY, 0.07, floorY)) return false;
    }
    return true;
  };
  // A clear spot for a thing, from a list of tries.
  const spot = (tries, rad, doorGap) => tries.find(([x, z]) => free(x, z, rad, doorGap));

  // The boards: joints run along world x every 0.152 m of world z; the
  // joists (and the nails into them) every 0.406 m of world x.
  const along = abs(ax.z) > 0.5 ? 'x' : 'z'; // the room axis that crosses the joints
  const jointAt = (k) => {
    // The room coordinate (across the boards) of joint k.
    const Z = k * 0.152;
    return along === 'x' ? (Z - p0.z) / ax.z : (Z - p0.z) / az.z;
  };
  const boardAngle = along === 'x' ? 0 : pi / 2; // decal turn that runs with the boards
  const nearestJoint = (u) => {
    const k0 = floor((along === 'x' ? p0.z + ax.z * u : p0.z + az.z * u) / 0.152);
    const a = jointAt(k0),
      b = jointAt(k0 + 1);
    return abs(a - u) < abs(b - u) ? a : b;
  };
  // A point (u across the boards, v along them) in room x, z.
  const xz = (u, v) => (along === 'x' ? [u, v] : [v, u]);
  const span = along === 'x' ? [-4.75, 4.75] : [-7.75, -0.2];
  const run = along === 'x' ? [-7.75, -0.2] : [-4.75, 4.75];

  // Nail heads: one or two into each joist through every board.
  const jointList = [];
  for (let k = -200; k < 200; k++) {
    const u = jointAt(k);
    if (u > span[0] && u < span[1]) jointList.push(u);
  }
  jointList.sort((a, b) => a - b);
  for (let m = -45; m < 70; m++) {
    const X = m * 0.406 + 0.03;
    // room coordinate along the boards for world x = X
    const v = along === 'x' ? (X - p0.x) / az.x : (X - p0.x) / ax.x;
    if (!(v > run[0] + 0.05 && v < run[1] - 0.05)) continue;
    for (let b = 0; b + 1 < jointList.length; b++) {
      const u0 = jointList[b],
        u1 = jointList[b + 1],
        uc = (u0 + u1) / 2;
      const h = (b * 7 + m * 13) % 5;
      const two = h !== 0;
      for (const s of two ? [-1, 1] : [0]) {
        const [x, z] = xz(uc + s * 0.038 + (r() - 0.5) * 0.006, v + (r() - 0.5) * 0.01);
        decal(h === 3 ? 'nail2' : 'nail', x, z, 0.0105, 0.0105, r(0, 6.28), 0.0006);
      }
    }
  }
  // Knots, two to four, lying with the grain.
  for (let k = 0, made = 0; k < 20 && made < 2 + (n % 3); k++) {
    const u = r(span[0] + 0.3, span[1] - 0.3),
      v = r(run[0] + 0.3, run[1] - 0.3);
    const b = jointList.findIndex((q) => q > u);
    if (b < 1) continue;
    const uc = (jointList[b - 1] + jointList[b]) / 2;
    const [x, z] = xz(uc, v);
    if (!clearOf(x, z, 0.1)) continue;
    decal(made % 2 ? 'knot2' : 'knot', x, z, 0.12, 0.05, boardAngle + pi / 2, 0.0007);
    made++;
  }

  // The worn path, from the flat door into the room and on to the light.
  for (const [dx, dz] of doors.slice(0, 1)) {
    const goal = [[dx * 0.3, -4.2], [dx * 0.15, -2.2]];
    let [px, pz] = [dx, dz];
    for (const [gx, gz] of goal) {
      const steps = Math.ceil(hypot(gx - px, gz - pz) / 0.32);
      for (let k = 0; k < steps; k++) {
        const t = (k + 0.5) / steps;
        const x = px + (gx - px) * t + r(-0.08, 0.08),
          z = pz + (gz - pz) * t + r(-0.08, 0.08);
        if (!inRoom(x, z, 0.05) || !clearOf(x, z, 0.05)) continue;
        decal(k % 2 ? 'grime' : 'grime2', x, z, r(0.55, 0.8), r(0.45, 0.6), r(0, 6.28), 0.0008);
      }
      [px, pz] = [gx, gz];
    }
  }

  // Under what stands lifted off the boards: a drift with the household's
  // lost thing in it, the felt packed in the joints round it.
  const lifted = boxes
    .filter((b) => b.lo > 0.035 && b.lo < 0.65 && b.hi < 1.4 && (b.x1 - b.x0) * (b.z1 - b.z0) > 0.12)
    .sort((a, b) => (b.x1 - b.x0) * (b.z1 - b.z0) - (a.x1 - a.x0) * (a.z1 - a.z0));
  let lostLaid = 0;
  const drifts = [];
  for (const b of lifted.slice(0, 4)) {
    const cx = (b.x0 + b.x1) / 2,
      cz = (b.z0 + b.z1) / 2;
    const tries = [
      [cx + (b.x1 - b.x0) * 0.22 * Math.sign(cx || 1), cz - (b.z1 - b.z0) * 0.2],
      [cx, cz],
      [cx - (b.x1 - b.x0) * 0.22 * Math.sign(cx || 1), cz + (b.z1 - b.z0) * 0.2],
    ];
    const at = tries.find(([x, z]) => inRoom(x, z, 0.1) && hiddenOk(x, z));
    if (!at) continue;
    const size = min(0.22, 0.08 + 0.06 * min(b.x1 - b.x0, b.z1 - b.z0));
    drift(at[0], at[1], size, r, home.hair, boardAngle);
    drifts.push(at);
    if (lostLaid < home.lost.length) {
      const what = home.lost[lostLaid++];
      (lost[what] ?? fallen[what])?.(at[0] + r(-0.05, 0.05), at[1] + r(-0.04, 0.04), r(0, 6.28), r);
    }
    // Felt in the two joints nearest.
    const [u] = along === 'x' ? [at[0]] : [at[1]];
    const v = along === 'x' ? at[1] : at[0];
    for (const s of [-1, 1]) {
      const uj = nearestJoint(u + s * 0.08);
      const [x, z] = xz(uj, v + r(-0.1, 0.1));
      felt(x, z, r(0.25, 0.6), boardAngle, r);
    }
  }
  function hiddenOk(x, z) {
    // Under furniture: keep off the hiding place and the small places.
    if (hide && hypot(x - hide[0], z - hide[1]) < 0.6) return false;
    for (let k = 0; k < 5; k++) {
      const a = (k / 4) * 2 * pi,
        d = k ? 0.2 : 0;
      const sx = x + cos(a) * d,
        sz = z + sin(a) * d;
      if (k && !clearOf(sx, sz, 0.03)) continue; // the furniture itself
      const [X, Z] = worldOf(sx, sz);
      if (!fineFits(X, Z, floorY, 0.07, floorY)) return false;
    }
    return true;
  }
  // Along the foot of what stands heavy on the boards, the side to the wall.
  const heavy = boxes
    .filter((b) => b.lo < 0.03 && b.hi > 0.5 && b.hi < 2.45 && min(b.x1 - b.x0, b.z1 - b.z0) > 0.25)
    .slice(0, 6);
  const footDrifts = [];
  for (const b of heavy) {
    const cx = (b.x0 + b.x1) / 2,
      cz = (b.z0 + b.z1) / 2;
    const sides = [
      [cx, b.z0 - 0.03, (b.x1 - b.x0) * 0.6],
      [cx, b.z1 + 0.03, (b.x1 - b.x0) * 0.6],
      [b.x0 - 0.03, cz, (b.z1 - b.z0) * 0.6],
      [b.x1 + 0.03, cz, (b.z1 - b.z0) * 0.6],
    ].filter(([x, z]) => inRoom(x, z, 0.02) && clearOf(x, z, 0.015) && hiddenOk(x, z));
    // The side closest to a wall of the room.
    const wallGap = ([x, z]) => min(4.75 - abs(x), -0.2 - z, z + 7.75);
    sides.sort((a, b) => wallGap(a) - wallGap(b));
    if (!sides.length) continue;
    const [x, z, len] = sides[0];
    const runsX = abs(z - b.z0) < 0.05 || abs(z - b.z1) < 0.05;
    for (let k = 0; k < 3; k++) {
      const t = (k - 1) * 0.33 * len;
      const px = runsX ? x + t : x,
        pz = runsX ? z : z + t;
      if (!clearOf(px, pz, 0.01)) continue;
      const size = r(0.035, 0.06) * (k === 1 ? 1.6 : 1);
      drift(px, pz, size, r, home.hair, runsX ? pi / 2 : 0);
      if (k === 1) footDrifts.push([px, pz]);
    }
  }
  // Whatever was lost and not yet laid lies in the dust at a foot.
  for (const at of footDrifts) {
    if (lostLaid >= home.lost.length) break;
    const what = home.lost[lostLaid++];
    (lost[what] ?? fallen[what])?.(at[0] + r(-0.02, 0.02), at[1] + r(-0.02, 0.02), r(0, 6.28), r);
    drifts.push(at);
  }

  // Joints with felt in them across the open floor, and what fell in.
  const falls = home.falls;
  for (let k = 0, made = 0, laidThings = 0; k < 200 && made < 44; k++) {
    const u = r(span[0] + 0.2, span[1] - 0.2),
      v = r(run[0] + 0.25, run[1] - 0.25);
    const uj = nearestJoint(u);
    const [x, z] = xz(uj, v);
    if (!clearOf(x, z, 0.04)) continue;
    // Thicker by the walls.
    const wall = min(4.75 - abs(x), -0.2 - z, z + 7.75);
    if (wall > 1.2 && r() < 0.35) continue;
    felt(x, z, r(0.12, wall < 0.6 ? 0.9 : 0.4), boardAngle, r);
    made++;
    if (laidThings < 26 && hiddenOk(x, z)) {
      const what = falls[laidThings % falls.length];
      const off = r(-0.05, 0.05);
      const [fx, fz] = xz(uj + r(-0.0015, 0.0015), v + off);
      fallen[what]?.(fx, fz, boardAngle + r(-0.3, 0.3), r);
      laidThings++;
    }
  }

  // Tufts that roll about the open floor and gather by the walls and feet.
  for (let k = 0, made = 0; k < 120 && made < 16; k++) {
    const x = r(-4.6, 4.6),
      z = r(-7.6, -0.3);
    const wall = min(4.75 - abs(x), -0.2 - z, z + 7.75);
    const nearFoot = standing.some((b) => x > b.x0 - 0.12 && x < b.x1 + 0.12 && z > b.z0 - 0.12 && z < b.z1 + 0.12);
    if (wall > 0.35 && !nearFoot && r() < 0.8) continue;
    if (!clearOf(x, z, 0.01) || !hiddenOk(x, z)) continue;
    tuft(x, z, r, home.hair);
    made++;
  }
  // Crumbs and grit that no broom gets all of, thicker in a few places (where
  // the household eats, where it comes in), so that no stretch of open
  // floor is bare to an eye 7 cm above it. Its own run of numbers: nothing
  // laid after this moves.
  {
    const g = generator(104729 + n * 7919);
    const heaps = [];
    for (let k = 0; k < 5; k++) heaps.push([g(-3.8, 3.8), g(-7.0, -0.8)]);
    for (const [dx, dz] of doors.slice(0, 1)) heaps.push([dx * 0.85, dz * 0.85 - 0.4]);
    for (let k = 0, made = 0; k < 1200 && made < 260; k++) {
      const heap = k % 2 ? heaps[(k >> 1) % heaps.length] : null;
      const x = heap ? heap[0] + g(-0.3, 0.3) + g(-0.3, 0.3) : g(-4.6, 4.6),
        z = heap ? heap[1] + g(-0.3, 0.3) + g(-0.3, 0.3) : g(-7.6, -0.3);
      if (!inRoom(x, z, 0.02) || !clearOf(x, z, 0.008)) continue;
      if (hide && hypot(x - hide[0], z - hide[1]) < 0.3) continue;
      grain(x, z, g);
      made++;
    }
  }
  // A mop's tide line along one skirting, where it is clear.
  {
    const lines = [
      [4.72, null],
      [-4.72, null],
      [null, -0.25],
    ];
    const [lx, lz] = lines[n % 3];
    for (let k = 0; k < 14; k++) {
      const t = -3.6 + k * 0.48 + r(-0.05, 0.05);
      const x = lx ?? t,
        z = lz ?? t - 3.9;
      if (!clearOf(x, z, 0.05)) continue;
      const yaw = lx != null ? (lx > 0 ? -pi / 2 : pi / 2) : pi;
      const [dx, dz] = lx != null ? [lx > 0 ? -0.03 : 0.03, 0] : [0, -0.03];
      decal('tide', x + dx, z + dz, 0.5, 0.075, yaw, 0.0009);
    }
  }
  // Rings where pots and glasses stood, scuffs where a chair is pushed back.
  for (let k = 0, made = 0; k < 30 && made < (home.rings ?? 1); k++) {
    const x = r(-4.2, 4.2),
      z = r(-1.6, -0.5);
    if (!clearOf(x, z, 0.15)) continue;
    decal('ring', x, z, 0.26, 0.26, r(0, 6), 0.0009);
    made++;
  }
  for (const b of boxes.filter((b) => b.lo < 0.03 && b.hi < 1.1 && b.hi > 0.35 && (b.x1 - b.x0) < 0.7 && (b.z1 - b.z0) < 0.7).slice(0, 4)) {
    const cx = (b.x0 + b.x1) / 2,
      cz = (b.z0 + b.z1) / 2;
    const a = r(0, 6.28),
      d = 0.32 + r(0, 0.1);
    const x = cx + sin(a) * d,
      z = cz + cos(a) * d;
    if (clearOf(x, z, 0.03) && inRoom(x, z, 0.05)) decal(r() < 0.5 ? 'scuff' : 'scuff2', x, z, r(0.12, 0.22), 0.07, a + pi / 2, 0.0009);
  }
  if (r() < 0.6) {
    const x = r(-3, 3),
      z = r(-6, -1.5);
    if (clearOf(x, z, 0.1)) decal('spill', x, z, 0.16, 0.12, r(0, 6), 0.0009);
  }
  // A heel mark or two on the worn path.
  for (const [dx, dz] of doors.slice(0, 1)) {
    const x = dx * 0.6 + r(-0.3, 0.3),
      z = (dz - 3.5) / 2 + r(-0.3, 0.3);
    if (clearOf(x, z, 0.05) && inRoom(x, z, 0.05)) decal('heel', x, z, 0.07, 0.07, r(0, 6), 0.0009);
  }

  // An open door's solid is parked out of the way. Keep loose belongings
  // clear of its whole swing, including the approach to the bathroom.
  const swings = [];
  for (const { kind, rests, motion } of everyMover()) {
    if (kind !== 'door' || !rests[0]) continue;
    const { min, max } = rests[0];
    if (max.y < floorY + 1.8 || max.y > floorY + 2.8) continue;
    const { x, z } = motion.origin;
    swings.push([...room(x, z), Math.max(max.x - min.x, max.z - min.z)]);
  }
  // What the household left on the floor today.
  const placed = [];
  for (const [what, where, c] of home.things) {
    const rad = what === 'fort' ? 0.7 : what === 'basket' || what === 'parcel' ? 0.5 : what === 'paper' ? 0.42 : 0.32;
    // The second shoe can lie a full foot beyond the first.
    const reach = ['shoes', 'clogs', 'slippers'].includes(what) ? 0.48 : rad;
    let tries = [];
    if (where === 'door') {
      for (const [dx, dz] of doors.slice(0, 1))
        for (const s of [1, -1])
          for (const d of [0.7, 0.95, 1.2]) {
            // Beside the door, along the wall it is in.
            const inX = abs(dz + 7.7) < 0.6 || abs(dz + 0.2) < 0.6;
            tries.push(inX ? [dx + s * d, dz + (dz < -4 ? 0.35 : -0.35)] : [dx + (dx < 0 ? 0.35 : -0.35), dz + s * d]);
          }
    } else if (where === 'wall') {
      for (let k = 0; k < 24; k++) {
        const side = k % 3;
        const t = r(-3.8, 3.8);
        tries.push(side === 0 ? [4.4, t - 3.9] : side === 1 ? [-4.4, t - 3.9] : [t, -0.55]);
      }
    }
    for (let k = 0; k < 60; k++) tries.push([r(-3.9, 3.9), r(-6.9, -0.8)]);
    const at = tries.find(([x, z]) =>
      free(x, z, rad, where === 'door' ? 0.55 : 0.85) &&
      swings.every(([hx, hz, width]) => hypot(hx - x, hz - z) > width + reach) &&
      placed.every(([px, pz]) => hypot(px - x, pz - z) > 0.9));
    if (!at) continue;
    placed.push(at);
    const [x, z] = at,
      a = r(0, 6.28);
    if (what === 'cable') {
      // From the skirting out to wherever the phone was put down.
      const toWall = [4.75 - x, x + 4.75, -0.2 - z].indexOf(min(4.75 - x, x + 4.75, -0.2 - z));
      const start = toWall === 0 ? [4.74, z] : toWall === 1 ? [-4.74, z] : [x, -0.21];
      const pts = [start];
      for (let k = 1; k <= 6; k++) {
        const t = k / 6;
        pts.push([start[0] + (x - start[0]) * t + 0.08 * sin(t * 5), start[1] + (z - start[1]) * t + 0.08 * cos(t * 4)]);
      }
      things.cable(pts, c ?? 0xe6e2da);
    } else if (what === 'basket') things.basket(x, z, a, r, c);
    else if (what === 'oranges' || what === 'parcel' || what === 'music' || what === 'tape') things[what](x, z, a, r);
    else if (what === 'bowl') things.bowl(x, z, c);
    else things[what]?.(x, z, a, c);
  }

  if (home.commons) commons(home.commons, drifts, { boxes, free, clearOf, r, n });
  laid('floorsDecal' + n);
}
