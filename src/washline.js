import { cutout } from './assets/miniatures.js';
// The washing line across Hudson Street. A loop of cotton cord on two
// pulleys: one clamped to the top rail of the fire escape at 44, outside
// Ken's and Zoe's windows on the fourth floor, the other on an iron
// bracket beside Mrs Park's window at 45, opposite. Each household pegs
// out from its own end, so the washing is in two lots and the middle of
// the street has nothing on it.
//
// A visitor of 7 cm or 8 mm can climb from the roof of 44 over the parapet
// and down the fire escape ladder, up the railing onto the pulley, and walk
// the upper strand across, high over the traffic. The cord sags and swings
// about the line between its pulleys; a visitor on it swings with it. Wind
// pushes sideways in gusts. Step off it and you fall, slowly at that size,
// to the street below.
import * as T from 'three';
import { animateParts, group, box, ball, line, ring, plane, add, canvas, pi } from './render.js';
import { peg as clothesPeg, shape as hung, weave } from './drying.js';
import { write } from './handwriting.js';
import { define, feat, mark } from './feats.js';

// The two pulley wheels (centre of the wheel, metres) and the cord.
const wheel = 0.045,
  cord = 0.0032,
  // The cord as drawn: twice its true 6 mm, pale, so it reads against the
  // sky from the roadway. The walking surface keeps 'cord'.
  drawn = 0.0065;
const west = new T.Vector3(-2.47, 11.665, 10.8),
  east = new T.Vector3(14.93, 11.06, 10.8);
// The upper strand leaves the top of each wheel, the lower its foot.
const A = west.clone().setY(west.y + wheel),
  B = east.clone().setY(east.y + wheel);
const span = B.x - A.x,
  sag = 0.42,
  axis = B.clone().sub(A).normalize();
// Fire escape at 44: top balcony grating and its front top rail.
const deck = { y: 10.694, x0: -3.66, x1: -2.58, z0: 9.36, z1: 14.64 },
  rail = { y: 11.6955, x: -2.542, half: 0.024, z0: 9.33, z1: 14.67 };
// The street parapet of 44 where the fire escape ladder hooks over it.
const ladderZ = 9.687,
  parapet = { x: -4.124, half: 0.13, z: ladderZ, along: 0.16 };
// Mrs Park's window sill, fourth floor of 45: stone, its outer edge.
const sill = { y: 10.835, x0: 14.99, x1: 15.27, z0: 10.69, z1: 11.92 };
// A visitor may step off the front of the sill, and falls.
const brink = 0.03;

// ---- The swing ----------------------------------------------------------
// The cord swings about the chord between its pulleys like a pendulum,
// with gusts. 'time' is the city clock, which slows for a small visitor.
function gust(time) {
  const s = Math.sin((2 * pi * time) / 23 + 0.6 * Math.sin((2 * pi * time) / 61));
  return Math.max(0, s) ** 5 * (0.6 + 0.5 * Math.sin((2 * pi * time) / 53 + 1));
}
// Which way a gust blows, steady for the length of one.
const blows = (time) => (Math.sin((2 * pi * time) / 97) > 0 ? 1 : -1);
// A gust reaches the washing and the far cord first and the walker after:
// what moves now is what pushes 'lead' seconds of city time later.
const lead = 2.5;
export function swing(time) {
  return 0.05 * Math.sin(0.83 * time) + 0.022 * Math.sin(2.1 * time + 1.3) + 0.11 * gust(time) * Math.sin(1.7 * time);
}
const rest = new T.Vector3(),
  q = new T.Quaternion();
// The upper strand at 't' (0 at the pulley of 44, 1 at 45), swung by 'angle'.
function strand(t, angle, out = new T.Vector3(), drop = 0) {
  rest.set(A.x + span * t, A.y + (B.y - A.y) * t - sag * 4 * t * (1 - t) - drop, A.z);
  q.setFromAxisAngle(axis, angle);
  return out.copy(rest).sub(A).applyQuaternion(q).add(A);
}

// ---- The washing ----------------------------------------------------------
// [t, width, drop, colour, weave]. Every piece is pegged to the LOWER strand
// of the loop, as washing on a pulley line is: the upper strand runs back
// clear above it, and that is the one a small visitor walks.
const washing = [
  // Ken and Zoe: a compositor's apron, a black dress for accompanying
  // auditions, grey work socks, a shirt.
  [0.045, 0.62, 0.78, 0xcdbf9b, 'plain'],
  [0.095, 0.46, 1.02, 0x2a282d, 'plain'],
  [0.133, 0.1, 0.3, 0x8d8c88, 'plain'],
  [0.142, 0.1, 0.3, 0x96948e, 'plain'],
  [0.175, 0.74, 0.7, 0xffffff, 'shirt'],
  // The middle of the run, both households: sheets, jeans, shirts, the
  // red dress, a row of socks, towels and pillowcases.
  [0.235, 1.3, 1.25, 0xffffff, 'plain'],
  [0.295, 0.5, 1.02, 0xffffff, 'jeans'],
  [0.33, 0.74, 0.7, 0xb9cde6, 'shirt'],
  [0.37, 0.74, 0.7, 0xffffff, 'shirt'],
  [0.425, 1.3, 1.2, 0xf1f4fa, 'plain'],
  [0.468, 0.1, 0.3, 0x3a3b44, 'plain'],
  [0.476, 0.1, 0.3, 0x3a3b44, 'plain'],
  [0.484, 0.1, 0.3, 0xb8523a, 'plain'],
  [0.492, 0.1, 0.3, 0xb8523a, 'plain'],
  [0.5, 0.1, 0.3, 0x8d8c88, 'plain'],
  [0.508, 0.1, 0.3, 0x8d8c88, 'plain'],
  [0.54, 0.46, 1.02, 0xc22a33, 'plain'],
  [0.585, 0.6, 0.72, 0xffffff, 'towel'],
  [0.645, 1.3, 1.22, 0xffffff, 'plain'],
  [0.7, 0.5, 0.62, 0xffffff, 'check'],
  [0.74, 0.74, 0.7, 0xa9b9d2, 'shirt'],
  // Mrs Park: the twins' school shirts, one size, two names in the
  // collars, and three lengths of quilting cotton washed before cutting,
  // in the green of the delivery door, the red of cheese wax and an orange.
  [0.79, 0.5, 0.48, 0xdfe6f2, 'shirt'],
  [0.815, 0.5, 0.48, 0xdfe6f2, 'shirt'],
  [0.86, 0.5, 0.46, 0x4f7a5a, 'plain'],
  [0.9, 0.5, 0.46, 0xd63a3e, 'plain'],
  [0.94, 0.5, 0.46, 0xf08a3c, 'plain'],
];
// The lower strand, 't' along it and 'u' metres further on.
const lower = (t, u = 0) => strand(t + u / span, 0, new T.Vector3(), 2 * wheel);
function garment(t, w, drop, c, style) {
  const top = lower(t),
    a = lower(t, -0.05),
    b = lower(t, 0.05);
  // The cloth is cut to hang from a level line: turn it to the slope of
  // the cord where it is pegged, so that its hem lies along the cord.
  add(hung(style), top.x, top.y + 0.006, top.z, w, drop, Math.min(drop, 1.321), c, weave(style), 0, 0, Math.atan2(b.y - a.y, b.x - a.x), 'linen');
  const reach = (style === 'shirt' ? 0.29 : 0.418) * w;
  for (const k of w > 0.2 ? [-1, 1] : [0]) {
    const at = lower(t, k * reach);
    clothesPeg(at.x, at.y + 0.008, at.z + 0.002);
  }
  if (w > 1.2) clothesPeg(top.x, top.y + 0.008, top.z + 0.003);
}

// ---- What is built ------------------------------------------------------------
const iron = 0x2a2724,
  galvanised = 0x8d8f8c;
function pulley(c, bracket) {
  ring(c.x, c.y, c.z, wheel * 0.86, 0.0075, galvanised, 0, 0, 'metal');
  ring(c.x, c.y, c.z, wheel * 0.58, 0.004, galvanised, 0, 0, 'metal');
  add('pole', c.x, c.y, c.z, 0.02, 0.03, 0.02, iron, 'white', pi / 2, 0, 0, 'metal');
  for (let k = 0; k < 6; k++) {
    const a = (k * pi) / 3;
    line(c.x, c.y, c.z, c.x + wheel * 0.55 * Math.cos(a), c.y + wheel * 0.55 * Math.sin(a), c.z, 0.0028, galvanised);
  }
  // The cheeks of the block either side of the wheel.
  for (const s of [-1, 1]) box(c.x, c.y - 0.012, c.z + s * 0.014, 0.056, 0.085, 0.004, iron, 'white', 0, 0, 0, 'metal');
  bracket();
}
let made = false;
export function washLine() {
  if (made) return;
  made = true;
  define('fire-escape', 'place', 'Fire escape', 'Climbed down the fire escape at 44 from its roof.', 'One fire escape can be reached from its roof.');
  define('petit', 'place', 'Petit, 1974', 'Walked the washing line across Hudson Street, end to end.', 'Something is strung across the street.');
  define('far-sill', 'place', 'The far sill', 'Stood on Mrs Park’s window sill, across the street from the fire escape.', '?');
  define('line-fall', 'place', 'Terminal velocity', 'Fell from the line to the street and walked away.', '?');
  // 44: a clamp on the top rail of the fire escape.
  pulley(west, () => {
    box(west.x - 0.02, rail.y - 0.01, west.z, 0.07, 0.03, 0.05, iron, 'white', 0, 0, 0, 'metal');
    box(west.x, west.y - 0.04, west.z, 0.012, 0.06, 0.03, iron, 'white', 0, 0, 0, 'metal');
  });
  // 45: an iron arm leaded into the brick beside the window.
  pulley(east, () => {
    line(15.33, east.y - 0.09, east.z, east.x, east.y - 0.006, east.z, 0.009, iron, 'pole', 'white', 'metal');
    line(15.33, east.y + 0.05, east.z, east.x + 0.02, east.y + 0.01, east.z, 0.006, iron, 'pole', 'white', 'metal');
    box(15.335, east.y - 0.02, east.z, 0.012, 0.2, 0.07, iron, 'white', 0, 0, 0, 'metal');
  });
  // Mrs Park's peg bag on its own hook under the arm, and a kite that came
  // down off the roof onto the bracket and stayed.
  ball(15.25, east.y - 0.2, east.z + 0.05, 0.12, 0.15, 0.07, 0xa48f6f);
  line(15.3, east.y - 0.08, east.z + 0.05, 15.25, east.y - 0.13, east.z + 0.05, 0.002, 0x777264);
  kite();
  // The two strands of the loop and what is pegged to the upper one. They
  // swing together about the chord between the pulleys.
  animateParts(
    A.x,
    A.y,
    A.z,
    (m, time) => {
      m.makeRotationAxis(axis, swing(time));
    },
    () => {
      const n = 40;
      for (const drop of [0, 2 * wheel]) {
        let last = strand(0, 0, new T.Vector3(), drop);
        for (let k = 1; k <= n; k++) {
          const next = strand(k / n, 0, new T.Vector3(), drop);
          line(last.x, last.y, last.z, next.x, next.y, next.z, drawn, 0xf4efe2);
          last = next;
        }
      }
      for (const w of washing) garment(...w);
    },
    46,
  );
}
function kite() {
  canvas(
    'lineKite',
    256,
    96,
    (c, w, h) => {
      c.fillStyle = '#e9d8b4';
      c.fillRect(0, 0, w, h);
      write(c, 'IF FOUND', 14, 30, { who: 'littlelou', px: 24, color: '#1d2a4a' });
      write(c, 'LOU PARK 45 HUDSON 3RD FL', 14, 70, { who: 'littlelou', px: 20, width: 228, color: '#1d2a4a' });
    },
    false,
    24000,
  );
  // Propped on the sill against the lower sash, where it was put to wait.
  const x = 15.24,
    y = sill.y + 0.37,
    z = 11.45;
  // A paper diamond, red over green, on two sticks, flat to the brick.
  for (const [h, col] of [
    [0.28, 0xb4302a],
    [-0.44, 0x356046],
  ]) {
    const sail = cutout(
      'parkKite' + h,
      [
        [0, -0.25],
        [0, 0.25],
        [h, 0],
      ],
      0.001,
    );
    add(sail, x, y + 0.08, z, 1, 1, 1, col, 'white', 0, 0, pi / 2, 'petal');
    for (const s of [-1, 1]) line(x - 0.001, y + 0.08, z + 0.25 * s, x - 0.001, y + 0.08 + h, z, 0.0015, 0xe2c58a);
  }
  line(x - 0.004, y - 0.36, z, x - 0.004, y + 0.36, z, 0.003, 0xb59366);
  line(x - 0.004, y + 0.08, z - 0.25, x - 0.004, y + 0.08, z + 0.25, 0.003, 0xb59366);
  plane(x - 0.007, y - 0.12, z, 0.15, 0.056, 0xffffff, 'lineKite', -pi / 2, 0, 0, 'label');
  // The string up to the arm, and the tail of paper bows down the wall.
  // Its string wound on a stick on the sill; the tail of paper bows along it.
  line(x - 0.004, y + 0.08, z, 15.12, sill.y + 0.012, 11.12, 0.0012, 0xe7e1d2);
  line(15.12, sill.y + 0.012, 11.05, 15.12, sill.y + 0.012, 11.19, 0.007, 0xb59366);
  ball(15.12, sill.y + 0.012, 11.12, 0.03, 0.022, 0.06, 0xe7e1d2);
  let a = [x - 0.004, y - 0.36, z];
  for (let k = 1; k <= 7; k++) {
    const b = [x - 0.03 - 0.018 * k, sill.y + 0.004, z + 0.062 * k];
    line(...a, ...b, 0.0011, 0xe7e1d2);
    for (const s of [-1, 1])
      box(b[0] + s * 0.016, b[1], b[2], 0.03, 0.002, 0.02, k % 2 ? 0xb4302a : 0xe7c94a, 'white', s * 0.6);
    a = b;
  }
}

// ---- Where a small visitor can stand ------------------------------------------
const within = (a, lo, hi) => a > lo && a < hi;
const near = (y, from) => Math.abs(y - from) < 0.17;
let angle = 0;
const here = new T.Vector3();
// The cord at world x, for this frame: [t, point on the strand]. A visitor
// near a pulley is on the wheel's crown.
function onCord(x) {
  const t = (x - A.x) / span;
  if (t < 0 || t > 1) return null;
  return [t, strand(t, angle, here)];
}
// Answers for the fire escape, the cord and the far sill, for 7 cm and
// smaller. 'undefined' means somewhere else.
export function lineFloor(x, z, from, h) {
  if (h > 0.071 || from < 10.4 || from > 14.6) return;
  if (within(x, deck.x0, deck.x1) && within(z, deck.z0, deck.z1) && near(deck.y, from)) return deck.y;
  if (Math.abs(x - rail.x) < rail.half && within(z, rail.z0, rail.z1) && near(rail.y, from)) return rail.y;
  if (Math.abs(x - parapet.x) < parapet.half && Math.abs(z - parapet.z) < parapet.along && near(top(), from)) return top();
  if (within(x, sill.x0 - brink, sill.x1) && within(z, sill.z0, sill.z1) && near(sill.y, from)) return sill.y;
  // The clamp at 44 leads from the rail onto the wheel.
  if (x >= rail.x && x < A.x && Math.abs(z - A.z) < 0.03 && near(rail.y, from))
    return rail.y + ((A.y + cord - rail.y) * (x - rail.x)) / (A.x - rail.x);
  const at = onCord(x);
  if (!at) return;
  const [t, p] = at;
  if (Math.abs(z - p.z) > 0.05 || !near(p.y, from)) return;
  return p.y + cord;
}
let parapetTop = 14.341;
const top = () => parapetTop;
export function setParapet(y) {
  parapetTop = y;
}

// ---- Climbs: roof, parapet, fire escape, railing, sill --------------------------
function passage(p, y, h, upper, lower, down, up, range) {
  const below = Math.abs(y - lower[2]) < 0.012 && Math.hypot(p.x - lower[0], p.z - lower[1]) < range;
  const above = Math.abs(y - upper[2]) < 0.012 && Math.hypot(p.x - upper[0], p.z - upper[1]) < range;
  if (!below && !above) return;
  return { first: [p.x, p.z, y], upper, lower, up: below, name: below ? up : down };
}
export function lineWays(p, feet, h, roofY) {
  if (feet < 10.5 || feet > 14.6) return;
  const big = h > 0.071;
  if (Math.abs(feet - roofY) < 0.02 && Math.abs(p.z - ladderZ) < 0.5 && p.x < -4.2 && p.x > -5.4) {
    const way = passage(p, feet, h, [parapet.x, ladderZ, top()], [-4.36, ladderZ, roofY], '', 'Climb onto the parapet', big ? 0.9 : 0.16);
    if (way) {
      if (big) {
        way.fit = 0.07;
        way.name = 'Shrink and climb onto the parapet';
      }
      return way;
    }
  }
  if (big) return;
  return (
    passage(p, feet, h, [parapet.x, ladderZ, top()], [-3.27, ladderZ, deck.y], 'Down the fire escape', 'Up the fire escape', 0.12) ??
    passage(p, feet, h, [rail.x, A.z, rail.y], [-2.74, A.z, deck.y], 'Down the railing', 'Climb the railing', 0.12) ??
    passage(p, feet, h, [B.x - 0.004, B.z, B.y + cord], [15.08, B.z + 0.06, sill.y], 'Down onto the sill', 'Up onto the pulley', 0.1)
  );
}

// ---- Walking the cord ------------------------------------------------------------
let api = null;
export function lineSetup(hooks) {
  api = hooks;
}
const state = { on: false, from: 0, fall: null, wind: -1, lastZ: null, lastPz: null, lastT: 0, sill: false, u: 0, v: 0, lastAngle: 0, lastTurn: 0 };
export const falling = () => !!state.fall;
// Back to the start, or a new search: nobody is left in the air.
export function lineReset() {
  state.fall = null;
  state.on = false;
  state.from = 0;
  state.lastZ = state.lastPz = null;
}
// Once a frame, after the visitor has moved. Returns the new height of the
// feet when the cord has carried them, else nothing.
export function lineTick(p, feet, h, dt, time) {
  angle = swing(time);
  const g = Math.min(1, gust(time));
  // The wind is louder at height and over the open street.
  const high = feet > 10.3 && p.x > -4.4 && p.x < 15.5 && Math.abs(p.z - A.z) < 6;
  const level = high ? (p.x > -2.5 && p.x < 14.9 ? 0.45 + 0.55 * g : 0.22 + 0.25 * g) : 0;
  if (Math.abs(level - state.wind) > 0.03) {
    state.wind = level;
    api?.audio?.wind?.(level);
  }
  // The pulleys squeak now and then, at the turn of a swing: every third
  // swing or so, and every one in a gust. Heard within 25 m.
  const turning = angle - state.lastAngle;
  if (turning * state.lastTurn < 0 && (Math.floor(time * 0.29) % 3 === 0 || g > 0.3)) {
    const d = Math.min(...[west, east].map((w) => Math.hypot(p.x - w.x, feet + 1.6 * h - w.y, p.z - w.z)));
    if (d < 25) api?.audio?.egg?.('squeak', 1 - d / 25);
  }
  if (turning) state.lastTurn = turning;
  state.lastAngle = angle;
  if (state.fall) return;
  if (h <= 0.071 && Math.abs(feet - deck.y) < 0.01 && within(p.x, deck.x0, deck.x1)) feat('fire-escape');
  const at = h <= 0.071 ? onCord(p.x) : null;
  const was = state.on;
  state.on = false;
  if (!at) {
    state.lastZ = state.lastPz = null;
    if (within(p.x, sill.x0 - brink, sill.x0) && within(p.z, sill.z0, sill.z1) && Math.abs(feet - sill.y) < 0.01) begin(p, feet, h);
    else if (within(p.x, sill.x0, sill.x1) && Math.abs(feet - sill.y) < 0.01) {
      if (!state.sill) mark('line-arrive');
      state.sill = true;
      feat('far-sill');
    } else state.sill = false;
    return;
  }
  const [t, c] = at;
  const top = c.y + cord;
  if (Math.abs(feet - top) > 0.03) {
    state.lastZ = state.lastPz = null;
    return;
  }
  state.on = true;
  if (!was) {
    state.from = t < 0.05 ? -1 : t > 0.95 ? 1 : 0;
    if (state.from) mark('line-start', state.from);
  }
  // The cord carries whoever stands on it as it swings: the walker is
  // placed from the cord below, so a jump in 't' starts afresh.
  if (Math.abs(t - state.lastT) > 0.02) state.lastPz = null;
  // A gust leans on the walker. The offset from the cord is kept in units
  // of what the feet can bear ('u', 1 is a fall) with its rate 'v'. Walking
  // on through a strong gust throws one walker in two; leaning against it
  // (A or D) or standing still holding on brings them through.
  const tolerance = h > 0.02 ? 0.016 : 0.0034;
  const moved = Math.abs(t - state.lastT) * span > 0.0005 * h;
  const pace = 0.224 * Math.min(1, h / 0.07) + 1.65 * h;
  // Sideways steps on the cord are a lean, not a step.
  let lean = 0;
  if (state.lastPz != null) {
    const d = p.z - state.lastPz;
    lean = Math.max(-1, Math.min(1, d / Math.max(1e-6, pace * dt)));
    p.z -= d;
  }
  if (!was) state.u = state.v = 0;
  const push = blows(time - lead) * gust(time - lead) * (h > 0.02 ? 1.8 : 1.15) * (moved ? 1 : 0.3);
  const a = push + 1.8 * lean - 1.2 * state.u - (moved ? 1.6 : 3) * state.v;
  state.v += a * dt;
  state.u += state.v * dt;
  p.z = c.z + state.u * tolerance;
  state.lastPz = p.z;
  state.lastZ = c.z;
  state.lastT = t;
  if (Math.abs(state.u) > 1 && t > 0.012 && t < 0.988) {
    begin(p, feet, h);
    return;
  }
  if ((state.from === -1 && t > 0.985) || (state.from === 1 && t < 0.015)) {
    state.from = 0;
    feat('petit');
    mark('line-cross');
  }
  return top;
}
// The fall. A small body reaches its terminal speed in a few metres.
function begin(p, feet, h) {
  const { fits, footing } = api;
  let to = null;
  search: for (let r = 0; r <= 2.4; r += 0.06)
    for (let k = 0; k < (r ? 16 : 1); k++) {
      const x = p.x + r * Math.cos((k * pi) / 8),
        z = p.z + r * Math.sin((k * pi) / 8);
      for (const from of [0, -0.12])
        if (fits(x, z, h, from)) {
          to = [x, z, footing(x, z, from, h)];
          break search;
        }
    }
  to ??= [p.x < 5.6 ? -2.2 : 13.4, p.z, 0];
  state.fall = { from: [p.x, feet, p.z], to, v: 0, y: feet, h, terminal: 1.6 + 37 * h };
  state.on = false;
  state.from = 0;
  state.lastZ = state.lastPz = null;
  mark('line-fall', feet);
}
// Returns the feet for this frame of the fall, moving the eye with it.
export function fall(p, dt) {
  const f = state.fall;
  f.v += (9.8 - (9.8 * f.v) / f.terminal) * dt;
  f.y -= f.v * dt;
  const [x0, y0, z0] = f.from,
    [x1, z1, y1] = f.to;
  const k = Math.min(1, Math.max(0, (y0 - f.y) / Math.max(0.01, y0 - y1)));
  p.x = x0 + (x1 - x0) * k + 0.04 * Math.sin(k * 9) * (1 - k);
  p.z = z0 + (z1 - z0) * k;
  if (f.y > y1) return f.y;
  state.fall = null;
  api?.audio?.land?.(1);
  feat('line-fall');
  api?.notify?.(y1 < -0.05 ? 'You land on the roadway, unhurt.' : 'You land on the sidewalk, unhurt.', 3400);
  return y1;
}

