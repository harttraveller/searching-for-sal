import { loft } from './assets/profiles.js';
import { eased } from './edges.js';
import { hand, typed } from './handwriting.js';
import { oldSign } from './sideb/first-plaque.js';
import { hall as smallHall } from './small/45-47.js';
import { touch } from './touch.js';
import { bellPanel } from './street-answers/bells.js';
import { notices } from './notices.js';
import { saddle, leafEdge } from './saddles.js';
import * as T from 'three';
import {
  canvas,
  box,
  wall,
  ball,
  plane,
  line,
  group,
  pi,
  add,
  pole,
  capture,
  tintPart,
  point,
  eye,
  shapes,
  solid,
  textures,
  lettering,
  ring,
} from './render.js';
import { doorwayLight } from './illumination.js';
import { swing } from './works.js';
import { viewer, scope } from './peephole.js';
import { freightLift, bayOf } from './lifts.js';
import { iron, brass, cream, label, glow } from './block.js';
import {
  floors,
  roof,
  headroom,
  headhouses,
  plans,
  entrances,
  frontPost,
  backWall,
  doorHalfWidth as half,
  studioLobby,
  studioEnd,
  nose,
  stringCap,
  halfLanding,
  rearFace,
} from './geography.js';
import { doorways } from './feats.js';
import { hangOn } from './art/hanging.js';
import { landingThings, doormat } from './halls/landing-things.js';
import { hallDecor } from './halls/decor.js';
import { skirting } from './halls/small.js';
import { hall4951 } from './small/49-51.js';
import { smallHall4446 } from './small/44-46.js';
import { letterBoxes } from './halls/mail.js';
import { hallWorks, hallPlate } from './halls/works.js';
import { hall4850 } from './small/48-50.js';
import { wallsInHall } from './walls-in/halls.js';

const paint = [0x614131, 0x41604d, 0x1c5149, 0x47575c, 0x713425, 0x39455d, 0x452d2a, 0x264b43];
const wood = [0xc78753, 0xdebb84, 0xbc976b, 0x997249];
export const plaster = [0xd5b58c, 0x98a79e, 0xd2bea1, 0xbcb296, 0xdac0a6, 0x8f8588, 0xe2cda2, 0xb3a788];
const directory = [
  ['R. Ellison', 'Clara  /  Theo', 'Zoe  /  Ken'],
  ['L. Byrne', 'J. & S. Park', 'Mrs. Park'],
  ['I. Mora', 'Jules  /  Imani', 'Fern Dalton'],
  ['S. Bell', 'O. & B. West', 'V. Low'],
  ['M. Adler', 'Ari & Luis', 'C. Lewis'],
  ['J. Lee', 'Kay  /  Rosie', 'Hal  /  Mel'],
  ['A. North', 'Gia & Gita', 'D. Ruiz'],
  ['E. Vega', 'N. Evans  /  D. Cole', 'A. Rao'],
];
function sign(key, text, w, h, x, y, z, face = 1) {
  box(x, y, z, w + 0.035, h + 0.027, 0.023, brass);
  plane(
    x,
    y,
    z + face * 0.014,
    w,
    h,
    cream,
    label(key, text, '#302823', cream, 'Georgia', w / h),
    face > 0 ? 0 : pi,
    0,
    0,
    'sign',
  );
}
function light(x, z, height, trim, variant) {
  const y = 2.55;
  // The stem stops inside the fitter, below a spun ceiling rose.
  add(loft('hallRose', [
    [-0.068, 0.014], [-0.068, 0.023], [-0.045, 0.023], [-0.04, 0.044],
    [-0.017, 0.083], [-0.014, 0.089], [0, 0.089], [0, 0],
  ], 18), x, height, z, 1, 1, 1, iron);
  line(x, height - 0.047, z, x, y + 0.156, z, 0.013, iron);
  if (variant === 0) add('cap', x, y + 0.097, z, 0.39, 0.138, 0.39, trim);
  else {
    add(loft('hallFitter', [
      [0.102, 0], [0.102, 0.117], [0.11, 0.121], [0.119, 0.121],
      [0.123, 0.112], [0.147, 0.098], [0.161, 0.059], [0.167, 0.034],
      [0.187, 0.034], [0.19, 0.029], [0.19, 0],
    ], 20), x, y, z, 1, 1, 1, brass, 'white', 0, 0, 0, 'metal');
  }
  ball(x, y, z, 0.224, variant === 1 ? 0.351 : 0.22, 0.224, 0xffce7b, 'white', 'glow');
  if (variant === 2) {
    add('round', x, y - 0.127, z, 0.236, 0.036, 0.236, brass, 'white', 0, 0, 0, 'metal');
    ball(x, y - 0.146, z, 0.044, 0.037, 0.044, brass, 'white', 'metal');
    for (const s of [-1, 1]) box(x + s * 0.117, y, z, 0.011, 0.27, 0.014, brass);
  }
  glow(x, y, z, 0.82);
}

// The letter boxes, and what is in them (halls/mail.js).
function mail(id, floor = 0) {
  letterBoxes(id, floor);
}

// The lobby and shop have independent jambs, glazing and street access.
export function lobby(id) {
  const { street: s, entry: x } = plans[id];
  const trim = paint[id];
  const inner = s * frontPost;
  wall(inner, 1.93, -3.96, 0.128, 3.86, 7.92, plaster[id]);
  wall((inner + s * 4.5) / 2, 2.793, 0, 4.5 - frontPost, 1.04, 0.27, trim);
  for (const edge of [inner, s * 4.46]) {
    wall(edge, 1.16, 0.01, 0.105, 2.32, 0.32, trim);
    for (const y of [0.19, 2.16]) box(edge, y, 0.033, 0.154, 0.109, 0.374, brass);
  }
  sign('lobby' + id, 44 + id + '|APARTMENTS', 0.823, 0.316, s * 3.975, 2.488, 0.147);
  // One leaf swung in. A transom and low kick plate pick up the street light.
  group(s * 4.434, 0, -0.476, (s * pi) / 2, () => {
    wall(0, 1.137, 0, 0.91, 2.266, 0.052, trim);
    box(0, 1.502, -0.028, 0.697, 1.096, 0.018, 0x3f4c47);
    for (const a of [-1, 0, 1]) box(a * 0.215, 1.502, -0.051, 0.017, 1.131, 0.019, brass);
    box(0, 0.156, -0.034, 0.836, 0.196, 0.013, brass);
    ball(s * 0.364, 0.973, -0.078, 0.083, 0.081, 0.095, brass);
  });
  box(s * 4.17, 0.002, -4.021, 1.286, 0.004, 7.83, 0xe7ccac, id % 2 ? 'stone' : 'wood');
  group(s * 4.727, 0, -1.917, (-s * pi) / 2 + pi, () => mail(id, 0.004));
  for (const y of [0.136, 1.13, 2.847]) box(s * 3.567, y, -4, 0.064, 0.078, 7.84, trim);
  for (const z of [-2.19, -5.85]) light(x, z, 3.88, trim, id % 3);
  for (const z of [-3.06, -4.882, -6.704]) {
    box(inner + s * 0.126, 2.586, z, 0.163, 2.704, 0.171, trim, 'wood');
    box(s * 4.153, 2.821, z, 1.337, 0.106, 0.172, trim, 'wood');
  }
}

export function shopBack(id, accent, h = 3.96) {
  const { entry, street } = plans[id];
  const left = street < 0 ? -4.82 : entry - 0.56;
  const right = street > 0 ? 4.82 : entry + 0.56;
  for (const [a, b] of [
    [-4.95, left],
    [right, 4.95],
  ]) {
    const mid = (a + b) / 2,
      span = b - a;
    wall(mid, h / 2, -backWall, span, h, 0.12, accent, id === 2 ? 'brick' : 'white');
    if (id !== 2) {
      const high = [0.38, 0.86, 0, 1.097, 1.253, 1.031, 0.624, 1.134][id],
        plank = id === 3 || id === 5 ? 'white' : 'wood';
      const finish = id === 5 ? 0x532733 : id === 1 ? cream : id === 3 ? 0xb13c26 : 0x956349;
      box(mid, high * 0.5, -7.858, span, high, 0.047, finish, plank);
      for (const y of [0.084, high]) box(mid, y, -7.811, span, 0.076, 0.07, finish, plank);
    }
  }
  wall(
    (left + right) / 2,
    (h + 2.374) / 2,
    -backWall,
    right - left,
    h - 2.374,
    0.12,
    accent,
    id === 2 ? 'brick' : 'white',
  );
  if (id === 2) {
    // A divided fanlight saved from the old back office.
    box(entry, 2.855, -7.854, 1.241, 0.9, 0.093, paint[id], 'wood');
    box(entry, 3.032, -7.801, 1.104, 0.417, 0.021, 0x573727);
    for (let k = -2; k <= 2; k++) {
      box(entry + 0.211 * k, 3.029, -7.789, 0.182, 0.36, 0.011, 0xac7233);
      box(entry + 0.211 * k, 3.048, -7.782, 0.16, 0.297, 0.012, 0xe8b064, 'white', 0, 0, 0, 'vitrine');
    }
    box(entry, 3.314, -7.846, 1.33, 0.056, 0.175, 0x604333, 'wood');
    box(entry, 2.586, -7.786, 1.177, 0.273, 0.046, 0xb79b64);
  }
  for (const x of [left, right]) box(x, 1.204, -backWall, 0.075, 2.408, 0.248, paint[id]);
  box(entry, 2.393, -backWall, 1.266, 0.091, 0.244, paint[id]);
  // Remains of a now-removed "Side B Rentals" sign. Its cleaner
  // paint and pair of anchors read at arm's length.
  hallPlate(id === 0 ? -0.697 : entry > 1 ? entry - 0.779 : entry + 0.779, 1.405, -7.88, 0, id);
  if (id === 0) {
    canvas(
      'oldScrews',
      596,
      354,
      // What the wall kept of the old sign: sideb/first-plaque.js.
      oldSign,
      false,
      137000,
    );
    plane(0, 1.625, -7.878, 0.847, 0.504, 0xffffff, 'oldScrews', 0, 0, 0, 'scar');
    for (let s of [-1, 1]) {
      add('pole', s * 0.352, 1.818, -7.88, 0.023, 0.013, 0.023, 0x281714, 'white', pi / 2);
      box(s * 0.352, 1.821, -7.865, 0.023, 0.004, 0.041, iron, 'white', 0, 0, s * 0.377);
    }
  }
  // At 47 the second flight's rail stands half a metre off the back wall
  // at 2.72: the boxes go between the radiator and the meter cupboard.
  if (!street) group(id === 3 ? -3.42 : entry < 0 ? 2.72 : -2.413, 0, -8.061, 0, () => mail(id));
}

function flatDoor(id, j, e, number, names) {
  const trim = paint[id],
    timber = wood[id % 4];
  const { closed } = e;
  const suffix = names.length > 1 ? 'AB'[number] : '';
  const key = id + '-' + j + suffix;
  const hinge = number ? 1 : -1;
  wall(0, 2.746, 0, 2 * half, 0.808, 0.12, plaster[id]);
  for (const s of [-1, 1]) {
    wall(s * half, 1.188, 0, 0.083, 2.376, 0.184, trim);
    box(s * half, 1.181, -0.095, 0.02, 2.362, 0.015, brass);
  }
  for (let k = 0; k < 2; k++) box(0, 2.344 + k * 0.054, 0, 1.158 + k * 0.084, 0.065, 0.194, trim);
  sign('flat' + key, j + 1 + suffix + '    •    ' + names[number], 0.781, 0.132, 0, 2.551, -0.095, -1);
  // Hinged leaves open flat against the return. Closed doors admit a 7 cm visitor.
  const gap = 0.098;
  saddle(id, j, number, hinge, gap, closed, trim);
  if (id === 1 && j === 2) {
    canvas(
      'growth',
      165,
      1344,
      (c, w, h) => {
        const names = ['Lou', 'Robin'];
        c.font = hand('joe', 22, 'pencil');
        for (let i = 0; i < 8; i++) {
          const y = 1267 - i * 151 + 27 * Math.sin(i * 11);
          const s = i % 2,
            x = s ? 72 : 3;
          c.save();
          c.translate(x, y);
          c.rotate(0.059 * Math.sin(i * 4.617));
          c.fillStyle = s ? '#75251d' : '#2b3645';
          c.fillRect(0, 0, 63 + s * 18, 3);
          c.fillText(names[s], 0, -6);
          c.fillText('Oct ' + (23 + (i >> 1)), 0, 24);
          c.restore();
        }
      },
      false,
      94000,
    );
    box(0.533, 1.127, 0.102, 0.079, 0.719, 0.016, 0xd1b38b);
    box(0.533, 1.127, 0.11, 0.069, 0.706, 0.001, 0xe1c99a);
    plane(0.533, 1.127, 0.1115, 0.077, 0.689, 0xffffff, 'growth', 0, 0, 0, 'sign');
  }
  // The leaf hangs on its pins and swings back flat against the return.
  // A door found shut is on the latch, or bolted on the inside. A bolted
  // one opens for whoever has come in under it, and then stays unbolted.
  const leafY = (2.34 + gap) / 2,
    leafH = 2.34 - gap;
  const origin = point(0, 0, 0),
    inward = point(0, 0, 1).sub(origin);
  let bolted = closed && (id * 3 + j + number) % 3 === 0;
  const spill = closed
    ? capture(() => {
        const gapTint = (id + j) % 3 ? 0xffb353 : 0xffdb98;
        plane(0, 0.00092, -0.149, 1.126, 1.186, gapTint, 'white', 0, -pi / 2, 0, 'lightgap');
        plane(0, 0.043, -0.049, 1.036, 0.094, gapTint, 'white', 0, 0, 0, 'lightgap');
      })
    : [];
  const leaf = swing(
    hinge * 0.488,
    0,
    0,
    (hinge * pi) / 2,
    {
      open: !closed,
      title: ['Open door', 'Close door', 'Try door'],
      shut: [0, leafY, 0, 0.969, leafH, 0.065],
      ajar: [hinge * 0.488, leafY, 0.488, 0.065, leafH, 0.969],
      time: 0.62,
      then(open) {
        e.closed = !open;
        // The line of light under a shut door goes when it stands open.
        for (const part of spill) tintPart(part, open ? 0 : 1);
      },
    },
    () => {
      // Drawn as it hangs shut, about the middle of the opening.
      {
        box(0, leafY, 0, 0.969, leafH, 0.065, trim, 'limewash');
        for (const f of [-1, 1]) {
          for (const [y, h] of [
            [0.586, 0.691],
            [1.654, 1.046],
          ]) {
            for (const s of [-1, 1]) {
              box(s * 0.214, y, f * 0.042, 0.371, h, 0.021, timber, 'wood');
              box(s * 0.214, y, f * 0.056, 0.317, h - 0.063, 0.015, trim);
            }
          }
          box(-hinge * 0.396, 1.006, f * 0.044, 0.088, 0.221, 0.028, brass);
          ball(-hinge * 0.396, 1.041, f * 0.099, 0.084, 0.084, 0.095, brass);
          // The keyhole of the old rim lock, on its own escutcheon a hand
          // below the knob.
          box(-hinge * 0.396, 0.845, f * 0.0345, 0.03, 0.066, 0.006, brass);
          add('pole', -hinge * 0.396, 0.853, f * 0.0379, 0.0085, 0.0016, 0.0085, 0x0b0b0d, 'white', pi / 2);
          box(-hinge * 0.396, 0.84, f * 0.038, 0.0048, 0.021, 0.0012, 0x0b0b0d);
        }
        // The viewer, at the height of an eye.
        add('pole', 0, 1.6, -0.019, 0.022, 0.044, 0.022, brass, 'white', pi / 2);
        add('pole', 0, 1.6, -0.0415, 0.012, 0.002, 0.012, 0x1b1d22, 'white', pi / 2);
        add('pole', 0, 1.6, 0.0335, 0.03, 0.004, 0.03, brass, 'white', pi / 2);
        add('pole', 0, 1.6, 0.036, 0.013, 0.002, 0.013, 0x1b1d22, 'white', pi / 2);
        notices(id, j, number, hinge);
        for (const y of [0.355, 1.82]) pole(hinge * 0.484, y, 0.018, 0.022, 0.117, brass);
        if (closed) {
          // Weatherstrip along the door bottom, polished at foot height.
          for (let s of [-1, 1]) box(0, gap + 0.008, 0.0331 * s, 0.961, 0.014, 0.0024, id % 3 ? 0x836141 : iron);
          leafEdge(id, j, number, hinge, gap, trim);
        }
      }
    },
  );
  Object.defineProperty(leaf, 'locked', {
    get() {
      if (!bolted) return false;
      if (eye.position.clone().sub(origin).dot(inward) > 0) {
        bolted = false;
        return false;
      }
      return 'Locked, maybe there’s another way in…';
    },
  });
  doorwayLight(id + 8 * j, number, origin, inward, leaf.state);
  viewer(1.6, leaf);
  doorways.push({ origin, inward, across: point(1, 0, 0).sub(origin), leaf, bolted: () => bolted, unbolt: () => (bolted = false) });
  // From the hall the keyhole gives a narrow piece of the room, at the
  // height of the lock. It is the only look a bolted door allows.
  scope(-hinge * 0.396, 0.845, -0.066, {
    kind: 'keyhole',
    title: ['Look through the keyhole', 'Step back'],
    at: [-hinge * 0.396, 0.845, 0.05],
    toward: [-hinge * 0.396 * 0.4, 0.86, 2.5],
    box: [0.09, 0.09, 0.066],
    reach: 1.3,
    fine: 0.25,
    hiddenBy: [-hinge * 0.396, 1.041, -0.099, 0.056],
    id: 'keyhole',
    ready: () => leaf.state.s === 0 && leaf.state.goal === 0,
  });
  // Keep doormats flush so even the smallest camera can read the fibres.
  doormat(id, j, number, doorways.at(-1));
}

function entrancesAt(id, j) {
  const doors = entrances[id][j - 1];
  const names = directory[id][j - 1].split('  /  ');
  function panel(a, b) {
    const x = (a + b) / 2,
      w = b - a;
    wall(x, 1.575, -backWall, w, 3.15, 0.12, plaster[id]);
    for (const side of [-1, 1])
      wall(x, 0.078, -backWall + side * 0.078, w, 0.156, 0.041, wood[id % 4], 'wood');
    box(x, 1.087, -8.011, w, 0.051, 0.042, paint[id]);
  }
  if (doors[0].side) {
    panel(-4.912, -studioLobby);
    panel(studioLobby, 4.912);
    wall(0, 1.575, -studioEnd, 2 * studioLobby, 3.15, 0.12, plaster[id]);
    // Two people from the Gazette share this vestibule. What hangs here is
    // a thing they would have carried home, not a label for a caller: the
    // door plate of a paper's cuttings library, which the trade calls the
    // morgue.
    sign('newsroom', 'MORGUE|Return all cuttings to the desk', 0.62, 0.26, 0, 1.625, -6.479, -1);
    light(0, -7.088, 3, paint[id], 0);
  }
  let edge = -4.912;
  for (const [number, e] of doors.entries()) {
    const recess = backWall - e.depth;
    if (e.side) {
      for (const d of [6.517, 7.817]) wall(e.u, 1.575, -d, 0.12, 3.15, 0.282, plaster[id]);
    } else {
      const offset = half + (recess ? 0.06 : 0);
      panel(edge, e.u - offset);
      edge = e.u + offset;
      if (recess)
        for (const s of [-1, 1])
          wall(e.u + s * offset, 1.575, -backWall + recess / 2, 0.12, 3.15, recess + 0.12, plaster[id]);
    }
    group(e.u, 0, -e.depth, (e.side * pi) / 2, () => flatDoor(id, j, e, number, names));
  }
  if (!doors[0].side) panel(edge, 4.912);
}

// The bay beyond the stairs is the freight lift's shaft (lifts.js).
function nook(id, j) {
  if (j === 0) freightLift(id);
}
// ---------------------------------------------------------------------------
// The stairs. Each building's stair is drawn from the survey in geography.js
// (plans[id].flights), tread by tread, so the steps under the feet are the
// steps in the picture. Along a flight, x runs from the face of the first
// riser in the direction of ascent; U(x) turns it into the building's u.
//
// Eight stairs of eight dates: what each is made of.
const stairStyles = [
  // 44, 1888, Old Law: deck-painted pine worn to the wood, pressed-tin risers,
  // square iron bars, a plain rail on square newels, a tin ceiling.
  { tread: [0x4f3427, 'wood'], worn: 0x9a7350, riser: [0x837d6c, 'oldTin'], step: 0x6e5a48, cut: true,
    bar: ['box', 0.019, iron, 2], rail: [0x4a2c1d, 0.062, 0.052], newel: ['square', 0.12, 0x4a2c1d],
    ceiling: 'oldTin', dado: 0x5b4a39, glass: 0 },
  // 45, 1852 brownstone: oak under a green runner held by brass rods,
  // turned balusters, a mahogany rail, a newel carved as a pineapple.
  { tread: [0x5d3a24, 'wood'], riser: [0x5d3a24, 'wood'], step: 0x6a4630, cut: true, runner: 0x24473b,
    bar: ['turned', 0.034, 0x4b2618, 2], rail: [0x4b2014, 0.07, 0.06], newel: ['pineapple', 0.15, 0x4b2014],
    dado: 0x3f4f45 },
  // 46, 1836 Greek Revival: wide pine scrubbed pale, white risers, slim
  // square balusters and a slim round mahogany rail.
  { tread: [0xc9a678, 'wood'], worn: 0xe2c79b, riser: [0xe9e2cf, 'white'], step: 0xe9e2cf, cut: true,
    bar: ['box', 0.021, 0xece6d4, 2], rail: [0x5a2618, 0.05, 0.05], newel: ['turned', 0.1, 0x5a2618],
    dado: 0x7e8b80 },
  // 47, 1899 dumbbell: marble treads worn into dips on iron strings,
  // pressed-metal risers, cast-iron balusters.
  { tread: [0xd9d3c6, 'stone'], worn: 0xa9a092, riser: [0x3e3d38, 'oldTin'], cut: false, string: 0x343430,
    bar: ['cast', 0.022, 0x2a2a28, 2], rail: [0x3a2418, 0.062, 0.05], newel: ['cast', 0.11, 0x2a2a28],
    dado: 0x6b4234 },
  // 48, 1829 Federal: grey-painted treads, white risers, thin square
  // balusters, a small round newel; a rope rail on the wall at the top.
  { tread: [0x6d6b66, 'wood'], worn: 0x947c5c, riser: [0xece6d6, 'white'], step: 0xece6d6, cut: true,
    bar: ['box', 0.018, 0xece6d6, 2], rail: [0x3b2518, 0.052, 0.048], newel: ['turned', 0.09, 0x3b2518],
    rope: true, dado: 0x6f7d86 },
  // 49, 1873 Second Empire: walnut rail and a heavy octagonal newel,
  // turned balusters, an oxblood runner with brass rods.
  { tread: [0x3f2a1e, 'wood'], riser: [0x3f2a1e, 'wood'], step: 0x4a3122, cut: true, runner: 0x5a1a1c,
    bar: ['turned', 0.036, 0x3a2216, 2], rail: [0x3a2216, 0.078, 0.064], newel: ['urn', 0.21, 0x3a2216],
    dado: 0x5e1f1d },
  // 50, 1926 apartment house: steel strings, terrazzo treads with brass
  // nosings, flat steel pickets, a wood cap rail.
  { tread: [0xbab3a3, 'stone'], brassNose: true, riser: [0x56595a, 'white'], cut: false, string: 0x3e4345,
    bar: ['picket', 0.013, 0x3e4345, 1], rail: [0x6b4a2e, 0.066, 0.04], newel: ['square', 0.065, 0x3e4345],
    dado: 0x7d6d58 },
  // 51, 1906 New Law: white marble on cast iron, a brass newel lamp at the
  // foot that no longer lights, a marble dado.
  { tread: [0xe6e2d9, 'stone'], worn: 0xc4bdb0, riser: [0x2f312f, 'oldTin'], cut: false, string: 0x2f312f,
    bar: ['cast', 0.024, 0x262826, 2], rail: [0x2e1c14, 0.066, 0.054], newel: ['lamp', 0.14, 0x262826],
    dado: 0xd8d4ca },
];
const railHeight = 0.9,
  treadThick = 0.034,
  stringDepth = 0.24,
  soffitDepth = 0.17;
// A triangular prism, the right angle at (+x, -y): with the hypotenuse
// climbing toward +x it fills the space under a slope.
function wedgeShape() {
  const P = [],
    U = [];
  const A = [-0.5, -0.5],
    B = [0.5, -0.5],
    C = [0.5, 0.5];
  const tri = (...v) => {
    for (const [x, y, z] of v) P.push(x, y, z), U.push(x + 0.5, y + 0.5);
  };
  tri([...A, 0.5], [...B, 0.5], [...C, 0.5]);
  tri([...A, -0.5], [...C, -0.5], [...B, -0.5]);
  for (const [p, q] of [
    [A, B],
    [B, C],
    [C, A],
  ]) {
    tri([...p, 0.5], [...p, -0.5], [...q, -0.5]);
    tri([...p, 0.5], [...q, -0.5], [...q, 0.5]);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  g.computeVertexNormals();
  return g;
}
shapes.stairWedge ??= wedgeShape();

// Drawing helpers for one flight.
function along(p, f) {
  const sign = p.dir * f.sign,
    m = f.rise / f.going,
    angle = Math.atan(m),
    c = Math.cos(angle),
    s = Math.sin(angle);
  const U = (x) => p.dir * (f.foot + f.sign * x);
  const nosing = (x) => f.base + f.rise + (x + nose) * m;
  const throat = (x) => f.base + x * m;
  // A board on the slope, its top edge through (xa, top) and on to xb.
  const board = (xa, xb, top, height, depth, thick, col, map = 'white', kind = 'box') => {
    const xm = (xa + xb) / 2,
      y = top + (xm - xa) * m;
    add(kind, U(xm + (height / 2) * s), y - (height / 2) * c, -depth, (xb - xa) / c, height, thick, col, map, 0, 0, sign * angle);
  };
  // Fill under a line from (x0, y0) up to (x1, y1), x1 > x0, down to y0;
  // or over it, up to y1.
  const under = (x0, x1, y0, y1, depth, thick, col, map = 'white') =>
    add('stairWedge', U((x0 + x1) / 2), (y0 + y1) / 2, -depth, x1 - x0, y1 - y0, thick, col, map, 0, sign > 0 ? 0 : pi, 0);
  const over = (x0, x1, y0, y1, depth, thick, col, map = 'white') =>
    add('stairWedge', U((x0 + x1) / 2), (y0 + y1) / 2, -depth, x1 - x0, y1 - y0, thick, col, map, 0, sign > 0 ? 0 : pi, pi);
  return { U, nosing, throat, board, under, over, m, angle, sign };
}
function newelPost(st, u, y0, y1, z, solidToo = true) {
  const [kind, w, col] = st.newel;
  const h = y1 - y0;
  if (kind === 'turned' || kind === 'pineapple') {
    box(u, y0 + 0.11, z, w, 0.22, w, col, 'wood');
    pole(u, y0 + 0.2 + (h - 0.27) / 2, z, w * 0.36, h - 0.27, col, 'wood');
    for (const y of [y0 + 0.238, y1 - 0.119]) pole(u, y, z, w * 0.45, 0.037, col, 'wood');
    pole(u, y1 - 0.01, z, w * 0.32, 0.083, col, 'wood');
    ball(u, y0 + h * 0.42, z, w * 0.82, 0.07, w * 0.82, col, 'wood');
    box(u, y1 - 0.06, z, w * 0.95, 0.06, w * 0.95, col, 'wood');
    if (kind === 'pineapple') {
      add('cap', u, y1 + 0.03, z, w * 0.5, 0.06, w * 0.5, col, 'wood');
      ball(u, y1 + 0.13, z, w * 0.62, 0.17, w * 0.62, 0x5a2a18, 'wood');
      for (let k = 0; k < 5; k++)
        add('twig', u, y1 + 0.25 + k * 0.004, z, 0.035, 0.08, 0.012, 0x3f1d10, 'wood', 0, (k * pi) / 5, 0.35);
    } else ball(u, y1 + 0.04, z, w * 0.75, 0.08, w * 0.75, col, 'wood');
  } else if (kind === 'urn') {
    // Octagonal, panelled, with an urn on a moulded cap.
    add('cap', u, y0 + 0.08, z, w * 1.1, 0.16, w * 1.1, col, 'wood');
    pole(u, (y0 + y1) / 2, z, w / 2, h - 0.1, col, 'wood');
    for (const y of [y0 + 0.3, y1 - 0.18]) pole(u, y, z, w * 0.56, 0.035, 0x2c1810, 'wood');
    add('cap', u, y1 - 0.02, z, w * 1.15, 0.07, w * 1.15, col, 'wood');
    add('cap', u, y1 + 0.07, z, w * 0.45, 0.12, w * 0.45, col, 'wood', pi);
    ball(u, y1 + 0.17, z, w * 0.5, 0.13, w * 0.5, col, 'wood');
  } else if (kind === 'cast' || kind === 'lamp') {
    // Cast iron: a fluted shaft on a square base, a ball finial, and at No. 51
    // a brass lamp standard whose globe has been dark for years.
    box(u, y0 + 0.07, z, w * 1.25, 0.14, w * 1.25, col);
    pole(u, (y0 + y1) / 2, z, w * 0.42, h, col, 'white', 'metal');
    for (const y of [y0 + 0.2, y0 + h * 0.55, y1 - 0.05]) ring(u, y, z, w * 0.42, 0.012, col, pi / 2, 0, 'metal');
    if (kind === 'lamp') {
      pole(u, y1 + 0.25, z, 0.018, 0.5, brass, 'white', 'metal');
      for (let k = 0; k < 3; k++) {
        const a = (k * 2 * pi) / 3;
        line(
          u,
          y1 + 0.42,
          z,
          u + 0.14 * Math.cos(a),
          y1 + 0.56,
          z + 0.14 * Math.sin(a),
          0.008,
          brass,
          'pole',
          'white',
          'metal',
        );
        ball(u + 0.14 * Math.cos(a), y1 + 0.62, z + 0.14 * Math.sin(a), 0.1, 0.12, 0.1, 0xcfc7b4);
      }
      ball(u, y1 + 0.52, z, 0.07, 0.07, 0.07, brass, 'white', 'metal');
    } else ball(u, y1 + 0.05, z, w * 0.7, w * 0.7, w * 0.7, col, 'white', 'metal');
  } else {
    // Square: a plain post with a chamfered cap (and a steel one at No. 50).
    const steel = col === 0x3e4345;
    box(u, (y0 + y1) / 2, z, w, h, w, col, steel ? 'white' : 'wood');
    box(u, y1 + 0.02, z, w * 1.3, 0.04, w * 1.3, steel ? 0x6b4a2e : col, 'wood');
    if (!steel) ball(u, y1 + 0.08, z, w * 0.7, 0.09, w * 0.7, col, 'wood');
  }
  if (solidToo) solid(u, (y0 + y1) / 2, z, w, h, w);
}
// One baluster from y0 up to the rail at y1.
function baluster(st, u, y0, y1, z) {
  const [kind, w, col] = st.bar;
  const h = y1 - y0;
  if (kind === 'turned') {
    box(u, y0 + 0.04, z, w, 0.08, w, col, 'wood');
    pole(u, y0 + 0.08 + (h - 0.14) / 2, z, w * 0.3, h - 0.14, col, 'wood');
    ball(u, y0 + 0.19, z, w * 0.85, 0.12, w * 0.85, col, 'wood');
    box(u, y1 - 0.03, z, w * 0.9, 0.06, w * 0.9, col, 'wood');
  } else if (kind === 'cast') {
    pole(u, (y0 + y1) / 2, z, w * 0.3, h, col, 'white', 'metal');
    ball(u, y0 + h * 0.3, z, w * 1.1, 0.05, w * 1.1, col, 'white', 'metal');
    ring(u, y0 + h * 0.62, z, w * 0.55, 0.009, col, pi / 2, 0, 'metal');
  } else if (kind === 'picket') box(u, (y0 + y1) / 2, z, w, h, 0.032, col, 'white', 0, 0, 0, 'metal');
  else box(u, (y0 + y1) / 2, z, w, h, w, col, kind === 'box' && col === iron ? 'white' : 'wood', 0, 0, 0, col === iron ? 'metal' : 'lit');
}
function rail(st, a, b, z, round = false) {
  const [col, w, h] = st.rail;
  const v = new T.Vector3(b[0] - a[0], b[1] - a[1], 0);
  const len = v.length(),
    tilt = Math.atan2(v.y, v.x);
  if (round || st.rope) line(a[0], a[1], z, b[0], b[1], z, w / 2, col, 'pole', 'wood');
  else {
    box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z, len, h, w, col, 'wood', 0, 0, tilt);
    box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - h / 2 - 0.012, z, len, 0.024, w * 0.55, col, 'wood', 0, 0, tilt);
  }
}
// A row of balusters on a level edge from u0 to u1 at height y, with a rail.
function levelGuard(st, u0, u1, y, z) {
  const n = Math.max(1, Math.round(Math.abs(u1 - u0) / (st.bar[3] === 1 ? 0.11 : 0.125)));
  for (let k = 1; k < n; k++) baluster(st, u0 + ((u1 - u0) * k) / n, y, y + railHeight - st.rail[2] / 2, z);
  rail(st, [u0, y + railHeight], [u1, y + railHeight], z);
  box((u0 + u1) / 2, y + 0.025, z, Math.abs(u1 - u0), 0.05, 0.07, st.cut ? st.step : st.string, 'wood');
}

function flightOf(id, p, f, st) {
  const { U, nosing, throat, board, under, over, m } = along(p, f);
  const { n, rise, going, run, base, d0, d1 } = f;
  const width = d1 - d0,
    mid = (d0 + d1) / 2;
  const [treadCol, treadMap] = st.tread,
    [riserCol, riserMap] = st.riser;
  const walk = d0 + width * (f.far ? 0.42 : 0.58);
  for (let k = 0; k < n; k++) {
    // Riser k at x = k * going.
    const x = k * going,
      y = base + k * rise;
    box(U(x + 0.011), y + (rise - treadThick) / 2, -mid, 0.022, rise - treadThick, width, riserCol, riserMap);
    if (st.runner) {
      box(U(x - 0.004), y + rise / 2, -walk, 0.006, rise, width * 0.62, st.runner, 'velvet');
      add('pole', U(x - 0.012), y + 0.012, -walk, 0.012, width * 0.7, 0.012, brass, 'white', pi / 2, 0, 0, 'metal');
    }
    if (k === n - 1) continue;
    // The tread above it, nosing over the riser.
    const top = y + rise,
      x0 = x - nose,
      x1 = (k + 1) * going;
    box(U((x0 + x1) / 2), top - treadThick / 2, -mid, x1 - x0, treadThick, width, treadCol, treadMap);
    add('pole', U(x0 + 0.017), top - 0.017, -mid, 0.034, width, 0.034, st.brassNose ? brass : treadCol, st.brassNose ? 'white' : treadMap, pi / 2, 0, 0, st.brassNose ? 'metal' : 'lit');
    if (st.runner) box(U((x0 + x1) / 2), top + 0.003, -walk, x1 - x0, 0.006, width * 0.62, st.runner, 'velvet');
    else if (st.worn) {
      // Wear: a century of feet on the walking line, nearer the rail.
      const t = (k * 7 + id * 3) % 5;
      ball(U((x0 + x1) / 2 + 0.01), top - 0.0012, -walk, going * 0.62, 0.004, width * (0.34 + 0.02 * t), st.worn, treadMap);
    }
    // The body of the step, under the tread and behind the riser.
    if (st.cut) over(x + 0.012, x1, y, top - treadThick - 0.002, mid, width - 0.004, st.step);
  }
  // The soffit under the flight, seen from the landing below.
  board(0, run, base, soffitDepth, mid - 0.015, width + 0.03, plaster[id], st.ceiling === 'oldTin' ? 'oldTin' : 'white');
  // The wall string, with its capping: the small sizes' way up.
  const wallZ = f.wall[0] < (d0 + d1) / 2 ? f.wall[0] : f.wall[1];
  const capZ = (f.wall[0] + f.wall[1]) / 2;
  const wallFace = wallZ === f.wall[1] ? f.wall[1] : f.wall[0];
  const inward = wallFace === f.wall[1] ? -1 : 1;
  const capTop = (x) => nosing(x) + stringCap;
  const xFoot = -nose - ((rise + stringCap) * going) / rise;
  const xa = xFoot + 0.25;
  const stringCol = st.string ?? (st.cut ? st.step : riserCol);
  board(xa, run - nose, capTop(xa), stringDepth, wallFace + inward * 0.014, 0.028, stringCol, st.string ? 'white' : 'wood');
  board(xFoot + 0.02, run - nose, capTop(xFoot + 0.02), 0.03, capZ, f.wall[1] - f.wall[0], st.rail[0], 'wood');
  under(xFoot, xa + 0.08, base, capTop(xa + 0.08), wallFace + inward * 0.014, 0.028, stringCol, st.string ? 'white' : 'wood');
  box(U(run + 0.15 - nose), f.base + n * rise + stringCap / 2, -capZ, 0.35, stringCap, f.wall[1] - f.wall[0], st.rail[0], 'wood');
  // The open side: a string, the balusters, the rail.
  const openZ = f.open,
    out = openZ <= d0 + 0.001 ? -1 : 1;
  const edge = openZ + out * 0.016;
  if (st.cut) board(0.06, run, throat(0.06) + 0.05, stringDepth, edge, 0.032, st.step, 'wood');
  else board(0.06, run, nosing(0.06) + 0.04, 0.36, edge, 0.04, st.string, 'white', 'box');
  const railAt = (x) => nosing(x) + railHeight;
  const barZ = openZ - out * 0.035;
  for (let k = 1; k < n; k++) {
    const x0 = (k - 1) * going - nose;
    const y0 = st.cut ? base + k * rise : nosing(x0 + going / 2) + 0.04;
    for (let b = 0; b < st.bar[3]; b++) {
      const x = x0 + (going * (b + 0.5)) / st.bar[3] + 0.01;
      baluster(st, U(x), st.cut ? y0 : nosing(x) + 0.04, railAt(x) - st.rail[2] / 2, -(st.cut ? barZ : openZ));
    }
  }
  const footX = 0.03,
    headX = run + 0.05;
  const zRail = -(st.cut ? barZ : openZ);
  rail(st, [U(footX), railAt(footX)], [U(headX), railAt(headX)], zRail);
  // Newels where the rail starts and ends, unless a far flight starts at the
  // turn, where one post serves both flights (drawn by the stair).
  if (!f.far) newelPost(st, U(footX), base, railAt(footX) + 0.1, zRail, false);
  if (!p.turn) newelPost(st, U(headX), base + n * rise - 0.15, base + n * rise + railHeight + 0.1, zRail, false);
  if (f.far) newelPost(st, U(headX), base + n * rise - 0.15, base + n * rise + railHeight + 0.1, zRail, false);
  // Collision along the open side, in short runs that follow the slope.
  for (let k = 0; k < n; k += 4) {
    const xa2 = Math.max(-0.05, k * going - 0.05),
      xb2 = Math.min(run + 0.08, (k + 4) * going);
    const ya = f.base + Math.max(0, k) * rise - 0.1,
      yb = nosing(xb2) + railHeight + 0.1;
    solid((U(xa2) + U(xb2)) / 2, (ya + yb) / 2, -openZ, Math.abs(U(xb2) - U(xa2)), yb - ya, 0.04);
  }
  // A wall rail on brackets on a wide straight stair, and at No. 48 a rope
  // on brass eyes up the last flight to the attic.
  if (!p.turn || (st.rope && f.far && f.j === 3)) {
    const z = -(wallFace + inward * 0.075);
    const r = (x) => nosing(x) + railHeight - 0.02;
    if (st.rope && f.j === 3) line(U(0), r(0), z, U(run), r(run), z, 0.016, 0xc9b48a, 'pole', 'white', 'lit');
    else if (!p.turn) rail(st, [U(0.1), r(0.1)], [U(run - 0.1), r(run - 0.1)], z, true);
    for (let k = 0; k <= 3; k++) {
      const x = 0.2 + ((run - 0.4) * k) / 3;
      line(U(x), r(x) - 0.02, z, U(x), r(x) - 0.06, -(wallFace + inward * 0.004), 0.007, brass, 'pole', 'white', 'metal');
    }
  }
  // A bracket lamp on the wall halfway up a straight flight.
  if (!p.turn) {
    const x = run * 0.5,
      y = nosing(x) + 1.95;
    box(U(x), y, -(wallFace + inward * 0.012), 0.12, 0.2, 0.024, brass, 'white', 0, 0, 0, 'metal');
    line(U(x), y, -(wallFace + inward * 0.02), U(x), y - 0.04, -(wallFace + inward * 0.2), 0.009, brass, 'pole', 'white', 'metal');
    ball(U(x), y - 0.12, -(wallFace + inward * 0.2), 0.15, 0.17, 0.15, 0xfff0d0, 'white', 'glow');
    glow(U(x), y - 0.12, -(wallFace + inward * 0.2), 0.5);
  }
  return { U, nosing, throat, railAt, board, under, m };
}

// Both sides of the return have open balusters. A narrow string
// carries the inner rail while the capping remains a path for small feet.
function spineOf(id, p, f, st) {
  const { U, nosing, throat, board } = along(p, f);
  const [a, b] = p.spine,
    z = (a + b) / 2;
  const x0 = 0.1,
    x1 = f.run + 0.02;
  const top = (x) => nosing(x) + railHeight;
  const bottom = (x) => throat(x) - soffitDepth / Math.cos(Math.atan(f.rise / f.going));
  const foot = 0.03, head = f.run;
  const string = (x) => nosing(x) + stringCap;
  board(x0, x1, string(x0), (string(x0) - bottom(x0)) * Math.cos(Math.atan(f.rise / f.going)), z, b - a, st.dado, 'wood');
  for (let k = 0; k < f.n - 1; k++) {
    for (let i = 0; i < st.bar[3]; i++) {
      const x = (k + (i + 0.5) / st.bar[3]) * f.going;
      baluster(st, U(x), string(x) - 0.012, top(x) - st.rail[2] / 2, -z);
    }
  }
  rail(st, [U(foot), top(foot)], [U(head), top(head)], -z);
  newelPost(st, U(foot), f.base, top(foot) + 0.1, -z, false);
  for (let k = 0; k < f.n; k += 4) {
    const xa = Math.max(0, k * f.going - 0.05),
      xb = Math.min(f.run + 0.1, (k + 4) * f.going);
    const ya = bottom(xa) - 0.05,
      yb = top(xb) + 0.1;
    const ua = p.dir * (f.foot + xa),
      ub = p.dir * (f.foot + xb);
    solid((ua + ub) / 2, (ya + yb) / 2, -z, Math.abs(ub - ua), yb - ya, b - a);
  }
}

// Stencilled numerals, consistent across all of the landings.
function floorNumber(n) {
  const key = 'hallNumber' + n;
  if (!textures[key])
    lettering(key, 160, 220, null, '#ffffff', (c, w, h) => {
      c.font = 'bold 196px Arial';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(String(n), w / 2, h * 0.52);
    }, 24000);
  return key;
}
// The fire safety notice the city requires in the hall of every multiple
// dwelling, framed by the mailboxes or at the foot of the stair.
function fireNotice(fireproof) {
  const key = 'hallFireNotice' + (fireproof ? 'A' : 'B');
  if (!textures[key])
    lettering(key, 400, 560, null, '#ffffff', (c, w, h) => {
      c.textAlign = 'center';
      c.font = 'bold 30px Arial';
      c.fillText('FIRE SAFETY NOTICE', w / 2, 46);
      c.font = 'bold 15px Arial';
      c.fillText('THIS BUILDING IS OF', w / 2, 82);
      c.font = 'bold 19px Arial';
      c.fillText(fireproof ? 'NON-COMBUSTIBLE (FIREPROOF)' : 'COMBUSTIBLE (NON-FIREPROOF)', w / 2, 106);
      c.font = 'bold 15px Arial';
      c.fillText('CONSTRUCTION', w / 2, 126);
      c.fillRect(24, 140, w - 48, 3);
      c.textAlign = 'left';
      const lines = [
        ['b', 'IF THE FIRE IS IN YOUR APARTMENT'],
        ['', '• Close the door of the room where the fire is.'],
        ['', '• Leave the apartment and close its door behind you.'],
        ['', '• Warn the people on your floor. Leave by the stairs.'],
        ['', '• Call 911 when you are safe.'],
        ['b', 'IF THE FIRE IS NOT IN YOUR APARTMENT'],
        ['', '• Stay inside. It is usually safer.'],
        ['', '• Feel the door. If it is hot or smoke is in the hall,'],
        ['', '   keep it closed and seal the cracks with wet towels.'],
        ['', '• Open a window a few inches. Call 911 and give your'],
        ['', '   apartment number and the address.'],
        ['', '• If the hall is clear, leave by the stairs.'],
        ['b', fireproof ? 'THERE IS NO ELEVATOR IN THIS BUILDING.' : 'THE STAIRS ARE THE ONLY WAY OUT EXCEPT'],
        ['b', fireproof ? '' : 'THE FIRE ESCAPE. KEEP IT CLEAR.'],
      ];
      let y = 172;
      for (const [s, t] of lines) {
        c.font = (s ? 'bold 15px' : '14px') + ' Arial';
        if (s && y > 180) y += 8;
        c.fillText(t, 26, y);
        y += 21;
      }
      c.font = '11px Arial';
      c.textAlign = 'center';
      c.fillText('Posted as required by the New York City Fire Code', w / 2, h - 30);
      c.fillText('FDNY  ·  HPD', w / 2, h - 14);
    }, 150000);
  return key;
}

// The hall walls are plaster, painted in two colours with a dado rail.
function paintWalls(id, p, st, j, y0, y1) {
  const h = y1 - y0,
    dadoTop = 1.1;
  if (j === 4) return;
  for (const s of [-1, 1]) {
    const u = s * 4.855;
    box(u, y0 + dadoTop / 2, -9.43, 0.006, dadoTop, 2.98, st.dado, 'white');
    box(u, y0 + dadoTop + (h - dadoTop) / 2, -9.43, 0.006, h - dadoTop, 2.98, plaster[id], 'white');
    box(u - s * 0.012, y0 + dadoTop, -9.43, 0.024, 0.04, 2.98, paint[id], 'wood');
  }
}

function landingOf(id, j, p, st) {
  const { divide, end, starts, turn, spine, steps } = p;
  const y = floors[j];
  // Drawn in a group lifted to the floor: heights here are from the floor.
  const stone = [0, 1, 3, 6, 7].includes(id);
  const finish = [0xe9e4d8, 0x46474c, 0xc49a68, 0xd7d0c2, 0x8a6a4a, 0x3f2a1e, 0xb7ae9c, 0xe8e4dc][id];
  const W = 4.93;
  const slab = (v0, v1, d0, d1, yy = 0) => {
    if (v1 - v0 < 0.01 || d1 - d0 < 0.01) return;
    const u = (p.dir * (v0 + v1)) / 2;
    box(u, yy - 0.0125, -(d0 + d1) / 2, v1 - v0, 0.025, d1 - d0, finish, stone ? 'stone' : 'wood');
    box(u, yy - 0.0875, -(d0 + d1) / 2, v1 - v0 - 0.004, 0.125, d1 - d0 - 0.004, plaster[id], st.ceiling ?? 'white');
  };
  const R = rearFace;
  // Above the ground floor each flat's own floor runs out to 8 m under its
  // door. Start the landing there, so that two floors never share a plane
  // at a door head.
  const front = j || id === 2 ? 8 : 7.935;
  if (j === 4) {
    const { lo, hi } = headhouses[id];
    slab(lo, hi, front, divide);
    slab(lo, starts[3], divide, R);
    if (!turn) slab(end, hi, divide, R);
  } else {
    slab(-W, W, front, divide);
    if (turn) {
      slab(-W, starts[j], divide, spine[1]);
      slab(-W, j ? starts[j - 1] : starts[0], spine[1], R);
      // Beyond the half landing is the freight lift's shaft (lifts.js).
    } else {
      slab(-W, starts[j], divide, R);
      slab(end, bayOf(id)[0], divide, R);
    }
  }
  if (j === 0) {
    // 44's hall floor is hexagonal tile with a grey path worn to the stair;
    // 50 is terrazzo laid in brass-stripped panels; 51 has a Greek key border.
    if (id === 6)
      for (let v = -4.5; v < 4.6; v += 1.2) box(p.dir * v, 0.0008, -(backWall + divide) / 2, 0.006, 0.002, divide - backWall, brass, 'white', 0, 0, 0, 'metal');
    if (id === 7)
      for (const d of [8.08, divide - 0.12]) box(0, 0.0008, -d, 9.6, 0.002, 0.07, 0x26302c, 'stone');
    if (id === 0) box(p.dir * (starts[0] - 1.6), 0.0008, -(backWall + divide) / 2 - 0.05, 3.0, 0.002, 0.62, 0xb5b0a4, 'stone');
  }
  // The flats' doors, and beside a return stair the bay behind the turn.
  if (j && j < 4) entrancesAt(id, j);
  nook(id, j);
  // Pendants down the corridor.
  if (j < 4) for (const v of [-1.7, 1.7]) light(p.dir * v, -p.hall, (floors[j + 1] ?? roof) - y, paint[id], id % 3);
  // Where the floor stops over the well, a guard rail along its edge.
  // On the roof there is no next flight to leave an entrance for.
  const guardFrom = j === 4 ? starts[3] + 0.03 : starts[j] + 1.6;
  if (j > 0) {
    const to = turn ? end + halfLanding - 0.05 : end;
    if (to > guardFrom) {
      levelGuard(st, p.dir * guardFrom, p.dir * to, 0, -divide);
      if (j === 4) {
        solid(p.dir * (guardFrom + to) / 2, railHeight / 2, -divide, to - guardFrom, railHeight, 0.035);
        for (const v of [guardFrom, to]) newelPost(st, p.dir * v, 0, railHeight + 0.1, -divide, false);
      }
    }
  }
  if (j === 4) {
    // At the top, across the head of the open well.
    const a = divide,
      b = turn ? spine[0] : R;
    solid(p.dir * guardFrom, railHeight / 2, -(a + b) / 2, 0.035, railHeight, b - a);
    const n = Math.round((b - a) / 0.125);
    for (let k = 1; k < n; k++) baluster(st, p.dir * (starts[3] + 0.03), 0, railHeight - 0.03, -(a + ((b - a) * k) / n));
    box(p.dir * (starts[3] + 0.03), railHeight, -(a + b) / 2, st.rail[1], st.rail[2], b - a, st.rail[0], 'wood');
  }
  // The painted number, on the rear wall where the stair arrives.
  if (j > 0 && j < 4) {
    const v = turn ? starts[j - 1] - 0.55 : end + 0.42;
    plane(p.dir * v, 1.72, -(R - 0.004), 0.26, 0.36, j === 2 ? 0x7d1d16 : 0x1f1d1b, floorNumber(j + 1), 0, 0, 0, 'lit');
  }
  // A poster or a print on the landing's side wall, above the dado, at the
  // end away from the flights.
  if (j < 4) hangOn('hall' + (44 + id) + ':' + j, -p.dir * 4.835, 1.78, -(divide + R) / 2, (p.dir * pi) / 2, 0.62, 0.85);
  hallDecor(id, j);
  landingThings(id, j);
  skirting(id, j);
  hall4951(id, j);
  smallHall4446(id, j);
  hallWorks(id, j);
  hall4850(id, j);
  wallsInHall(id, j);
  smallHall(id, j);
  if (j === 0) {
    // The notice, framed, on the back wall of the hall near the stair foot.
    const v = id === 3 ? 1.6 : starts[0] + 0.6;
    const u = p.dir * v,
      z = -(backWall + 0.067);
    box(u, 1.5, z, 0.34, 0.46, 0.02, 0x2b2a27, 'wood');
    plane(u, 1.5, z - 0.0105, 0.3, 0.42, 0xf3eedf, 'white', pi);
    plane(u, 1.5, z - 0.0115, 0.3, 0.42, 0x1d1c1a, fireNotice(id === 6), pi, 0, 0, 'lit');
  }
}

export function stairs(i, left, id) {
  const p = plans[id],
    st = stairStyles[id];
  const { dir, divide, end, turn, starts, spine, steps } = p;
  const color = plaster[id];
  for (const side of [-1, 1]) wall(side * 4.93, roof / 2, -9.47, 0.14, roof, 3.03, 0x825c43, 'brick');
  const high = roof + headroom[id];
  if (turn) {
    // The full-height wall between the half landing and the bay beyond it.
    wall(dir * (end + halfLanding), high / 2, -(divide + rearFace) / 2, 0.095, high, rearFace - divide, color);
  }
  for (let j = 0; j < 5; j++) {
    const y = floors[j],
      h = (floors[j + 1] ?? high) - y;
    group(0, y, 0, 0, () => landingOf(id, j, p, st));
    paintWalls(id, p, st, j, y, y + h);
    if (j === 4) break;
    const own = p.flights.filter((f) => f.j === j);
    for (const f of own) flightOf(id, p, f, st);
    if (turn) {
      const [near, far] = own;
      spineOf(id, p, near, st);
      const top = near.base + near.n * near.rise;
      // The half landing, its edge on the corridor side, the turn newel.
      const u = dir * (end + halfLanding / 2);
      box(u, top - 0.0125, -(divide + rearFace) / 2, halfLanding, 0.025, rearFace - divide, st.tread[0], st.tread[1]);
      box(u, top - 0.0875, -(divide + rearFace) / 2, halfLanding - 0.004, 0.125, rearFace - divide - 0.004, color, st.ceiling ?? 'white');
      group(0, top, 0, 0, () => levelGuard(st, dir * (end + 0.07), dir * (end + halfLanding - 0.05), 0, -divide));
      solid(dir * (end + halfLanding / 2), top + 0.45, -divide, halfLanding, 1.1, 0.04);
      newelPost(st, dir * end, top - 0.15, top + railHeight + 0.1, -(spine[0] + st.newel[1] / 2), false);
      newelPost(st, dir * (end + 0.07), top - 0.15, top + railHeight + 0.1, -divide, false);
      // A bracket lamp over the half landing.
      const ly = top + 1.95;
      box(u, ly, -(rearFace - 0.012), 0.12, 0.2, 0.024, brass, 'white', 0, 0, 0, 'metal');
      line(u, ly, -(rearFace - 0.02), u, ly - 0.04, -(rearFace - 0.2), 0.009, brass, 'pole', 'white', 'metal');
      ball(u, ly - 0.12, -(rearFace - 0.2), 0.15, 0.17, 0.15, 0xfff0d0, 'white', 'glow');
      glow(u, ly - 0.12, -(rearFace - 0.2), 0.5);
    }
  }
  // Under the ground-floor flight: panelled spandrels closing the space.
  const ground = p.flights[0];
  const g = along(p, ground);
  const soffitAt = (x) => g.throat(x) - soffitDepth / Math.cos(g.angle);
  const x0 = 0.9,
    x1 = ground.run;
  const z = -(divide + 0.012);
  box(g.U((x0 + x1) / 2), soffitAt(x0) / 2, z, x1 - x0, soffitAt(x0), 0.024, st.dado, 'wood');
  g.under(x0, x1, soffitAt(x0), soffitAt(x1), divide + 0.012, 0.024, st.dado, 'wood');
  if (turn) {
    // Under the half landing, and across the far lane under the far flight.
    const hy = ground.base + ground.n * ground.rise - 0.15;
    box(dir * (end + halfLanding / 2), hy / 2, z, halfLanding, hy, 0.024, st.dado, 'wood');
    const far = p.flights[1],
      fa = along(p, far);
    const fy = fa.throat(far.run) - soffitDepth / Math.cos(fa.angle) - 0.02;
    // The wall across the far lane, under the far flight, is finished as the
    // hall's own walls are: dado colour to the rail, plaster above, a
    // skirting and stiles in the trim paint. (It was one dark-stained board
    // from floor to soffit, turned from both globes: a black slab beside
    // the foot of the stair.)
    const lane = rearFace - spine[1],
      mid = -(spine[1] + rearFace) / 2,
      uf = dir * starts[0],
      dadoTop = 1.1;
    // Close the cupboard under the return all the way to the first
    // riser. Otherwise the camera can enter through its side panel.
    solid(uf, fy / 2, mid, 0.044, fy, lane);
    box(uf, dadoTop / 2, mid, 0.024, dadoTop, lane, st.dado, 'white');
    box(uf, (dadoTop + fy) / 2, mid, 0.024, fy - dadoTop, lane, plaster[id], 'white');
    box(uf - dir * 0.015, dadoTop, mid, 0.024, 0.04, lane, paint[id], 'wood');
    box(uf - dir * 0.015, 0.07, mid, 0.018, 0.14, lane, paint[id], 'wood');
    const stiles = Math.max(2, Math.round(lane / 0.42));
    for (let k = 0; k <= stiles; k++)
      box(uf - dir * 0.016, 0.14 + (dadoTop - 0.16) / 2, mid - lane / 2 + 0.03 + ((lane - 0.06) * k) / stiles, 0.008, dadoTop - 0.16, 0.055, paint[id], 'wood');
  } else {
    const hy = floors[1] - ground.rise - 0.06;
    box(dir * (end - 0.012), hy / 2, -(divide + rearFace) / 2, 0.024, hy, rearFace - divide, st.dado, 'wood');
  }
}

// The buttons and brass pigeonholes draw from the same roster. The
// indirect entrances are on the shop return, so guests can buzz from
// Hudson without looking for the rear stair first.
const intercom = [
  [
    '“Hold two seats in the middle, please. I’m running late.”',
    '“Theo, that’s the third time you’ve forgotten your keys.”',
    'A scale starts. Someone misses the same F twice.',
  ],
  [
    '“Is it the varnish? Careful with the tin.”',
    '“Robin, don’t let him in. He’s still counting!”',
    '“If you’re going downstairs, give the kids their good scissors.”',
  ],
  [
    '“Turn your chin a little. No, sorry, I’m talking to the sitter.”',
    '“Leave it at the door. The night nurse is asleep.”',
    '“You found my sketchbook? Is the walnut still in it?”',
  ],
  [
    '“If it’s about the watch, I’ve already made a statement.”',
    '“Hold on, she’s trying to signal you.”',
    'The speaker crackles. Three short blasts of a ferry horn.',
  ],
  [
    '“I can let that hem down another inch.”',
    'Someone mutes the strings. “We start at eight.”',
    '“Can you bend your knees in it? Good. Now try the wings.”',
  ],
  [
    '“At the front table, please, if you’re saving places.”',
    'A roller squeaks. “The black’s still wet!”',
    '“You’ve reached the Gazette. Spell that for me?”',
  ],
  [
    '“I don’t have another copy of chapter seven.”',
    '“It’s your move. I haven’t got all day.”',
    '“I’m halfway through a print. Don’t open that door.”',
  ],
  [
    'A radio, then a voice. “Local. Coming in on the local.”',
    '“Start again from the blackout.”',
    '“Please leave the roof light off tonight.”',
  ],
];
export function callPanel(id) {
  const s = plans[id].street;
  const x = s ? s * 3.477 : [0, 0, -3.61, -4.71, 4.71, 0, 0, 4.71][id],
    z = [0.346, 0.194, 0.206, 0.437, 0.313, 0.194, 0.194, 0.429][id];
  const cladding = id % 3 === 1 ? 0x835e32 : id % 3 ? 0x414544 : 0x796d5d;
  group(x, 1.423, z, 0, () => {
    eased(0, 0, -0.073, 0.247, 0.391, 0.167, iron, 0, 0, 0, 'lit', 'white', 0.05);
    eased(0, 0, 0.014, 0.235, 0.38, 0.017, cladding, 0, 0, 0, 'alloy', 'white', 0.21);
    // The rain lip clears the upper mounting screws. Each tenant card
    // tucks behind the same two metal rails, next to its brass button.
    eased(0, 0.189, 0.027, 0.244, 0.007, 0.046, cladding, 0, 0.09, 0, 'alloy');
    for (const side of [-1, 1])
      box(-0.026 + side * 0.075, -0.036, 0.025, 0.005, 0.247, 0.006, 0x92816a, 'white', 0, 0, 0, 'metal');
    for (let j = 0; j < 4; j++)
      box(-0.026, -0.157 + j * 0.0806, 0.025, 0.146, 0.004, 0.006, 0x92816a, 'white', 0, 0, 0, 'metal');
    for (let j = 0; j < 4; j++)
      for (let k = -4; k < 5; k++)
        add('pole', k * 0.019, 0.108 + j * 0.015, 0.024, 0.008, 0.002, 0.008, 0x201b17, 'white', pi / 2);
    canvas(
      'panel' + id,
      265,
      430,
      (c, w, h) => {
        c.fillStyle = '#1e2120';
        c.fillRect(0, 0, w, h);
        for (let j = 0; j < 3; j++) {
          c.save();
          c.translate(7, 330 - j * 141);
          c.fillStyle = '#857662';
          c.fillRect(-3, -20, 257, 113);
          c.fillStyle = '#412f2d';
          c.font = '27px Georgia';
          c.fillText('TENANT', 18, 35);
          c.rotate(0.03 * Math.sin(j + id));
          c.fillStyle = ['#f7e7be', '#d2bb93', '#cfc6bb', '#e7cea7'][(id + j) % 4];
          c.fillRect(2, -14, 246, 96);
          c.fillStyle = (id + j) % 3 === 1 ? '#17335f' : '#212221';
          c.font = (id + j) % 3 === 1 ? hand(directory[id][j], 43) : typed(37);
          c.fillText(j + 2 + '  ' + directory[id][j], 10, 51, 225);
          c.restore();
        }
      },
      false,
      76900,
    );
    plane(-0.026, -0.036, 0.0232, 0.151, 0.241, 0xffffff, 'panel' + id, 0, 0, 0, 'label');
    const buttons = [];
    for (let j = 0; j < 3; j++) {
      const y = -0.114 + 0.079 * j;
      add('round', 0.077, y, 0.029, 0.046, 0.014, 0.046, 0x393129, 'white', pi / 2);
      ring(0.077, y, 0.035, 0.021, 0.002, 0xd4b477, 0, 0, 'metal');
      ball(0.077, y, 0.038, 0.037, 0.037, 0.018, brass, 'white', 'metal');
      buttons.push(point(0.077, y, 0.046));
    }
    // Who answers, and how often: src/street-answers/bells.js.
    bellPanel(id, [0.02, -0.02, 0.04], buttons, intercom[id]);
    for (let j of [-1, 1])
      for (let k of [-1, 1]) {
        const x = 0.102 * j,
          y = 0.172 * k;
        add('pole', x, y, 0.023, 0.01, 0.004, 0.01, 0xb5aa8e, 'white', pi / 2);
        box(x, y, 0.0256, 0.009, 0.00137, 0.0011, iron, 'white', 0, 0, id + j * k);
      }
    if (id === 2) {
      // Hang the notice from the lower edge of the case.
      for (const x of [-0.071, 0.071])
        box(x, -0.205, 0.011, 0.016, 0.036, 0.001, 0xd6c8a1);
      plane(
        0,
        -0.237,
        0.012,
        0.192,
        0.054,
        0xffffff,
        label('menusOut', 'NO MENUS', '#eee3cd', '#851812', 'Arial', 3.56),
        0,
        0,
        -0.023,
      );
    }
  });
}
