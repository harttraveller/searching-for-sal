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
import { box, wall, plane, line, pole, ball, ring, solid, group, point, animateParts, lettering, eye } from './render.js';
import { iron, brass } from './block.js';
import * as geo from './geography.js';
import { touch, touchBox } from './touch.js';
import { worked } from './works.js';
import { lens } from './lens.js';
import { hand, write } from './handwriting.js';

const { floors, plans } = geo;
const stops = floors.slice(0, 4),
  storey = ['1st floor', '2nd floor', '3rd floor', '4th floor'];
export const pitFloor = -1.05;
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
  { year: 1903, control: 'rope', maker: 'OTIS BROTHERS & CO.', city: 'NEW YORK', lbs: 1500, car: 'wood', speed: 0.95, paint: 0x3f4b3c, firm: "O'SHEA DRY GOODS" },
  { year: 1921, control: 'rope', maker: 'A. B. SEE ELEVATOR CO.', city: 'NEW YORK', lbs: 2500, car: 'cage', speed: 1.05, paint: 0x5d4a33, firm: 'RUGGIERO BAKERY' },
  { year: 1912, control: 'switch', maker: 'GURNEY ELEVATOR CO.', city: 'NEW YORK', lbs: 2000, car: 'cage', speed: 1.1, paint: 0x2f4a44, firm: 'H. LUTZ, GROCER' },
  { year: 1899, control: 'rope', maker: 'SPRAGUE ELECTRIC ELEVATOR CO.', city: 'NEW YORK', lbs: 1500, car: 'wood', speed: 0.9, paint: 0x5a2f27, firm: 'FERRARA' },
  { year: 1897, control: 'rope', maker: 'OTIS BROTHERS & CO.', city: 'NEW YORK', lbs: 1200, car: 'wood', speed: 0.9, paint: 0x31383a, firm: 'J. HALPERN, TOBACCO' },
  { year: 1924, control: 'switch', maker: 'A. B. SEE ELEVATOR CO.', city: 'NEW YORK', lbs: 2500, car: 'cage', speed: 1.15, paint: 0x3b2a2e, firm: 'MERCIER' },
  { year: 1926, control: 'buttons', maker: 'OTIS ELEVATOR COMPANY', city: 'NEW YORK', lbs: 3000, car: 'steel', speed: 1.25, paint: 0x47504a, firm: 'ORIEL HOLDING CORP.' },
  { year: 1906, control: 'buttons', maker: 'WARNER ELEVATOR MFG. CO.', city: 'CINCINNATI', lbs: 2000, car: 'cage', speed: 1.2, paint: 0x2c3c4c, firm: 'AUERBACH', converted: 1958 },
];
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
  }, 22000);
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
    last: 0,
    timer: 0,
    seen: 0,
    seenWeight: 0,
    lever: 1,
    thrown: 0,
    passed: 0,
    audio: null,
    notify: null,
    mechs: [],
    follow: [],
  };
  group((p.dir * (v0 + v1)) / 2, 0, -(d0 + d1) / 2, 0, () => build(L));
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
  // The shipper rope runs through the car at the front corner on the
  // party-wall side; the gate folds the other way.
  L.ropeX = s * (cx - 0.085);
  L.ropeZ = zf - 0.14;
  L.shaft = rect(-half, half, -D / 2, zi);
  L.platform = rect(-cx, cx, zr, zi);
  L.guard = rect(-0.42, 0.42, -D / 2, zr - 0.01);
  const paint = k.paint,
    steel = 0x3a3936,
    oak = 0x9a7650,
    grime = 0x4a4136;
  const top = floors[4] - 0.2; // underside of the machine floor
  L.top = top;
  L.weightTop = top - 0.32 - 1.5; // weight's base with the car at the bottom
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
    const wx = side * 0.37;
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
    box(0, level + header + above / 2, D / 2 - front / 2, W, above, front, j % 2 ? 0x8a8070 : 0x847a6a, 'wood');
    landing(L, j, level, opening);
  }
  box(0, pitFloor / 2 - 0.05, D / 2 - front / 2, W, -pitFloor - 0.1, front, 0x6c6a64, 'stone');
  box(s * (half - 0.006), pitFloor / 2, 0, 0.012, -pitFloor, D, 0x6c6a64, 'stone');
  // The pit: a concrete floor a metre below the ground landing.
  box(0, pitFloor - 0.06, 0, W, 0.12, D, 0x7b7970, 'stone');
  pitContents(L);
  overhead(L);
  car(L);
  weight(L);
  ropes(L);
}

// ---- A landing ---------------------------------------------------------
function landing(L, j, level, opening) {
  const { D, half, k, id } = L,
    s = L.dir;
  const zg = D / 2 + 0.035,
    wood = k.year < 1915;
  const jamb = half - opening / 2;
  // Jambs, header and the steel sill, worn bright where the trucks cross.
  const guide = Math.min(3.02, (j < 3 ? stops[j + 1] : floors[4]) - level - 0.17);
  for (const side of [-1, 1]) {
    wall(side * (half - jamb / 2), level + header / 2, D / 2 - front / 2, jamb, header, front, 0x5b5145, 'wood');
    box(side * (opening / 2 + 0.03), level + guide / 2, zg, 0.035, guide, 0.05, iron, 'white', 0, 0, 0, 'metal');
  }
  box(0, level + header + 0.03, D / 2 + 0.004, opening + 0.02, 0.06, 0.012, 0x4b4239, 'wood');
  box(0, level - 0.004, D / 2 - front / 2, opening, 0.012, front, 0x5d5a55, 'white', 0, 0, 0, 'metal');
  box(0, level + 0.0025, D / 2 - front / 2, opening * 0.55, 0.002, front * 0.8, 0x8c8a84, 'white', 0, 0, 0, 'metal');
  // Chalk on the inside of the gate wall, for the car going past.
  plane(-s * (opening / 2 - 0.35), level + header + 0.55, D / 2 - front - 0.002, 0.52, 0.4, 0xffffff, chalk(id, j), Math.PI, 0, 0, 'lit');
  // The gate: slatted oak on the old ones, mesh in a steel frame on the
  // later. It rises to the header on sash weights.
  const rise = header - 0.04 - gateGap;
  const shutSolid = solid(0, level + gateGap + gateHigh / 2, zg, opening, gateHigh, 0.05);
  L.follow.push({ kind: 'landing', j, b: shutSolid, min: shutSolid.min.y });
  const m = moving(
    L,
    0,
    level,
    zg,
    (m) => {
      const open = L.at === j && L.phase === 'idle' ? ease(L.gate) : 0;
      m.makeTranslation(0, open * rise, 0);
      return settled(L);
    },
    () => {
      const y0 = level + gateGap,
        g = gateHigh;
      for (const y of [y0 + 0.035, y0 + g - 0.035]) box(0, y, zg, opening - 0.04, 0.07, 0.04, wood ? oak : steel(), wood ? 'wood' : 'white', 0, 0, 0, wood ? 'lit' : 'metal');
      if (wood) {
        const n = Math.round(opening / 0.11);
        for (let i = 0; i < n; i++) {
          const x = -opening / 2 + 0.05 + ((opening - 0.1) * i) / (n - 1);
          box(x, y0 + g / 2, zg, 0.055, g - 0.06, 0.022, i % 4 === 1 ? 0x8d6b48 : oak, 'wood');
        }
        line(-opening / 2 + 0.06, y0 + 0.07, zg + 0.02, opening / 2 - 0.06, y0 + g - 0.07, zg + 0.02, 0.016, 0x7e5f40, 'box', 'wood');
      } else {
        plane(0, y0 + g / 2, zg, opening - 0.06, g - 0.12, 0x2a2a28, wireMesh(), 0, 0, 0, 'metal');
        for (const side of [-1, 1]) box(side * (opening / 2 - 0.02), y0 + g / 2, zg, 0.04, g, 0.04, steel(), 'white', 0, 0, 0, 'metal');
      }
      // The plate the law wants, on the gate itself.
      plane(-s * (opening / 2 - 0.2), y0 + g / 2 + 0.12, zg + 0.024, 0.2, 0.053, 0xffffff, gatePlate(), 0, 0, 0, 'sign');
      // A worn handle in the middle of the top rail.
      line(-0.12, y0 + g - 0.12, zg + 0.05, 0.12, y0 + g - 0.12, zg + 0.05, 0.012, wood ? 0x6a5a48 : 0x8a8a82, 'pole', 'white', 'metal');
      for (const x of [-0.12, 0.12]) line(x, y0 + g - 0.12, zg + 0.05, x, y0 + g - 0.12, zg + 0.02, 0.009, iron, 'pole', 'white', 'metal');
    },
  );
  // Sash weights in the jamb guides, falling as the gate rises.
  moving(
    L,
    0,
    level,
    zg,
    (m) => {
      const open = L.at === j && L.phase === 'idle' ? ease(L.gate) : 0;
      m.makeTranslation(0, -open * rise * 0.9, 0);
      return settled(L);
    },
    () => {
      for (const side of [-1, 1]) {
        pole(side * (opening / 2 + 0.03), level + header - 0.25, zg, 0.016, 0.38, 0x2b2a27, 'white', 'metal');
      }
    },
  );
  for (const side of [-1, 1]) line(side * (opening / 2 + 0.03), level + header, zg, side * (opening / 2 + 0.03), level + header - 0.05, zg, 0.004, 0x5a5650);
  // The gate is worked from either side; it only lifts when the car is here.
  const bounds = new T.Box3().setFromPoints([point(-opening / 2, level + gateGap, zg - 0.05), point(opening / 2, level + gateGap + gateHigh, zg + 0.06)]);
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
    // The shipper rope runs down the shaft behind the jamb, in reach
    // through the gate at any height.
    const r = L.ropeX;
    const bounds = new T.Box3().setFromPoints([point(r - 0.05, level + 0.005, L.ropeZ - 0.05), point(r + 0.05, level + 2.05, L.ropeZ + 0.05)]);
    touchBox(
      bounds,
      1.45,
      () => (L.at === j && L.phase === 'idle' ? ropeTitle(L) : 'Pull the rope: call the car'),
      (audio, notify) => (L.at === j && L.phase === 'idle' ? ropeUse(L, audio, notify) : request(L, j, audio, notify)),
      L.skip,
    );
    return;
  }
  // A push in a brass plate on the jamb, and a toe plate below it for a
  // porter with both hands on a truck.
  box(x, level + 1.22, zg + 0.01, 0.075, 0.13, 0.012, brass, 'white', 0, 0, 0, 'metal');
  ball(x, level + 1.23, zg + 0.02, 0.026, 0.026, 0.014, k.control === 'buttons' ? 0xd8d0c0 : 0x1d1b19, 'white', 'metal');
  touch(x, level + 1.23, zg + 0.02, 0.05, 1.2, () => (L.at === j ? 'Ring for the car' : 'Call the car'), (audio, notify) => request(L, j, audio, notify)).arm = true;
  box(x, level + 0.012, zg + 0.07, 0.13, 0.024, 0.09, 0x6f6a5f, 'white', 0, 0, 0, 'metal');
  touch(x, level + 0.03, zg + 0.07, 0.07, 0.34, 'Press the toe plate: call the car', (audio, notify) => request(L, j, audio, notify), () => lens.height < 0.5);
}
function gateTitle(L, j) {
  if (L.at !== j || L.phase !== 'idle') return 'Try the gate';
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
  L.gateGoal = 1 - L.gateGoal;
  audio.lift?.('gate', L.gateGoal === 1, L.k.year < 1915);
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

// ---- Asking for a floor --------------------------------------------------
function request(L, to, audio, notify) {
  L.audio = audio;
  L.notify = notify;
  if (L.phase !== 'idle') {
    notify('The car is running.', 1500);
    return;
  }
  if (to === L.at) {
    audio.lift?.('bell');
    return;
  }
  if (L.gateGoal) {
    if (inGateway(L)) {
      notify('Stand clear of the gate.', 1800);
      return;
    }
    L.gateGoal = 0;
    audio.lift?.('gate', false, L.k.year < 1915);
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
    plank = k.car === 'steel' ? 0x6d6a62 : 0x8d6c4a;
  const gx = cx - 0.035; // the car gate's half width
  const zg = zf - 0.05;
  L.gateway = rect(-cx, cx, zg - 0.06, L.D / 2 + 0.1);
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
  const touchesCar = [];
  moving(
    L,
    0,
    0,
    0,
    (m) => {
      tick(L);
      m.makeTranslation(0, L.y, 0);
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
      for (const t of touchesCar) {
        if (t.box) {
          t.o.bounds.min.y = t.box.min.y + L.y;
          t.o.bounds.max.y = t.box.max.y + L.y;
        } else t.o.at.y = t.y + L.y;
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
        box(x, carHigh / 2 - 0.12, zc, 0.05, carHigh + 0.24, 0.1, steel, 'white', 0, 0, 0, 'metal');
        for (const y of [-0.2, carHigh - 0.04]) box(side * (half - 0.06), y, zc, 0.06, 0.12, 0.07, 0x2d2c29, 'white', 0, 0, 0, 'metal');
        box(side * (half - 0.07), -0.25, zc, 0.07, 0.07, 0.11, 0x5e2a1e, 'white', 0, 0, 0, 'metal');
      }
      box(0, carHigh - 0.05, zc, 2 * cx + 0.17, 0.16, 0.1, steel, 'white', 0, 0, 0, 'metal');
      box(0, -0.2, zc, 2 * cx + 0.17, 0.1, 0.12, steel, 'white', 0, 0, 0, 'metal');
      box(0, carHigh + 0.05, zc, 0.22, 0.04, 0.14, 0x2a2926, 'white', 0, 0, 0, 'metal');
      for (const dx of [-0.05, 0, 0.05]) pole(dx, carHigh + 0.12, zc, 0.011, 0.1, 0x6b6862, 'white', 'metal');
      // The enclosure.
      cage(L, k, cx, zr, zf, zc, dc);
      // A caged bulb under the crosshead.
      ball(0, carHigh - 0.24, zc, 0.05, 0.065, 0.05, 0xffd9a0, 'white', 'glow');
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
      // Grease on the shoes, a rag on the crosshead, a hand truck's
      // scuffs on the back boards.
      box(s * (half - 0.06), carHigh - 0.1, zc, 0.07, 0.02, 0.08, 0x14110d, 'white', 0, 0, 0, 'metal');
      box(0.2, carHigh + 0.04, zc + 0.02, 0.16, 0.025, 0.09, 0x8a7d62, 'white', 0, 0.3);
    },
  );
  carGate(L, gx, zg, gateSolid, touchesCar);
}
function cage(L, k, cx, zr, zf, zc, dc) {
  const wood = k.car === 'wood',
    high = 2.13;
  const steel = 0x3a3936;
  const panel = (x, z, w, ry) => {
    const rot = ry;
    if (wood) {
      // Boarded to the rail at 1.22, open above but for two rails.
      const n = Math.round(w / 0.1);
      for (let i = 0; i < n; i++) {
        const t = -w / 2 + ((i + 0.5) * w) / n;
        const tone = new T.Color(0x9c7a52).multiplyScalar(0.86 + 0.14 * Math.sin(i * 3.1 + L.id)).getHex();
        if (ry) box(x, 0.61, z + t, 0.022, 1.2, w / n - 0.004, tone, 'wood');
        else box(x + t, 0.61, z, w / n - 0.004, 1.2, 0.022, tone, 'wood');
      }
      for (const y of [1.25, 1.7, high]) {
        if (ry) box(x, y, z, 0.05, 0.06, w, 0x7a5a3a, 'wood');
        else box(x, y, z, w, 0.06, 0.05, 0x7a5a3a, 'wood');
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
      // A wooden bumper rail at truck height.
      for (const y of [0.32, 0.82]) {
        if (ry) box(x * 0.985, y, z, 0.03, 0.1, w - 0.06, 0x7a5a3a, 'wood');
        else box(x, y, z + 0.02, w - 0.06, 0.1, 0.03, 0x7a5a3a, 'wood');
      }
    }
  };
  for (const side of [-1, 1]) panel(side * cx, zc, dc, true);
  panel(0, zr, 2 * cx, false);
  for (const side of [-1, 1])
    for (const z of [zr, zf]) box(side * cx, high / 2, z, 0.04, high, 0.04, wood ? 0x6e5034 : steel, wood ? 'wood' : 'white', 0, 0, 0, wood ? 'lit' : 'metal');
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
  const steel = 0x3b3a37;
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
        box(x, (lo + hi) / 2, zg, 0.022, hi - lo, 0.012, steel, 'white', 0, 0, 0, 'metal');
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
    () => gateTitle(L, L.at),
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
    box(x, 2.2, (z + zf) / 2, 0.03, 0.03, zf - z + 0.06, 0x3a3936, 'white', 0, 0, 0, 'metal');
    plane(s * (cx - 0.005) - s * 0.0, 1.6, zf - 0.35, 0.2, 0.067, 0xffffff, ropePlate(), (-s * Math.PI) / 2, 0, 0, 'sign');
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9;
      ring(x - s * 0.12 + Math.cos(a) * 0.01, 0.006 + i * 0.006, z - 0.05 + Math.sin(a) * 0.01, 0.07 + (i % 3) * 0.006, 0.006, 0x8c7a5a, Math.PI / 2, a);
    }
    const local = new T.Box3().setFromPoints([point(x - 0.06, 0.005, z - 0.06), point(x + 0.06, 2.15, z + 0.06)]);
    nearBox(touchBox(local.clone(), 1.45, () => (L.phase === 'idle' ? ropeTitle(L) : 'Hold on'), (audio, notify) => ropeUse(L, audio, notify), []), local);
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
    const t = (up) => (L.at === 0 ? true : L.at === 3 ? false : up);
    near(
      touch(wx - s * 0.06, 1.15, wz + 0.1, 0.09, 1.1, () => (L.phase !== 'idle' ? 'Hold on' : t(lookingUp()) ? 'Throw the switch up: to the ' + storey[next(L, true)] : 'Throw the switch down: to the ' + storey[next(L, false)]), (audio, notify) => request(L, next(L, t(lookingUp())), audio, notify)),
      1.15,
    );
    touchesCar.at(-1).o.arm = true;
    box(wx - s * 0.2, 0.012, wz + 0.05, 0.2, 0.024, 0.14, 0x5d5a52, 'white', 0, 0, 0, 'metal');
    for (let i = 0; i < 5; i++) box(wx - s * 0.2, 0.026, wz - 0.02 + i * 0.035, 0.18, 0.004, 0.008, 0x8a877c, 'white', 0, 0, 0, 'metal');
    const way = () => (L.at === 0 ? 1 : L.at === 3 ? -1 : L.lever);
    near(
      touch(wx - s * 0.2, 0.03, wz + 0.05, 0.09, 0.32, () => 'Stand on the treadle: ' + (way() > 0 ? 'up' : 'down') + ' to the ' + storey[clamp(L.at + way(), 0, 3)], (audio, notify) => request(L, clamp(L.at + way(), 0, 3), audio, notify), () => lens.height < 0.5),
      0.03,
    );
    return;
  }
  // Buttons, in a black station with an emergency stop; toe buttons below
  // for a porter with a loaded truck.
  box(wx, 1.2, wz, 0.03, 0.42, 0.13, 0x161412, 'white', 0, 0, 0, 'metal');
  for (let j = 0; j < 4; j++) {
    const y = 1.02 + j * 0.085;
    pole(wx - s * 0.018, y, wz, 0.017, 0.012, 0xe8e0cc, 'white', 'metal');
    const o = touch(wx - s * 0.025, y, wz, 0.03, 1.05, () => (L.at === j ? 'Press ' + (j + 1) + ': this floor' : 'Press ' + (j + 1) + ': to the ' + storey[j]), (audio, notify) => {
      audio.lift?.('button');
      request(L, j, audio, notify);
    });
    o.arm = true;
    near(o, y);
  }
  ball(wx - s * 0.02, 1.37, wz, 0.03, 0.03, 0.03, 0xa3251c, 'white', 'metal');
  for (const [d, up] of [[-0.08, true], [0.08, false]]) {
    const x = wx - s * 0.12,
      z = wz + d;
    box(x, 0.016, z, 0.09, 0.032, 0.07, 0x2a2826, 'white', 0, 0, 0, 'metal');
    pole(x, 0.036, z, 0.025, 0.012, up ? 0x8e8a7d : 0x6d6a60, 'white', 'metal');
    near(
      touch(x, 0.04, z, 0.06, 0.3, () => 'Press the toe button: ' + (up ? 'up' : 'down') + ' to the ' + storey[next(L, up)], (audio, notify) => {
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
  const z = -D / 2 + 0.13,
    w = 0.66,
    h = 1.5;
  L.weight = rect(-w / 2 + 0.02, w / 2 - 0.02, z - 0.06, z + 0.06);
  moving(
    L,
    0,
    0,
    0,
    (m) => {
      m.makeTranslation(0, -L.y, 0);
      return settled(L);
    },
    () => {
      const b = L.weightTop;
      for (const side of [-1, 1]) box(side * (w / 2 - 0.02), b + h / 2, z, 0.04, h, 0.1, 0x33322f, 'white', 0, 0, 0, 'metal');
      for (const y of [b + 0.04, b + h - 0.05]) box(0, y, z, w, 0.09, 0.12, 0x2f2e2b, 'white', 0, 0, 0, 'metal');
      for (let y = b + 0.1; y < b + h - 0.12; y += 0.085) box(0, y + 0.04, z, w - 0.09, 0.078, 0.1, 0x45433e, 'white', 0, 0, 0, 'metal');
      for (const dx of [-0.05, 0, 0.05]) pole(dx, b + h + 0.05, z, 0.011, 0.1, 0x6b6862, 'white', 'metal');
      for (const side of [-1, 1]) box(side * 0.37, b + 0.05, z - 0.04, 0.05, 0.08, 0.06, 0x2a2926, 'white', 0, 0, 0, 'metal');
    },
  );
}
function ropes(L) {
  const { zc, D, top } = L;
  const sheave = top + 0.1;
  const zw = -D / 2 + 0.13;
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
      for (const dx of [-0.05, 0, 0.05]) line(dx, weightTop, zw, dx, sheave, zw, 0.0065, 0x4a4845, 'pole', 'white', 'metal');
    },
  );
  // The governor rope, a loop from the overhead to the tension weight in
  // the pit, and the shipper rope where there is one.
  const gx = -L.dir * (L.half - 0.1);
  for (const dz of [-0.03, 0.03]) line(gx, pitFloor + 0.35, zc + dz, gx, sheave, zc + dz, 0.0045, 0x55524c, 'pole', 'white', 'metal');
  if (L.k.control === 'rope') line(L.ropeX, pitFloor + 0.3, L.ropeZ, L.ropeX, sheave - 0.05, L.ropeZ, 0.0105, 0x9a8a68);
}
function pitContents(L) {
  const { half, zc, D, cx } = L,
    s = L.dir;
  // Spring buffers under the car and the weight, on steel channels.
  for (const side of [-1, 1]) {
    const x = side * (cx * 0.55);
    box(x, pitFloor + 0.03, zc, 0.22, 0.06, 0.22, 0x3a3936, 'white', 0, 0, 0, 'metal');
    for (let i = 0; i < 9; i++) ring(x, pitFloor + 0.08 + i * 0.045, zc, 0.075, 0.011, 0x24231f, Math.PI / 2, 0, 'metal');
    pole(x, pitFloor + 0.5, zc, 0.05, 0.02, 0x2b2a27, 'white', 'metal');
    solid(x, pitFloor + 0.26, zc, 0.18, 0.5, 0.18);
  }
  const zw = -D / 2 + 0.13;
  box(0, pitFloor + 0.2, zw, 0.3, 0.4, 0.2, 0x3a3936, 'white', 0, 0, 0, 'metal');
  for (let i = 0; i < 5; i++) ring(0, pitFloor + 0.45 + i * 0.04, zw, 0.06, 0.01, 0x24231f, Math.PI / 2, 0, 'metal');
  // The weight's guard, a sheet screen across the back of the pit.
  box(0, pitFloor + 0.5, L.zr - 0.02, 0.86, 1.0, 0.01, 0x5a5850, 'white', 0, 0, 0, 'metal');
  solid(0, pitFloor + 0.5, L.zr - 0.02, 0.86, 1.0, 0.02);
  // Governor tension sheave and its weight, on its guide.
  const gx = -s * (half - 0.1);
  ring(gx, pitFloor + 0.35, zc, 0.03, 0.008, 0x2b2a27, 0, Math.PI / 2, 'metal');
  box(gx, pitFloor + 0.2, zc, 0.06, 0.18, 0.08, 0x4a4842, 'white', 0, 0, 0, 'metal');
  // Oil in a drip pan, a century of things off the platform's edge.
  box(0, pitFloor + 0.006, zc + 0.1, 0.5, 0.012, 0.32, 0x17140f, 'white', 0, 0, 0, 'metal');
}
function overhead(L) {
  const { W, D, zc, top } = L;
  // Steel beams under the machine floor, and the sheave between them.
  for (const z of [zc - 0.2, zc + 0.2]) box(0, top + 0.09, z, W, 0.18, 0.1, 0x33322f, 'white', 0, 0, 0, 'metal');
  box(0, top + 0.19, 0, W, 0.02, D, 0x56534c, 'stone');
}

// ---- Running -----------------------------------------------------------
// One step of the car's life, by the wall clock, in the car's own pose.
function tick(L) {
  const now = performance.now() / 1000,
    dt = Math.min(0.1, Math.max(0, now - L.last));
  L.last = now;
  if (L.gate !== L.gateGoal) {
    L.gate = L.gateGoal > L.gate ? Math.min(1, L.gate + dt / 0.95) : Math.max(0, L.gate - dt / 0.85);
    if (L.gate === 0 && L.gateGoal === 0) L.audio?.lift?.('shut', L.k.year < 1915);
  }
  if (L.phase === 'closing' && L.gate === 0) {
    L.phase = 'start';
    L.timer = 0.45;
    L.thrown = Math.sign(L.goal - L.at);
    L.audio?.lift?.('contactor', true);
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
    const acc = 0.85,
      top = L.k.speed;
    const want = Math.min(top, Math.sqrt(2 * acc * Math.max(0, rem - 0.02)) + 0.05);
    L.v += clamp(want - L.v, -acc * 1.6 * dt, acc * dt);
    const step = Math.min(rem, L.v * dt);
    L.y += sign * step;
    // A shoe crosses the rail joint at each landing passed.
    const passing = stops.findIndex((y, j) => j !== L.passed && j !== L.goal && Math.abs(L.y - y) < 0.06);
    if (passing >= 0) {
      L.passed = passing;
      L.audio?.lift?.('pass');
    }
    L.audio?.lift?.('motor', L.v / top);
    if (rem - step < 0.0005) {
      L.y = goal;
      L.v = 0;
      L.at = L.goal;
      L.phase = 'settle';
      L.timer = 0.6;
      L.audio?.lift?.('motor', 0);
      L.audio?.lift?.('contactor', false);
    }
  } else if (L.phase === 'settle') {
    if ((L.timer -= dt) <= 0) {
      L.phase = 'idle';
      L.thrown = 0;
      L.audio?.lift?.('bell');
      worked.listen?.('lift', { building: 44 + L.id, from: L.from + 1, to: L.at + 1 });
    }
  }
}

// ---- What the rest of the game asks -----------------------------------
// The floor under a visitor inside a shaft: the car, the pit or the top
// of the weight, whichever is nearest the feet. Answers nothing outside.
export function liftFloor(x, z, from, h) {
  for (const L of lifts) {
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
// Keep a visitor's feet on whatever in a shaft they stand on as it moves.
export function carry(p, feet, busy) {
  for (const L of lifts) {
    const y = L.y,
      w = weightBase(L, y) + 1.5;
    if (!busy && inside(L.shaft, p.x, p.z)) {
      if (inside(L.platform, p.x, p.z) && Math.abs(feet - L.seen) < 0.03) feet = y;
      else if (inside(L.weight, p.x, p.z) && Math.abs(feet - L.seenWeight) < 0.03) feet = w;
    }
    L.seen = y;
    L.seenWeight = w;
  }
  return feet;
}
// The heading, as the super would log it.
export function liftPlace(x, z, feet) {
  for (const L of lifts) {
    if (!inside(L.shaft, x, z)) continue;
    const house = 44 + L.id + ' Hudson, ';
    if (feet < -0.3) return house + 'elevator pit';
    if (inside(L.platform, x, z) && Math.abs(feet - L.y) < 0.05) return house + 'freight elevator';
    return house + 'elevator shaft';
  }
}
