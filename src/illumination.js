import * as T from 'three';
import { address, building, floors, world, entrances, backWall, doorHalfWidth, studioEnd, studioLobby } from './geography.js';
import { beamRow } from './daylight.js';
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
//                 street lanterns find the rooms through them (night.js)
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
  // tile of their own (render.js, lampShadows).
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
// The same classification and globe response for scenery and people.
const hallLighting = `
float hallShare(vec3 p,vec3 n,float depth,int row,out vec4 recess){
 // A wall belongs to the space it faces. In a recessed doorway include
 // the leaf, its sign and both returns, stopping at the room-side finish.
 float facingDepth=depth+sign(p.x)*n.x*.12;
 float hall=smoothstep(7.76,8.19,facingDepth);
 recess=vec4(0.);
 if(row>=8&&depth>${studioEnd}-.16&&p.y<${floors[4]}){
  recess=texelFetch(lamps,ivec2(60,row),0);
  if(recess.z>0.){
   // Keep the offset plus blend inside half the 65 mm leaf, even for
   // a small object facing the door from the other side.
   float distanceIn=min(depth+sign(p.x)*n.x*.016-recess.y,recess.z-abs(p.z+.016*n.z-recess.x));
   hall=max(hall,smoothstep(-.015,.015,distanceIn));
  }
 }
 return hall;
}
// Intersect the ray with the mouth of the recess, in either direction.
// A globe already inside the vestibule can light its own walls directly.
float hallVisibility(vec3 p,vec3 v,float depth,vec4 recess){
 if(recess.z<=0.)return 1.;
 float across=sign(p.x)*v.x;
 float toWall=recess.w-depth;
 // The surrounding wall is coplanar with the opening. Keep samples on
 // its face out of the recess even if interpolation nudges them behind it.
 if(toWall>=0.&&abs(p.z-recess.x)>recess.z+.01)return across>=toWall?1.:0.;
 if(toWall*(toWall-across)>=0.)return 1.;
 float t=toWall/across;
 float edge=abs(p.z+v.z*t-recess.x)-recess.z;
 float penumbra=.008+.11*t;
 return 1.-smoothstep(-penumbra,penumbra,edge);
}
// A short throw across an open threshold. Intersect the receiver-to-globe
// ray with the door plane, the swinging leaf and the outer reveal. No
// extra light on the other side of a closed leaf or above the lintel.
float throughDoor(vec3 p,vec3 n,float floorY,int row){
 if(row<8||p.y>floorY+2.34||max(-4.-p.x,p.x-15.35)<5.1)return 0.;
 float light=0.;
 for(int k=0;k<2;k++){
  vec4 door=texelFetch(lamps,ivec2(61+k,row),0);
  float swing=length(door.zw);
  if(swing<.01)continue;
  vec2 offset=p.xz-door.xy,axis=door.zw/swing;
  float distanceIn=dot(offset,axis);
  if(distanceIn<=0.||dot(offset,offset)>4.)continue;
  vec2 across=vec2(axis.y,-axis.x)*(k==0?-1.:1.);
  vec4 recess=texelFetch(lamps,ivec2(60,row),0);
  for(int j=17;j<21;j++){
   vec4 globe=texelFetch(lamps,ivec2(j,row),0);
   if(globe.w<.01)break;
   vec3 v=globe.xyz-p;
   float reach=-dot(v.xz,axis);
   if(reach<=distanceIn)continue;
   float t=distanceIn/reach;
   vec3 hit=p+v*t;
   float x=dot(hit.xz-door.xy,across);
   float edge=min(.48-abs(x),floorY+2.31-hit.y);
   float beam=smoothstep(-.06*t,.001+.06*t,edge);
   if(beam<=0.)continue;
   // In this frame the hinge is at +.488. Measure from it towards
   // the latch. At the farthest point reached by the leaf, the ray
   // must still be on the open side of that leaf.
   float a=1.570796*swing;
   float along=min(distanceIn,.969*sin(a));
   float gap=(.488-x+dot(v.xz,across)*along/reach)*sin(a)-along*cos(a);
   beam*=smoothstep(-.01,.07,gap);
   float d=max(-4.-hit.x,hit.x-15.35);
   beam*=hallVisibility(hit,globe.xyz-hit,d,recess);
   float d2=dot(v,v);
   light+=beam*globe.w*max(0.,dot(n,v))*inversesqrt(.01+d2)/(.24+d2)
          *(1.-smoothstep(.64,4.,dot(offset,offset)));
  }
 }
 return light/(1.+light);
}
float hallLight(vec3 p,vec3 n,float depth,int row,vec4 recess){
 float hallLamp=0.;
 // Globes of the storeys above and below reach through the open well.
 // A doorway, unlike the stair, has solid floors above and below.
 for(int k=-1;k<2;k++){
  int r=row+8*k;
  if(r<0||r>31)continue;
  float well=k!=0&&recess.z>0.?smoothstep(recess.w-.24,recess.w,depth):1.;
  if(well<=0.)continue;
  float hallTile=texelFetch(lamps,ivec2(8,r),0).z;
  for(int j=17;j<21;j++){
   vec4 light=texelFetch(lamps,ivec2(j,r),0);
   if(light.w<.01)break;
   vec3 v=light.xyz-p;
   if(k!=0&&depth+sign(p.x)*v.x<8.)continue;
   float l2=dot(v,v);
   vec3 L=v*inversesqrt(l2+.0001);
   float e=light.w*(.03+.97*max(0.,dot(L,n)))*(.55+.45*smoothstep(-.2,.6,L.y))/(.12+l2);
   float pass=(1.-smoothstep(1.35,3.12,abs(v.y)))*(.58+.42*smoothstep(.0,.75,l2));
   e*=hallVisibility(p,v,depth,recess);
   if(j==17&&hallTile>-.5&&e>.004)e*=.18+.82*lampShadow(p,n,light.xyz,hallTile,-1.);
   // A landing floor receives its own globe even at full pendant
   // height. Keep the vertical fade in the open well between flights.
   if(k==0&&recess.z>0.&&depth<recess.w){
    float floorShare=max(0.,n.y)*(1.-smoothstep(recess.w-.32,recess.w,depth));
    pass=mix(pass,1.,floorShare);
   }
   hallLamp+=e*pass*well;
  }
 }
 // The freight lift's bare bulbs are strong close to the car.
 for(int j=21;j<23;j++){
  vec4 light=texelFetch(lamps,ivec2(j,row),0);
  if(light.w<.01)continue;
  vec3 v=light.xyz-p;
  float l2=dot(v,v);
  vec3 L=v*inversesqrt(l2+.0001);
  hallLamp+=hallVisibility(p,v,depth,recess)*light.w*(.015+.985*max(0.,dot(L,n)))*(1.-smoothstep(2.2,4.6,sqrt(l2)))/(.05+l2);
 }
 // Ease off the peak on plaster close to a globe.
 return hallLamp/(1.+.96*hallLamp);
}
`;
// The lamp atlas holds downward views and a compact band of side views
// for lights that throw across a room. Close work uses a shorter near plane.
export const lampShadowing = `
uniform highp sampler2DShadow lampShade;
uniform mat4 lampView;
uniform vec4 lampAtlas;
uniform vec4 lampSides;
uniform vec4 lampDetail;
// What stands over a point, within 1.8 m of its floor. Each storey of each
// house is drawn once from above into the last eight rows of the lamps'
// atlas (render.js, underMaps). The answer is 0 in the open and near 1
// under a bed: a thing low over the point counts in full, a shelf high
// above it for half. Every reading is at a fixed place in the world, so
// the shade holds still when the eye moves.
float underThings(vec3 p,vec3 n,float floorY,int row){
 float drop=floorY+1.8-p.y;
 // Over the map's eye, or under the boards (the small places down there
 // keep the light they were built in).
 if(drop<.05||drop>1.83)return 0.;
 float b=float(row%8),storey=float(row/8);
 float east=mod(b,2.),lot=floor(b*.5);
 // A wall or a leg asks about the floor in front of it, clear of its own
 // top: the readings below reach 9 cm round the point.
 vec2 at=p.xz+n.xz*.12;
 vec2 uv=vec2((at.x-(east>.5?15.25:-15.2))/11.3,(17.05-10.*lot-at.y)/10.1);
 if(min(uv.x,uv.y)<0.||max(uv.x,uv.y)>1.)return 0.;
 float size=2.*lampAtlas.z;
 vec2 grid=lampAtlas.xy*.5;
 vec2 corner=vec2(b,grid.y-4.+storey);
 vec2 texel=vec2(1./size);
 // Anything more than 3 cm over the point, and anything more than 45 cm.
 // A slope rises under its own readings, so it asks from higher up.
 float lean=.12*(1.-max(0.,n.y));
 float refLow=(drop-.04-lean)/1.99,refHigh=(drop-.46-lean)/1.99;
 float covered=0.,aloft=0.;
 #define UNDER(dx,dy,ref) (1.-texture(lampShade,vec3((corner+clamp(uv+vec2(dx,dy)*texel,1.5/size,1.-1.5/size))/grid,ref)))
 covered+=UNDER(0.,0.,refLow)+UNDER(2.3,.9,refLow)+UNDER(-.9,2.3,refLow)+UNDER(-2.3,-.9,refLow)+UNDER(.9,-2.3,refLow);
 if(refHigh>.01)aloft+=UNDER(3.6,1.5,refHigh)+UNDER(-3.1,2.4,refHigh)+UNDER(-.5,-3.9,refHigh);
 covered*=.2;
 aloft*=1./3.;
 return clamp(max(0.,covered-aloft)+.5*min(covered,aloft),0.,1.);
}
// What stands between a point and the front glass. Skylight comes in at
// the windows heading down and inwards, so a sofa or a bed shades the
// boards behind it and a lamp's foot the table it stands on. Five readings
// of the view from above, stepping toward the glass and rising 60 cm in
// the metre. Only things up to 1.3 m tall are asked: a pendant or a wall
// cupboard hides what is under it from that view, and would shade a floor
// it never stood on. 0 in the open, 1 close behind something.
float skyHidden(vec3 p,vec3 n,float floorY,int row){
 float drop0=floorY+1.8-p.y;
 if(drop0<.52||drop0>1.83)return 0.;
 float b=float(row%8),storey=float(row/8);
 float east=mod(b,2.),lot=floor(b*.5);
 float toGlass=east>.5?-1.:1.;
 float size=2.*lampAtlas.z;
 vec2 grid=lampAtlas.xy*.5;
 vec2 corner=vec2(b,grid.y-4.+storey);
 vec3 q=p+n*.06;
 float hidden=0.;
 for(int k=0;k<5;k++){
  float f=float(k);
  float d=.1+.1*f+.0531*f*f;
  vec3 r=q+vec3(toGlass*d,.6*d,(mod(f,2.)-.5)*(.05+.05*f));
  float drop=floorY+1.8-r.y;
  if(drop<.52)break;
  vec2 uv=vec2((r.x-(east>.5?15.25:-15.2))/11.3,(17.05-10.*lot-r.z)/10.1);
  if(min(uv.x,uv.y)<0.||max(uv.x,uv.y)>1.)break;
  vec3 st=vec3((corner+clamp(uv,1.5/size,1.-1.5/size))/grid,(drop-.03)/1.99);
  hidden+=(1.-texture(lampShade,st))*texture(lampShade,vec3(st.xy,.2462))*(.3-.043*f);
 }
 return min(hidden,1.);
}
// What stands low over a point of the floor itself. Each storey is drawn a
// second time from 3 cm over its boards looking up (render.js, underMaps):
// the height of the lowest thing over the point and, inside a thing that
// stands on the floor, of its own top. x: something within 34 cm (a bed, a
// sofa, a crate, and the hand's width of floor round its foot); y: within
// 95 cm (a table, a chair's seat, a counter). Its tiles lie in the four
// rows under the view from above, mirrored left to right.
vec2 underFloor(vec3 p,int row){
 if(lampAtlas.w<.5)return vec2(0.);
 float b=float(row%8),storey=float(row/8);
 float east=mod(b,2.),lot=floor(b*.5);
 vec2 uv=vec2(1.-(p.x-(east>.5?15.25:-15.2))/11.3,(17.05-10.*lot-p.z)/10.1);
 if(min(uv.x,uv.y)<0.||max(uv.x,uv.y)>1.)return vec2(0.);
 float size=2.*lampAtlas.z;
 vec2 grid=lampAtlas.xy*.5;
 vec2 corner=vec2(b,grid.y-8.+storey);
 vec2 texel=vec2(1./size);
 // The eye of this map is 3 cm up and sees 1.8 m: 34 cm and 95 cm over
 // the boards, as depths.
 #define OVER(dx,dy,ref) (1.-texture(lampShade,vec3((corner+clamp(uv+vec2(dx,dy)*texel,1.5/size,1.-1.5/size))/grid,ref)))
 float low=OVER(2.3,.6,.1718)+OVER(-.6,2.3,.1718)+OVER(-2.3,-.6,.1718)+OVER(.6,-2.3,.1718);
 float mid=OVER(4.,1.2,.5108)+OVER(-1.2,4.,.5108)+OVER(-4.,-1.2,.5108)+OVER(1.2,-4.,.5108);
 return vec2(low,mid)*.25;
}
// A fixed four-tap disc over hardware bilinear comparisons. Lift only by
// the footprint projected on the normal: floors facing the down camera and
// walls facing a side camera need millimetres of bias, not a detached shadow.
float lampFace(vec3 v,vec3 n,float tile,vec2 corner,float scale,float focal){
 float size=lampAtlas.z*scale;
 float slope=length(n.xy);
 float lift=(scale>1.?.0008:.003)+3.65*slope*v.z/(size*focal);
 vec3 q=v+n*lift;
 q.z=max(.001,q.z-(scale>1.?.0006:.002)-.001*v.z);
 vec2 plane=q.xy*focal/q.z;
 float margin=(scale>1.?2.25:1.7)/size;
 vec2 uv=clamp(.5+.5*plane,margin,1.-margin);
 vec2 start=vec2(mod(tile,lampAtlas.x),floor(tile/lampAtlas.x));
 vec2 at=(start+scale*(corner+uv))/lampAtlas.xy;
 vec2 px=1./(lampAtlas.xy*lampAtlas.z);
 // lampView transforms world -Y into camera -Z on the downward view.
 float ref=scale>1.?lampDetail.z+lampDetail.w/q.z:.5+.5*(-lampView[1][2]+lampView[3][2]/q.z);
 // Widen penumbrae with distance across the work surface.
 if(scale>1.)px*=.95+1.64*smoothstep(.09,.94,length(v.xy));
 vec2 a=vec2(.64,.28)*px,b=vec2(-.28,.64)*px;
 return .25*(texture(lampShade,vec3(at-a,ref))+texture(lampShade,vec3(at+a,ref))
            +texture(lampShade,vec3(at-b,ref))+texture(lampShade,vec3(at+b,ref)));
}
float lampShadow(vec3 p,vec3 n,vec3 L,float tile,float detail){
 vec3 v=p-L;
 float side=max(abs(v.x),abs(v.z));
 float result=1.;
 bool extra=tile>=lampSides.x&&tile<lampSides.y;
 // Blend where both projections see the same occluder. Fade the top
 // edge of the side views into the small upward spill of the shade.
 float weight=extra?smoothstep(.76,.99,-v.y/max(.001,side)):
                    smoothstep(.58,.66,-v.y/max(.001,side));
 // Prefer the detailed view down to its full field of view. The
 // much coarser lateral map only takes over near its perimeter.
 bool fine=detail>=0.&&detail<lampDetail.y;
 if(fine)weight=smoothstep(.60,.71,-v.y/max(.001,side));
 if(extra&&weight<1.&&side>.28&&v.y<side){
  bool alongX=abs(v.x)>=abs(v.z);
  float dir=sign(alongX?v.x:v.z);
  vec3 ray=vec3(dir*(alongX?v.z:-v.x),v.y,side);
  vec3 normal=vec3(dir*(alongX?n.z:-n.x),n.y,dir*(alongX?n.x:n.z));
  vec2 face=vec2(dir<0.?1.:0.,alongX?0.:1.);
  float across=lampFace(ray,normal,tile+lampSides.z,face,.5,lampSides.w);
  result=mix(across,1.,smoothstep(.78,1.,v.y/side));
 }
 if(weight>0.&&v.y<(fine?-.115:-.28)){
  if(fine)tile=(lampDetail.x+2.*floor(detail/8.))*lampAtlas.x+2.*mod(detail,8.);
  float down=lampFace(vec3(v.x,-v.z,-v.y),vec3(n.x,-n.z,-n.y),tile,vec2(0.),fine?2.:1.,lampView[0][0]);
  result=mix(result,down,weight);
 }
 return result;
}
${hallLighting}
// The same position, beam, occluders and diffuse return for a moving
// character and a stationary surface. Material response stays separate.
struct LampField {
 float direct, warm, bounce, warmReturn, highlight, transmission;
};
vec3 lampTint(int shop,float upstairs){
  return upstairs>.5?vec3(1.,.708,.452):shop==2?vec3(.95,.884,.739):
    shop==7||shop==1?vec3(.971,.869,.685):shop==5?vec3(.976,.485,.259):
    shop==3?vec3(1.,.573,.321):vec3(1.,.705,.425);
}
float lampReturn(float fill,float upstairs,float up,float bounce,float hall){
 float even=mix(upstairs>.5?.66:.63,1.,hall);
 return fill*even*(.78+.22*(1.-up))+mix(.14,.225,upstairs)*bounce*(1.-hall);
}
LampField sampleLamps(vec3 P,vec3 n,vec3 dir,float floorY,int row,float hall){
 float roomLamp=0.,bounce=0.,lampHighlight=0.,warmLamp=0.,reflectedWarm=0.,transmission=0.;
 if(hall<1.){
  for(int j=0;j<8;j++){
   vec4 light=texelFetch(lamps,ivec2(j,row),0);
   if(light.w<.01)break;
   vec4 source=texelFetch(lamps,ivec2(9+j,row),0);
   vec3 v=light.xyz-P;
   bool task=source.w==2.;
   bool fabric=source.w==3.||source.w==4.;
   float span2=source.w==1.?dot(source.yz,source.yz):0.;
   if(span2>.01)v.xz-=source.yz*clamp(dot(v.xz,source.yz)/span2,-1.,1.);
   float l2=dot(v,v);
   vec3 L=v*inversesqrt(l2+.0001);
   float lambert=max(0.,dot(L,n));
   // A ceiling lamp throws its pool down and a little light up onto the
   // ceiling round it. A table lamp's shade sends most of it down and out.
   float cone=smoothstep(.4,.97,L.y);
   float beam=light.w>1.?.037+.963*cone*cone+.14*(1.-min(1.,source.w))*smoothstep(.3,.98,-L.y):
                        .31+.69*smoothstep(-.4,.6,L.y)+.082*smoothstep(.42,.94,-L.y);
   if(source.w==5.)beam=.021+.44*smoothstep(.77,.985,L.y);
   float outputPower=light.w;
   if(task){
    vec4 head=texelFetch(lamps,ivec2(52+j,row),0);
    outputPower=head.w;
    float alignment=dot(L,head.xyz);
    beam=.012+.988*smoothstep(.42,.952,alignment)*smoothstep(-.01,.39,L.y);
    // Warm diffuse return near a work surface, strongest on nearby
    // uprights and undersides. This also lights the shaded side of tools.
    vec3 below=v-head.xyz*(.29+.16*head.w);
    float r2=dot(below,below);
    float wrap=max(0.,dot(n,below))*inversesqrt(.05+r2);
    reflectedWarm+=head.w*(.014+.102*wrap+.035*abs(n.y))/(.34+r2);
   }
   if(fabric)beam=.19+.81*smoothstep(.14,.86,L.y)+.38*smoothstep(.45,.98,-L.y);
   if(span2>.01)beam=.052+1.18*max(0.,L.y);
   #ifdef LAMPSHADE
    // Thin fabric passes some light even where the surface normal
    // faces away from the bulb. Keep the ordinary unlit material by day.
    transmission+=light.w*(1.-smoothstep(.21,.38,sqrt(l2)));
   #endif
   float tile=source.x;
   // A small shaded bulb concentrates its output below the opening.
   // Distance to the diffuser regularises the near field. Keep penumbra
   // and specular response tied to the same visibility as diffuse light.
   float flux=fabric?light.w*(1.29+.66*smoothstep(.84,.98,L.y)):outputPower;
   float e=flux*lambert*beam/((task?.075:fabric?.145:light.w>1.?.2:.29)+l2+.28*span2);
   if(tile>-.5&&e>.006){
    float visible=lampShadow(P,n,light.xyz,tile,task?source.y:-1.);
    // A broad diffuser wraps around the lamp's own thin stem. A small
    // part of its light also reaches into the penumbra of other objects.
    if(fabric)visible=mix(visible,1.,.07+.51*smoothstep(.964,.999,L.y));
    else if(task)visible=.024+.976*visible;
    e*=visible;
   }
   if(task)warmLamp+=e/(1.+.24*e);
   else if(fabric)warmLamp+=e/(1.+.46*e);
   else roomLamp+=e/(1.+.43*e);
   #if defined(SLAB)||defined(TIMBER)||defined(METAL)||defined(PORCELAIN)||defined(GLASS)||defined(VITRINE)
    float highlight=max(0.,dot(reflect(dir,n),L));
    #if defined(METAL)||defined(PORCELAIN)||defined(GLASS)||defined(VITRINE)
     float lobe=pow(highlight,66.);
    #else
     float lobe=pow(highlight,16.);
    #endif
    #ifdef TIMBER
     // Broad warm reflection from the finish below a work lamp.
     if(task)lobe+=.36*lambert*lambert*beam;
    #endif
    #ifdef METAL
     // A reflector rim is millimetres from the emitting disc, where
     // the finite opening is still visible at grazing incidence.
     if(task)lampHighlight+=.57*(1.-smoothstep(.01,.05,l2))*smoothstep(-.2,.16,L.y);
     // Pair the sharp reflection with the broad sheen from brushed
     // metal, using the same incident ray and shadow as the diffuse term.
     lobe+=.37*pow(highlight,10.);
    #endif
    lampHighlight+=lobe*e/(1.+.69*e);
   #endif
   // Diffuse return from the patch below a fixture. Keep some lateral
   // scatter from the lit floor, even on the shaded side of furniture.
   vec3 pool=vec3(light.x,floorY+.02,light.z)-P;
   float p2=dot(pool,pool);
   float floorCos=max(0.,dot(pool,n))*inversesqrt(p2+.02);
   bounce+=light.w*(.19+.81*floorCos)/(1.45+p2);
  }
 }
 return LampField(roomLamp,warmLamp,bounce,reflectedWarm,lampHighlight,transmission);
}
`;
// Light inside the houses. Four separate terms, each with its own
// strength in hourLight (weather.js) so the hour can change them:
//   the lamps, direct, with falloff and baked shadows (lampGain), and the
//     light they return from walls and ceiling (row fill in the table);
//   the sky through the glass (windowGain);
//   the sun through the glass, with the shadow of every bar and chair
//     (beamGain), and its warm return from the sunlit floor (bounceGain);
//   a small floor that no switch can put out (roomBase, render.js).
// Direct light goes into roomDirect, which contact shadow darkens less
// than the returned and ambient light in amb.
export const interiorLight = `
 if(inside>0.){
  vec3 face=vec3(n.x*sign(P.x),n.y,n.z);
  float wall=max(0.,4.85-abs(localZ));
  float level=upstairs*(1.+floor((P.y-4.065)/3.15));
  int storey=int(clamp(level,0.,3.));
  int row=2*int(clamp(floor((17.-P.z)/10.),0.,3.))+int(P.x>10.)+8*storey;
  int shop=row%8;
  vec4 room=texelFetch(lamps,ivec2(8,row),0);
  vec4 recess;
  float hall=hallShare(P,n,depth,row,recess);
  quiet=room.w*(1.-hall);
  LampField field=sampleLamps(P,n,dir,deck*upstairs,row,hall);
  #ifdef LAMPSHADE
    transmission=field.transmission;
  #endif
  // Things stand in their own shade (underThings, above).
  float roofed=hall<.99&&P.y<13.4?underThings(P,n,deck*upstairs,row)*(1.-hall)*inside:0.;
  // The boards themselves, and a rug on them, ask what is low over them.
  vec2 lowMid=hall<.99&&n.y>.5&&abs(P.y-deck*upstairs-.005)<.027?underFloor(P,row)*(1.-hall)*inside:vec2(0.);
  if(hall<1.){
    float live=upstairs>.5?1.-quiet:shopIsOpen(P);
    for(int j=28;j<40;j++){
     vec4 bulb=texelFetch(lamps,ivec2(j,row),0);
     if(bulb.w==0.)break;
     vec3 v=bulb.xyz-P;
     float d2=dot(v,v),r2=bulb.w*bulb.w;
     if(d2>=r2)continue;
     vec4 tint=texelFetch(lamps,ivec2(j+12,row),0);
     float f=1.-d2/r2;
     roomDirect+=inside*(1.-hall)*tint.rgb*(tint.a<0.?-tint.a:tint.a*live)*f*f*max(0.,dot(n,v))*inversesqrt(.0001+d2)/(.85+16.*d2/r2);
    }
  }
  float hallLamp=hall>0.?hallLight(P,n,depth,row,recess):0.;
  float spill=hall<1.&&room.x>.5?throughDoor(P,n,deck*upstairs,row):0.;
  lamp=mix(field.direct+spill,hallLamp,hall)*inside;
  // The cooler is on its own circuit. Its vertical tubes wash the boards
  // immediately in front of the cabinet even when the market shuts.
  if(row==2&&P.x> -11.22&&P.x< -8.6&&P.y<2.5){
   vec3 cool=vec3(-11.17,clamp(P.y,.43,1.91),clamp(P.z,-1.57,-.03))-P;
   float range2=dot(cool,cool);
   float grazing=smoothstep(.0,.33,-cool.x);
   roomDirect+=vec3(.27,.39,.55)*grazing*max(0.,dot(n,cool))*inversesqrt(.003+range2)
              *(1.-smoothstep(.45,4.8,range2))/(.55+range2);
  }
  vec3 tungsten=lampTint(shop,upstairs);
  // From outside after dark a lit flat is the brightest thing in view but
  // the street's own lamps: the eye out there is opened for the dark. And
  // what it sees through the glass from below is the ceiling and the tops
  // of the walls, which the lamps' pools leave dim. So to an eye that is
  // not in this row of houses (in the street, in a yard, in a flat across
  // the way) an upstairs room's lamp light is shown two and a half times
  // as strong, and the ceiling and walls take a share of the lamps' return
  // that a room seen from inside does not need, more of it the more lamp
  // power is on. Without this every flat on the block was a dark pane at
  // nine in the evening with all its lamps lit.
  float eyeDepth=P.x<5.?-4.-cameraPosition.x:cameraPosition.x-15.35;
  float outsideEye=max(1.-smoothstep(-.4,.3,eyeDepth),smoothstep(11.6,12.4,eyeDepth));
  float fromStreet=upstairs*night*(1.-hall)*outsideEye*inside;
  // At night the eye opens for the unlit parts of the room. Keep the
  // light at the bulb and reflections from scaling up a second time.
  float practicalGain=lampGain/(1.+.81*max(0.,exposure*lampGain-1.55));
  localReflection=field.highlight*inside*(1.-hall)*practicalGain*mix(tungsten,vec3(1.),.19);
  const vec3 amber=vec3(1.36,.971,.466);
  // The working space uses display-encoded albedos. Compress bright
  // materials separately so a sheet of paper retains its ink and grain.
  vec3 taskLight=amber*field.warm*practicalGain*inside*(1.-hall);
  #if defined(TIMBER)||defined(SLAB)
   roomDirect+=taskLight/(1.+.43*taskLight*albedo*albedo);
  #else
   roomDirect+=taskLight/(1.+.24*taskLight*albedo+.48*taskLight*albedo*albedo);
  #endif
  amb+=vec3(1.24,.682,.32)*field.warmReturn*inside*(1.-hall)*practicalGain;
  roomDirect+=lamp*tungsten*mix(lampGain,1.3,hall)*(1.+1.5*fromStreet);
  amb+=fromStreet*step(.0005,room.y)*clamp(room.y*19.,.3,1.15)*tungsten*(.14+.34*max(0.,-n.y));
  // After dark the street's lanterns find the upper rooms through their
  // own glass (night.js): a window's shape on a ceiling, on a back wall.
  if(streetGlow>0.&&upstairs>.5&&hall<.5&&depth<8.1){
   // The eye opens up in a dark room: the far lantern's patch still
   // shows, and the near one's does not glare. With the room's own lamps
   // on, the eye has closed down again and the patch is a faint thing.
   vec3 lantern=lanternsThroughGlass(P,n,depth,deck,row)*30.;
   roomDirect+=lantern/(1.+dot(lantern,vec3(.6)))*.47*streetGlow*inside*(1.-.62*smoothstep(0.,.02,room.y));
  }
  // The lamps' light returned by the room: brighter where there is more
  // lamp power, gone when the lamps are off. Ceilings and walls take a
  // little more of it than the floor.
  // (In a stair hall the share was a third of this: a face turned from both
  // globes, the stair's own flank, stood as a black slab beside lit brick.)
  roomFill=mix(room.y,.1*room.x,hall);
  amb+=lampReturn(roomFill,upstairs,up,field.bounce,hall)*tungsten*lampGain*inside;
  float pane=abs(mod(localZ,2.5)-1.25);
  float lit=exp(-max(0.,depth)*.43)*mix(1.,.49+.51*exp(-2.*pane*pane),upstairs);
  // Integrate skylight across the actual row of windows. As the point
  // retreats into the room the separate openings become one broad source.
  float skyFacing=0.,paneWeight=0.;
  #if defined(SLAB)||defined(TIMBER)||defined(PORCELAIN)
   // Intersect the reflected eye ray with the actual window openings.
   // Widen the image with travel to model a rough, waxed surface.
   vec3 ray=reflect(dir,n);
   float towards=-sign(P.x)*ray.x;
   float travel=depth/max(.04,towards);
   vec2 hit=vec2(sign(P.x)*(localZ+ray.z*travel),height+ray.y*travel);
   float blur=.055+.064*travel;
   float sheen=0.;
  #endif
  if(upstairs>.5&&depth>0.&&depth<8.&&windowGain>.05){
   float total=0.;
   for(int k=23;k<28;k++){
    vec4 glass=texelFetch(lamps,ivec2(k,row),0);
    if(glass.z<=glass.y)break;
    vec3 w=vec3(-depth-.28,(glass.y+glass.z)*.5-height,glass.x*sign(P.x)-localZ);
    float inv=inversesqrt(.44+dot(w,w));
    float area=abs(glass.w)*(glass.z-glass.y)*inv*inv;
    #if defined(SLAB)||defined(TIMBER)||defined(PORCELAIN)
     if(towards>.04){
      vec2 edge=abs(hit-vec2(glass.x,.5*(glass.y+glass.z)))-vec2(abs(glass.w),.5*(glass.z-glass.y));
      vec2 panel=1.-smoothstep(vec2(-blur),vec2(blur),edge);
      sheen+=panel.x*panel.y;
     }
    #endif
    total+=area;
    skyFacing+=area*max(0.,dot(face,w)*inv);
   }
   #if defined(SLAB)||defined(TIMBER)||defined(PORCELAIN)
    float fresnel=pow(1.-clamp(abs(dot(n,dir)),0.,1.),3.);
    localReflection+=vec3(.56,.73,1.)*windowGain*min(1.,sheen)*(.28+1.4*fresnel)
                    *inside*(1.-roofed)*(1.-hall)/(1.+.22*travel);
   #endif
   if(total>0.){
    skyFacing/=total;
    paneWeight=.54*smoothstep(.05,.32,depth)*(1.-smoothstep(7.2,8.,depth))*smoothstep(.05,.14,windowGain);
    lit*=mix(1.,mix(.58,1.24,smoothstep(.045,.5,total)),paneWeight/.54);
   }
  }
  float blind=shop==5&&upstairs<.5?.44:1.;
  vec2 lean=slope(P);
  vec3 incoming=normalize(vec3(-1.,lean.y,-lean.x));
  float incidence=max(0.,dot(face,incoming));
  float aperture=beamGain>0.?openPane(P,n,incidence,depth):0.;
  // The row with its back to the sun takes the sun off the fronts across
  // the street, a quarter as strong, and like the beam only while the sun
  // is on them: it stood at full strength all night once, as orange pools
  // on the back walls of dark flats.
  float strength=.5*beamGain/2.1;
  bool sunward=${beamRow};
  if(sunward&&aperture>.003){
    // A ray must also clear the opposite houses and street trees. The
    // window projection resolves narrow sash bars and the depth shadow
    // resolves whole roofs, so the two tests meet outside the glass.
    vec3 front=P+vec3(incoming.x*sign(P.x),incoming.yz)*(depth+.267)/(-incoming.x);
    strength=(.131+1.238*shadowAt(front))*beamGain;
  }
  float day=inside*blind;
  // Skylight enters heading down and inwards. It reaches the floor, the
  // far wall and the sides of things that face the glass. A window cannot
  // light its own wall, which is why the glass reads as bright against it.
  float seen=mix(.1+.9*smoothstep(-.9,.9,-face.x),mix(.16,1.,step(0.,n.y)),abs(n.y));
  seen=mix(seen,skyFacing,paneWeight);
  // With its lamps out a room is not black to an eye that has been in it a
  // minute: the sky's glow comes in at the glass and the eye opens to it,
  // enough to show the shapes of things from the floor up.
  float adapted=night*(1.-smoothstep(0.,.02,room.y))*(1.-hall);
  // What stands between this point and the glass keeps some of it off
  // (skyHidden); under a table or a bed the boards are already in shade.
  float skyShade=hall<.99&&P.y<13.4&&day*lit*windowGain>.02?skyHidden(P,n,deck*upstairs,row)*(1.-hall)*(1.-.6*max(lowMid.x,lowMid.y)):0.;
  amb+=day*vec3(.673,.726,.894)*lit*seen*windowGain*(1.+3.*adapted)*(1.-.7*skyShade);
  amb+=day*vec3(.059,.078,.112)*adapted*exp(-.1*max(0.,depth))*(.6+.4*up);
  // After dark the lit street is a dim lamp under every window. Its light
  // comes in heading up: the ceiling by the glass takes most of it, the
  // walls that face the glass some, the floor almost none.
  if(streetGlow>0.){
   float fromBelow=mix(.1+.9*smoothstep(-.9,.9,-face.x),mix(1.,.08,step(0.,n.y)),abs(n.y));
   amb+=vec3(1.,.74,.5)*streetGlow*inside*(1.-hall)*blind*lit*fromBelow*(upstairs>.5?.136-.026*level:.17);
  }
  // Daylight returned round the whole flat, off walls, ceilings and open
  // doors: cool, and falling slowly with depth, so a room with its lamps
  // off still shows the shapes of its furniture at five in the afternoon.
  // Only contact shadow (amb is darkened by it) takes it to black.
  amb+=day*vec3(.27,.31,.41)*dayFill*exp(-.145*max(0.,depth))*(.67+.33*up);
  amb+=day*vec3(.042,.053,.071)*dayFill*(.58+.42*up)*smoothstep(1.,5.,depth);
  // The sunlit patch on the floor lights the ceiling over it and the walls
  // beside it. Its strength is the sun at the glass of this storey.
  float sunlitFloor=.2;
  if(sunward&&bounceGain>0.){
    float floorY=upstairs>.5?deck:0.;
    // The patch's return is a wide soft light, and what the sun's map gives
    // is a hard yes or no. Each window's share is taken at three points
    // across its glass (windows stand every 2.5 m along a house) and the
    // shares of the two windows nearest are blended, so the shadow of a
    // fire escape or a trunk outside is not drawn across the ceiling as a
    // hard band with nothing in the room to cast it.
    vec3 reach=vec3(incoming.x*sign(P.x),incoming.yz)*3.767/(-incoming.x);
    float cell=(localZ+3.75)/2.5;
    float k=clamp(floor(cell),0.,2.);
    vec3 spot=vec3(P.x<0.?-7.5:18.85,floorY+.05,P.z-localZ-3.75+2.5*k)+reach;
    float nearer=(sunTap(spot)+sunTap(spot+vec3(0.,0.,.45))+sunTap(spot-vec3(0.,0.,.45)))/3.;
    spot.z+=2.5;
    float farther=(sunTap(spot)+sunTap(spot+vec3(0.,0.,.45))+sunTap(spot-vec3(0.,0.,.45)))/3.;
    sunlitFloor=.15+.85*mix(nearer,farther,smoothstep(0.,1.,clamp(cell-k,0.,1.)));
  }
  float under=max(0.,-n.y);
  amb+=day*vec3(.36,.235,.12)*bounceGain*sunlitFloor*exp(-.21*abs(depth-3.6))*(.22+.5*under+.28*(1.-abs(n.y)));
  // Under a bed even the lamp's own light is mostly kept off the boards;
  // under a table a third of it. The sun comes in low enough to get under
  // a table, not under a sofa.
  roomDirect*=1.-max(.75*lowMid.x,.3*lowMid.y);
  // A face square to the low sun takes three times what the floor takes,
  // and to an eye set for the room it stood as a light box: the end of a
  // sofa's arm, the foot of a table leg, a drawer pull. Of what a face
  // takes over the floor's own share it keeps a third.
  float floorShare=max(0.,incoming.y);
  float sunShare=min(incidence,floorShare)+.35*max(0.,incidence-floorShare);
  roomDirect+=day*aperture*strength*vec3(1.883,1.22,.551)*sunShare*(1.-.75*lowMid.x);
  float edge=min(wall,min(abs(7.91-depth),max(depth,0.)));
  // Walls darken where they meet a floor or a ceiling. Most of a stair
  // hall's walls pass the floor lines with neither, so the contact map
  // and the corner shade are both eased there.
  if(abs(n.y)<.5)ao=mix(ao,1.,hall*inside);
  ao*=1.-max(.62*roofed,max(.88*lowMid.x,.5*lowMid.y));
  ao*=1.-inside*(.31*exp(-edge*4.)*a.y+.235*(1.-hall)*(1.-a.y)*exp(-min(abs(height),abs(height-3.))*3.));
  if(row==7){
    // The rail and glazed showcase are lit by their switchable fixtures.
    // Late light slants beneath the clock's latch. Its scattered return
    // catches the marks inside the door. The gap is 98 mm at the latch.
    vec3 local=P-vec3(18.98,0.,-13.91);
    float chamber=(1.-smoothstep(.39,.47,abs(local.x)))*(1.-smoothstep(.367,.412,abs(local.z)));
    vec3 slot=vec3(.36,min(P.y,.992),-.359)-local;
    float beam=1.-smoothstep(.032,.067,abs(local.z+.185+.492*local.x-.228*local.y));
    float nap=(1.-smoothstep(.001,.035,P.y))*max(.0,n.y);
    amb*=1.-.426*chamber*nap;
    amb+=chamber*vec3(.978,.591,.251)*(.076+beam*(.31+1.32*max(.0,n.y))+.064*max(0.,dot(n,normalize(slot)))/(.149+dot(slot,slot)));
    ao=max(ao,(.76-.204*nap)*chamber);
    vec3 bounceDoor=vec3(.064,.242,-.031)-local;
    amb+=chamber*(1.-nap)*vec3(.818,.499,.231)*max(.086,dot(n,normalize(bounceDoor)))*.096/(.033+dot(bounceDoor,bounceDoor));
  }
  // Light from the mouth of Luca's oven, in the shop and not through its
  // ceiling into the flat above.
  vec3 flame=vec3(21.259,1.434,-1.27)-P;
  if(upstairs<.5&&dot(flame,flame)<16.){
    float tremble=.86+.094*sin(time*16.)+.048*sin(time*24.5)+.12*sin(time*6.17);
    amb+=vec3(1.,.395,.091)*tremble*max(0.,dot(n,normalize(flame)))*1.24/(.41+dot(flame,flame));
  }
 }
`;
