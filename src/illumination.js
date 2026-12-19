import * as T from 'three';
import { address, building, floors } from './geography.js';
import { beamRow } from './daylight.js';
import { panes } from './addresses.js';

// Index the actual fixtures by street number and storey. Opaque rooms
// separate the lists, so each fragment reads at most eight sources.
// A fixture can be switched off. Its row is then written again with the
// lamps still burning packed to the front, because the shader stops at the
// first empty place. Column 8 of the shop rows is the stair hall's lamp.
const rows = Array.from({ length: 32 }, () => []),
  halls = Array.from({ length: 8 }, (_, b) => ({ hall: b, on: true, glows: [], fixtures: [[], [], [], []], moving: [] })),
  strays = [];
const close = (lamp, x, y, z) => Math.hypot(x - lamp.at[0], y - lamp.at[1], z - lamp.at[2]) < 0.42;
// Each emissive piece comes through here. The answer is the lamp it
// belongs to, so its glass can go dark with the lamp, or nothing.
export function fixture(e) {
  const [x, y, z] = e.slice(12, 15),
    // A ceiling fixture lights the floor *below* it. Nearest-floor
    // rounding belongs to stair navigation and would drop most pendants.
    level = floors.findLastIndex((base) => base <= y),
    h = y - floors[level],
    room = address(x, z);
  if (level < 0 || level > 3) return;
  const b = building(room.i, room.left);
  const size = Math.max(Math.abs(e[5]), Math.abs(e[0]), Math.abs(e[2]));
  if (room.depth > 8 && room.depth < 11.02 && h > 1.2) {
    // Each globe in the stair hall is a source of its own, so the hall
    // has a pool under every fixture and gloom between them.
    const list = halls[b].fixtures[level];
    if (size >= 0.06 && !list.some((at) => Math.hypot(x - at[0], y - at[1], z - at[2]) < 0.42)) list.push([x, y, z]);
    return halls[b];
  }
  if (room.depth < 0.28 || room.depth > 8 || h < 0.51 || h > (level ? 3.01 : 3.73)) return;
  const row = rows[b + 8 * level];
  const near = row.find((lamp) => close(lamp, x, y, z));
  if (near) return near;
  if (size < 0.06) {
    // Too small to light a room. It may be the filament of a lamp whose
    // shade has not been built yet, so the question is put off.
    const stray = { x, y, z, row: b + 8 * level, glows: [] };
    strays.push(stray);
    return stray;
  }
  const power = h > 1.9 ? (level ? 2.58 : 3.47) : h > 1.5 ? 0.68 : 0.56;
  const lamp = { at: [x, y - (h > 1.9 ? 0.07 : 0), z], power, on: true, glows: [], row: b + 8 * level };
  row.push(lamp);
  return lamp;
}
// The lamp table, one row for each building storey:
//   columns 0-7   the eight strongest lamps that are on: position, power
//   column 8      x: the stair hall's lamps on (1) or off; y: the light the
//                 room's lamps return from its walls and ceiling; w: 1 while
//                 the household is in bed or out for the evening (hours.js)
//   columns 9-16  the shadow tile of the lamp in the same place, or -1
//   columns 17-20 the globes of the stair hall on this storey
//   columns 21-22 the freight lift's car bulb and its pit lamp (lifts.js),
//                 which move: written into the storeys they reach
//   columns 23-27 the clear glass of the storey's front windows: along the
//                 wall, bottom, top, half width (addresses.js, panes); the
//                 street lanterns find the rooms through them (night.js)
const wide = 28,
  hallGlobe = 1.1,
  // The share of a room's lamp power that comes back off its walls,
  // ceiling and floor as a soft fill. Dark paper and dark wood return
  // little, which is why a lamp-lit room has corners.
  returned = 0.0048;
export const shadowed = 4;
let data, table;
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
  lit.slice(0, 8).forEach((lamp, j) => {
    data.set([...lamp.at, lamp.power], 4 * (wide * i + j));
    data[4 * (wide * i + 9 + j)] = lamp.tile ?? -1;
  });
  for (let j = lit.length; j < 8; j++) data[4 * (wide * i + 9 + j)] = -1;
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
  for (const { x, y, z, row, glows } of strays) rows[row].find((lamp) => close(lamp, x, y, z))?.glows.push(...glows);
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
  // The standing and table lamps cast too, down and round them: a chair
  // beside one lays its shadow across the boards. As many as the card's
  // atlas has room for (`most` tiles, render.js), the stair halls' kept.
  for (const row of rows) for (const lamp of row.slice(0, 8)) if (lamp.tile == null && tile < most - 32) lamp.tile = tile++;
  // The first globe of each stair-hall storey casts too: the balusters
  // and rails of the open well throw their bars on the walls and steps.
  for (const hall of halls) hall.tiles = hall.fixtures.map((list) => (list.length ? tile++ : -1));
  // A shop with six or more lamps was lit as evenly as an office. Its
  // shadowed lamps (the strongest) carry more, and the rest, which cast no
  // shadow and would shine through partitions, less: pools and gloom.
  rows.forEach((row, i) => {
    if (i >= 8 || row.length < 6) return;
    for (const lamp of row) lamp.power *= lamp.strong ? 1.3 : 0.45;
  });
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
// After dark it opens less, 1.5 times, so that the night stays one. The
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
  // The grown eye opens too, by half as much again at most, in a dim room
  // by day: at noon the east rooms have only the sky at their glass, and a
  // ground-floor corridor never has more than its globes.
  const target = Math.min(height < 0.1 ? 3.6 - 2.1 * night : 1 + 0.5 * indoors * (1 - night), Math.max(1, wanted));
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
    if (d > 7.94) share = halls[b].on ? 1 - 0.3 * day : 0;
    else {
      const row = rows[b + 8 * Math.min(3, Math.max(0, floors.findLastIndex((base) => base <= p.y + 0.02)))];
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
// Shadow of a ceiling lamp from its baked tile. Every tile is the view
// straight down from its lamp through a 120 degree lens, so one matrix
// serves them all. Two bilinear comparisons in a fixed pattern give a
// soft edge that stays put on the surface when the eye moves.
//
// The lens sees a wall under it edge on: one texel of the tile runs a
// long way down the wall, and a point compared with the far end of its
// texel finds itself in its own shadow. That showed as a stipple of dots
// all over a lamp-lit wall. The tile is even in the tangent of the angle
// off the vertical, 2 tan 60 / size to a texel, so the comparison stays
// clear when the point is lifted off the surface by two texels' width at
// its drop below the lamp, times how upright the surface stands.
export const lampShadowing = `
uniform highp sampler2DShadow lampShade;
uniform mat4 lampView;
uniform vec4 lampAtlas;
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
float lampShadow(vec3 p,vec3 n,vec3 L,float tile){
 vec3 v=p-L;
 float dist=length(v);
 float upright=sqrt(max(0.,1.-n.y*n.y));
 float lift=max(.006+.024*dist,.004+6.93/lampAtlas.z*max(0.,-v.y)*upright);
 vec3 q=v+n*lift-v*((.012+.012*dist)/dist);
 vec4 c=lampView*vec4(q,1.);
 if(c.w<.05)return 1.;
 vec3 s=c.xyz/c.w;
 float rim=max(abs(s.x),abs(s.y));
 if(rim>.99)return 1.;
 float size=lampAtlas.z;
 vec2 uv=clamp(s.xy*.5+.5,1.5/size,1.-1.5/size);
 vec2 grid=lampAtlas.xy;
 vec2 at=(vec2(mod(tile,grid.x),floor(tile/grid.x))+uv)/grid;
 vec2 texel=1./(grid*size);
 float ref=s.z*.5+.5;
 float lit=texture(lampShade,vec3(at+vec2(-.55,-.3)*texel,ref))+texture(lampShade,vec3(at+vec2(.55,.3)*texel,ref));
 return mix(lit*.5,1.,smoothstep(.9,.99,rim));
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
  quiet=room.w;
  // A wall belongs to the space it faces: the hall side of the partition
  // takes the hall's globes, the room side the room's lamps.
  vec3 faced=P+n*.12;
  float hall=smoothstep(7.76,8.19,max(-faced.x-4.,faced.x-15.35));
  float roomLamp=0.,hallLamp=0.,bounce=0.;
  // Things stand in their own shade (underThings, above).
  float roofed=hall<.99&&P.y<13.4?underThings(P,n,deck*upstairs,row)*(1.-hall)*inside:0.;
  // The boards themselves, and a rug on them, ask what is low over them.
  vec2 lowMid=hall<.99&&n.y>.5&&abs(P.y-deck*upstairs-.005)<.027?underFloor(P,row)*(1.-hall)*inside:vec2(0.);
  if(hall<1.){
   for(int j=0;j<8;j++){
    vec4 light=texelFetch(lamps,ivec2(j,row),0);
    if(light.w<.01)break;
    vec3 v=light.xyz-P;
    float l2=dot(v,v);
    vec3 L=v*inversesqrt(l2+.0001);
    float lambert=.02+.98*max(0.,dot(L,n));
    // A ceiling lamp throws its pool down and a little light up onto the
    // ceiling round it. A table lamp's shade sends most of it down and out.
    float cone=smoothstep(.4,.97,L.y);
    float beam=light.w>1.?.05+.95*cone*cone+.14*smoothstep(.3,.98,-L.y):.22+.78*smoothstep(-.4,.6,L.y);
    float tile=texelFetch(lamps,ivec2(9+j,row),0).x;
    float e=light.w*lambert*beam/((light.w>1.?.2:.38)+l2);
    // A shadow is only looked up where it would show.
    if(tile>-.5&&e>.004)e*=lampShadow(P,n,light.xyz,tile);
    roomLamp+=e;
    // The pool a ceiling lamp lays on the floor is the room's second lamp:
    // it lights the foot of the walls near it more than their tops, the
    // ceiling over it and the underside of a table. Without it every wall
    // of a flat stood in one even fill from skirting to cornice.
    if(light.w>1.&&upstairs>.5){
     vec3 pool=vec3(light.x,deck+.02,light.z)-P;
     float p2=dot(pool,pool);
     bounce+=light.w*max(0.,dot(pool,n))*inversesqrt(p2+.0001)/(1.+p2);
    }
   }
  }
  if(hall>0.){
   // Every globe in the stair hall is its own source, so there is a pool
   // under each one and gloom between. Globes of the storeys above and
   // below reach down and up the well.
   for(int k=-1;k<2;k++){
    int r=row+8*k;
    if(r<0||r>31)continue;
    // Only the well lets another storey's globes through; the landings'
    // slabs stop the rest. At full strength from three storeys at once
    // they washed every hall wall evenly.
    float through=k==0?1.:.3;
    float hallTile=texelFetch(lamps,ivec2(8,r),0).z;
    for(int j=17;j<21;j++){
     vec4 light=texelFetch(lamps,ivec2(j,r),0);
     if(light.w<.01)break;
     vec3 v=light.xyz-P;
     float l2=dot(v,v);
     vec3 L=v*inversesqrt(l2+.0001);
     float e=light.w*(.03+.97*max(0.,dot(L,n)))*(.55+.45*smoothstep(-.2,.6,L.y))/(.12+l2);
     // (the first globe of the storey above has a shadow tile that looks
     // down the well: there the tile decides, not the rule of thumb)
     float pass=through;
     if(j==17&&hallTile>-.5&&e>.004){e*=.18+.82*lampShadow(P,n,light.xyz,hallTile);if(k==1)pass=1.;}
     hallLamp+=e*pass;
    }
   }
   // The freight lift's bare bulbs: strong close to, gone within a few
   // metres, so the car is the brightest place in the hall.
   for(int j=21;j<23;j++){
    vec4 light=texelFetch(lamps,ivec2(j,row),0);
    if(light.w<.01)continue;
    vec3 v=light.xyz-P;
    float l2=dot(v,v);
    vec3 L=v*inversesqrt(l2+.0001);
    hallLamp+=light.w*(.015+.985*max(0.,dot(L,n)))*(1.-smoothstep(2.2,4.6,sqrt(l2)))/(.05+l2);
   }
  }
  // A wall a hand's width from a globe takes forty times the light of the
  // wall across the hall and burnt to a cream blank two metres wide, more
  // so after dark when the lamps are turned up for the eye. The eye and a
  // negative both ease the top off.
  hallLamp/=1.+.7*hallLamp;
  lamp=mix(roomLamp,hallLamp,hall)*inside;
  vec3 tungsten=upstairs>.5?vec3(1.,.708,.452):
    shop==7||shop==1?vec3(.971,.869,.685):shop==5?vec3(.976,.485,.259):
    shop==3?vec3(1.,.573,.321):vec3(1.,.705,.425);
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
  // A stair hall's globes burn the same all day: only rooms turn up after dark.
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
  float fill=mix(room.y,.1*room.x,hall);
  roomFill=fill;
  // Upstairs the even share is cut and the pools' own return put in its
  // place, so the same light now has a near and a far.
  float even=upstairs>.5?mix(.55,1.,hall):1.;
  amb+=(fill*even*(.78+.22*(1.-up))+.2*bounce*(1.-hall))*tungsten*lampGain*inside;
  float pane=abs(mod(localZ,2.5)-1.25);
  float lit=exp(-max(0.,depth)*.43)*mix(1.,.49+.51*exp(-2.*pane*pane),upstairs);
  float blind=shop==5&&upstairs<.5?.44:1.;
  vec2 lean=slope(P);
  vec3 incoming=normalize(vec3(-1.,lean.y,-lean.x));
  float incidence=max(0.,dot(face,incoming));
  float aperture=openPane(P,n,incidence,depth);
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
  // With its lamps out a room is not black to an eye that has been in it a
  // minute: the sky's glow comes in at the glass and the eye opens to it,
  // enough to show the shapes of things from the floor up.
  float adapted=night*(1.-smoothstep(0.,.02,room.y))*(1.-hall);
  // What stands between this point and the glass keeps some of it off
  // (skyHidden); under a table or a bed the boards are already in shade.
  float skyShade=hall<.99&&P.y<13.4&&day*lit*windowGain>.02?skyHidden(P,n,deck*upstairs,row)*(1.-hall)*(1.-.6*max(lowMid.x,lowMid.y)):0.;
  amb+=day*vec3(.673,.726,.894)*lit*seen*windowGain*(1.+3.*adapted)*(1.-.7*skyShade);
  amb+=day*vec3(.035,.042,.06)*adapted*exp(-.1*max(0.,depth))*(.6+.4*up);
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
  amb+=day*vec3(.29,.32,.4)*dayFill*exp(-.17*max(0.,depth))*(.72+.28*up);
  // The sunlit patch on the floor lights the ceiling over it and the walls
  // beside it. Its strength is the sun at the glass of this storey.
  float sunlitFloor=.2;
  if(sunward){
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
  if(abs(n.y)<.5)ao=mix(ao,1.,.85*hall*inside);
  ao*=1.-max(.62*roofed,max(.88*lowMid.x,.5*lowMid.y));
  ao*=1.-inside*(.31*exp(-edge*4.)*a.y+.235*(1.-.7*hall)*(1.-a.y)*exp(-min(abs(height),abs(height-3.))*3.));
  if(row==7){
    // The shop's picture rail and lit fabric in the glazed showcase.
    vec3 rail=vec3(17.48,3.37,-21.05)-P;
    float edge=dot(rail.yz,rail.yz)+.046*rail.x*rail.x;
    amb+=vec3(.988,.591,.296)*.997*max(.076,dot(n,normalize(rail)))/(.616+edge);
    vec3 run=vec3(17.141,1.179,clamp(P.z,-17.152,-14.956))-P;
    float along=dot(run,run);
    amb+=vec3(.935,.526,.227)*.247*max(.062,dot(n,normalize(run)))/(.094+along);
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
