import * as T from 'three';
import { address, building, floors, world, entrances, backWall, doorHalfWidth, studioEnd, studioLobby } from './geography.js';
import { panes } from './addresses.js';

// Index the actual fixtures by street number and storey. Opaque rooms
// separate the lists. Each room gets eight primary lights and up to twelve short-range accents.
// A fixture can be switched off. Its row is then written again with the
// lamps still burning packed to the front, because the shader stops at the
// first empty place. Column 8 of the shop rows is the stair hall's lamp.
const rows = Array.from({ length: 32 }, () => []),
  halls = Array.from({ length: 8 }, (_, b) => ({ hall: b, on: true, glows: [], fixtures: [[], [], [], []], moving: [] })),
  strays = [];
// Each upper landing has at most one inset in the partition. Even the
// two sideways doors at 49 open into a single vestibule. Store the
// clear opening in world Z, so both sides of the street use the same ray.
const recesses = rows.map((_, row) => {
  if (row < 8) return;
  const id = row % 8;
  const door = entrances[id][(row >> 3) - 1].find((e) => e.depth < backWall);
  if (!door) return;
  const [, z] = world((id >> 1) - 1, !(id % 2), door.side ? 0 : door.u, 0);
  return [z, door.side ? studioEnd : door.depth, door.side ? studioLobby : doorHalfWidth, backWall + 0.06];
});
function inRecess(row, z, depth) {
  const r = recesses[row];
  return r && depth > r[1] && Math.abs(z - r[0]) < r[2];
}
function nearest(row, x, y, z) {
  let owner, distance = 0.42;
  for (const lamp of row) {
    const d = Math.hypot(x - lamp.at[0], y - lamp.at[1], z - lamp.at[2]);
    if (d < distance) {
      owner = lamp;
      distance = d;
    }
  }
  return owner;
}
// Each emissive piece comes through here. The answer is the lamp it
// belongs to, so its glass can go dark with the lamp, or nothing.
export function fixture(e, kind, color, task = false, target) {
  const [x, y, z] = e.slice(12, 15),
    // A ceiling fixture lights the floor *below* it. Nearest-floor
    // rounding belongs to stair navigation and would drop most pendants.
    level = floors.findLastIndex((base) => base <= y),
    h = y - floors[level],
    room = address(x, z);
  if (level < 0 || level > 3) return;
  const b = building(room.i, room.left);
  // Columns of the transform are the fixture axes. A fluorescent tube
  // turned horizontal has almost zero vertical component along its length.
  const axis = (k) => Math.hypot(e[k], e[k + 1], e[k + 2]);
  const size = Math.max(axis(0), axis(4), axis(8));
  const tube = kind === 'pole' && axis(4) > 0.6 && Math.abs(e[5]) < 0.05;
  const inLanding = room.depth > 8 || inRecess(b + 8 * level, z, room.depth);
  if (inLanding && room.depth < 11.02 && (h > 1.2 || (kind === 'ball' && size >= 0.12))) {
    // Each globe in the stair hall is a source of its own, so the hall
    // has a pool under every fixture and gloom between them.
    const list = halls[b].fixtures[level];
    if (size >= 0.06 && !list.some((at) => Math.hypot(x - at[0], y - at[1], z - at[2]) < 0.42)) list.push([x, y, z]);
    return halls[b];
  }
  if (room.depth < 0.28 || room.depth > 8 || h < 0.51 || h > (level ? 3.01 : 3.73)) return;
  const row = rows[b + 8 * level];
  // Register each shade once, even if a nearby decoration was built
  // first. Subsequent pieces of glass join the closest emitter.
  const near = !task && kind !== 'bankGlass' && nearest(row, x, y, z);
  if (near) return near;
  if (size < 0.06 || (kind === 'ball' && size < 0.09 && h > 1.9) || (kind === 'fruit' && size < 0.08)) {
    // Too small to light a room. It may be the filament of a lamp whose
    // shade has not been built yet, so the question is put off.
    const stray = { x, y, z, size, color, flame: kind === 'owlFlame', row: b + 8 * level, glows: [] };
    strays.push(stray);
    return stray;
  }
  // The small opals share a chandelier. Each gets a fraction of the
  // chandelier's output. Panel indicators must not outrank reading lamps.
  const opal = kind === 'ball' && size < 0.18 && h > 1.9;
  const low = kind === 'box' || kind === 'jewel' || kind?.startsWith('ring');
  let power = h > 1.9 ? (level ? 2.58 : 3.15) : h > 1.5 ? 0.68 : 0.56;
  if (low && !task) power = h > 1.9 && size > 0.33 ? 0.84 : 0.31;
  if (opal) power = 1.12;
  // Display spots just behind the front glass have short throws. Keep
  // them below the general lighting in the eight shadowed slots.
  if (!level && room.depth < 0.65) power = 1.29;
  if (tube) power = 2.42;
  const lamp = { at: [x, y - (h > 1.9 ? 0.07 : 0), z], power, on: true, glows: [], row: b + 8 * level };
  if (kind === 'biasShade') lamp.at[1] = y + axis(4) * 0.4;
  if (tube) lamp.span = [e[4] * 0.5, e[6] * 0.5];
  // A metal reflector, unlike an opal globe, has no open top.
  const capped = kind === 'pole' || kind === 'fruit' || (kind === 'ball' && axis(4) < 0.8 * axis(0));
  // The distribution belongs to the reflector, independent of the
  // room's power budget. 0 globe, 1 cap, 2 desk, 3 fabric, 4 floor, 5 spot.
  lamp.profile = task || kind === 'bankGlass' ? 2 : kind === 'biasShade' ? 3 : kind === 'pleatedShade' ? 4 :
    kind === 'pole' && !tube && h > 1.9 ? 5 : +capped;
  if (kind === 'pleatedShade') {
    lamp.at[1] = y - 0.083;
    lamp.power = 0.93;
  }
  // Scale a desk reflector by its aperture. Small shaded bulbs sit
  // much nearer their counters than broad articulated work lights.
  if (lamp.profile === 2) {
    // The up axis points back from the work towards the opening. A
    // pivoted reflector can aim independently of the outer shade.
    const axis = target ? new T.Vector3(x, y, z).sub(target) : new T.Vector3(e[4], e[5], e[6]);
    lamp.axis = axis.normalize().toArray();
    lamp.output = kind === 'pole' ? Math.min(2.34, 30 * size * size) : kind === 'bankGlass' ? 0.65 : 0.81;
  }
  row.push(lamp);
  return lamp;
}
// The lamp table, one row for each building storey:
//   columns 0-7   active primary lamps: position, power
//   column 8      x: the stair hall's lamps on (1) or off; y: the light the
//                 room's lamps return from its walls and ceiling; w: 1 while
//                 the household is in bed or out for the evening (hours.js)
//   columns 9-16  shadow tile (-1 if absent), tube half-axis or detail index, profile
//   columns 17-20 the globes of the stair hall on this storey
//   columns 21-22 the freight lift's car bulb and its pit lamp (lifts.js),
//                 which move: written into the storeys they reach
//   columns 23-27 the clear glass of the storey's front windows: along the
//                 wall, bottom, top, half width (addresses.js, panes); the
//                 street lanterns find the rooms through them (gpu/exterior.js)
//   columns 28-39 position and reach of small practical lights, followed
//   by their colours in 40-51. Negative gain denotes a switched source.
//   columns 52-59 task light optical axis and output. Reuse the sampler.
//   column 60     landing recess: world Z, inner depth, half width, mouth depth
const accents = Array.from({ length: 32 }, () => []);
const wide = 63,
  hallGlobe = 1.1,
  // The share of a room's lamp power that comes back off its walls,
  // ceiling and floor as a soft fill. Dark paper and dark wood return
  // little, which is why a lamp-lit room has corners.
  returned = 0.0048;
export const shadowed = 4;
let data, table;
// Two aperture records per landing. Direction points into the flat,
// with length equal to the fraction of the swing. Room switches repack
// lamp slots, so rewrite the door records along with that row.
const doors = [];
export function doorwayLight(row, number, origin, inward, state) {
  doors.push({ row, offset: 4 * (wide * row + 61 + number), origin, inward, state });
}
function writeDoor(door) {
  const { origin, inward, state: { s }, offset } = door;
  const angle = s * s * (3 - 2 * s);
  data[offset] = origin.x;
  data[offset + 1] = origin.z;
  data[offset + 2] = inward.x * angle;
  data[offset + 3] = inward.z * angle;
  door.last = s;
}
export function updateDoorLight() {
  for (const door of doors) if (door.last !== door.state.s) {
    writeDoor(door);
    table.needsUpdate = true;
  }
}
// A household that has put its lamps out for the night, or gone out, has
// put out the rest with them: bulbs in their shades, the fairy lights, the
// film on the wall. A visitor who switches a lamp off has not.
const quietRows = new Uint8Array(32);
export function quietHome(row, quiet) {
  if (quietRows[row] === +quiet) return;
  quietRows[row] = +quiet;
  if (data) writeRow(row);
}
function writeRow(i) {
  data.fill(0, 4 * wide * i, 4 * wide * (i + 1));
  const lit = rows[i].filter((lamp) => lamp.on);
  const primary = lit.filter((lamp) => lamp.primary);
  primary.forEach((lamp, j) => {
    data.set([...lamp.at, lamp.power], 4 * (wide * i + j));
    data.set([lamp.tile ?? -1, ...(lamp.span ?? [lamp.detail ?? 0, 0]), lamp.profile], 4 * (wide * i + 9 + j));
    if (lamp.axis) data.set([...lamp.axis, lamp.output], 4 * (wide * i + 52 + j));
  });
  for (let j = primary.length; j < 8; j++) data[4 * (wide * i + 9 + j)] = -1;
  const hall = halls[i % 8];
  data[4 * (wide * i + 8)] = hall.on ? 1 : 0;
  data[4 * (wide * i + 8) + 1] = returned * lit.reduce((sum, lamp) => sum + lamp.power, 0);
  data[4 * (wide * i + 8) + 2] = hall.tiles?.[i >> 3] ?? -1;
  data[4 * (wide * i + 8) + 3] = quietRows[i];
  hall.fixtures[i >> 3].slice(0, 4).forEach((at, k) => data.set([...at, hall.on ? hallGlobe : 0], 4 * (wide * i + 17 + k)));
  const base = floors[i >> 3] - 1.2,
    roof = floors[(i >> 3) + 1] + 0.3;
  for (const [k, l] of hall.moving.entries()) if (l && l.at[1] + l.reach > base && l.at[1] - l.reach < roof) data.set([...l.at, l.power], 4 * (wide * i + 21 + k));
  if (i >= 8) panes(i % 8, i >> 3).slice(0, 5).forEach((pane, k) => data.set(pane, 4 * (wide * i + 23 + k)));
  if (recesses[i]) data.set(recesses[i], 4 * (wide * i + 60));
  for (const door of doors) if (door.row === i) writeDoor(door);
  // Sources beyond the direct-light budget still light nearby surfaces.
  let slot = 0;
  function accent(at, reach, rgb, gain) {
    if (slot >= 12) return;
    data.set([...at, reach], 4 * (wide * i + 28 + slot));
    data.set([...rgb, gain], 4 * (wide * i + 40 + slot++));
  }
  // A pinched-out candle still owns its slot. Negative gain marks a
  // switched fixture which can be used even after closing time.
  for (const light of accents[i]) {
    if (!light.flame) break;
    accent(light.at, light.reach, light.rgb, light.gain);
  }
  for (const lamp of lit) {
    if (lamp.primary) continue;
    const high = lamp.at[1] - floors[i >> 3] > 1.9;
    accent(lamp.at, high ? 3.8 : 1.58, [1, 0.75, 0.49], high ? -0.48 : -0.36);
  }
  for (const light of accents[i]) {
    if (slot === 12) break;
    if (light.flame) continue;
    accent(light.at, light.reach, light.rgb, light.gain);
  }
  table.needsUpdate = true;
}
// A lamp that rides: slot 0 the car's bulb, 1 the pit lamp. `reach` is
// how far up and down from it the storeys it lights may lie.
export function ridingLamp(b, slot, x, y, z, power, reach = 1.4) {
  const l = (halls[b].moving[slot] ??= { at: [x, y, z], power, reach });
  l.at[0] = x;
  l.at[1] = y;
  l.at[2] = z;
  l.power = power;
  l.reach = reach;
  if (data) for (let k = 0; k < 4; k++) writeRow(b + 8 * k);
}
export function lampTable(most = Infinity) {
  for (const { x, y, z, row, glows, size, color, flame } of strays) {
    const owner = nearest(rows[row], x, y, z);
    if (owner) owner.glows.push(...glows);
    else if (size >= 0.012) {
      const rgb = new T.Color(color).convertLinearToSRGB().toArray();
      const light = { at: [x, y, z], reach: 0.18 + size * 7, rgb, gain: 1, flame };
      accents[row].push(light);
      for (const part of glows) part.spill = (gain) => {
        light.gain = gain;
        writeRow(row);
      };
    }
  }
  for (const list of accents) list.sort((a, b) => b.flame - a.flame || b.reach - a.reach);
  strays.length = 0;
  data = new Float32Array(32 * wide * 4);
  for (const row of rows) row.sort((a, b) => b.power - a.power);
  // The strongest ceiling lamps of each room cast shadows from a baked
  // tile of their own (gpu/light-cameras.js).
  let tile = 0;
  for (const row of rows)
    for (const lamp of row.slice(0, shadowed))
      if (lamp.power > 1) {
        lamp.tile = tile++;
        lamp.strong = true;
      }
  // Reserve slots for work surfaces even in shops full of ceiling bulbs.
  // Keep the power order for hours.js and never promote another fixture
  // when a switch opens. An accent has no matching shadow projection.
  const detail = [];
  const rank = (lamp) => lamp.strong ? 0 : lamp.axis ? 1 : lamp.profile === 3 || lamp.profile === 4 ? 2 : 3;
  for (const row of rows) {
    for (const lamp of [...row].sort((a, b) => rank(a) - rank(b)).slice(0, 8)) {
      lamp.primary = true;
      if (lamp.tile == null && tile < most - 32) lamp.tile = tile++;
      if (lamp.axis && lamp.tile != null) detail.push(lamp);
    }
  }
  // On small cards spend the spare atlas space on the brightest pools.
  detail.sort((a, b) => b.output - a.output).forEach((lamp, index) => (lamp.detail = index));
  // The first globe of each stair-hall storey casts too: the balusters
  // and rails of the open well throw their bars on the walls and steps.
  for (const hall of halls) hall.tiles = hall.fixtures.map((list) => {
    // Keep the stair rail's shadow map on a globe above the flight.
    list.sort((a, b) => Number(address(a[0], a[2]).depth < 8) - Number(address(b[0], b[2]).depth < 8));
    return list.length ? tile++ : -1;
  });
  // Equal bulbs in a run have equal power regardless of their build order.
  // The spacing of the sources matters more than the number of ornaments.
  for (const row of rows.slice(0, 8)) {
    const budget = row.some((l) => l.span) ? 28 : 17;
    const scale = Math.min(1, budget / row.reduce((sum, l) => sum + l.power, 0));
    for (const lamp of row) lamp.power *= scale;
  }
  table = new T.DataTexture(data, wide, 32, T.RGBAFormat, T.FloatType);
  rows.forEach((_, i) => writeRow(i));
  return table;
}
// The lamps that own a shadow tile, for the bake.
export const shadowCasters = () => [
  ...rows.flat().filter((lamp) => lamp.tile != null),
  ...halls.flatMap((hall) =>
    hall.fixtures.flatMap((list, k) => (hall.tiles?.[k] >= 0 ? [{ at: list[0], row: hall.hall + 8 * k, tile: hall.tiles[k], stairs: true }] : [])),
  ),
];
export const lamps = () => [...rows.flat(), ...halls];
// The lamps of one building storey (a household upstairs), for hours.js.
export const roomLamps = (row) => rows[row] ?? [];
export function switchLamp(lamp, on = !lamp.on) {
  lamp.on = on;
  if (lamp.hall != null) for (let k = 0; k < 4; k++) writeRow(lamp.hall + 8 * k);
  else writeRow(lamp.row);
  return on;
}

let last = 0,
  gain = 1,
  jump = 0;
// The review tools put the eye somewhere and photograph it at once: they
// ask for an eye that has already settled there, in gain and in colour.
export const eyeJump = () => (jump = 5);
export const settlingEye = () => jump > 0;
export function adapt(p) {
  const t = performance.now(),
    dt = Math.min(250, t - last);
  last = t;
  const d = Math.max(-p.x - 4, p.x - 15.35);
  const deep =
    (d > 0 && p.y < -0.0001 && p.y > -0.39) || (p.y < -0.14 && p.y > -0.39 && Math.abs(p.z + 3.46) < 0.035);
  const mouse = p.y < 0.24 && p.x < -11.04 && p.x > -11.98 && Math.abs(p.z - 4.46) < 1.52;
  const target =
    p.y < -0.39
      ? p.x > 10.25 && p.z > 7
        ? 2.12
        : 1.65
      : deep
        ? 2.55
        : mouse
          ? 2.26
          : 1 +
            0.52 *
              T.MathUtils.smoothstep(d, -0.25, 2.15) *
              (1 - 0.69 * T.MathUtils.smoothstep(d, 10.68, 11.56)) *
              (1 - T.MathUtils.smoothstep(p.y, 13.39, 13.6));
  gain += (target - gain) * (jump ? 1 : 1 - Math.exp(-dt / (gain < target ? 447 : 296)));
  return gain;
}
// A visitor of 7 cm or 8 mm is under the furniture as often as not, where
// little of the room's light reaches, and its eye opens to the dark as any
// eye does. When the picture last measured (photography.js, `seen`) is
// dim the gain rises, slowly, until it is not; in the light it falls back
// at once. By day it opens up to 3.6 times (2.6 until 18 December left the
// back rooms' skirtings, where half the small places are, nearly black).
// After dark it opens less, especially outside on the street. The
// picture's brightness goes with the gain, so what the picture would be
// with the eye shut down to 1 is known whatever it was drawn under.
let opened = 1,
  lastOpened = 0,
  lastReading = -1,
  wanted = 1;
export function darkEye(height, seen, night, indoors = 0) {
  const t = performance.now(),
    dt = Math.min(250, t - lastOpened);
  lastOpened = t;
  if (seen.stamp !== lastReading) {
    lastReading = seen.stamp;
    wanted = 0.2 / Math.max(0.01, seen.mean / seen.under);
  }
  // Allow dark adaptation in an unlit room at full height too. Keep the
  // night target well below daylight so looking away from a lamp does
  // not brighten the whole apartment. The street keeps its own exposure.
  const small = height < 0.1;
  const limit = small ? 3.6 - 2.1 * night + 0.72 * indoors * night : 1 + indoors * (0.73 + 0.52 * night);
  const target = Math.min(limit, Math.max(1, wanted * (1 - 0.38 * night * indoors)));
  opened += (target - opened) * (jump ? 1 : 1 - Math.exp(-dt / (opened < target ? 900 : 300)));
  return opened;
}
// The eye settles on the colour of the light it stands in, part of the
// way. Under lamps after dark a cream wall is cream with a warm cast, not
// orange, and the dusk in the window is the bluer for it. From the street
// the same room stays amber: out there the eye is used to the sky. By day
// a room is lit by its windows and the eye hardly moves; a stair hall has
// only its globes at any hour. `full` is the lamps' colour taken 45 % of
// the way to white, at the lamps' own brightness.
const full = [Math.log(0.889), Math.log(1.037), Math.log(1.27)];
let lastSettle = 0,
  settled = 0;
export function adaptColour(p, windowGain, out) {
  const t = performance.now(),
    dt = Math.min(250, t - lastSettle);
  lastSettle = t;
  const d = Math.max(-p.x - 4, p.x - 15.35);
  let target = 0;
  if (d > 0 && d < 11.05 && p.y > -0.05 && p.y < 13.6) {
    const room = address(p.x, p.z),
      b = building(room.i, room.left),
      day = Math.min(1, Math.max(0, windowGain / 1.1));
    let share;
    const storey = Math.min(3, Math.max(0, floors.findLastIndex((base) => base <= p.y + 0.02)));
    if (d > backWall || inRecess(b + 8 * storey, p.z, d)) share = halls[b].on ? 1 - 0.3 * day : 0;
    else {
      const row = rows[b + 8 * storey];
      let lit = 0,
        all = 0;
      for (const lamp of row) (all += lamp.power), lamp.on && (lit += lamp.power);
      share = all ? (lit / all) * (1 - 0.75 * day) : 0;
    }
    target =
      share *
      T.MathUtils.smoothstep(d, 0.1, 1.6) *
      (1 - T.MathUtils.smoothstep(d, 10.85, 11.05)) *
      (1 - T.MathUtils.smoothstep(p.y, 13.39, 13.6));
  }
  settled += (target - settled) * (jump ? 1 : 1 - Math.exp(-dt / 520));
  if (jump) jump--;
  return out.set(Math.exp(settled * full[0]), Math.exp(settled * full[1]), Math.exp(settled * full[2]));
}
