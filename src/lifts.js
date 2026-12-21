// Freight lifts. Each house has one in the bay off its stair hall: a
// plank- or cage-floored car on guide rails, a counterweight passing the
// other way in the back of the shaft, a pit with buffers under the
// ground landing and the hoist machine in a penthouse on the roof. The
// eight were put in between 1897 and 1926 by whoever needed to move
// goods upstairs, and they differ the way such things do: the old ones
// are worked by a hand rope that runs through the car (the shipper rope),
// the later ones by a car switch or by buttons.
//
// Everything here is built in the frame of the stair hall (x across the
// lot, z = -depth). One table, `machines`, says where each shaft stands
// and what is in it; the bay comes from the stair survey in geography.js.
import * as T from 'three';
import { add, box, wall, plane, line, pole, ball, ring, solid, group, point, animateParts, lettering, eye } from './render.js';
import { iron, brass } from './block.js';
import * as geo from './geography.js';
import { touch, touchBox } from './touch.js';
import { worked, swing } from './works.js';
import { ridingLamp } from './illumination.js';
import { lens } from './lens.js';
import { hand, write } from './handwriting.js';

const { floors, plans } = geo;
const stops = floors.slice(0, 4),
  storey = ['1st floor', '2nd floor', '3rd floor', '4th floor'];
export const pitFloor = -1.05;
const oak = 0x9a7650;
const hidden = 1e9,
  front = 0.1, // the shaft wall the gates hang on
  gateGap = 0.095, // a gate stands this far off its sill
  gateHigh = 0.9, // landing gates are waist high and rise to the header
  header = 2.12,
  carHigh = 2.45; // platform to the top of the crosshead

// When each was put in, by whom, how it is worked and how fast it runs
// (m/s). 'cage' cars are wire mesh in angle frames; 'wood' cars are
// boarded to the rail and open above; 'steel' is sheet below and mesh above.
const machines = [
  { year: 1903, control: 'rope', maker: 'OTIS BROTHERS & CO.', city: 'NEW YORK', lbs: 1500, car: 'wood', speed: 1.28, paint: 0x3f4b3c, firm: "O'SHEA DRY GOODS" },
  { year: 1921, control: 'rope', maker: 'A. B. SEE ELEVATOR CO.', city: 'NEW YORK', lbs: 2500, car: 'cage', speed: 1.42, paint: 0x5d4a33, firm: 'RUGGIERO BAKERY' },
  { year: 1912, control: 'switch', maker: 'GURNEY ELEVATOR CO.', city: 'NEW YORK', lbs: 2000, car: 'cage', speed: 1.49, paint: 0x2f4a44, firm: 'H. LUTZ, GROCER' },
  { year: 1899, control: 'rope', maker: 'SPRAGUE ELECTRIC ELEVATOR CO.', city: 'NEW YORK', lbs: 1500, car: 'wood', speed: 1.22, paint: 0x5a2f27, firm: 'FERRARA' },
  { year: 1897, control: 'rope', maker: 'OTIS BROTHERS & CO.', city: 'NEW YORK', lbs: 1200, car: 'wood', speed: 1.22, paint: 0x31383a, firm: 'J. HALPERN, TOBACCO' },
  { year: 1924, control: 'switch', maker: 'A. B. SEE ELEVATOR CO.', city: 'NEW YORK', lbs: 2500, car: 'cage', speed: 1.55, paint: 0x3b2a2e, firm: 'MERCIER' },
  { year: 1926, control: 'buttons', maker: 'OTIS ELEVATOR COMPANY', city: 'NEW YORK', lbs: 3000, car: 'steel', speed: 1.69, paint: 0x47504a, firm: 'ORIEL HOLDING CORP.' },
  { year: 1906, control: 'buttons', maker: 'WARNER ELEVATOR MFG. CO.', city: 'CINCINNATI', lbs: 2000, car: 'cage', speed: 1.62, paint: 0x2c3c4c, firm: 'AUERBACH', converted: 1958 },
];
// How each looks from the hall, so that nobody takes one house's for
// another's. gate: 'slat' rising oak slats, 'scissor' a folding lattice,
// 'mesh' wire in an angle frame, 'panel' a solid lower panel with a light
// of wired glass, 'bipart' two wooden halves, one up and one down, with a
// canvas strap. Half gates ('slat', 'mesh', 'panel') stand in a mesh
// enclosure above the header. paint: the iron's colour. clad: how the
// hall side of the shaft is finished. notice: where the capacity is
// shown ('lintel' painted over the opening, 'sill' cast in the sill plate,
// 'card' in a brass frame on the jamb). car: 'wood' boarded with a steel
// kick band, 'tin' boarded with a pressed-tin back, 'cage', 'steel'.
const looks = [
  { gate: 'slat', paint: 0x2f4a36, clad: 'brick', notice: 'lintel', car: 'wood', boards: 0xa07c52, bulb: 3.24 },
  { gate: 'scissor', paint: 0x171513, clad: 'glazed', notice: 'card', car: 'cage', boards: 0x7e6248, bulb: 2.88 },
  { gate: 'mesh', paint: 0x6c2c1e, clad: 'panels', notice: 'sill', car: 'tin', boards: 0x8a6a48, bulb: 3.00 },
  { gate: 'bipart', paint: 0xc4b27a, clad: 'plaster', notice: 'lintel', car: 'wood', boards: 0xb08e62, bulb: 3.12 },
  { gate: 'panel', paint: 0x45261b, clad: 'brick', notice: 'card', car: 'wood', boards: 0x6e4e34, bulb: 2.76 },
  { gate: 'scissor', paint: 0x8c6c34, clad: 'panels', notice: 'sill', car: 'cage', boards: 0x806650, bulb: 3.00 },
  { gate: 'panel', paint: 0x223650, clad: 'glazed', notice: 'lintel', car: 'steel', boards: 0x6d6a62, bulb: 3.24 },
  { gate: 'mesh', paint: 0x9c9c94, clad: 'plaster', notice: 'card', car: 'cage', boards: 0x7a6048, bulb: 3.12 },
];
// What each house's lift is doing when the visitor comes in. 44: the
// cellar hand truck stands in the car (Ruth on the 2nd floor wants it
// back by Friday). 45: the gate is propped open with a crate. 48: the car
// is up at the 4th floor and is sent down as the visitor comes into the
// hall. 49: the mechanic left the machine-room key on a nail in the pit.
const stories = { 0: 'truck', 1: 'propped', 4: 'busy', 5: 'key' };
const halfGate = (g) => g === 'slat' || g === 'mesh' || g === 'panel';
// The shaft in each hall, [v0, v1, depth0, depth1] with v = u * dir along
// the stair. A return stair leaves the bay beyond its half landing; a
// straight one leaves the bay the stair survey names.
export function bayOf(id) {
  const p = plans[id];
  if (p.turn) return [p.end + 1.19 + 0.048, 4.86, p.divide, 10.92];
  return geo.liftBay?.[id] ?? null;
}
export const lifts = [];
// A world rectangle [x0, x1, z0, z1] from two corners in the current frame.
function rect(xa, xb, za, zb) {
  const a = point(xa, 0, za),
    b = point(xb, 0, zb);
  return [Math.min(a.x, b.x), Math.max(a.x, b.x), Math.min(a.z, b.z), Math.max(a.z, b.z)];
}
const inside = (r, x, z, m = 0) => r && x >= r[0] - m && x <= r[1] + m && z >= r[2] - m && z <= r[3] + m;
const ease = (s) => s * s * (3 - 2 * s);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const look = new T.Vector3();
const lookingUp = () => eye.getWorldDirection(look).y > 0.05;

// ---- Paper and plates -------------------------------------------------
const lettered = new Set();
function sheet(name, w, h, paper, ink, paint, pixels) {
  if (!lettered.has(name)) {
    lettered.add(name);
    lettering(name, w, h, paper, ink, paint, pixels);
  }
  return name;
}
function centred(c, text, x, y, px, font = 'Georgia', weight = 'bold') {
  c.font = weight + ' ' + px + 'px ' + font;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(text, x, y);
}
// The maker's plate, cast and painted, screwed to the car.
function makerPlate(id) {
  const k = machines[id];
  return sheet('lift-plate' + id, 300, 150, '#1d1b17', '#e8d6a8', (c, w, h) => {
    c.lineWidth = 4;
    c.strokeRect(6, 6, w - 12, h - 12);
    centred(c, k.maker, w / 2, 30, 19);
    centred(c, k.city, w / 2, 52, 13);
    centred(c, 'CAPACITY ' + k.lbs.toLocaleString('en-US') + ' LBS.', w / 2, 82, 22);
    centred(c, 'FREIGHT — NO PASSENGERS', w / 2, 108, 14);
    centred(c, 'No. ' + (10417 + id * 2731 + (k.year % 100) * 7) + '  ·  ' + k.year, w / 2, 130, 12, 'Georgia', '');
  });
}
// The city's certificate, in a frame on the car wall.
const inspectors = ['R. Okafor', 'T. Brennan', 'M. Szabo', 'D. Ferreira'];
function certificate(id) {
  const k = machines[id];
  return sheet('lift-cert' + id, 220, 300, '#ece2c8', '#262634', (c, w, h) => {
    centred(c, 'THE CITY OF NEW YORK', w / 2, 18, 11);
    centred(c, 'DEPARTMENT OF BUILDINGS', w / 2, 32, 10);
    centred(c, 'ELEVATORS AND ESCALATORS', w / 2, 45, 8, 'Georgia', '');
    centred(c, 'CERTIFICATE OF INSPECTION', w / 2, 66, 12);
    c.fillRect(20, 76, w - 40, 1);
    c.lineWidth = 1.5;
    c.strokeRect(5, 5, w - 10, h - 10);
    c.font = '9px Georgia';
    c.textAlign = 'left';
    const lines = [
      ['Device', '1F' + (2203 + id * 517)],
      ['Type', 'FREIGHT'],
      ['Address', 44 + id + ' HUDSON STREET'],
      ['Borough', 'MANHATTAN'],
      ['Capacity', k.lbs + ' lbs.'],
      ['Speed', Math.round(k.speed * 118) + ' ft./min.'],
      ['Landings', '4'],
      ['Inspected', ''],
      ['Inspector', ''],
    ];
    lines.forEach(([a, b], n) => {
      c.fillText(a, 22, 96 + n * 19);
      c.fillText(b, 92, 96 + n * 19);
    });
    const who = inspectors[id % 4];
    c.font = hand('elevator inspector ' + who, 15, 'pen');
    c.fillText(['03/11/2026', '09/22/2025', '06/04/2026', '11/30/2025'][id % 4], 92, 96 + 7 * 19);
    c.fillText(who, 92, 96 + 8 * 19);
    c.font = hand('elevator inspector ' + who, 11, 'pen');
    c.fillText('#' + (300 + id * 41), 170, 96 + 8 * 19 + 12);
    centred(c, 'TO BE POSTED IN THE CAR', w / 2, h - 16, 8);
  }, 20000);
}
// The plate on every landing gate. The law wants it there.
function gatePlate() {
  return sheet('lift-gateplate', 240, 64, '#c9b98f', '#6b1d17', (c, w, h) => {
    centred(c, 'DANGER', w / 2, 20, 22);
    centred(c, 'KEEP THIS GATE CLOSED', w / 2, 46, 15);
  });
}
// How the hand rope is worked, enamelled on the car crosshead post.
function ropePlate() {
  return sheet('lift-ropeplate', 240, 80, '#f0e6cc', '#1b1a1d', (c, w, h) => {
    centred(c, 'PULL ROPE DOWN TO GO UP', w / 2, 24, 16);
    centred(c, 'PULL ROPE UP TO GO DOWN', w / 2, 52, 16);
  });
}
// A dial over the landing gate, read from the hall.
function dialFace(id) {
  const k = machines[id];
  return sheet('lift-dial' + (k.year < 1920 ? 'a' : 'b'), 200, 120, '#e9dfc6', '#1a1918', (c, w, h) => {
    c.lineWidth = 3;
    c.beginPath();
    c.arc(w / 2, h - 12, 84, Math.PI * 1.08, Math.PI * 1.92);
    c.stroke();
    ['1', '2', '3', '4'].forEach((n, i) => {
      const a = Math.PI * (1.15 + i * 0.233);
      centred(c, n, w / 2 + Math.cos(a) * 68, h - 12 + Math.sin(a) * 68, 20);
    });
    if (k.year >= 1920) centred(c, k.maker.split(' ')[0], w / 2, h - 34, 11, 'Georgia', '');
  });
}
// What the porters chalk on the shaft wall at each landing, seen from a
// moving car: the floor, a tally of loads and whose they were.
const tallies = [
  ['O’Shea', 'Kerry', 'Side B'],
  ['Ruggiero', 'flour', 'Tiny Town'],
  ['Lutz', 'Di Salvo', 'mkt'],
  ['Ferrara', 'Luca', 'ovens'],
  ['coffee', 'Halpern', 'sacks'],
  ['ice', 'Mercier', 'Owl'],
  ['Lenox', 'stock', 'books'],
  ['Auerbach', 'cases', 'B&B'],
];
function chalk(id, j) {
  return sheet('lift-chalk' + id + j, 260, 200, null, '#e9e6dc', (c, w, h) => {
    c.font = hand('porter ' + tallies[id][j % 3], 120, 'chalk');
    c.textAlign = 'left';
    c.textBaseline = 'alphabetic';
    c.fillText(String(j + 1), 14, 120);
    c.font = hand('porter ' + tallies[id][(j + 1) % 3], 28, 'chalk');
    const n = 3 + ((id * 7 + j * 5) % 11);
    let x = 100;
    for (let g = 0; g < n; g += 5) {
      const m = Math.min(5, n - g);
      c.fillText(m === 5 ? '||||' : '|'.repeat(m), x, 60 + (g / 5) * 34);
      if (m === 5) c.fillRect(x - 4, 50 + (g / 5) * 34, 52, 3);
    }
    c.fillText(tallies[id][j % 3], 100, 182);
    if ((id + j) % 3 === 0) c.fillText(['10/2', '9/27', '10/14', '10/21'][j], 190, 140);
  }, 12000);
}
// The cage cars are woven wire in angle frames. One sheet serves them all.
function wireMesh() {
  return sheet('lift-mesh', 1, 1.5, null, '#ffffff', (c, w, h) => {
    c.lineWidth = 0.0045;
    const n = 26;
    for (let k = -n; k <= 2 * n; k++) {
      const x = k / n;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + h * 0.66, h);
      c.moveTo(x, 0);
      c.lineTo(x - h * 0.66, h);
      c.stroke();
    }
  }, 300000);
}

// ---- The shaft ---------------------------------------------------------
// Call once for each house, in the stair hall's frame at ground level.
export function freightLift(id) {
  const bay = bayOf(id);
  if (!bay) return;
  const p = plans[id],
    [v0, v1, d0, d1] = bay;
  const L = {
    id,
    k: machines[id],
    look: looks[id],
    dir: p.dir,
    W: v1 - v0,
    D: d1 - d0,
    y: 0,
    v: 0,
    at: 0,
    goal: 0,
    from: 0,
    phase: 'idle',
    gate: 0,
    gateGoal: 0,
    timer: 0,
    lever: 1,
    thrown: 0,
    passed: 0,
    audio: null,
    notify: null,
    mechs: [],
    follow: [],
  };
  L.story = stories[id];
  group((p.dir * (v0 + v1)) / 2, 0, -(d0 + d1) / 2, 0, () => build(L));
  if (L.story === 'busy') {
    L.y = stops[3];
    L.at = 3;
  } else if (L.story === 'propped') L.gate = L.gateGoal = 1;
  lifts.push(L);
  return L;
}
function moving(L, x, y, z, pose, build) {
  const m = animateParts(x, y, z, pose, build, 40);
  L.mechs.push(m);
  return m;
}
function wake(L) {
  for (const m of L.mechs) m.asleep = false;
}
const settled = (L) => L.phase === 'idle' && L.gate === L.gateGoal;
// Counterweight: as the car rises it falls, the same distance.
const weightBase = (L, y) => L.weightTop - y;

function build(L) {
  const { W, D, k, id } = L,
    s = L.dir; // the party wall is on this side of the shaft
  const half = W / 2,
    zi = D / 2 - front, // inner face of the gate wall
    cx = half - 0.145, // half width of the platform
    zf = zi - 0.02,
    zr = -D / 2 + 0.31,
    zc = (zf + zr) / 2,
    dc = zf - zr;
  Object.assign(L, { half, zi, cx, zf, zr, zc, dc, skip: [] });
  L.doorway = point(0, 0, D / 2 + 0.4);
  L.speaker = point(0, 0, zc).toArray();
  // The shipper rope runs through the car at the back corner on the
  // party-wall side, past the counterweight's run; the gate folds the
  // other way. The weight rides at the back, toward the party wall.
  L.ropeX = s * (cx - 0.08);
  L.ropeZ = zr + 0.075;
  L.wx = s * (half - 0.4);
  L.zw = -D / 2 + 0.13;
  L.shaft = rect(-half, half, -D / 2, zi);
  L.platform = rect(-cx, cx, zr, zi);
  L.guard = rect(L.wx - 0.38, L.wx + 0.38, -D / 2, zr - 0.01);
  L.room = rect(-half, half, -D / 2, D / 2 + 0.12);
  const steel = 0x3a3936;
  const top = floors[4] - 0.2; // underside of the machine floor
  L.top = top;
  L.weightTop = pitFloor + 0.65 + stops[3]; // the weight's foot with the car at the bottom
  // Rails and brackets, pit to overhead: two for the car on the side
  // walls, two for the weight on the back wall. Grease in a dark seam.
  const span = top - pitFloor;
  for (const side of [-1, 1]) {
    const x = side * (half - 0.045);
    box(x, pitFloor + span / 2, zc, 0.016, span, 0.012, 0x22211f, 'white', 0, 0, 0, 'metal');
    box(side * (half - 0.008), pitFloor + span / 2, zc, 0.012, span, 0.09, steel, 'white', 0, 0, 0, 'metal');
    box(x - side * 0.009, pitFloor + span / 2, zc, 0.003, span, 0.006, 0x16130f, 'white', 0, 0, 0, 'metal');
    for (let y = pitFloor + 0.6; y < top; y += 1.52) {
      box(side * (half - 0.03), y, zc, 0.05, 0.11, 0.17, steel, 'white', 0, 0, 0, 'metal');
      for (const dz of [-0.06, 0.06]) ball(side * (half - 0.052), y, zc + dz, 0.014, 0.01, 0.014, 0x27251f, 'white', 'metal');
    }
    const wx = L.wx + side * 0.34;
    box(wx, pitFloor + span / 2, -D / 2 + 0.075, 0.01, span, 0.04, steel, 'white', 0, 0, 0, 'metal');
    box(wx, pitFloor + span / 2, -D / 2 + 0.03, 0.06, span, 0.01, steel, 'white', 0, 0, 0, 'metal');
  }
  // The shaft is lined in brick where the house wall is plaster.
  const lining = (x, z, w, d) => box(x, pitFloor + (top - pitFloor) / 2, z, w, top - pitFloor, d, 0x7d5a46, 'brick');
  lining(-s * (half - 0.006), 0, 0.012, D);
  lining(0, -D / 2 + 0.006, W, 0.012);
  // The gate wall between the landings, and the pit's own walls.
  const opening = W - 0.26;
  L.opening = opening;
  for (const [j, level] of stops.entries()) {
    const next = j < 3 ? stops[j + 1] : floors[4];
    const above = next - (level + header);
    frontWall(L, j, level, above);
    landing(L, j, level, opening);
  }
  sideSkin(L, top);
  box(0, pitFloor / 2 - 0.05, D / 2 - front / 2, W, -pitFloor - 0.1, front, 0x6c6a64, 'stone');
  box(s * (half - 0.006), pitFloor / 2, 0, 0.012, -pitFloor, D, 0x6c6a64, 'stone');
  // The pit: a concrete floor a metre below the ground landing.
  box(0, pitFloor - 0.06, 0, W, 0.12, D, 0x7b7970, 'stone');
  pitContents(L);
  overhead(L);
  car(L);
  weight(L);
  ropes(L);
  shaftRope(L);
}

// ---- The hall side of the shaft -----------------------------------------
// Each house finished the shaft as it finished its hall: common brick with a
// soldier course over each opening, white glazed brick to the shoulder,
// pressed-steel sheets on rivets, or plaster with a steel angle at the arris.
const mortar = 0xa39a8c;
function cladBox(L, x, y, z, w, h, d, from) {
  // from: height of the box's foot above its landing, for the glazed dado.
  const c = L.look.clad;
  if (c === 'brick') return box(x, y, z, w, h, d, 0x8e5642, 'fieldRed');
  if (c === 'plaster') return box(x, y, z, w, h, d, 0xcfc4ae, 'limewash');
  if (c === 'panels') return box(x, y, z, w, h, d, 0x4b4f49, 'white', 0, 0, 0, 'metal');
  // Glazed white brick to 1.5 m, common brick above.
  const dado = 1.5 - from;
  if (dado <= 0) return box(x, y, z, w, h, d, 0x8e5642, 'fieldRed');
  if (dado >= h) return box(x, y, z, w, h, d, 0xe9e4d6, 'lime');
  const y0 = y - h / 2;
  box(x, y0 + dado / 2, z, w, dado, d, 0xe9e4d6, 'lime');
  box(x, y0 + dado + (h - dado) / 2, z, w, h - dado, d, 0x8e5642, 'fieldRed');
}
function frontWall(L, j, level, above) {
  const { W, D, look } = L,
    z = D / 2 - front / 2,
    y0 = level + header;
  if (halfGate(look.gate) && j > 0) {
    // A half gate stands in a wire enclosure: mesh in an angle frame from
    // the header to the floor above, so the shaft reads as a cage.
    plane(0, y0 + above / 2, D / 2 - 0.03, W - 0.04, above - 0.04, 0x262624, wireMesh(), 0, 0, 0, 'metal');
    for (const y of [y0 + 0.02, y0 + above - 0.02]) box(0, y, D / 2 - 0.03, W, 0.04, 0.04, look.paint, 'white', 0, 0, 0, 'metal');
    for (const x of [-W / 2 + 0.02, 0, W / 2 - 0.02]) box(x, y0 + above / 2, D / 2 - 0.03, 0.04, above, 0.04, look.paint, 'white', 0, 0, 0, 'metal');
    return;
  }
  cladBox(L, 0, y0 + above / 2, z, W, above, front, header);
  if (look.clad === 'brick') {
    // The soldier course: bricks on end over the opening.
    const n = Math.round(L.opening / 0.095);
    box(0, y0 + 0.11, D / 2 + 0.004, L.opening + 0.2, 0.22, 0.008, 0x8a4c3a, 'white');
    for (let i = 0; i <= n; i++) box(-L.opening / 2 - 0.1 + ((L.opening + 0.2) * i) / n, y0 + 0.11, D / 2 + 0.009, 0.008, 0.22, 0.004, mortar, 'white');
    box(0, y0 + 0.223, D / 2 + 0.009, L.opening + 0.2, 0.008, 0.004, mortar, 'white');
  } else if (look.clad === 'panels') panelSeams(L, 0, y0, above, W, D / 2 + 0.002, 0);
}
// Seams and rivets on pressed-steel sheets, on a face at z (or at x when
// ry is set), from y0 up through h.
function panelSeams(L, c, y0, h, w, at, side) {
  const put = (u, y, sw, sh) => (side ? box(at, y, c + u, 0.006, sh, sw, 0x3c3f3a, 'white', 0, 0, 0, 'metal') : box(c + u, y, at, sw, sh, 0.006, 0x3c3f3a, 'white', 0, 0, 0, 'metal'));
  const rivet = (u, y) => (side ? ball(at, y, c + u, 0.007, 0.012, 0.012, 0x2f322e, 'white', 'metal') : ball(c + u, y, at, 0.012, 0.012, 0.007, 0x2f322e, 'white', 'metal'));
  const cols = Math.max(1, Math.round(w / 0.62));
  for (let i = 0; i <= cols; i++) {
    const u = -w / 2 + (w * i) / cols;
    put(u, y0 + h / 2, 0.03, h);
    for (let y = y0 + 0.51; y < y0 + h - 0.03; y += 0.15) rivet(u, y);
  }
  for (let y = y0 + 0.9; y < y0 + h - 0.1; y += 0.9) put(0, y, w, 0.03);
}
// The face of the shaft toward the stair, where the bay is open to it.
function sideSkin(L, top) {
  const { D, look } = L,
    s = L.dir,
    x = -s * (L.half + 0.007);
  for (const [j, level] of stops.entries()) {
    const next = j < 3 ? stops[j + 1] : top;
    cladBox(L, x, (level + next) / 2, 0, 0.012, next - level, D, 0);
    if (look.clad === 'panels') panelSeams(L, 0, level, next - level, D, x - s * 0.008, 1);
  }
  if (look.clad === 'plaster' || look.clad === 'panels')
    // A steel angle on the arris, pit to machine floor.
    for (const z of [D / 2]) {
      box(x - s * 0.012, (pitFloor + top) / 2, z - 0.02, 0.012, top - pitFloor, 0.06, look.paint, 'white', 0, 0, 0, 'metal');
      box(x + s * 0.01, (pitFloor + top) / 2, z + 0.006, 0.05, top - pitFloor, 0.012, look.paint, 'white', 0, 0, 0, 'metal');
    }
}

// ---- A landing ---------------------------------------------------------
function landing(L, j, level, opening) {
  const { D, half, k, id } = L,
    s = L.dir;
  const zg = D / 2 + 0.035,
    wood = k.year < 1915,
    look = L.look,
    g = look.gate,
    full = !halfGate(g),
    gh = full ? 1.86 : gateHigh,
    caged = !full && j > 0;
  const jamb = half - opening / 2;
  // Jambs, header and the steel sill, worn bright where the trucks cross.
  const guide = Math.min(3.02, (j < 3 ? stops[j + 1] : floors[4]) - level - 0.17);
  for (const side of [-1, 1]) {
    const x = side * (half - jamb / 2);
    solid(x, level + header / 2, D / 2 - front / 2, jamb, header, front);
    if (caged) {
      // In a wire enclosure the jambs are steel angles with mesh between.
      box(x, level + header / 2, D / 2 - 0.03, jamb, header, 0.04, look.paint, 'white', 0, 0, 0, 'metal');
    } else cladBox(L, x, level + header / 2, D / 2 - front / 2, jamb, header, front, 0);
    if (g !== 'scissor') box(side * (opening / 2 + 0.03), level + guide / 2, zg, 0.035, guide, 0.05, look.paint, 'white', 0, 0, 0, 'metal');
  }
  box(0, level + header + 0.03, D / 2 + 0.004, opening + 0.02, 0.06, 0.012, caged ? look.paint : 0x4b4239, caged ? 'white' : 'wood', 0, 0, 0, caged ? 'metal' : 'lit');
  box(0, level - 0.004, D / 2 - front / 2, opening, 0.012, front, 0x5d5a55, 'white', 0, 0, 0, 'metal');
  box(0, level + 0.0025, D / 2 - front / 2, opening * 0.55, 0.002, front * 0.8, 0x8c8a84, 'white', 0, 0, 0, 'metal');
  notice(L, j, level, opening, zg);
  // Chalk on the inside of the gate wall, for the car going past.
  plane(-s * (opening / 2 - 0.35), level + header + 0.55, D / 2 - front - 0.002, 0.52, 0.4, 0xffffff, chalk(id, j), Math.PI, 0, 0, 'lit');
  const shutSolid = solid(0, level + gateGap + gh / 2, zg, opening, gh, 0.05);
  L.follow.push({ kind: 'landing', j, b: shutSolid, min: shutSolid.min.y });
  const opened = () => (L.at === j && L.phase === 'idle' ? ease(L.gate) : 0);
  const y0 = level + gateGap;
  const plate = (z) => plane(-s * (opening / 2 - 0.2), y0 + Math.min(gh, 0.9) / 2 + 0.12, z + 0.024, 0.2, 0.053, 0xffffff, gatePlate(), 0, 0, 0, 'sign');
  if (g === 'scissor') {
    // A folding lattice that closes up toward the jamb like a hand of cards.
    const fold = -s * (opening / 2 - 0.02);
    box(0, y0 + gh + 0.03, zg, opening + 0.06, 0.05, 0.06, look.paint, 'white', 0, 0, 0, 'metal');
    moving(
      L,
      fold,
      level,
      zg,
      (m) => {
        m.makeScale(1 - 0.85 * opened(), 1, 1);
        return settled(L);
      },
      () => {
        const n = Math.max(7, Math.round(opening / 0.15) + 1),
          bay = (opening - 0.04) / (n - 1),
          x0 = -opening / 2 + 0.02;
        for (let i = 0; i < n; i++) box(x0 + bay * i, y0 + gh / 2, zg, i === n - 1 ? 0.035 : 0.02, gh, 0.014, look.paint, 'white', 0, 0, 0, 'metal');
        for (let i = 0; i < n - 1; i++) {
          const x = x0 + bay * i;
          for (const [a, b] of [[y0 + 0.08, y0 + gh / 2], [y0 + gh / 2, y0 + gh - 0.08]]) {
            line(x, a, zg + 0.012, x + bay, b, zg + 0.012, 0.006, look.paint, 'box', 'white', 'metal');
            line(x + bay, a, zg - 0.012, x, b, zg - 0.012, 0.006, look.paint, 'box', 'white', 'metal');
          }
        }
        for (const y of [y0 + 0.01, y0 + gh]) box(0, y, zg, opening - 0.04, 0.02, 0.03, look.paint, 'white', 0, 0, 0, 'metal');
        const lead = s * (opening / 2 - 0.06);
        line(lead, y0 + 0.98, zg + 0.04, lead, y0 + 1.16, zg + 0.04, 0.011, 0x8a877e, 'pole', 'white', 'metal');
        plate(zg);
      },
    );
  } else if (g === 'bipart') {
    // Two halves in the thickness of the wall: the upper rises into the
    // wall over the opening, the lower drops into the wall below the sill.
    // A canvas strap hangs from the upper half to pull it down by.
    const gz = D / 2 - front / 2,
      hh = gh / 2;
    for (const [n, travel] of [[0, -1.02], [1, 1.07]]) {
      moving(
        L,
        0,
        level,
        gz,
        (m) => {
          m.makeTranslation(0, opened() * travel, 0);
          return settled(L);
        },
        () => {
          const b = y0 + n * hh;
          const slats = Math.round(opening / 0.1),
            // The upper half is boarded only to its middle rail, with a
            // light of wire mesh above, so the car shows through it.
            boarded = n === 1 ? (hh - 0.02) * 0.42 : hh - 0.02;
          for (let i = 0; i < slats; i++) {
            const x = -opening / 2 + ((i + 0.5) * opening) / slats;
            box(x, b + 0.01 + boarded / 2, gz, opening / slats - 0.006, boarded, 0.03, i % 3 === 1 ? 0xd8c48c : look.paint, 'wood');
          }
          for (const y of [b + 0.04, b + hh - 0.04]) box(0, y, gz + 0.022, opening - 0.02, 0.06, 0.014, 0x7a6a4a, 'wood');
          if (n === 1) {
            plane(0, b + 0.01 + boarded + (hh - 0.03 - boarded) / 2, gz, opening - 0.06, hh - 0.04 - boarded, 0x2a2a28, wireMesh(), 0, 0, 0, 'metal');
            box(0, b + 0.01 + boarded, gz + 0.022, opening - 0.02, 0.05, 0.014, 0x7a6a4a, 'wood');
            for (const side of [-1, 1]) box(side * (opening / 2 - 0.03), b + hh / 2, gz + 0.01, 0.05, hh - 0.02, 0.03, 0x7a6a4a, 'wood');
            // The canvas strap to pull the upper half down by, worn pale.
            line(0.08 * s, b + 0.02, gz + 0.04, 0.08 * s, b - 0.5, gz + 0.04, 0.026, 0xe2d6b4, 'box', 'white');
            box(0.08 * s, b - 0.52, gz + 0.04, 0.07, 0.045, 0.016, 0xb08a48, 'white', 0, 0, 0, 'metal');
          } else plate(gz + 0.0);
        },
      );
    }
  } else {
    // A half gate that rises to the header on sash weights.
    const rise = header - 0.04 - gateGap;
    moving(
      L,
      0,
      level,
      zg,
      (m) => {
        m.makeTranslation(0, opened() * rise, 0);
        return settled(L);
      },
      () => {
        const g8 = gh,
          oaken = g === 'slat' || (g === 'panel' && wood);
        const frame = oaken ? (g === 'slat' ? oak : look.paint) : look.paint;
        for (const y of [y0 + 0.035, y0 + g8 - 0.035]) box(0, y, zg, opening - 0.04, 0.07, 0.04, frame, oaken ? 'wood' : 'white', 0, 0, 0, oaken ? 'lit' : 'metal');
        if (g === 'slat') {
          const n = Math.round(opening / 0.11);
          for (let i = 0; i < n; i++) {
            const x = -opening / 2 + 0.05 + ((opening - 0.1) * i) / (n - 1);
            box(x, y0 + g8 / 2, zg, 0.055, g8 - 0.06, 0.022, i % 4 === 1 ? 0x8d6b48 : oak, 'wood');
          }
          line(-opening / 2 + 0.06, y0 + 0.07, zg + 0.02, opening / 2 - 0.06, y0 + g8 - 0.07, zg + 0.02, 0.016, 0x7e5f40, 'box', 'wood');
        } else if (g === 'mesh') {
          // Wire in an angle frame: an L of steel round the panel.
          plane(0, y0 + g8 / 2, zg, opening - 0.06, g8 - 0.12, 0x2a2a28, wireMesh(), 0, 0, 0, 'metal');
          for (const side of [-1, 1]) {
            box(side * (opening / 2 - 0.02), y0 + g8 / 2, zg, 0.04, g8, 0.008, look.paint, 'white', 0, 0, 0, 'metal');
            box(side * (opening / 2 - 0.004), y0 + g8 / 2, zg - 0.016, 0.008, g8, 0.04, look.paint, 'white', 0, 0, 0, 'metal');
          }
          box(0, y0 + g8 / 2, zg - 0.01, opening - 0.06, 0.035, 0.008, look.paint, 'white', 0, 0, 0, 'metal');
        } else {
          // A solid lower panel and a light of wired glass above it.
          const p = 0.52;
          box(0, y0 + 0.07 + p / 2, zg, opening - 0.06, p, 0.024, oaken ? 0x5a3626 : look.paint, oaken ? 'wood' : 'white', 0, 0, 0, oaken ? 'lit' : 'metal');
          box(0, y0 + 0.07 + p + 0.02, zg, opening - 0.04, 0.04, 0.04, frame, oaken ? 'wood' : 'white', 0, 0, 0, oaken ? 'lit' : 'metal');
          plane(0, y0 + (0.11 + p + g8 - 0.07) / 2, zg, opening - 0.08, g8 - 0.18 - p, 0xb8c4c0, 'white', 0, 0, 0, 'wired');
          for (const side of [-1, 1]) box(side * (opening / 2 - 0.02), y0 + g8 / 2, zg, 0.04, g8, 0.04, frame, oaken ? 'wood' : 'white', 0, 0, 0, oaken ? 'lit' : 'metal');
        }
        plate(zg);
        // A worn handle in the middle of the top rail.
        line(-0.12, y0 + g8 - 0.12, zg + 0.05, 0.12, y0 + g8 - 0.12, zg + 0.05, 0.012, oaken ? 0x6a5a48 : 0x8a8a82, 'pole', 'white', 'metal');
        for (const x of [-0.12, 0.12]) line(x, y0 + g8 - 0.12, zg + 0.05, x, y0 + g8 - 0.12, zg + 0.02, 0.009, iron, 'pole', 'white', 'metal');
      },
    );
    // Sash weights in the jamb guides, falling as the gate rises.
    moving(
      L,
      0,
      level,
      zg,
      (m) => {
        m.makeTranslation(0, -opened() * rise * 0.9, 0);
        return settled(L);
      },
      () => {
        for (const side of [-1, 1]) pole(side * (opening / 2 + 0.03), level + header - 0.25, zg, 0.016, 0.38, 0x2b2a27, 'white', 'metal');
      },
    );
    for (const side of [-1, 1]) line(side * (opening / 2 + 0.03), level + header, zg, side * (opening / 2 + 0.03), level + header - 0.05, zg, 0.004, 0x5a5650);
  }
  // The gate is worked from either side; it only opens when the car is here.
  const bounds = new T.Box3().setFromPoints([point(-opening / 2, level + gateGap, zg - 0.08), point(opening / 2, level + gateGap + Math.min(gh, 1.2), zg + 0.06)]);
  touchBox(
    bounds,
    1.7,
    () => gateTitle(L, j),
    (audio, notify) => gateUse(L, j, audio, notify),
    L.skip,
  );
  L.skip.push(shutSolid);
  callStation(L, j, level, zg, opening);
  // A dial on the later lifts shows where the car is.
  if (k.control !== 'rope') {
    const dy = level + header + 0.33;
    box(0, dy, zg + 0.005, 0.27, 0.17, 0.03, 0x2a2622, 'white', 0, 0, 0, 'metal');
    plane(0, dy, zg + 0.022, 0.24, 0.144, 0xffffff, dialFace(id), 0, 0, 0, 'lit');
    moving(
      L,
      0,
      dy - 0.06,
      zg + 0.026,
      (m) => {
        m.makeRotationZ(-Math.PI * (1.15 + 0.233 * dialAt(L.y)) - Math.PI / 2);
        return settled(L);
      },
      () => {
        line(0, dy - 0.06, zg + 0.026, 0, dy + 0.02, zg + 0.026, 0.0035, 0x1a1a1a, 'box');
        ball(0, dy - 0.06, zg + 0.028, 0.012, 0.012, 0.006, brass, 'white', 'metal');
      },
    );
  }
}
// The capacity, shown the way each house's lift company showed it.
function noticeSheet(L, how) {
  const { id, k, look } = L,
    lbs = k.lbs.toLocaleString('en-US');
  if (how === 'lintel') {
    const ink = look.clad === 'brick' ? '#e4d8b8' : '#24211d';
    return sheet('lift-lintel' + id, 360, 60, null, ink, (c, w, h) => {
      centred(c, 'CAPACITY ' + lbs + ' LBS.', w / 2, 24, 26, 'Georgia');
      centred(c, 'FREIGHT  ·  NO PASSENGERS', w / 2, 49, 13, 'Georgia');
    }, 9000);
  }
  if (how === 'sill')
    return sheet('lift-sill' + id, 400, 44, null, '#b7b2a6', (c, w, h) => {
      centred(c, k.maker.replace(' ELEVATOR', '').replace(' CO.', '') + '  ' + k.year + '  ·  ' + lbs + ' LBS.', w / 2, h / 2 + 1, 22, 'Georgia');
    }, 7000);
  return sheet('lift-card' + id, 150, 200, '#e9e0c6', '#22201d', (c, w, h) => {
    centred(c, 'NOTICE', w / 2, 20, 17);
    c.fillRect(18, 32, w - 36, 1);
    centred(c, 'THIS IS A FREIGHT', w / 2, 52, 11, 'Georgia', '');
    centred(c, 'ELEVATOR. LOAD NOT', w / 2, 68, 11, 'Georgia', '');
    centred(c, 'TO EXCEED', w / 2, 84, 11, 'Georgia', '');
    centred(c, lbs + ' LBS.', w / 2, 110, 22);
    centred(c, 'Operator and one', w / 2, 138, 10, 'Georgia', '');
    centred(c, 'attendant only.', w / 2, 152, 10, 'Georgia', '');
    centred(c, 'CARMODY ESTATES', w / 2, 180, 9);
  }, 12000);
}
function notice(L, j, level, opening, zg) {
  const { D, half, look } = L,
    s = L.dir;
  let how = look.notice;
  const caged = halfGate(look.gate) && j > 0;
  if (how === 'lintel' && !caged) {
    plane(0, level + header + 0.36, D / 2 + 0.003, 0.84, 0.14, 0xffffff, noticeSheet(L, how), 0, 0, 0, 'lit');
    return;
  }
  if (how === 'sill') {
    plane(0, level + 0.0045, D / 2 - front / 2 + 0.012, Math.min(0.9, opening * 0.7), 0.1, 0xffffff, noticeSheet(L, how), 0, -Math.PI / 2, 0, 'lit');
    return;
  }
  // A card in a brass frame on the jamb (or, on a caged landing, an
  // enamel plate wired to the mesh over the header).
  if (how === 'lintel') {
    box(0, level + header + 0.3, D / 2 - 0.004, 0.6, 0.11, 0.008, look.clad === 'brick' ? 0x1e2638 : 0xe9e2cc, 'white', 0, 0, 0, 'metal');
    plane(0, level + header + 0.3, D / 2 + 0.001, 0.56, 0.093, 0xffffff, noticeSheet(L, 'lintel'), 0, 0, 0, 'lit');
    return;
  }
  const x = -s * (half - (half - opening / 2) / 2);
  box(x, level + 1.45, D / 2 + 0.006, 0.12, 0.155, 0.01, brass, 'white', 0, 0, 0, 'metal');
  plane(x, level + 1.45, D / 2 + 0.012, 0.1, 0.133, 0xffffff, noticeSheet(L, 'card'), 0, 0, 0, 'lit');
}
// Where the car is, in floors from the bottom, for a dial.
function dialAt(y) {
  for (let j = 0; j < 3; j++) if (y <= stops[j + 1]) return j + clamp((y - stops[j]) / (stops[j + 1] - stops[j]), 0, 1);
  return 3;
}
function steel() {
  return 0x3c3b38;
}
// How each kind of lift is called from a landing.
function callStation(L, j, level, zg, opening) {
  const { k, half } = L,
    s = L.dir;
  const x = s * (opening / 2 + 0.11);
  if (k.control === 'rope') {
    // A bell cord on the jamb, its toggle let down low for the boys who
    // bring the deliveries.
    const cx = s * (opening / 2 + 0.085),
      cz = zg + 0.055;
    line(cx, level + header - 0.02, cz, cx, level + 0.26, cz, 0.004, 0x8b7b5c);
    pole(cx, level + 0.23, cz, 0.011, 0.07, 0x6a4a2c, 'wood');
    ring(cx, level + header - 0.02, cz, 0.012, 0.003, brass, 0, 0, 'metal');
    const bounds = new T.Box3().setFromPoints([point(cx - 0.04, level + 0.18, cz - 0.04), point(cx + 0.04, level + header, cz + 0.04)]);
    touchBox(bounds, 1.45, () => (L.at === j ? 'Pull the bell cord' : 'Pull the bell cord: call the car'), (audio, notify) => request(L, j, audio, notify), L.skip);
    return;
  }
  // A push in a brass plate on the jamb, and a toe plate below it for a
  // porter with both hands on a truck.
  box(x, level + 1.22, zg + 0.01, 0.075, 0.13, 0.012, brass, 'white', 0, 0, 0, 'metal');
  ball(x, level + 1.23, zg + 0.02, 0.026, 0.026, 0.014, k.control === 'buttons' ? 0xd8d0c0 : 0x1d1b19, 'white', 'metal');
  touch(x, level + 1.23, zg + 0.02, 0.09, 1.5, () => (L.phase !== 'idle' && L.goal === j ? 'The car is coming' : L.at === j ? 'Ring for the car' : 'Call the car'), (audio, notify) => call(L, j, audio, notify)).arm = true;
  box(x, level + 0.012, zg + 0.07, 0.13, 0.024, 0.09, 0x6f6a5f, 'white', 0, 0, 0, 'metal');
  touch(x, level + 0.03, zg + 0.07, 0.07, 0.6, 'Press the toe plate: call the car', (audio, notify) => call(L, j, audio, notify), () => lens.height < 0.5);
}
function gateTitle(L, j, car) {
  if (L.at !== j || L.phase !== 'idle') return 'Try the gate';
  const g = car ? 'scissor' : L.look.gate;
  if (g === 'scissor') return L.gateGoal ? 'Close the gate' : 'Open the gate';
  if (g === 'bipart') return L.gateGoal ? 'Close the gate' : 'Part the gate';
  return L.gateGoal ? 'Lower the gate' : 'Raise the gate';
}
function gateUse(L, j, audio, notify) {
  L.audio = audio;
  L.notify = notify;
  if (L.at !== j || L.phase !== 'idle') {
    audio.lift?.('latched');
    notify(L.phase === 'idle' ? 'Latched. The gate lifts only when the car stands at this floor.' : 'Latched while the car is running.', 2600);
    return;
  }
  if (L.gateGoal && inGateway(L)) {
    notify('Stand clear of the gate.', 1800);
    return;
  }
  if (L.gateGoal && L.prop && L.prop.s < 1) {
    audio.lift?.('latched');
    notify('The gate folds as far as the crate in the gateway and stops.', 2600);
    return;
  }
  L.gateGoal = 1 - L.gateGoal;
  carSound(L, 'gate', L.gateGoal === 1, L.k.year < 1915);
  wake(L);
  worked.listen?.('gate', { building: 44 + L.id, floor: j });
}
// Is the visitor where either gate would come down?
function inGateway(L) {
  const p = eye.position,
    h = lens.height,
    r = 0.157 * h + 0.03;
  const [x0, x1, z0, z1] = L.gateway;
  const feet = p.y - 0.923 * h;
  return p.x > x0 - r && p.x < x1 + r && p.z > z0 - r && p.z < z1 + r && Math.abs(feet - L.y) < 1;
}

// Keep one source per car. Its position moves with the platform, including
// while a rail knock or the landing bell is still ringing.
function carSound(L, kind, a, b) {
  L.speaker[1] = L.y + carHigh / 2;
  L.audio?.lift?.(kind, a, b, L.speaker);
}

// ---- Asking for a floor --------------------------------------------------
// A call from a landing. The car is storeys away behind a shut gate, so the
// push itself answers: its click, and where the car is coming from.
function call(L, j, audio, notify) {
  audio.lift?.('button');
  const from = L.at,
    idle = L.phase === 'idle';
  request(L, j, audio, notify);
  if (idle && L.phase !== 'idle' && L.goal === j) notify('The car answers from the ' + storey[from] + '.', 2600);
}
function request(L, to, audio, notify) {
  L.audio = audio;
  L.notify = notify;
  if (L.phase !== 'idle') {
    notify('The car is running.', 1500);
    return;
  }
  if (to === L.at) {
    carSound(L, 'bell');
    return;
  }
  if (L.gateGoal) {
    if (inGateway(L)) {
      notify('Stand clear of the gate.', 1800);
      return;
    }
    if (L.prop && L.prop.s < 1) {
      audio.lift?.('latched');
      notify('Nothing happens. The car will not run with the gate open, and a crate holds it open.', 3000);
      return;
    }
    L.gateGoal = 0;
    carSound(L, 'gate', false, L.k.year < 1915);
  }
  L.goal = to;
  L.from = L.at;
  L.phase = 'closing';
  L.lever = Math.sign(to - L.at);
  wake(L);
}
const next = (L, up) => clamp(L.at + (up ? 1 : -1), 0, 3);
function ropeTitle(L) {
  const up = L.at === 0 ? true : L.at === 3 ? false : lookingUp();
  return up ? 'Pull down on the rope: up to the ' + storey[next(L, true)] : 'Pull up on the rope: down to the ' + storey[next(L, false)];
}
function ropeUse(L, audio, notify) {
  const up = L.at === 0 ? true : L.at === 3 ? false : lookingUp();
  request(L, next(L, up), audio, notify);
}

// ---- The car -------------------------------------------------------------
function car(L) {
  const { k, id, cx, zf, zr, zc, dc, half } = L,
    s = L.dir;
  const steel = 0x3a3936,
    plank = L.look.boards;
  const gx = cx - 0.035; // the car gate's half width
  const zg = zf - 0.05;
  L.gateway = rect(-cx, cx, zg - 0.06, L.D / 2 + 0.065);
  // Solids that ride with the car: the cage walls, the platform and the gate.
  const rides = (x, y, z, w, h, d, kind = 'car') => {
    const b = solid(x, y, z, w, h, d);
    L.follow.push({ kind, b, min: b.min.y, max: b.max.y });
    return b;
  };
  for (const side of [-1, 1]) rides(side * (cx + 0.01), 1.1, zc, 0.04, 2.2, dc);
  rides(0, 1.1, zr - 0.01, 2 * cx, 2.2, 0.04);
  rides(0, -0.13, zc, 2 * cx, 0.25, dc);
  const gateSolid = rides(0, gateGap + 0.93, zg, 2 * gx, 1.86, 0.05, 'gate');
  if (L.story === 'truck') rides(-s * (cx - 0.3), 0.62, zr + 0.3, 0.52, 1.24, 0.54);
  if (L.story === 'busy') rides(-s * (cx - 0.27), 0.25, zr + 0.25, 0.52, 0.5, 0.44);
  const touchesCar = [];
  L.touches = touchesCar;
  const bulb = point(0, carHigh - 0.3, zc),
    pitLamp = point(0, -0.25, L.zi - 0.3);
  L.lit = null;
  moving(
    L,
    0,
    0,
    0,
    (m) => {
      m.makeTranslation(0, L.y, 0);
      if (L.y !== L.lit) {
        L.lit = L.y;
        ridingLamp(id, 0, bulb.x, L.y + bulb.y, bulb.z, L.look.bulb, 2.6);
        // The pit lamp is seen only with the car away from the bottom.
        ridingLamp(id, 1, pitLamp.x, pitLamp.y, pitLamp.z, L.y > 1.2 ? 0.22 : 0, 0.4);
      }
      return settled(L);
    },
    () => {
      // The platform: planks laid front to back on two steel channels,
      // a checker plate at the front edge, a path worn by hand trucks.
      const n = Math.max(6, Math.round((2 * cx) / 0.145));
      for (let i = 0; i < n; i++) {
        const x = -cx + ((i + 0.5) * 2 * cx) / n,
          worn = Math.abs(x) < 0.35 ? 0.82 : 1;
        const c = new T.Color(plank).multiplyScalar(worn * (0.9 + 0.12 * Math.sin(i * 2.7 + id)));
        box(x, -0.028, zc - 0.03, (2 * cx) / n - 0.006, 0.055, dc - 0.06, c.getHex(), 'wood');
      }
      box(0, -0.004, zf - 0.03, 2 * cx, 0.008, 0.06, 0x6a6862, 'white', 0, 0, 0, 'metal');
      for (const z of [zr + 0.08, zf - 0.08]) box(0, -0.11, z, 2 * cx + 0.06, 0.11, 0.06, steel, 'white', 0, 0, 0, 'metal');
      // Sling: stiles at the rails, crosshead overhead, safety plank below.
      for (const side of [-1, 1]) {
        const x = side * (cx + 0.035);
        box(x, carHigh / 2 - 0.12, zc, 0.05, carHigh + 0.24, 0.1, L.look.paint, 'white', 0, 0, 0, 'metal');
        for (const y of [-0.2, carHigh - 0.04]) box(side * (half - 0.06), y, zc, 0.06, 0.12, 0.07, 0x2d2c29, 'white', 0, 0, 0, 'metal');
        box(side * (half - 0.07), -0.25, zc, 0.07, 0.07, 0.11, 0x5e2a1e, 'white', 0, 0, 0, 'metal');
      }
      box(0, carHigh - 0.05, zc, 2 * cx + 0.17, 0.16, 0.1, L.look.paint, 'white', 0, 0, 0, 'metal');
      box(0, -0.2, zc, 2 * cx + 0.17, 0.1, 0.12, L.look.paint, 'white', 0, 0, 0, 'metal');
      box(0, carHigh + 0.05, zc, 0.22, 0.04, 0.14, 0x2a2926, 'white', 0, 0, 0, 'metal');
      for (const dx of [-0.05, 0, 0.05]) pole(dx, carHigh + 0.12, zc, 0.011, 0.1, 0x6b6862, 'white', 'metal');
      // The enclosure.
      cage(L, k, cx, zr, zf, zc, dc);
      // A caged bulb under the crosshead.
      ball(0, carHigh - 0.24, zc, 0.05, 0.065, 0.05, 0xfff0d0, 'white', 'glow');
      for (let a = 0; a < 4; a++) {
        const r = 0.045;
        line(Math.cos(a * 1.57) * r, carHigh - 0.3, zc + Math.sin(a * 1.57) * r, Math.cos(a * 1.57) * r * 0.6, carHigh - 0.16, zc + Math.sin(a * 1.57) * r * 0.6, 0.0025, 0x232220);
      }
      ring(0, carHigh - 0.27, zc, 0.046, 0.003, 0x232220, Math.PI / 2);
      line(0, carHigh - 0.16, zc, 0, carHigh - 0.13, zc, 0.012, 0x2a2926);
      // Plates: the maker's on the back wall, the city's on the side.
      box(0, 1.72, zr + 0.035, 0.31, 0.16, 0.012, 0x15130f, 'white', 0, 0, 0, 'metal');
      plane(0, 1.72, zr + 0.042, 0.29, 0.145, 0xffffff, makerPlate(id), 0, 0, 0, 'sign');
      box(-s * (cx - 0.03), 1.45, zc - 0.1, 0.012, 0.33, 0.25, 0x3b2a1c, 'wood');
      plane(-s * (cx - 0.038), 1.45, zc - 0.1, 0.22, 0.3, 0xffffff, certificate(id), (s * Math.PI) / 2, 0, 0, 'lit');
      controls(L, touchesCar);
      cargo(L);
      // Grease on the shoes, a rag on the crosshead, a hand truck's
      // scuffs on the back boards.
      box(s * (half - 0.06), carHigh - 0.1, zc, 0.07, 0.02, 0.08, 0x14110d, 'white', 0, 0, 0, 'metal');
      box(0.2, carHigh + 0.04, zc + 0.02, 0.16, 0.025, 0.09, 0x8a7d62, 'white', 0, 0.3);
    },
  );
  carGate(L, gx, zg, gateSolid, touchesCar);
  if (L.story === 'propped') propped(L);
}
function cage(L, k, cx, zr, zf, zc, dc) {
  k = { ...k, car: L.look.car };
  const wood = k.car === 'wood',
    high = 2.13;
  const steel = 0x3a3936;
  const panel = (x, z, w, ry) => {
    const rot = ry;
    if (k.car === 'tin' && !ry) {
      // A back of pressed tin, painted, to the top rail.
      box(x, high / 2, z, w, high, 0.012, 0xb8ae96, 'oldTin');
      for (const y of [0.04, high]) box(x, y, z + 0.012, w, 0.05, 0.03, L.look.paint, 'white', 0, 0, 0, 'metal');
      return;
    }
    if (wood || k.car === 'tin') {
      // Boarded to the rail at 1.22, open above but for two rails, with a
      // kick band of sheet steel where the trucks strike.
      const n = Math.round(w / 0.13);
      const inner = ry ? -Math.sign(x) * 0.014 : 0.014;
      if (ry) box(x + inner, 0.17, z, 0.004, 0.3, w, 0x4a4a46, 'white', 0, 0, 0, 'metal');
      else box(x, 0.17, z + inner, w, 0.3, 0.004, 0x4a4a46, 'white', 0, 0, 0, 'metal');
      for (let i = 0; i < n; i++) {
        const t = -w / 2 + ((i + 0.5) * w) / n;
        const tone = new T.Color(L.look.boards).multiplyScalar(0.86 + 0.14 * Math.sin(i * 3.1 + L.id)).getHex();
        if (ry) box(x, 0.61, z + t, 0.022, 1.2, w / n - 0.004, tone, 'wood');
        else box(x + t, 0.61, z, w / n - 0.004, 1.2, 0.022, tone, 'wood');
      }
      for (const y of [1.25, 1.7, high]) {
        if (ry) box(x, y, z, 0.05, 0.06, w, L.look.paint, 'white', 0, 0, 0, 'metal');
        else box(x, y, z, w, 0.06, 0.05, L.look.paint, 'white', 0, 0, 0, 'metal');
      }
    } else {
      const lower = k.car === 'steel' ? 1.25 : 0;
      if (lower) {
        if (ry) box(x, lower / 2, z, 0.008, lower, w, 0x58605a, 'white', 0, 0, 0, 'metal');
        else box(x, lower / 2, z, w, lower, 0.008, 0x58605a, 'white', 0, 0, 0, 'metal');
      }
      const h = high - lower;
      plane(x, lower + h / 2, z, w, h, 0x2b2a28, wireMesh(), ry ? Math.PI / 2 : 0, 0, 0, 'metal');
      for (const y of [lower + 0.02, high, 1.05]) {
        if (ry) box(x, y, z, 0.035, 0.035, w, steel, 'white', 0, 0, 0, 'metal');
        else box(x, y, z, w, 0.035, 0.035, steel, 'white', 0, 0, 0, 'metal');
      }
      // A wooden bumper rail at truck height (none on the open cages).
      if (k.car !== 'cage' || L.look.gate !== 'scissor') for (const y of [0.32, 0.82]) {
        if (ry) box(x * 0.985, y, z, 0.03, 0.1, w - 0.06, 0x7a5a3a, 'wood');
        else box(x, y, z + 0.02, w - 0.06, 0.1, 0.03, 0x7a5a3a, 'wood');
      }
    }
  };
  for (const side of [-1, 1]) panel(side * cx, zc, dc, true);
  panel(0, zr, 2 * cx, false);
  for (const side of [-1, 1])
    for (const z of [zr, zf]) box(side * cx, high / 2, z, 0.04, high, 0.04, L.look.paint, 'white', 0, 0, 0, 'metal');
}
// The folding gate on the car. Its pickets bunch toward the core side;
// the lattice between them closes up like a hand of cards.
function carGate(L, gx, zg, gateSolid, touchesCar) {
  const s = L.dir,
    fold = -s * gx, // the side the gate folds to
    n = Math.max(7, Math.round((2 * gx) / 0.16) + 1),
    lo = gateGap,
    hi = gateGap + 1.86;
  const shutBy = (s) => 1 - 0.86 * ease(s);
  const steel = new T.Color(L.look.paint).lerp(new T.Color(0x3b3a37), 0.45).getHex();
  // The boarded cars carry a folding gate of oak strips on steel straps;
  // the cages a steel lattice.
  const boarded = L.look.car === 'wood' || L.look.car === 'tin';
  for (let i = 0; i < n; i++) {
    const x = -gx + (2 * gx * i) / (n - 1);
    moving(
      L,
      0,
      0,
      0,
      (m) => {
        const f = shutBy(L.gate);
        m.makeTranslation((x - fold) * (f - 1), L.y, 0);
        return settled(L);
      },
      () => {
        if (boarded) box(x, (lo + hi) / 2, zg, 0.07, hi - lo, 0.02, i % 2 ? L.look.boards : new T.Color(L.look.boards).multiplyScalar(0.85).getHex(), 'wood');
        else box(x, (lo + hi) / 2, zg, 0.022, hi - lo, 0.012, steel, 'white', 0, 0, 0, 'metal');
        if (i === n - 1 || i === 0) box(x, (lo + hi) / 2, zg, 0.03, hi - lo, 0.02, 0x2e2d2a, 'white', 0, 0, 0, 'metal');
        if (Math.abs(x - fold) > 2 * gx - 0.01) {
          line(x - s * 0.04, 1.02, zg + 0.04, x - s * 0.04, 1.2, zg + 0.04, 0.011, 0x8a877e, 'pole', 'white', 'metal');
        }
      },
    );
  }
  moving(
    L,
    fold,
    0,
    0,
    (m) => {
      const f = shutBy(L.gate);
      m.makeTranslation(0, L.y, 0).multiply(new T.Matrix4().makeScale(f, 1, 1));
      return settled(L);
    },
    () => {
      const bay = (2 * gx) / (n - 1);
      if (boarded) for (const y of [lo + 0.25, (lo + hi) / 2, hi - 0.25]) box(0, y, zg + 0.014, 2 * gx, 0.035, 0.006, 0x2d2c29, 'white', 0, 0, 0, 'metal');
      else
        for (let i = 0; i < n - 1; i++) {
          const x = -gx + bay * i;
          for (const [a, b] of [[lo + 0.08, (lo + hi) / 2], [(lo + hi) / 2, hi - 0.08]]) {
            line(x, a, zg + 0.012, x + bay, b, zg + 0.012, 0.007, steel, 'box', 'white', 'metal');
            line(x + bay, a, zg - 0.012, x, b, zg - 0.012, 0.007, steel, 'box', 'white', 'metal');
          }
        }
      for (const y of [lo + 0.01, hi]) box(0, y, zg, 2 * gx, 0.02, 0.03, 0x2d2c29, 'white', 0, 0, 0, 'metal');
    },
  );
  // The car gate, aimed at from inside the car.
  const local = new T.Box3().setFromPoints([point(-gx, lo, zg - 0.04), point(gx, hi, zg + 0.04)]);
  const o = touchBox(
    local.clone(),
    1.7,
    () => gateTitle(L, L.at, true),
    (audio, notify) => gateUse(L, L.at, audio, notify),
    L.skip,
  );
  L.skip.push(gateSolid);
  touchesCar.push({ o, box: local });
}
// What the visitor works inside the car.
function controls(L, touchesCar) {
  const { k, cx, zf, zr, zc } = L,
    s = L.dir;
  const near = (o, y) => touchesCar.push({ o, y });
  const nearBox = (o, b) => touchesCar.push({ o, box: b });
  if (k.control === 'rope') {
    // Guide eyes on the crosshead and the platform; the rope tail lies
    // in a loose coil where the porter drops it.
    const x = L.ropeX,
      z = L.ropeZ;
    for (const y of [0.04, 2.18]) ring(x, y, z, 0.03, 0.007, 0x3a3936, Math.PI / 2, 0, 'metal');
    box(x, 2.2, (z + zr) / 2, 0.03, 0.03, z - zr + 0.04, 0x3a3936, 'white', 0, 0, 0, 'metal');
    plane(s * (cx - 0.005), 1.6, zr + 0.34, 0.2, 0.067, 0xffffff, ropePlate(), (-s * Math.PI) / 2, 0, 0, 'sign');
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9;
      ring(x - s * 0.13 + Math.cos(a) * 0.01, 0.006 + i * 0.006, z + 0.12 + Math.sin(a) * 0.01, 0.07 + (i % 3) * 0.006, 0.006, 0x8c7a5a, Math.PI / 2, a);
    }
    const local = new T.Box3().setFromPoints([point(x - 0.06, 0.005, z - 0.06), point(x + 0.06, 2.15, z + 0.06)]);
    const rope = touchBox(local.clone(), 2.0, () => (L.phase === 'idle' ? ropeTitle(L) : 'Hold on'), (audio, notify) => ropeUse(L, audio, notify), []);
    rope.available = () => inCar(L);
    nearBox(rope, local);
    return;
  }
  const wx = s * (cx - 0.02),
    wz = zf - 0.38;
  if (k.control === 'switch') {
    // A car switch: a brass drum on the wall, a handle thrown up for up
    // and down for down, and a treadle the operator keeps a foot on.
    box(wx, 1.15, wz, 0.05, 0.2, 0.2, 0x2a2724, 'white', 0, 0, 0, 'metal');
    pole(wx - s * 0.035, 1.15, wz, 0.05, 0.03, brass, 'white', 'metal');
    moving(
      L,
      wx - s * 0.05,
      1.15,
      wz,
      (m) => {
        m.makeTranslation(0, L.y, 0).multiply(new T.Matrix4().makeRotationX(-0.7 * L.thrown));
        return settled(L);
      },
      () => {
        line(wx - s * 0.05, 1.15, wz, wx - s * 0.05, 1.15, wz + 0.16, 0.009, 0x2a2724, 'pole', 'white', 'metal');
        ball(wx - s * 0.05, 1.15, wz + 0.18, 0.035, 0.035, 0.05, 0x1a1715, 'white', 'metal');
      },
    );
    // The handle is thrown by its end: the upper side of the knob to go
    // up, the lower side to go down, wherever the visitor's eye is.
    for (const up of [true, false]) {
      const y = 1.15 + (up ? 0.075 : -0.075);
      const o = touch(
        wx - s * 0.06,
        y,
        wz + 0.15,
        0.07,
        1.1,
        () => (L.phase !== 'idle' ? 'Hold on' : 'Throw the switch ' + (up ? 'up' : 'down') + ': to the ' + storey[next(L, up)]),
        (audio, notify) => request(L, next(L, up), audio, notify),
        () => L.phase !== 'idle' || (up ? L.at < 3 : L.at > 0),
      );
      o.arm = true;
      near(o, y);
    }
    box(wx - s * 0.2, 0.012, wz + 0.05, 0.2, 0.024, 0.14, 0x5d5a52, 'white', 0, 0, 0, 'metal');
    for (let i = 0; i < 5; i++) box(wx - s * 0.2, 0.026, wz - 0.02 + i * 0.035, 0.18, 0.004, 0.008, 0x8a877c, 'white', 0, 0, 0, 'metal');
    // The treadle rocks: weight on its toe runs the car up, on its heel
    // down, for anyone too small to reach the handle.
    for (const up of [true, false]) {
      const z = wz + 0.05 + (up ? 0.045 : -0.045);
      near(
        touch(wx - s * 0.2, 0.03, z, 0.05, 0.6, () => (L.phase !== 'idle' ? 'Hold on' : 'Stand on the ' + (up ? 'toe' : 'heel') + ' of the treadle: ' + (up ? 'up' : 'down') + ' to the ' + storey[next(L, up)]), (audio, notify) => request(L, next(L, up), audio, notify), () => lens.height < 0.5 && (L.phase !== 'idle' || (up ? L.at < 3 : L.at > 0))),
        0.03,
      );
    }
    return;
  }
  // Buttons, in a black station with an emergency stop; toe buttons below
  // for a porter with a loaded truck.
  // On the front post by the gate, where a visitor stepping in faces it.
  const bz = zf - 0.13;
  box(wx, 1.2, bz, 0.03, 0.42, 0.13, 0x161412, 'white', 0, 0, 0, 'metal');
  for (let j = 0; j < 4; j++) {
    const y = 1.02 + j * 0.085;
    add('pole', wx - s * 0.018, y, bz, 0.034, 0.012, 0.034, 0xe8e0cc, 'white', 0, 0, Math.PI / 2, 'metal');
    const o = touch(wx - s * 0.025, y, bz, 0.045, 1.6, () => (L.at === j ? 'Press ' + (j + 1) + ': this floor' : 'Press ' + (j + 1) + ': to the ' + storey[j]), (audio, notify) => {
      audio.lift?.('button');
      request(L, j, audio, notify);
    });
    o.arm = true;
    near(o, y);
  }
  ball(wx - s * 0.02, 1.37, bz, 0.03, 0.03, 0.03, 0xa3251c, 'white', 'metal');
  for (const [d, up] of [[-0.08, true], [0.08, false]]) {
    const x = wx - s * 0.12,
      z = bz - 0.1 + d;
    box(x, 0.016, z, 0.09, 0.032, 0.07, 0x2a2826, 'white', 0, 0, 0, 'metal');
    pole(x, 0.036, z, 0.025, 0.012, up ? 0x8e8a7d : 0x6d6a60, 'white', 'metal');
    near(
      touch(x, 0.04, z, 0.06, 0.6, () => 'Press the toe button: ' + (up ? 'up' : 'down') + ' to the ' + storey[next(L, up)], (audio, notify) => {
        audio.lift?.('button');
        request(L, next(L, up), audio, notify);
      }, () => lens.height < 0.5 && (up ? L.at < 3 : L.at > 0)),
      0.04,
    );
  }
}

// ---- The counterweight, ropes, pit and overhead ---------------------------
function weight(L) {
  const { D } = L;
  const z = L.zw,
    w = 0.6,
    h = 1.5,
    x0 = L.wx;
  L.weight = rect(x0 - w / 2 + 0.02, x0 + w / 2 - 0.02, z - 0.06, z + 0.06);
  moving(
    L,
    x0,
    0,
    0,
    (m) => {
      m.makeTranslation(0, -L.y, 0);
      return settled(L);
    },
    () => {
      const b = L.weightTop;
      for (const side of [-1, 1]) box(x0 + side * (w / 2 - 0.02), b + h / 2, z, 0.04, h, 0.1, 0x33322f, 'white', 0, 0, 0, 'metal');
      for (const y of [b + 0.04, b + h - 0.045]) box(x0, y, z, w, 0.09, 0.12, 0x2f2e2b, 'white', 0, 0, 0, 'metal');
      for (let y = b + 0.1; y < b + h - 0.12; y += 0.085) box(x0, y + 0.04, z, w - 0.09, 0.078, 0.1, (y * 37) % 3 < 1 ? 0x4c4943 : 0x45433e, 'white', 0, 0, 0, 'metal');
      for (const dx of [-0.05, 0, 0.05]) pole(x0 + dx, b + h + 0.05, z, 0.011, 0.1, 0x6b6862, 'white', 'metal');
      for (const side of [-1, 1]) box(x0 + side * 0.32, b + 0.05, z - 0.04, 0.05, 0.08, 0.06, 0x2a2926, 'white', 0, 0, 0, 'metal');
      if (L.k.control === 'rope') weightDeck(L, x0, b + h, z);
    },
  );
}
function ropes(L) {
  const { zc, D, top } = L;
  const sheave = top + 0.27;
  const zw = L.zw;
  // Hoist ropes: from the crosshead to the sheave, and from the sheave
  // down to the weight. Each set stretches about its top end.
  const carTop = carHigh + 0.17,
    weightTop = L.weightTop + 1.6;
  moving(
    L,
    0,
    sheave,
    0,
    (m) => {
      m.makeScale(1, (sheave - carTop - L.y) / (sheave - carTop), 1);
      return settled(L);
    },
    () => {
      for (const dx of [-0.05, 0, 0.05]) line(dx, carTop, zc, dx, sheave, zc, 0.0065, 0x4a4845, 'pole', 'white', 'metal');
    },
  );
  moving(
    L,
    0,
    sheave,
    0,
    (m) => {
      m.makeScale(1, (sheave - weightTop + L.y) / (sheave - weightTop), 1);
      return settled(L);
    },
    () => {
      for (const dx of [-0.05, 0, 0.05]) line(L.wx + dx, weightTop, zw, L.wx + dx, sheave, zw, 0.0065, 0x4a4845, 'pole', 'white', 'metal');
    },
  );
  // The governor rope, a loop from the overhead to the tension weight in
  // the pit, and the shipper rope where there is one.
  const gx = -L.dir * (L.half - 0.1);
  for (const dz of [-0.13, 0.13]) line(gx, pitFloor + 0.35, zc + dz, gx, floors[4] + 0.42, zc + dz, 0.0045, 0x55524c, 'pole', 'white', 'metal');
  if (L.k.control === 'rope') line(L.ropeX, pitFloor + 0.3, L.ropeZ, L.ropeX, floors[4] + 0.55, L.ropeZ, 0.0105, 0x9a8a68);
}
function pitContents(L) {
  const { half, zc, D, cx } = L,
    s = L.dir;
  // Spring buffers under the car and the weight, on steel channels.
  for (const side of [-1, 1]) {
    const x = side * (cx * 0.55);
    box(x, pitFloor + 0.03, zc, 0.22, 0.06, 0.22, 0x2e2d2a, 'white', 0, 0, 0, 'lit');
    for (let i = 0; i < 9; i++) ring(x, pitFloor + 0.08 + i * 0.045, zc, 0.075, 0.011, 0x24231f, Math.PI / 2, 0, 'metal');
    pole(x, pitFloor + 0.5, zc, 0.05, 0.02, 0x2b2a27, 'white', 'metal');
    solid(x, pitFloor + 0.26, zc, 0.18, 0.5, 0.18);
  }
  const zw = L.zw,
    wx = L.wx;
  box(wx, pitFloor + 0.2, zw, 0.3, 0.4, 0.2, 0x2e2d2a, 'white', 0, 0, 0, 'lit');
  for (let i = 0; i < 5; i++) ring(wx, pitFloor + 0.43 + i * 0.04, zw, 0.06, 0.01, 0x24231f, Math.PI / 2, 0, 'metal');
  // The weight's guard, a sheet screen across the back of the pit.
  box(wx, pitFloor + 0.5, L.zr - 0.02, 0.76, 1.0, 0.01, 0x3b3d36, 'white', 0, 0, 0, 'lit');
  solid(wx, pitFloor + 0.5, L.zr - 0.02, 0.76, 1.0, 0.02);
  // Governor tension sheave and its weight, on its guide.
  const gx = -s * (half - 0.1);
  ring(gx, pitFloor + 0.35, zc, 0.13, 0.01, 0x2b2a27, 0, Math.PI / 2, 'metal');
  line(gx, pitFloor + 0.35, zc, gx, pitFloor + 0.12, zc, 0.012, 0x3a3936, 'pole', 'white', 'metal');
  box(gx, pitFloor + 0.2, zc, 0.06, 0.18, 0.08, 0x4a4842, 'white', 0, 0, 0, 'metal');
  // Oil in a drip pan, a century of things off the platform's edge.
  box(0, pitFloor + 0.006, zc + 0.1, 0.5, 0.012, 0.32, 0x17140f, 'white', 0, 0, 0, 'metal');
  pitLadder(L);
  fallen(L);
  if (L.k.control === 'rope') stop(L);
}
function overhead(L) {
  const { W, D, zc, top } = L;
  // Steel beams under the machine floor.
  for (const z of [zc - 0.45, zc + 0.3]) box(0, top + 0.09, z, W, 0.18, 0.1, 0x33322f, 'white', 0, 0, 0, 'metal');
  machineRoom(L);
}

// ---- Running -----------------------------------------------------------
// The solids and the targets that ride with the car, put where the car and
// the gates are now. Run with every step of the car, drawn or not, so that
// what stops a visitor is never a frame behind what is seen.
function sync(L) {
  for (const f of L.follow) {
    if (f.kind === 'car') {
      f.b.min.y = f.min + L.y;
      f.b.max.y = f.max + L.y;
    } else if (f.kind === 'gate') {
      const shut = L.gate === 0 && L.gateGoal === 0;
      f.b.min.y = shut ? f.min + L.y : hidden;
      f.b.max.y = f.max + L.y;
    } else if (f.kind === 'landing') {
      const shut = !(L.at === f.j && L.phase === 'idle' && (L.gate > 0 || L.gateGoal > 0));
      f.b.min.y = shut ? f.min : hidden;
    }
  }
  if (L.prop) {
    const P = L.prop,
      o = P.s >= 1 ? L.y : 0;
    P.b.min.set(P.rest.min.x + P.dx * ease(P.s), P.rest.min.y + o, P.rest.min.z + P.dz * ease(P.s));
    P.b.max.set(P.rest.max.x + P.dx * ease(P.s), P.rest.max.y + o, P.rest.max.z + P.dz * ease(P.s));
    P.t.bounds.copy(P.b);
  }
  for (const t of L.touches) {
    if (t.box) {
      t.o.bounds.min.y = t.box.min.y + L.y;
      t.o.bounds.max.y = t.box.max.y + L.y;
    } else t.o.at.y = t.y + L.y;
  }
}
// One step of the car's life. It runs with the visitor's own movement
// (carry, below), by the game's step, never by the drawing: a car moved by
// a frame drawn while the visitor stood still would leave them behind.
function tick(L, dt) {
  dt = Math.min(0.1, Math.max(0, dt));
  if (L.prop && L.prop.goal && L.prop.s < 1) {
    L.prop.s = Math.min(1, L.prop.s + dt / 1.1);
    if (L.prop.s === 1) carSound(L, 'shut', true);
  }
  if (L.gate !== L.gateGoal) {
    L.gate = L.gateGoal > L.gate ? Math.min(1, L.gate + dt / 0.95) : Math.max(0, L.gate - dt / 0.85);
    if (L.gate === 0 && L.gateGoal === 0) carSound(L, 'shut', L.k.year < 1915);
  }
  if (L.phase === 'closing' && L.gate === 0) {
    L.phase = 'start';
    L.timer = 0.3;
    L.thrown = Math.sign(L.goal - L.at);
    carSound(L, 'contactor', true);
  } else if (L.phase === 'start') {
    if ((L.timer -= dt) <= 0) {
      L.phase = 'run';
      L.at = -1;
      L.passed = L.from;
    }
  } else if (L.phase === 'run') {
    const goal = stops[L.goal],
      sign = Math.sign(goal - L.y),
      rem = Math.abs(goal - L.y);
    const acc = 1.0,
      top = L.k.speed;
    const want = Math.min(top, Math.sqrt(2 * acc * Math.max(0, rem - 0.02)) + 0.05);
    L.v += clamp(want - L.v, -acc * 1.6 * dt, acc * dt);
    const step = Math.min(rem, L.v * dt);
    L.y += sign * step;
    // A shoe crosses the rail joint at each landing passed.
    const passing = stops.findIndex((y, j) => j !== L.passed && j !== L.goal && Math.abs(L.y - y) < 0.06);
    if (passing >= 0) {
      L.passed = passing;
      carSound(L, 'pass');
    }
    carSound(L, 'motor', L.v / top);
    if (rem - step < 0.0005) {
      L.y = goal;
      L.v = 0;
      L.at = L.goal;
      L.phase = 'settle';
      L.timer = 0.45;
      carSound(L, 'motor', 0);
      carSound(L, 'contactor', false);
    }
  } else if (L.phase === 'settle') {
    if ((L.timer -= dt) <= 0) {
      L.phase = 'idle';
      L.thrown = 0;
      carSound(L, 'bell');
      worked.listen?.('lift', { building: 44 + L.id, from: L.from + 1, to: L.at + 1 });
    }
  }
}

// ---- What the rest of the game asks -----------------------------------
// The floor under a visitor inside a shaft: the car, the pit or the top
// of the weight, whichever is nearest the feet. Answers nothing outside.
export function liftFloor(x, z, from, h) {
  for (const L of lifts) {
    if (from > floors[4] - 0.4 && inside(L.room, x, z)) return h <= 0.08 || L.open ? floors[4] : NaN;
    if (!inside(L.shaft, x, z)) continue;
    let best = NaN,
      gap = Infinity;
    const take = (y) => {
      const g = Math.abs(y - from);
      if (g < gap) (gap = g), (best = y);
    };
    if (inside(L.platform, x, z)) take(L.y);
    if (h <= 0.4 && !inside(L.guard, x, z)) take(pitFloor);
    if (h <= 0.08 && inside(L.weight, x, z)) take(weightBase(L, L.y) + 1.5);
    return best;
  }
}
// Run every car one step and keep a visitor's feet on whatever in a shaft
// they stand on as it moves: the platform, or the top of the weight.
export function carry(p, feet, busy, dt = 1 / 60, audio = null) {
  for (const L of lifts) {
    if (audio) L.audio ??= audio;
    // 48: someone upstairs sends the car down as the visitor comes in.
    if (L.story === 'busy' && !L.sent && L.phase === 'idle' && Math.abs(feet) < 0.6 && Math.hypot(p.x - L.doorway.x, p.z - L.doorway.z) < 3.2 && !inside(L.shaft, p.x, p.z)) {
      L.sent = true;
      request(L, 0, L.audio ?? { lift() {} }, () => {});
    }
    const y = L.y,
      w = weightBase(L, y) + 1.5,
      here = !busy && inside(L.shaft, p.x, p.z),
      onCar = here && inside(L.platform, p.x, p.z) && Math.abs(feet - y) < 0.03,
      onWeight = here && !onCar && inside(L.weight, p.x, p.z) && Math.abs(feet - w) < 0.03;
    tick(L, dt);
    sync(L);
    if (onCar) feet = L.y;
    else if (onWeight) feet = weightBase(L, L.y) + 1.5;
  }
  return feet;
}
// The heading, as the super would log it.
export function liftPlace(x, z, feet) {
  // Named the way the heading names everything: the house and the floor.
  for (const L of lifts) {
    const house = 44 + L.id + ' Hudson, ';
    if (feet > floors[4] - 0.4 && inside(L.room, x, z)) return house + 'roof';
    if (!inside(L.shaft, x, z)) continue;
    if (feet < -0.3) return house + 'cellar';
    let j = 0;
    while (j < 3 && feet > stops[j + 1] - 0.5) j++;
    return house + storey[j];
  }
}

// ---- The pit ----------------------------------------------------------
// Steel rungs down the inside of the gate wall, beside the opening.
function pitLadder(L) {
  const { zi, opening } = L,
    s = L.dir;
  const x = -s * (opening / 2 - 0.12),
    z = zi - 0.05;
  for (const dx of [-0.2, 0.2]) line(x + dx, pitFloor, z + 0.04, x + dx, -0.03, z + 0.04, 0.009, 0x34332f, 'pole', 'white', 'metal');
  for (let y = pitFloor + 0.28; y < 0; y += 0.28) line(x - 0.2, y, z, x + 0.2, y, z, 0.011, 0x3d3c38, 'pole', 'white', 'metal');
  const top = point(x, 0, zi + 0.05),
    foot = point(x, pitFloor, zi - 0.16);
  L.ladder = [
    [top.x, top.z, 0],
    [foot.x, foot.z, pitFloor],
  ];
  // A caged lamp on the wall, and a stop switch the mechanics use.
  ball(x + s * 0.38, -0.32, zi - 0.02, 0.05, 0.07, 0.05, 0xffd49a, 'white', 'glow');
  for (let a = 0; a < 4; a++) line(x + s * 0.38 + Math.cos(a * 1.57) * 0.04, -0.37, zi - 0.03 + Math.sin(a * 1.57) * 0.02, x + s * 0.38, -0.25, zi - 0.01, 0.002, 0x232220);
  box(x - s * 0.36, -0.5, zi - 0.015, 0.09, 0.14, 0.03, 0x4a2a1e, 'white', 0, 0, 0, 'metal');
  pole(x - s * 0.36, -0.5, zi - 0.03, 0.018, 0.02, 0xa3251c, 'white', 'metal');
  if (L.story === 'key') pitKey(L, x + s * 0.3, -0.62, zi - 0.012);
}
// What has gone down the gap between the platform and the sill in a
// century of loading, by house.
const finds = [
  ['pick', 'dime', 'butt', 'key'],
  ['flour', 'dime', 'pin', 'tie'],
  ['tie', 'penny', 'butt', 'cap'],
  ['cork', 'penny', 'cap', 'pin'],
  ['beans', 'dime', 'button', 'butt'],
  ['matches', 'cap', 'penny', 'button'],
  ['ticket', 'pencil', 'dime', 'pin'],
  ['screw', 'button', 'penny', 'key'],
];
// And one thing in each that only that house would have dropped.
function particular(L, x, y, z, a) {
  const id = L.id;
  if (id === 0) {
    // A yellow 45 adapter off the record shop's spindle.
    ring(x, y + 0.002, z, 0.017, 0.004, 0xe0b62a, Math.PI / 2, 0, 'porcelain');
    for (let k = 0; k < 3; k++) line(x, y + 0.002, z, x + Math.cos(a + k * 2.09) * 0.016, y + 0.002, z + Math.sin(a + k * 2.09) * 0.016, 0.0025, 0xe0b62a, 'box', 'white', 'porcelain');
    pole(x, y + 0.002, z, 0.0045, 0.004, 0xe0b62a, 'white', 'porcelain');
  } else if (id === 1) {
    // A lead soldier on his side, green coat, rifle at the slope.
    add('pole', x, y + 0.004, z, 0.008, 0.045, 0.008, 0x3a5a34, 'white', Math.PI / 2, a, 0, 'porcelain');
    ball(x + Math.cos(a) * 0.026, y + 0.004, z - Math.sin(a) * 0.026, 0.0045, 0.0045, 0.0045, 0xd8b090, 'white', 'porcelain');
    box(x, y + 0.001, z, 0.012, 0.002, 0.018, 0x6a6a5a, 'white', a, 0, 0, 'porcelain');
  } else if (id === 2) {
    // A brass ounce weight from the grocer's scale.
    pole(x, y + 0.006, z, 0.009, 0.012, 0xb08a3a, 'white', 'alloy');
    pole(x, y + 0.015, z, 0.004, 0.006, 0xb08a3a, 'white', 'alloy');
  } else if (id === 3) {
    // A star tip off a pastry bag.
    add('cap', x, y + 0.006, z, 0.014, 0.022, 0.014, 0xc8c4ba, 'white', Math.PI / 2, a, 0, 'alloy');
  } else if (id === 4) {
    // The stem of a clay pipe, the old tobacconist's.
    add('pole', x, y + 0.003, z, 0.006, 0.07, 0.006, 0xe6ded0, 'white', Math.PI / 2, a, 0, 'porcelain');
  } else if (id === 5) {
    // A drum key, out of a drummer's pocket at the Owl.
    add('pole', x, y + 0.003, z, 0.005, 0.03, 0.005, 0x9a968c, 'white', Math.PI / 2, a, 0, 'alloy');
    add('pole', x + Math.cos(a) * 0.015, y + 0.003, z - Math.sin(a) * 0.015, 0.004, 0.022, 0.004, 0x9a968c, 'white', 0, 0, Math.PI / 2, 'alloy');
  } else if (id === 6) {
    // A bone folder from the bookshop's packing table.
    box(x, y + 0.0015, z, 0.085, 0.003, 0.02, 0xe8dcc0, 'white', a, 0, 0, 'porcelain');
  } else {
    // A clock key: a square socket and a brass butterfly.
    pole(x, y + 0.003, z, 0.004, 0.02, 0xb8963a, 'white', 'alloy');
    box(x, y + 0.005, z, 0.026, 0.006, 0.01, 0xb8963a, 'white', a, 0, 0, 'alloy');
  }
}
function fallen(L) {
  const { zi, id } = L,
    s = L.dir;
  {
    const v = Math.sin(id * 7.31 + 2.1) * 9137.13;
    const u = v - Math.floor(v);
    particular(L, (u - 0.5) * L.opening * 0.6, pitFloor + 0.0004, zi - 0.22 - u * 0.25, u * 6.28);
  }
  const h = (n) => {
    const v = Math.sin(n * 12.9898 + id * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };
  const y = pitFloor + 0.0004;
  finds[id].forEach((kind, n) => {
    const x = (h(n) - 0.5) * L.opening * 0.8,
      z = zi - 0.06 - h(n + 9) * 0.35,
      a = h(n + 3) * 6.28;
    if (kind === 'dime') pole(x, y + 0.0007, z, 0.009, 0.00135, 0xb8b6ae, 'white', 'metal');
    else if (kind === 'penny') pole(x, y + 0.0008, z, 0.0095, 0.0015, 0x8a5a3a, 'white', 'metal');
    else if (kind === 'cap') {
      pole(x, y + 0.003, z, 0.0132, 0.006, [0xa52a22, 0x2d5c9a, 0xc9a43a][id % 3], 'white', 'metal');
    } else if (kind === 'butt') {
      box(x, y + 0.004, z, 0.022, 0.008, 0.008, 0xd9d2c0, 'white', a);
      box(x + Math.cos(a) * 0.014, y + 0.004, z - Math.sin(a) * 0.014, 0.008, 0.0082, 0.0082, 0xb98a4a, 'white', a);
    } else if (kind === 'key') {
      box(x, y + 0.0012, z, 0.04, 0.0024, 0.008, 0xc4a25a, 'white', a, 0, 0, 'metal');
      ring(x - Math.cos(a) * 0.026, y + 0.0012, z + Math.sin(a) * 0.026, 0.009, 0.0025, 0xc4a25a, Math.PI / 2, 0, 'metal');
    } else if (kind === 'pin') line(x, y + 0.0006, z, x + Math.cos(a) * 0.05, y + 0.0006, z - Math.sin(a) * 0.05, 0.0006, 0x2a2622);
    else if (kind === 'button') pole(x, y + 0.0012, z, 0.0058, 0.0024, 0xe8e2d2, 'white', 'porcelain');
    else if (kind === 'pick') box(x, y + 0.0004, z, 0.026, 0.0008, 0.03, 0x6a2a7a, 'white', a, 0, 0, 'porcelain');
    else if (kind === 'cork') add('pole', x, y + 0.012, z, 0.023, 0.044, 0.023, 0xb48a5a, 'white', Math.PI / 2, a, 0);
    else if (kind === 'pencil') line(x, y + 0.0035, z, x + Math.cos(a) * 0.07, y + 0.0035, z - Math.sin(a) * 0.07, 0.0035, 0xd8a83a);
    else if (kind === 'screw') pole(x, y + 0.002, z, 0.0012, 0.004, 0x9a9890, 'white', 'metal');
    else if (kind === 'ticket') box(x, y + 0.0002, z, 0.055, 0.0004, 0.028, 0xd7c49a, 'white', a);
    else if (kind === 'tie') line(x, y + 0.0008, z, x + Math.cos(a) * 0.09, y + 0.0008, z - Math.sin(a) * 0.09, 0.0016, 0x3a7a3a);
    else if (kind === 'matches') box(x, y + 0.002, z, 0.038, 0.004, 0.048, 0x1d1f26, 'white', a);
    else if (kind === 'beans')
      for (let i = 0; i < 14; i++) ball(x + (h(i + 20) - 0.5) * 0.12, y + 0.003, z + (h(i + 40) - 0.5) * 0.08, 0.011, 0.006, 0.008, 0x3a2216);
    else if (kind === 'flour') for (let i = 0; i < 5; i++) box(x + (h(i + 20) - 0.5) * 0.3, y + 0.0004, z + (h(i + 30) - 0.5) * 0.2, 0.12, 0.0008, 0.09, 0xe9e3d3, 'white', h(i) * 3);
  });
}
// The short lease's stop at the foot of the weight: a thread ladder down
// the weight's rail and their notice pinned by it.
const loading = ['Mon. & Thu. before 9', 'mornings to 7, flour days', '', 'Tue. & Sat. afternoons', 'Tue. & Fri. mornings'];
function stopNotice(L) {
  const { id, k } = L,
    secs = Math.round(stops[3] / k.speed + 2.5);
  return sheet('lift-lease' + id, 240, 300, '#ddd3b8', '#24221f', (c, w, h) => {
    c.textAlign = 'center';
    c.font = 'bold 14px Georgia';
    c.fillText('SHORT LEASE TENANTS’ ASSOCIATION', w / 2, 22, w - 16);
    c.font = '12px Georgia';
    c.fillText('No. ' + (44 + id) + ' Hudson, the weight', w / 2, 42);
    c.fillRect(30, 50, w - 60, 1);
    write(c, 'Board from the ladder when the car stands at the 4th floor. A pull on the rope sends the car down and the weight up, 34 ft. in ' + secs + ' seconds. Alight at the string ladder for the machine floor; the door gap is 3½ in. Two to a crossing. Parcels lashed to the crosshead. Not while the porter loads, ' + loading[id] + '. Rope greased Oct. 12; keep to the dry side.', 14, 72, { who: 'O. Pell', px: 15, width: w - 28, leading: 17 });
    c.font = hand('O. Pell', 16);
    c.textAlign = 'right';
    c.fillText('O. Pell, Sec.', w - 14, h - 16);
  }, 26000);
}
function stop(L) {
  const { zr } = L,
    s = L.dir;
  const x = L.wx - s * 0.3,
    z = zr + 0.01;
  // Two waxed threads with matchstick rungs, tied off on the rail bracket.
  const top = weightBase(L, stops[3]) + 1.5;
  for (const dx of [-0.012, 0.012]) line(x + dx, pitFloor, z, x + dx, top, z, 0.0006, 0xd8cfa8);
  for (let y = pitFloor + 0.03; y < top; y += 0.035) box(x, y, z, 0.034, 0.0022, 0.0022, 0xc9a26a);
  plane(x + s * 0.06, pitFloor + 0.045, zr - 0.009, 0.06, 0.075, 0xffffff, stopNotice(L), 0, 0, 0, 'lit');
  ball(x + s * 0.06, pitFloor + 0.1, zr - 0.004, 0.004, 0.004, 0.004, 0xb0a890, 'white', 'metal');
  // A watch glass on a wire, their lamp at the foot of the ladder.
  ball(x - s * 0.05, pitFloor + 0.035, z + 0.01, 0.014, 0.018, 0.014, 0xfff0c0, 'white', 'glow');
  ring(x - s * 0.05, pitFloor + 0.036, z + 0.01, 0.009, 0.0012, brass, Math.PI / 2, 0, 'metal');
  const lower = point(x, pitFloor, zr + 0.05),
    upper = point(L.wx - s * 0.18, top, L.zw);
  L.board = [
    [upper.x, upper.z, top],
    [lower.x, lower.z, pitFloor],
  ];
}
// On the weight's crosshead the short lease has lashed a deck: the end
// of a boxwood rule, a rail of hairpins.
function weightDeck(L, x0, y, z) {
  const s = L.dir;
  box(x0 - s * 0.16, y + 0.0015, z, 0.18, 0.003, 0.026, 0xd9c28a, 'wood');
  for (let i = 0; i < 9; i++) box(x0 - s * (0.08 + i * 0.0254 * 0.5 * 2) * 0.9, y + 0.0031, z + 0.011, 0.0008, 0.0002, 0.006, 0x2a2420);
  for (let i = 0; i < 6; i++) {
    const x = x0 - s * (0.08 + i * 0.03);
    line(x, y + 0.003, z - 0.012, x, y + 0.03, z - 0.012, 0.0006, 0x26221e);
  }
  line(x0 - s * 0.08, y + 0.03, z - 0.012, x0 - s * 0.23, y + 0.03, z - 0.012, 0.0006, 0x26221e);
  for (const dx of [0.1, 0.22]) line(x0 - s * dx, y + 0.001, z - 0.02, x0 - s * dx, y + 0.001, z + 0.02, 0.0007, 0xd8cfa8);
}

// ---- The machine room ---------------------------------------------------
const mechanic = [
  ['Shipper rope respliced at 3rd fl., new stop ball at top.', 'Cwt crosshead: thread, matchsticks, end of a rule, lashed on. Left as found.'],
  ['Flour in the controller again. Blew out contacts.', 'Pit: 2 lb. flour, a bread knife, cleared.'],
  ['Car switch contacts dressed, 2.', 'Treadle spring renewed.'],
  ['Car gate pickets riveted, 3.', 'Stop ball at 1st fl. slipping, reset.'],
  ['Coffee chaff in pit, swept. Sheave grooves wearing, quote to Carmody Est.', 'Cwt crosshead: thread, matchsticks, end of a rule, lashed on. Left as found.'],
  ['Leveling at 3rd fl. 1/2 in. low, adj.', 'Pit wet after the Perry St. main, pumped.'],
  ['Button 3 sticking, cleaned.', 'Gate contact at 1st fl. adj.'],
  ['1958 relay panel: 2 relays renewed.', 'Toe button DN replaced.'],
];
function logCard(L) {
  const { id, k } = L;
  return sheet('lift-log' + id, 300, 236, '#e6ddc4', '#1f2230', (c, w, h) => {
    c.font = 'bold 11px Georgia';
    c.textAlign = 'left';
    c.fillText(44 + id + ' HUDSON ST.   FREIGHT   ' + k.maker.split(' ')[0] + ' ' + k.year, 10, 16);
    c.font = '8px Georgia';
    c.fillText('DATE', 10, 32);
    c.fillText('WORK', 66, 32);
    c.fillText('MECH.', 262, 32);
    c.fillRect(8, 36, w - 16, 0.8);
    const rows = [
      ['3/4/25', 'Ropes gauged 1/2 in., wear in limits. Brake .012', 'F.D.'],
      ['9/9/25', mechanic[id][0], 'F.D.'],
      ['2/14/26', 'Oiled worm, 1 qt 600W. Governor tripped ' + Math.round(k.speed * 118 * 1.3) + ' f.p.m., sealed.', 'R.K.'],
      ['10/20/26', mechanic[id][1], 'F.D.'],
    ];
    rows.forEach(([d, t, m], n) => {
      const who = m === 'F.D.' ? 'elevator mechanic Frank Dolan' : 'elevator mechanic Ray Kowalski';
      const y = 52 + n * 46;
      c.font = hand(who, 11, 'pencil');
      c.fillText(d, 8, y);
      write(c, t, 66, y, { who, px: 11, width: 188, leading: 12.5, tool: 'pencil' });
      c.font = hand(who, 12, 'pencil');
      c.fillText(m, 262, y);
      c.fillRect(8, y + 30, w - 16, 0.4);
    });
  }, 30000);
}
function machineRoom(L) {
  const { D, half, zc, id, k } = L,
    s = L.dir;
  const R = floors[4];
  const hh = geo.headhouses[id],
    bay = bayOf(id);
  // Where the stair bulkhead's wall stands, if it laps into the bay.
  const lap = Math.max(0, hh.hi - bay[0]);
  const xc = -s * (half - lap), // inner limit on the core side
    xp = s * half;
  const h = 2.22,
    brickTone = 0x8a4f3a;
  L.room = rect(Math.min(xc, xp), Math.max(xc, xp), -D / 2, D / 2 + 0.12);
  const mid = (xc + xp) / 2,
    wide = Math.abs(xp - xc);
  // Brick on three sides; the bulkhead's own wall on the fourth.
  wall(s * (half + 0.07), R + h / 2, 0, 0.14, h, D + 0.24, brickTone, 'brick');
  if (lap < 0.05) wall(-s * (half + 0.06), R + h / 2, 0, 0.12, h, D + 0.24, brickTone, 'brick');
  // The back wall with a wired-glass window onto the yards.
  const zb = -D / 2 - 0.04;
  const wx0 = mid + s * 0.1;
  const win = [0.56, 0.62],
    sill = 1.05;
  for (const side of [-1, 1]) {
    const edge = wx0 + side * win[0] / 2,
      far = side * s > 0 ? xp + s * 0.14 : xc - s * 0.12,
      w = Math.abs(far - edge);
    wall((edge + far) / 2, R + h / 2, zb, w, h, 0.12, brickTone, 'brick');
  }
  wall(wx0, R + sill / 2, zb, win[0], sill, 0.12, brickTone, 'brick');
  wall(wx0, R + (h + sill + win[1]) / 2, zb, win[0], h - sill - win[1], 0.12, brickTone, 'brick');
  plane(wx0, R + sill + win[1] / 2, zb, win[0], win[1], 0xb8c4c0, 'white', 0, 0, 0, 'wired');
  for (const dx of [-0.14, 0, 0.14]) box(wx0 + dx, R + sill + win[1] / 2, zb + 0.01, 0.018, win[1], 0.03, 0x3d3a34);
  // The front, with a steel door the mechanics keep padlocked.
  const door = 0.78,
    dx = xc + s * (0.12 + door / 2),
    zf = D / 2 + 0.04;
  for (const side of [-1, 1]) {
    const edge = dx + side * door / 2,
      far = side * s > 0 ? xp + s * 0.14 : xc - s * 0.12,
      w = Math.abs(far - edge);
    if (w > 0.01) wall((edge + far) / 2, R + h / 2, zf, w, h, 0.12, brickTone, 'brick');
  }
  wall(dx, R + (h + 1.98) / 2, zf, door, h - 1.98, 0.12, brickTone, 'brick');
  const hasp = dx - s * (door / 2 - 0.08);
  const leaf = () => {
    box(dx, R + 0.09 + 0.945, zf + 0.03, door - 0.02, 1.89, 0.04, 0x5a6058, 'white', 0, 0, 0, 'metal');
    for (const y of [0.35, 1.0, 1.65]) box(dx, R + y, zf + 0.052, door - 0.08, 0.035, 0.004, 0x4a5048, 'white', 0, 0, 0, 'metal');
    box(hasp, R + 1.05, zf + 0.06, 0.03, 0.1, 0.012, 0x3a3631, 'white', 0, 0, 0, 'metal');
  };
  if (L.story === 'key') {
    // This one opens, for whoever has the key from the pit.
    let opened = false;
    L.door = swing(dx + s * (door / 2 - 0.01), R, zf + 0.03, s * 1.45, {
      title: ['Open the machine room', 'Close the machine room', 'Try the door'],
      sound: 'door',
      time: 1.1,
      reach: 1.5,
      shut: [dx, R + 0.09 + 0.945, zf + 0.03, door - 0.02, 1.89, 0.06],
      locked: 'Padlocked. The elevator company has the key.',
      then(open, audio, notify) {
        L.open = open;
        if (open && !opened) {
          opened = true;
          notify('The key turns the padlock. Warm oil and dust; the motor ticks as it cools.', 3400);
          worked.listen?.('egg', { id: 'lift-machine-room', name: 'The machine room', line: 'Took the mechanic’s key from the pit of 49 and opened the lift’s machine room on the roof.' });
        }
      },
    }, leaf);
    calendarAndLunch(L, mid, R, zb, xc, s, D);
  } else {
    leaf();
    solid(dx, R + 0.09 + 0.945, zf + 0.03, door - 0.02, 1.89, 0.06);
    ring(hasp, R + 0.99, zf + 0.075, 0.018, 0.004, 0x9a958a, 0, 0, 'metal');
    box(hasp, R + 0.955, zf + 0.075, 0.034, 0.03, 0.016, 0x7a6a3a, 'white', 0, 0, 0, 'metal');
    touch(hasp, R + 1.0, zf + 0.08, 0.12, 1.4, 'Try the door', (audio, notify) => {
      audio.hand('locked');
      notify('Padlocked. The elevator company has the key.', 2600);
    }).arm = true;
  }
  // The roof: a slab, felt, and a coping a little under the bulkhead's.
  box(mid, R + h + 0.05, 0, wide + 0.3, 0.1, D + 0.36, 0x6a5a4a, 'stone');
  box(mid, R + h + 0.105, 0, wide + 0.26, 0.01, D + 0.32, 0x2a2826);
  // Inside: the machine floor, the traction machine over the shaft, the
  // governor, the controller on the back wall.
  box(mid, R - 0.01, 0, wide, 0.02, D, 0x5a5750, 'stone');
  for (let i = 0; i < 5; i++) box(mid + (i - 2) * 0.27, R + 0.0005, -0.2 + ((i * 7) % 5) * 0.12, 0.2, 0.001, 0.14, 0x1d1a15, 'white', i);
  const zs = zc - 0.32,
    my = R + 0.32;
  // Traction sheave, half below the floor, and the bed it turns on.
  L.machine = { zs, my };
  for (const dz of [-0.24, 0.24]) {
    box(s * 0.42, R + 0.06, zs + dz, 1.0, 0.12, 0.08, 0x2d2c29, 'white', 0, 0, 0, 'metal');
    solid(s * 0.42, R + 0.06, zs + dz, 1.0, 0.12, 0.08);
  }
  moving(
    L,
    0,
    R + 0.07,
    zs,
    (m) => {
      m.makeRotationX(L.y / 0.32);
      return settled(L);
    },
    () => {
      ring(0, R + 0.07, zs, 0.32, 0.035, 0x3a3936, 0, Math.PI / 2, 'metal');
      for (const dx of [-0.05, 0, 0.05]) ring(dx, R + 0.07, zs, 0.3, 0.008, 0x55524c, 0, Math.PI / 2, 'metal');
      for (let a = 0; a < 6; a++) line(0, R + 0.07, zs, 0, R + 0.07 + Math.sin(a * 1.047) * 0.29, zs + Math.cos(a * 1.047) * 0.29, 0.018, 0x34332f, 'box', 'white', 'metal');
      pole(0, R + 0.07, zs, 0.06, 0.16, 0x2a2926, 'white', 'metal');
    },
  );
  solid(0, R + 0.2, zs, 0.16, 0.4, 0.66);
  // Worm gear case, brake drum, motor, in a line along the shaft.
  box(s * 0.22, my, zs, 0.22, 0.5, 0.48, 0x3e4a44, 'white', 0, 0, 0, 'metal');
  box(s * 0.22, my + 0.27, zs, 0.18, 0.05, 0.4, 0x34403a, 'white', 0, 0, 0, 'metal');
  solid(s * 0.22, my, zs, 0.22, 0.5, 0.48);
  moving(
    L,
    s * 0.42,
    my,
    zs,
    (m) => {
      m.makeRotationX(L.y * 9);
      return settled(L);
    },
    () => {
      add('pole', s * 0.42, my, zs, 0.27, 0.09, 0.27, 0x4a4844, 'white', 0, 0, Math.PI / 2, 'metal');
      for (let a = 0; a < 3; a++) box(s * 0.42, my + Math.sin(a * 2.09) * 0.11, zs + Math.cos(a * 2.09) * 0.11, 0.092, 0.02, 0.02, 0x2a2926, 'white', 0, a * 2.09, 0, 'metal');
    },
  );
  // Brake: two arms with shoes, lifted by a magnet while the car runs.
  for (const side of [-1, 1]) {
    moving(
      L,
      s * 0.42,
      my + 0.3,
      zs + side * 0.16,
      (m) => {
        m.makeRotationX(side * (L.phase === 'run' || L.phase === 'start' ? 0.06 : 0));
        return settled(L);
      },
      () => {
        box(s * 0.42, my + 0.08, zs + side * 0.16, 0.06, 0.46, 0.03, 0x2b2a27, 'white', 0, 0, 0, 'metal');
        box(s * 0.42, my, zs + side * 0.145, 0.08, 0.14, 0.02, 0x6a5a48, 'white', 0, 0, 0, 'metal');
      },
    );
  }
  add('pole', s * 0.42, my + 0.34, zs, 0.12, 0.3, 0.12, 0x2b3a36, 'white', Math.PI / 2, 0, 0, 'metal');
  add('pole', s * 0.66, my, zs, 0.34, 0.3, 0.34, 0x384a3f, 'white', 0, 0, Math.PI / 2, 'metal');
  add('pole', s * 0.82, my, zs, 0.3, 0.04, 0.3, 0x2a2926, 'white', 0, 0, Math.PI / 2, 'metal');
  for (const dz of [-0.13, 0.13]) box(s * 0.66, R + 0.1, zs + dz, 0.26, 0.08, 0.05, 0x2d2c29, 'white', 0, 0, 0, 'metal');
  solid(s * 0.66, my, zs, 0.34, 0.36, 0.34);
  box(s * 0.66, my + 0.19, zs, 0.1, 0.03, 0.12, 0xb8a060, 'white', 0, 0, 0, 'metal');
  // The deflector sheave for the weight's ropes.
  moving(
    L,
    L.wx,
    R + 0.07,
    L.zw + 0.15,
    (m) => {
      m.makeRotationX(-L.y / 0.15);
      return settled(L);
    },
    () => {
      ring(L.wx, R + 0.07, L.zw + 0.15, 0.15, 0.025, 0x3a3936, 0, Math.PI / 2, 'metal');
      for (let a = 0; a < 4; a++) line(L.wx, R + 0.07, L.zw + 0.15, L.wx, R + 0.07 + Math.sin(a * 1.57) * 0.14, L.zw + 0.15 + Math.cos(a * 1.57) * 0.14, 0.012, 0x34332f, 'box', 'white', 'metal');
    },
  );
  for (const dx of [-0.05, 0, 0.05]) line(L.wx + dx * 0.6, R + 0.22, L.zw + 0.15, dx, R + 0.39, zs, 0.0065, 0x4a4845, 'pole', 'white', 'metal');
  // Governor on its stand, its fly-balls spinning with the car.
  const gx = -s * (half - 0.1);
  box(gx, R + 0.2, zc, 0.12, 0.4, 0.2, 0x3a3936, 'white', 0, 0, 0, 'metal');
  solid(gx, R + 0.2, zc, 0.12, 0.4, 0.2);
  moving(
    L,
    gx,
    R + 0.42,
    zc,
    (m) => {
      m.makeRotationX(L.y / 0.13);
      return settled(L);
    },
    () => {
      ring(gx, R + 0.42, zc, 0.13, 0.014, 0x3a3936, 0, Math.PI / 2, 'metal');
      for (let a = 0; a < 3; a++) line(gx, R + 0.42, zc, gx, R + 0.42 + Math.sin(a * 2.09) * 0.12, zc + Math.cos(a * 2.09) * 0.12, 0.01, 0x34332f, 'box', 'white', 'metal');
    },
  );
  moving(
    L,
    gx,
    R + 0.72,
    zc,
    (m) => {
      m.makeRotationY(L.y * 2.2);
      return settled(L);
    },
    () => {
      pole(gx, R + 0.68, zc, 0.012, 0.3, 0x55524c, 'white', 'metal');
      for (const side of [-1, 1]) {
        line(gx, R + 0.8, zc, gx + side * 0.09, R + 0.68, zc, 0.006, 0x55524c, 'pole', 'white', 'metal');
        ball(gx + side * 0.1, R + 0.67, zc, 0.06, 0.06, 0.06, 0x8a8478, 'white', 'metal');
      }
    },
  );
  // The controller: a slate panel with its contactors, a knife switch.
  const cxp = -s * Math.max(0.3, half - lap - 0.5),
    zp = -D / 2 + 0.03;
  box(cxp, R + 0.85, zp, 0.62, 1.2, 0.035, 0x2c2e30, 'stone');
  for (const side of [-1, 1]) box(cxp + side * 0.33, R + 0.6, zp + 0.03, 0.03, 1.2, 0.03, 0x34332f, 'white', 0, 0, 0, 'metal');
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) box(cxp + (c - 1) * 0.17, R + 1.18 - r * 0.2, zp + 0.035, 0.1, 0.12, 0.05, r ? 0x3a3734 : 0x5a3a2a, 'white', 0, 0, 0, 'metal');
  for (const [n, way] of [[-1, 1], [1, -1]]) {
    moving(
      L,
      cxp + n * 0.12,
      R + 0.5,
      zp + 0.05,
      (m) => {
        m.makeTranslation(0, 0, Math.sign(L.thrown) === way && (L.phase === 'run' || L.phase === 'start') ? -0.015 : 0);
        return settled(L);
      },
      () => {
        box(cxp + n * 0.12, R + 0.5, zp + 0.06, 0.13, 0.16, 0.04, 0x4a3a2a, 'white', 0, 0, 0, 'metal');
        box(cxp + n * 0.12, R + 0.5, zp + 0.085, 0.09, 0.03, 0.02, 0xb89a5a, 'white', 0, 0, 0, 'metal');
      },
    );
  }
  for (const dx of [-0.1, 0, 0.1]) line(cxp + dx, R + 1.3, zp + 0.05, cxp + dx, R + 1.38, zp + 0.1, 0.006, 0x8a8478, 'box', 'white', 'metal');
  solid(cxp, R + 0.75, zp + 0.04, 0.68, 1.5, 0.1);
  plane(dx + s * 0.0, R + 1.35, zf - 0.065, 0.2, 0.157, 0xffffff, logCard(L), Math.PI, 0, 0, 'lit');
  // A bare bulb on its cord, an oil can, a rag.
  line(mid, R + h, -0.1, mid, R + h - 0.32, -0.1, 0.004, 0x1a1a1a);
  ball(mid, R + h - 0.36, -0.1, 0.055, 0.075, 0.055, 0xffe2b0, 'white', 'glow');
  pole(xc + s * 0.25, R + 0.08, -D / 2 + 0.25, 0.05, 0.16, 0x6a6a5a, 'white', 'metal');
  line(xc + s * 0.25, R + 0.16, -D / 2 + 0.25, xc + s * 0.33, R + 0.3, -D / 2 + 0.25, 0.006, 0x6a6a5a, 'pole', 'white', 'metal');
  box(xc + s * 0.4, R + 0.008, -D / 2 + 0.4, 0.22, 0.016, 0.15, 0x8a7d62, 'white', 0.4);
  // How a hand small enough to get under the door sends the car: the
  // shipper rope where there is one, the contactors where there is not.
  if (k.control !== 'rope') {
    for (const [n, up] of [[-1, true], [1, false]]) {
      const x = cxp + n * 0.12;
      box(x, R + 0.15, zp + 0.045, 0.08, 0.06, 0.03, up ? 0x6a3a2a : 0x3a4a5a, 'white', 0, 0, 0, 'metal');
      touch(x, R + 0.15, zp + 0.07, 0.06, 0.32, () => (up ? 'Push in the up contactor: send the car up' : 'Push in the down contactor: send the car down'), (audio, notify) => request(L, up ? 3 : 0, audio, notify), () => lens.height < 0.5 && L.phase === 'idle' && (up ? L.at < 3 : L.at > 0));
    }
  } else {
    // The operating sheave the rope turns, linked to the controller.
    moving(
      L,
      L.ropeX,
      R + 0.55,
      L.ropeZ + 0.07,
      (m) => {
        m.makeRotationX(0.9 * L.thrown);
        return settled(L);
      },
      () => {
        ring(L.ropeX, R + 0.55, L.ropeZ + 0.07, 0.07, 0.008, 0x3a3936, 0, Math.PI / 2, 'metal');
        line(L.ropeX, R + 0.55, L.ropeZ + 0.07, L.ropeX, R + 0.62, L.ropeZ + 0.07, 0.006, 0x3a3936, 'box', 'white', 'metal');
      },
    );
    // The short lease's string ladder down to the weight at the top of its run.
    const lx = L.wx - s * 0.18,
      bottom = weightBase(L, 0) + 1.5;
    for (const ddx of [-0.012, 0.012]) line(lx + ddx, bottom, L.zw, lx + ddx, R, L.zw, 0.0006, 0xd8cfa8);
    for (let y = bottom + 0.03; y < R; y += 0.035) box(lx, y, L.zw, 0.034, 0.0022, 0.0022, 0xc9a26a);
    const upper = point(lx, R, L.zw + 0.18),
      lower = point(lx, bottom, L.zw);
    L.string = [
      [upper.x, upper.z, R],
      [lower.x, lower.z, bottom],
    ];
  }
}

// ---- The shipper rope from outside the car ----------------------------
// From the pit, the weight or the machine room a pull runs the car to the
// end of its travel, where the stop ball throws the controller back.
function shaftRope(L) {
  if (L.k.control !== 'rope') return;
  const x = L.ropeX,
    z = L.ropeZ;
  const bounds = new T.Box3().setFromPoints([point(x - 0.05, pitFloor, z - 0.05), point(x + 0.05, floors[4] + 0.5, z + 0.05)]);
  const way = () => (L.at === 0 ? true : L.at === 3 ? false : lookingUp());
  touchBox(
    bounds,
    1.45,
    () => (L.phase !== 'idle' ? 'The rope is running' : way() ? 'Pull down on the rope: send the car up' : 'Pull up on the rope: send the car down'),
    (audio, notify) => {
      if (L.phase === 'idle') request(L, way() ? 3 : 0, audio, notify);
    },
    [...L.skip, ...L.follow.map((f) => f.b)],
  ).available = () => !inCar(L);
}
function inCar(L) {
  const p = eye.position;
  return inside(L.platform, p.x, p.z) && Math.abs(p.y - 0.923 * lens.height - L.y) < 0.3;
}

// ---- Climbs: the pit ladder, the thread ladder to the weight, the
// string ladder to the machine floor --------------------------------------
function passage(p, y, upper, lower, down, up, range = 0.13) {
  const rising = Math.abs(y - lower[2]) < 0.009;
  const a = rising ? lower : upper;
  if (Math.abs(y - a[2]) > 0.009 || Math.hypot(p.x - a[0], p.z - a[1]) > range) return;
  return { first: [p.x, p.z, y], upper, lower, up: rising, name: rising ? up : down };
}
export function liftClimb(p, feet, h) {
  for (const L of lifts) {
    if (!inside(L.room, p.x, p.z, 0.3)) continue;
    if (!L.ladder) return;
    const [top, foot] = L.ladder;
    if (h > 0.071) {
      if (Math.abs(feet - pitFloor) < 0.009) return { ...passage(p, feet, top, foot, '', 'Shrink and climb out of the pit', 1.2), fit: 0.07 };
      return;
    }
    // Down the ladder only with the car away from the bottom landing; with
    // it there, only something as small as what falls down the gap fits.
    const open = L.y > 2.3 || h < 0.01;
    let r = passage(p, feet, top, foot, h < 0.01 && L.y < 2.3 ? 'Drop through the gap by the sill' : 'Climb down into the pit', 'Climb out of the pit');
    if (r && !r.up && !open) r = undefined;
    if (!r && L.board && L.at === 3 && L.phase === 'idle') r = passage(p, feet, ...L.board, 'Climb down to the pit', 'Climb onto the weight');
    if (!r && L.string && L.at === 0 && L.phase === 'idle') r = passage(p, feet, ...L.string, 'Climb down the string ladder', 'Climb the string ladder', 0.16);
    return r;
  }
}

// ---- What the lifts are doing today --------------------------------------
// Stencils on the crates, one small sheet each.
function stencil(name, lines, ink = '#24201b') {
  return sheet(name, 256, 96, null, ink, (c, w, h) => {
    lines.forEach((t, n) => centred(c, t, w / 2, 30 + n * 36, n ? 22 : 30, 'Arial', 'bold'));
  }, 6000);
}
// A slatted crate, built about its middle in the current frame.
function crate(x, y, z, w, h, d, tone, face) {
  for (const side of [-1, 1]) {
    box(x + side * (w / 2 - 0.01), y, z, 0.02, h, d, tone, 'wood');
    for (const k of [-1, 0, 1]) box(x, y + k * (h / 3), z + side * (d / 2 - 0.01), w - 0.04, h / 3 - 0.012, 0.02, new T.Color(tone).multiplyScalar(0.92 + 0.05 * k).getHex(), 'wood');
  }
  box(x, y + h / 2 - 0.01, z, w - 0.04, 0.02, d - 0.04, tone, 'wood');
  for (const side of [-1, 1]) box(x + side * (w / 2 - 0.035), y, z + d / 2 + 0.004, 0.05, h, 0.012, new T.Color(tone).multiplyScalar(0.8).getHex(), 'wood');
  if (face) plane(x, y, z + d / 2 + 0.012, w * 0.7, w * 0.26, 0xffffff, face, 0, 0, 0, 'lit');
}
// In the car, riding with it.
function cargo(L) {
  const { cx, zr } = L,
    s = L.dir;
  if (L.story === 'truck') {
    // The cellar hand truck, stood up against the back of the car, a moving
    // blanket folded over its handles.
    const x = -s * (cx - 0.3),
      z = zr + 0.05,
      green = 0x34503a;
    for (const side of [-1, 1]) {
      line(x + side * 0.19, 0.08, z + 0.36, x + side * 0.17, 1.28, z + 0.03, 0.015, green, 'pole', 'white', 'metal');
      add('pole', x + side * 0.25, 0.12, z + 0.33, 0.24, 0.055, 0.24, 0x1b1a18, 'white', 0, 0, Math.PI / 2, 'metal');
      line(x + side * 0.17, 1.28, z + 0.03, x + side * 0.12, 1.36, z + 0.1, 0.017, 0x1d1c1a, 'pole', 'white', 'metal');
    }
    add('pole', x, 0.12, z + 0.33, 0.03, 0.5, 0.03, 0x2a2926, 'white', 0, 0, Math.PI / 2, 'metal');
    for (let k = 0; k < 3; k++) line(x - 0.18, 0.4 + k * 0.3, z + 0.28 - k * 0.075, x + 0.18, 0.4 + k * 0.3, z + 0.28 - k * 0.075, 0.009, green, 'pole', 'white', 'metal');
    box(x, 0.012, z + 0.47, 0.38, 0.012, 0.22, 0x5d5c56, 'white', 0, 0, 0, 'metal');
    box(x, 1.12, z + 0.1, 0.42, 0.34, 0.06, 0x4a5868, 'white', 0.25);
    box(x, 1.29, z + 0.07, 0.42, 0.04, 0.1, 0x3e4a58, 'white', 0.25);
  } else if (L.story === 'busy') {
    // Sent down from the 4th floor with nobody in it.
    crate(-s * (cx - 0.27), 0.23, zr + 0.25, 0.5, 0.46, 0.42, 0x9c7a50, stencil('lift-crate48', ['VILLAGE COFFEE', '48 HUDSON ST. N.Y.']));
  }
}
// 45: a crate on the sill holds the gate open; push it into the car and
// the gate will shut and the car run, the crate going with it.
function propped(L) {
  const { opening, D } = L,
    s = L.dir;
  const w = 0.48,
    h = 0.42,
    d = 0.3,
    x = s * (opening / 2 - 0.4),
    z = D / 2 + 0.035 - 0.11,
    push = -0.42;
  const a = point(0, 0, 0),
    b = point(0, 0, push);
  const rest = new T.Box3().setFromPoints([point(x - w / 2, 0, z - d / 2), point(x + w / 2, h, z + d / 2)]);
  const P = { s: 0, goal: 0, dx: b.x - a.x, dz: b.z - a.z, rest };
  // Made over both rests so that it is indexed where it will go.
  P.b = solid(x, h / 2, z + push / 2, w, h, d - push);
  P.t = touchBox(
    rest.clone(),
    1.7,
    () => 'Push the crate into the car',
    (audio, notify) => {
      if (P.goal) return;
      P.goal = 1;
      L.audio = audio;
      carSound(L, 'pass');
      wake(L);
      worked.listen?.('thing', { what: 'lift crate' });
    },
    [P.b],
  );
  P.t.available = () => P.s === 0 && L.at === 0 && L.phase === 'idle';
  P.t.fine = 0.4;
  L.prop = P;
  moving(
    L,
    0,
    0,
    0,
    (m) => {
      m.makeTranslation(0, P.s >= 1 ? L.y : 0, push * ease(P.s));
      return settled(L) && (P.s === 0 || P.s === 1);
    },
    () => crate(x, h / 2, z, w, h, d, 0xa08462, stencil('lift-crate45', ['TINY TOWN', '45 HUDSON ST.'], '#3a2a20')),
  );
}

// 49: the mechanic's key to the machine room, on a nail by the pit's stop
// switch, where the next man down would look for it.
function pitKey(L, x, y, z) {
  line(x, y + 0.02, z + 0.004, x, y + 0.02, z - 0.03, 0.0025, 0x6a6660, 'pole', 'white', 'metal');
  moving(
    L,
    0,
    0,
    0,
    (m) => {
      m.makeTranslation(0, L.key ? -0.75 : 0, 0);
      return true;
    },
    () => {
      ring(x, y + 0.012, z - 0.02, 0.009, 0.0022, 0x8a867c, 0, 0, 'metal');
      box(x, y - 0.018, z - 0.02, 0.009, 0.045, 0.0025, 0xb59a5a, 'white', 0, 0, 0, 'metal');
      for (const dy of [-0.032, -0.024]) box(x + 0.006, y + dy, z - 0.02, 0.006, 0.004, 0.0025, 0xb59a5a, 'white', 0, 0, 0, 'metal');
      // A brass tag on a split ring.
      box(x - 0.012, y - 0.005, z - 0.016, 0.022, 0.03, 0.0015, 0xc4a860, 'white', 0, 0, 0.25, 'metal');
    },
  );
  touch(x, y - 0.01, z - 0.02, 0.05, 0.9, 'Take the key off the nail', (audio, notify) => {
    L.key = true;
    if (L.door) L.door.locked = false;
    wake(L);
    audio.hand?.('key');
    notify('A padlock key on a brass tag stamped MACH. RM. 49 HUDSON.', 3200);
    worked.listen?.('thing', { what: 'machine room key' });
  }, () => !L.key);
}
// The mechanic's October, on the machine-room wall: the elevator company's
// calendar, his calls pencilled in.
function calendar(L) {
  const who = 'elevator mechanic Frank Dolan';
  return sheet('lift-calendar', 220, 300, '#ebe4d2', '#1f2026', (c, w, h) => {
    c.fillStyle = '#7a2a22';
    c.fillRect(0, 0, w, 54);
    c.fillStyle = '#efe6cf';
    centred(c, L.k.maker, w / 2, 20, 12);
    centred(c, 'SERVICE DEPARTMENT · CIRCLE 7-4410', w / 2, 40, 9, 'Georgia', '');
    c.fillStyle = '#1f2026';
    centred(c, 'OCTOBER 2026', w / 2, 74, 17);
    const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
      cw = (w - 16) / 7;
    days.forEach((d, i) => centred(c, d, 8 + cw * (i + 0.5), 94, 10));
    const notes = { 6: 'Bleecker', 13: '49 Hud.', 15: 'pay', 20: '49 Hud. pit', 22: 'Local 1', 29: '49 · 51' };
    for (let day = 1; day <= 31; day++) {
      const k = day + 3,
        col = k % 7,
        row = Math.floor(k / 7);
      const x = 8 + cw * col,
        y = 102 + row * 38;
      c.strokeStyle = '#8a8478';
      c.lineWidth = 0.6;
      c.strokeRect(x, y, cw, 38);
      c.font = 'bold 10px Georgia';
      c.textAlign = 'left';
      c.fillText(String(day), x + 3, y + 11);
      if (notes[day]) {
        c.font = hand(who, 10, 'pencil');
        c.fillText(notes[day], x + 2, y + 29, cw - 3);
      }
      if (day === 29) {
        c.strokeStyle = '#3a3a40';
        c.lineWidth = 1.2;
        c.beginPath();
        c.ellipse(x + cw / 2, y + 19, cw / 2 - 2, 17, 0, 0, 6.283);
        c.stroke();
      }
    }
  }, 30000);
}
// His lunch on the machine floor and the calendar by the window.
function calendarAndLunch(L, mid, R, zb, xc, s, D) {
  const wx = s * (L.half - 0.004),
    cz = D / 2 - 0.5;
  plane(wx, R + 1.5, cz, 0.22, 0.3, 0xffffff, calendar(L), (-s * Math.PI) / 2, 0, 0, 'lit');
  ball(wx - s * 0.004, R + 1.67, cz, 0.006, 0.006, 0.006, 0x6a6660, 'white', 'metal');
  // A black lunch pail with its domed lid, the thermos in the lid's clips.
  const x = xc + s * 0.22,
    z = -D / 2 + 0.62;
  box(x, R + 0.1, z, 0.28, 0.2, 0.17, 0x1d1e1f, 'white', 0, 0, 0, 'metal');
  add('pole', x, R + 0.2, z, 0.28, 0.17, 0.12, 0x232425, 'white', 0, Math.PI / 2, Math.PI / 2, 'metal');
  line(x - 0.12, R + 0.27, z, x + 0.12, R + 0.27, z, 0.006, 0x8a8780, 'pole', 'white', 'metal');
  pole(x + s * 0.24, R + 0.14, z + 0.02, 0.045, 0.28, 0x6e7a70, 'white', 'metal');
  pole(x + s * 0.24, R + 0.3, z + 0.02, 0.04, 0.05, 0x2a2b2c, 'white', 'metal');
}
