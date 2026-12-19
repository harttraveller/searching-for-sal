import { group } from '../render.js';
import { eased } from '../edges.js';
import { pipe } from '../assets/profiles.js';
// Sal's cab, 8G47, parked on the west side outside 48 with the meter
// running. Its two kerb-side doors open, the boot opens, and the cab is a
// place of work: the trip sheet on its board on the driver's seat, the hack
// licence on the dash, the two-way under it, the roof light's switch, the
// glovebox, the visor. A visitor of 7 cm climbs in at the open back door
// onto the bench, where what has been lost there since the cab went on the
// road has gone down the back of the seat.
//
// Everything is built in the car's own frame (street-cars.js car()): +x is
// the kerb side, where the driver sits, +z the nose, y 0 the road.
import * as T from 'three';
import { add, ball, box, canvas, eye, line, plane, point, pole, ring, shapes, tintPart, animateParts, capture } from '../render.js';
import { mover, swing, worked } from '../works.js';
import { touch } from '../touch.js';
import { handhold } from '../perches.js';
import { nook } from '../feats.js';
import { write } from '../handwriting.js';
import { seams, cabSkins } from '../coachwork.js';
import { interiors } from '../cabin.js';
import { cabDoor } from '../livery.js';
import { label } from '../block.js';
import { day } from '../hours.js';

const pi = Math.PI;
const [cover, insert, dashColour, walnut] = interiors[0];
const chrome = 0xd7d5c8,
  ash = 0xc5bfb1,
  matte = 0x302f31,
  rubber = 0x191a19,
  ebony = 0x201f20,
  brass = 0xb08a3e,
  white = 0xffffff;
// The cab's papers share one sheet; each paper is a plane cut from it.
const W = 1024,
  H = 704;
const regions = {
  trip: [0, 0, 540, 700],
  lic: [548, 0, 1024, 264],
  atlas: [548, 272, 808, 612],
  card: [816, 272, 1024, 392],
  tag: [816, 400, 1024, 520],
  metro: [816, 528, 1024, 660],
  glow: [548, 620, 632, 704],
};
function region(name) {
  const id = 'salP-' + name;
  if (shapes[id]) return id;
  const [x0, y0, x1, y1] = regions[name];
  const g = (shapes[id] = new T.PlaneGeometry(1, 1));
  const uv = g.attributes.uv;
  for (let k = 0; k < uv.count; k++) {
    uv.setXY(k, (uv.getX(k) ? x1 : x0) / W, 1 - (uv.getY(k) ? y0 : y1) / H);
  }
  return id;
}
const paper = (name, x, y, z, w, h, rx = 0, ry = 0, rz = 0, c = white) =>
  add(region(name), x, y, z, w, h, 1, c, 'salPapers', rx, ry, rz, 'paper');

function papers() {
  canvas(
    'salPapers',
    W,
    H,
    (c) => {
      c.fillStyle = '#5b5148';
      c.fillRect(0, 0, W, H);
      // The dome's pool, added to what it falls on: black adds nothing.
      c.fillStyle = '#000';
      c.fillRect(548, 620, 84, 84);
      const g = c.createRadialGradient(590, 662, 0, 590, 662, 41);
      g.addColorStop(0, '#ffe2ae');
      g.addColorStop(0.45, '#8a6a3e');
      g.addColorStop(1, '#000');
      c.fillStyle = g;
      c.fillRect(548, 620, 84, 84);
      const ink = '#1d2434',
        pencil = '#5a5650',
        blue = '#1f3d8a';
      const font = (px, b = '') => b + ' ' + px + 'px Arial';
      const text = (s, x, y, px, col = ink, b = '', max) => {
        c.font = font(px, b);
        c.fillStyle = col;
        c.fillText(s, x, y, max);
      };
      const sal = (s, x, y, px = 21, color = blue, width) => write(c, s, x, y, { who: 'sal', px, color, width, tool: 'pen' });
      // The trip sheet: the garage's printed form, filled in through the
      // day in ballpoint, and not closed out.
      c.fillStyle = '#efe9d8';
      c.fillRect(0, 0, 540, 700);
      text('WEST SIDE GARAGE CORP.', 18, 34, 25, ink, 'bold');
      text('618 W. 46 ST.  •  NEW YORK, N.Y. 10036  •  (212) 555-0107', 18, 54, 12.5);
      text('DRIVER’S TRIP RECORD', 330, 34, 15, ink, 'bold');
      c.fillStyle = ink;
      c.fillRect(14, 62, 512, 2);
      const fields = [
        ['DATE', 18, 84, '10/29/26', 62],
        ['MEDALLION', 168, 84, '8G47', 256],
        ['SHIFT', 340, 84, 'Day  5 – 5', 390],
        ['DRIVER', 18, 112, 'Benedetto, S.', 80],
        ['HACK NO.', 290, 112, '5072719', 360],
        ['ODOMETER OUT', 18, 140, '184212', 130],
        ['IN', 290, 140, '', 314],
      ];
      for (const [name, x, y, value, vx] of fields) {
        text(name, x, y, 11, ink, 'bold');
        c.fillRect(vx - 4, y + 3, 120, 1);
        if (value) sal(value, vx, y, 20);
      }
      const cols = [14, 50, 96, 214, 260, 384, 420, 526];
      const heads = ['TRIP', 'ON', 'FROM', 'OFF', 'TO', 'PASS', 'FARE'];
      c.fillRect(14, 152, 512, 1.5);
      heads.forEach((h, i) => text(h, cols[i] + 4, 168, 10.5, ink, 'bold'));
      c.fillRect(14, 174, 512, 1.5);
      const rows = [
        ['1', '5:08', 'W 10 & Hudson', '5:21', 'Penn Sta 8 Av', '1', '13.80'],
        ['2', '5:40', 'Penn Sta', '5:58', 'Rock Ctr', '1', '11.90'],
        ['3', '6:22', 'Lex & 49', '6:51', 'LGA  C', '2', '38.40'],
        ['4', '7:30', 'LGA  C', '8:14', 'Park & 72', '1', '41.10'],
        ['5', '8:31', 'E 72', '8:59', 'Water & Wall', '1', '27.40'],
        ['6', '9:20', 'Water St', '9:44', 'Pier 62', '2', '21.70'],
        ['7', '10:05', 'W 23 & 10 Av', '10:38', '5 Av & 98', '1', '30.60'],
        ['8', '10:52', 'Mt Sinai', '11:15', 'Grand Cent', '1', '18.20'],
        ['9', '11:31', 'Grand Cent', '11:52', 'Varick & Hou', '1', '17.40'],
        ['', '12:00', 'lunch', '12:40', '', '', ''],
        ['10', '12:48', 'Bank St', '1:14', 'Port Auth', '1', '15.80'],
        ['11', '1:30', 'Port Auth', '1:51', '2 Av & 57', '2', '16.30'],
        ['12', '2:20', 'Sutton Pl', '2:44', 'Union Sq', '1', '14.90'],
        ['13', '3:30', 'Madison & 38', '3:55', 'W 10 & Hudson', '1', '24.60 cash'],
        ['14', '4:12', 'Charles St', '', 'Charles St', '0', 'no chg  unit 37B'],
        ['', '4:25', 'break', '', '', '', ''],
      ];
      rows.forEach((row, j) => {
        const y = 198 + j * 26;
        c.fillStyle = '#9fb4c6';
        c.fillRect(14, y + 7, 512, 1);
        row.forEach((v, i) => v && sal(v, cols[i] + 4, y, i === 2 || i === 4 ? 17 : 18, blue, cols[i + 1] - cols[i] - 6));
      });
      c.fillStyle = ink;
      for (const x of cols) c.fillRect(x, 152, 1, 444);
      text('GAS', 18, 626, 11, ink, 'bold');
      sal('9.4 gal   $34.12', 60, 626, 18);
      text('TOTAL FARES', 18, 654, 11, ink, 'bold');
      c.fillRect(110, 657, 120, 1);
      text('TIPS', 250, 654, 11, ink, 'bold');
      c.fillRect(286, 657, 80, 1);
      text('DRIVER’S SIGNATURE', 18, 682, 11, ink, 'bold');
      c.fillRect(160, 685, 220, 1);
      text('FORM WSG-12  •  KEEP WITH CAB', 392, 690, 9, '#555');
      // The back of the hack licence: the commission's print, and Sal's
      // pencil about the renewal.
      c.fillStyle = '#ece3c4';
      c.fillRect(548, 0, 476, 264);
      text('NEW YORK CITY TAXI & LIMOUSINE COMMISSION', 562, 28, 15, '#124b55', 'bold');
      text('THIS LICENSE MUST BE DISPLAYED IN THE VEHICLE', 562, 52, 12.5);
      text('AT ALL TIMES WHILE THE DRIVER IS ON DUTY.', 562, 68, 12.5);
      text('HACK NO. 5072719   •   EXPIRES 03/31/2027', 562, 92, 13, ink, 'bold');
      text('Not transferable. Report loss within 24 hours.', 562, 110, 11.5);
      c.fillStyle = '#b9ae90';
      c.fillRect(562, 120, 440, 1);
      const lead = (s, x, y, px = 22) => write(c, s, x, y, { who: 'sal', px, color: pencil, tool: 'pencil' });
      lead('renew by Feb 15 — $252', 566, 154);
      lead('drug test first (Long Is. City)', 566, 186);
      lead('physical Jan 12  9:30', 566, 218);
      lead('Dr. Ferrante', 566, 248, 19);
      // The street atlas from the glovebox, thirty years soft.
      c.fillStyle = '#c7372a';
      c.fillRect(548, 272, 260, 340);
      c.fillStyle = '#f2e6c8';
      c.fillRect(560, 286, 236, 70);
      text('HAGSTROM', 574, 332, 38, '#b02a22', 'bold');
      text('NEW YORK CITY', 566, 392, 24, '#fff4dc', 'bold');
      text('5 BOROUGH', 566, 422, 24, '#fff4dc', 'bold');
      text('ATLAS', 566, 452, 24, '#fff4dc', 'bold');
      text('Streets • ZIP Codes • Transit', 566, 476, 12.5, '#fff4dc');
      c.fillStyle = '#e8d9b0';
      c.fillRect(548, 560, 260, 26);
      text('Hagstrom Map Company, Inc.', 562, 578, 12, '#6b2018');
      write(c, 'BENEDETTO', 600, 528, { who: 'sal', px: 28, color: '#111', tool: 'felt' });
      for (let j = 0; j < 40; j++) {
        c.fillStyle = j % 2 ? '#e8b49a55' : '#7a1b1440';
        c.fillRect(548 + ((j * 67) % 252), 272 + ((j * 131) % 330), 3 + (j % 5) * 4, 2 + (j % 3));
      }
      // The garage's card, kept under the visor's strap.
      c.fillStyle = '#f6f3ea';
      c.fillRect(816, 272, 208, 120);
      text('WEST SIDE GARAGE', 826, 300, 17, ink, 'bold');
      text('Dispatch  •  24 hours', 826, 320, 12);
      text('(212) 555-0107', 826, 342, 16, ink, 'bold');
      write(c, 'night man: Benny', 826, 376, { who: 'sal', px: 18, color: blue });
      // The garage's tag on what a fare left in the boot on Tuesday.
      c.fillStyle = '#d9b77a';
      c.fillRect(816, 400, 208, 120);
      text('PROPERTY FOUND IN CAB', 824, 420, 12.5, '#3a2814', 'bold');
      text('DATE          CAB          TIME', 824, 438, 10, '#3a2814');
      write(c, '10/27    8G47    9:40 pm', 824, 458, { who: 'sal', px: 18, color: blue });
      write(c, 'Bank & W 4 to JFK T4', 824, 482, { who: 'sal', px: 17, color: blue });
      write(c, 'garment bag, grey suit', 824, 506, { who: 'sal', px: 17, color: blue });
      // A MetroCard, the last of them, gone down the back of the seat.
      c.fillStyle = '#f2b81f';
      c.fillRect(816, 528, 208, 132);
      c.fillStyle = '#1b56a5';
      c.fillRect(816, 528, 208, 46);
      text('MetroCard', 828, 562, 26, '#ffffff', 'bold italic');
      text('insert this way  ▸', 830, 600, 13, '#1b3d73', 'bold');
      text('SUBWAY • BUS', 830, 620, 12, '#1b3d73');
      text('EXP 06/26   0048 2217 6', 830, 646, 11, '#1b3d73');
    },
    false,
    W * H,
  );
}

// One door: its skin and the top of the door, its decals, handle, card,
// armrest and the shut face, all built shut. 'k' 0 is the driver's.
export function doorParts(k, c, wingMirror, index, wagon = false) {
  const z0 = k ? seams[0] : seams[1],
    z1 = k ? seams[1] : seams[2],
    zc = (z0 + z1) / 2,
    len = z1 - z0;
  const [cover, insert, dashColour, walnut] = interiors[index];
  add((wagon ? 'wagDoor' : 'cabDoor') + k, 0, 0, 0, 1, 1, 1, c, 'white', 0, 0, 0, 'enamel');
  if (wagon) box(0.939, 0.487, zc, 0.027, 0.061, len - 0.01, 0x151617);
  for (const [key, map] of wagon ? [] : k
    ? [
        ['band', 'checker'],
        ['name', 'taxiText'],
      ]
    : [
        ['band', 'checker'],
        ['badge', 'medallion'],
      ])
    if (shapes['cabDecal-' + key + k] && !(key === 'band' && index)) add('cabDecal-' + key + k, 0, 0, 0, 1, 1, 1, white, map, 0, 0, 0, 'sign');
  // The shut face along the trailing edge, and the inner skin behind it.
  box(0.905, 0.6, z0 + 0.012, 0.07, 0.6, 0.022, c);
  box(0.885, 0.585, zc, 0.03, 0.57, len - 0.03, 0x2a2725);
  // The window's channel, the glass wound down into it.
  box(0.882, 0.915 - 0.01 * k, zc, 0.03, 0.02, len - 0.08, 0x46484c, 'white', 0, 0, 0, 'alloy');
  box(0.836, 0.9 - 0.01 * k, zc, 0.12, 0.028, len - 0.04, 0x443d39);
  // Handle, recess and the lock button.
  const Z = k ? -0.888 : 0.035;
  box(0.945, 0.798, Z, 0.016, 0.046, 0.2, 0x3b3029);
  box(0.968, 0.802, Z, 0.02, 0.022, 0.178, chrome, 'white', 0, 0, 0, 'alloy');
  for (const t of [-1, 1]) ball(0.958, 0.802, Z + 0.082 * t, 0.046, 0.022, 0.027, 0xa4a19b, 'white', 'metal');
  box(0.8, 0.93, z0 + 0.09, 0.012, 0.03, 0.012, 0x2b2b2b);
  // The card: vinyl over board, the walnut strip, the pull and armrest.
  box(0.838, 0.644, zc, 0.095, 0.466, len - 0.03, dashColour);
  box(0.764, 0.732, zc, 0.084, 0.265, len - 0.1, cover, 'white', 0, 0, 0, 'vinyl');
  box(0.721, 0.801, zc, 0.016, 0.044, len - 0.15, walnut, 'white', 0, 0, 0, 'metal');
  box(0.713, 0.824, zc, 0.012, 0.007, len - 0.16, ash, 'white', 0, 0, 0, 'metal');
  box(0.706, 0.754, zc + 0.2, 0.037, 0.043, 0.18, matte);
  box(0.693, 0.647, zc, 0.117, 0.084, Math.min(0.614, len - 0.25), cover, 'white', 0, 0, 0, 'vinyl');
  // A pocket on the driver's door with what lives in it.
  if (!k) {
    box(0.79, 0.47, zc + 0.05, 0.03, 0.14, 0.6, ebony, 'white', 0, 0, 0, 'vinyl');
    box(0.808, 0.55, zc + 0.2, 0.012, 0.08, 0.16, 0xd8c9a2);
    line(0.806, 0.5, zc - 0.05, 0.806, 0.6, zc - 0.03, 0.006, 0xb92d22, 'pole');
    wingMirror(1, c);
  } else if (!index)
    plane(
      0.9417,
      0.624,
      -0.964,
      0.105,
      0.019,
      white,
      label('filmTab', 'NIGHT FARE    37B', '#ded0b9', '#382722', 'hand:camera assistant:felt', 6),
      pi / 2,
      0,
      -0.039,
      'sign',
    );
}

// Glow pieces dim to a fraction when off. The handles follow the pieces
// as the distance groups reorder them (render.js capture).
const dim = (parts, on, off = 0.12) => parts.forEach((p) => tintPart(p, on ? 1 : off));
let later = [];

export function salCab(c, roofParts, { wingMirror }, index) {
  papers();
  const state = { open: [false, false], first: true, dome: [], later: [] };
  later = state.later;
  // The dome light over the partition comes on with either door.
  state.dome = capture(() => {
    ball(0, 1.428, -0.2, 0.15, 0.022, 0.08, 0xffe2b0, 'white', 'glow');
  });
  box(0, 1.437, -0.2, 0.17, 0.012, 0.1, 0x6a645a);
  // Its light on the seats and the floor, painted: lamps reach nothing
  // outdoors. Strong after dark, faint by day.
  state.pools = capture(() => {
    for (const [x, y, z, s] of [
      [0, 0.677, -0.96, 1.1],
      [0.4, 0.611, 0.22, 0.65],
      [-0.4, 0.611, 0.22, 0.65],
      [0, 0.407, -0.5, 0.9],
    ])
      add(region('glow'), x, y, z, s, s, 1, 0x6a5a44, 'salPapers', -pi / 2, 0, 0, 'warmpool');
  });
  const domed = () => {
    const on = state.open[0] || state.open[1],
      h = day.hour % 24,
      dark = h > 18.2 || h < 6.6;
    dim(state.dome, on, 0.08);
    for (const p of state.pools) tintPart(p, on ? (dark ? 1 : 0.3) : 0);
  };
  const doorThen = (k) => (open, audio, notify) => {
    state.open[k] = open;
    if (!index && !k) cabDoor.open = open;
    domed();
    if (open && state.first) {
      state.first = false;
      worked.listen?.(
        'egg',
        index
          ? {
              id: 'second-cab-door',
              name: 'Two S forty-one',
              line: 'Opened the door of the other cab on Hudson Street, the one whose driver is still on his shift.',
            }
          : {
              id: 'sal-cab-door',
              name: 'Eight G forty-seven',
              line: 'Opened the door of Sal’s cab on Hudson Street with the meter still running.',
            },
      );
    }
  };
  // Doors hinge on their leading edges and open on the kerb side. Open,
  // each stands in the bike lane, nowhere near the pavement.
  swing(
    0.93,
    0.6,
    seams[2],
    -1.05,
    {
      title: index ? ['Open the door', 'Shut the door'] : ['Open the driver’s door', 'Shut the driver’s door'],
      sound: 'fridge',
      time: 0.75,
      reach: 1.8,
      kind: 'door',
      ajar: [1.39, 0.75, 0.66, 0.92, 0.9, 0.53],
      then: doorThen(0),
    },
    () => doorParts(0, c, wingMirror, index),
  );
  swing(
    0.93,
    0.6,
    seams[1],
    -1.0,
    {
      title: ['Open the back door', 'Shut the back door'],
      sound: 'fridge',
      time: 0.75,
      reach: 1.8,
      kind: 'door',
      // While it is shut nobody climbs in at it: the landing on the bench
      // is behind this.
      shut: [0.8, 0.7, -0.57, 0.28, 0.5, 0.86],
      ajar: [1.3, 0.75, -0.37, 0.74, 0.9, 0.474],
      then: doorThen(1),
    },
    () => doorParts(1, c, wingMirror, index),
  );
  // Lamps that start dark are put out once the meshes exist.
  animateParts(0, 1, 0, () => {
    domed();
    for (const fn of state.later) fn();
    return true;
  }, () => {}, 60);
  if (index) {
    handset();
    boot(c, index);
    return;
  }
  tripSheet();
  licence();
  glovebox();
  twoWay();
  roofSwitch(roofParts);
  visor();
  backSeat();
  boot(c, index);
}
// The other cab's dispatch handset, charging on the dash: its driver is
// on his shift and the garage is looking for him.
const theirs = [
  'Two-S-forty-one, you there? Pick-up at Charles and Greenwich, a regular, says you know him.',
  'Forty-one. Garage wants you on Seventh by six. Come back.',
  'Two-S-forty-one. Eat faster.',
];
function handset() {
  const st = { k: 0, up: false };
  mover(
    -0.348,
    0.983,
    0.782,
    (m, s) => {
      m.makeRotationX(-0.5 * s);
      m.setPosition(0.25 * s, 0.22 * s, -0.3 * s);
    },
    {
      title: ['Pick up the handset', 'Put the handset back'],
      sound: 'switch',
      kind: 'switch',
      time: 0.4,
      reach: 1.9,
      then: (up, audio, notify) => {
        if (!up) return;
        audio.cars?.('radio', st.k + 3);
        notify('“' + theirs[st.k++ % theirs.length] + '”', 5200);
      },
    },
    () => {
      group(
        -0.348,
        0.983,
        0.782,
        0.434,
        () => {
          eased(0, 0, 0, 0.048, 0.183, 0.028, ebony, 0, 0, 0, 'vinyl', 'white', 0.39);
          for (const s of [-1, 1]) {
            eased(0, s * 0.078, -0.013, 0.07, 0.052, 0.046, 0x161619, 0, s * 0.21, 0, 'vinyl', 'white', 0.4);
            for (let j = -2; j <= 2; j++)
              eased(
                0,
                0.078 * s + j * 0.006,
                -0.036 - j * 0.0012 * s,
                0.042 - 0.005 * Math.abs(j),
                0.003,
                0.003,
                0x060708,
              );
          }
          for (let j = -4; j <= 4; j++) box(0, j * 0.008, -0.014, 0.044, 0.002, 0.002, 0x353436);
        },
        1,
        -0.185,
      );
    },
  );
}

// The trip sheet on its board, propped against the driver's seat back.
// Picked up, it comes out to the open door, turned to be read.
function tripSheet() {
  const x = 0.4,
    y = 0.77,
    z = 0.12,
    lean = -0.35,
    n = [0, Math.sin(-lean), Math.cos(lean)];
  mover(
    x,
    y,
    z,
    (m, s) => {
      m.makeRotationY((s * pi) / 2);
      m.setPosition(0.62 * s, 0.55 * s, 0.1 * s);
    },
    {
      title: ['Pick up the trip sheet', 'Put the trip sheet back'],
      sound: 'paper',
      kind: 'paper',
      time: 0.6,
      reach: 1.9,
    },
    () => {
      box(x, y, z, 0.235, 0.33, 0.006, 0x8a6a45, 'wood', 0, lean);
      group(
        x,
        y + 0.145,
        z - 0.043,
        0,
        () => {
          eased(0, 0, 0, 0.098, 0.028, 0.005, ash, 0, 0, 0, 'metal');
          line(-0.046, 0.006, 0.005, 0.046, 0.006, 0.005, 0.004, chrome);
          for (const side of [-1, 1]) {
            line(0.038 * side, 0.005, 0.006, 0.038 * side, -0.019, 0.002, 0.002, chrome);
            ball(0.044 * side, -0.006, 0.003, 0.005, 0.005, 0.003, rubber);
          }
          line(-0.038, -0.019, 0.002, 0.038, -0.019, 0.002, 0.002, chrome);
        },
        1,
        lean,
      );
      paper('trip', x + 0.004 * n[0], y + 0.004 * n[1], z + 0.004 * n[2], 0.215, 0.28, lean, 0, 0);
    },
  );
}
// The hack licence, propped on its clip on the dash. Taken down, it is
// turned to the driver's door: on its back, Sal's pencil.
function licence() {
  const x = -0.422,
    y = 0.991,
    z = 0.902,
    tilt = -0.241;
  mover(
    x,
    y,
    z,
    (m, s) => {
      m.makeRotationY((-s * pi) / 2);
      m.setPosition(0.5 * s, 0.09 * s, -0.24 * s);
    },
    { title: ['Take down the hack licence', 'Prop the licence back on the dash'], sound: 'paper', kind: 'paper', time: 0.6, reach: 2.0 },
    () => {
      box(x, y - 0.002, z - 0.006, 0.267, 0.156, 0.009, 0xf5f0d9, 'white', 0, tilt);
      plane(x, y, z, 0.258, 0.144, white, 'salPermit', 0, tilt, 0, 'sign');
      paper('lic', x, y - 0.0013, z - 0.0118, 0.258, 0.144, -tilt, pi, 0);
    },
  );
}
// The glovebox on the passenger's side: a lid hinged at its foot.
function glovebox() {
  const base = 0x393537,
    lining = 0x1c1b1c;
  box(-0.449, 0.762, 0.762, 0.646, 0.016, 0.227, base, 'white', 0, 0, 0, 'vinyl');
  box(-0.449, 0.632, 0.762, 0.646, 0.016, 0.227, base, 'white', 0, 0, 0, 'vinyl');
  for (const x of [-0.766, -0.132]) box(x, 0.697, 0.762, 0.014, 0.13, 0.227, base);
  box(-0.449, 0.697, 0.868, 0.62, 0.13, 0.014, lining);
  box(-0.449, 0.641, 0.765, 0.62, 0.002, 0.2, lining);
  // What thirty years leave in a glovebox: the atlas, a torch, a tyre
  // gauge, a roll of quarters, his reading glasses, tissues, lozenges.
  box(-0.56, 0.651, 0.77, 0.27, 0.016, 0.2, 0x9a2a22, 'white', 0.05);
  paper('atlas', -0.56, 0.6595, 0.77, 0.155, 0.2, -pi / 2, pi / 2 + 0.05, 0);
  line(-0.33, 0.66, 0.69, -0.17, 0.664, 0.72, 0.018, 0x2b2d30, 'pole', 'white', 'metal');
  line(-0.17, 0.664, 0.72, -0.15, 0.665, 0.724, 0.021, 0xb7b3a8, 'pole', 'white', 'alloy');
  line(-0.36, 0.666, 0.8, -0.24, 0.667, 0.835, 0.0055, 0xc9c6bc, 'pole', 'white', 'alloy');
  line(-0.29, 0.668, 0.76, -0.21, 0.668, 0.76, 0.014, 0xc9b27a, 'pole');
  for (const s of [-1, 1]) ring(-0.68 + 0.025 * s, 0.665, 0.72, 0.019, 0.0025, 0x3a2c22, pi / 2, 0, 'metal');
  line(-0.687, 0.668, 0.72, -0.673, 0.668, 0.72, 0.002, 0x3a2c22, 'pole', 'white', 'metal');
  box(-0.7, 0.672, 0.81, 0.09, 0.04, 0.06, 0xece9e2, 'white', 0.3);
  add('hub', -0.43, 0.666, 0.84, 0.06, 0.014, 0.06, 0xc73a2a, 'white', 0, 0, 0, 'metal');
  swing(
    -0.449,
    0.634,
    0.654,
    -1.35,
    {
      axis: 'x',
      title: ['Open the glovebox', 'Shut the glovebox'],
      sound: 'cupboard',
      kind: 'cupboard',
      time: 0.4,
      reach: 2.1,
    },
    () => {
      box(-0.449, 0.697, 0.654, 0.62, 0.126, 0.02, base, 'white', 0, 0, 0, 'vinyl');
      eased(-0.45, 0.723, 0.642, 0.143, 0.04, 0.008, rubber);
      eased(-0.45, 0.731, 0.637, 0.104, 0.014, 0.008, ash);
      for (const t of [-1, 1]) {
        box(-0.449 + t * 0.297, 0.697, 0.644, 0.004, 0.103, 0.003, insert);
        box(-0.449, 0.697 + t * 0.051, 0.644, 0.596, 0.004, 0.003, insert);
      }
      ball(-0.45, 0.725, 0.633, 0.012, 0.012, 0.006, 0x8f8a80, 'white', 'metal');
    },
  );
}
// The two-way under the dash: West Side's dispatcher calls the cab now
// and then while it is on.
const calls = [
  'West Side to eight-G-forty-seven. Sal, you’re past five. Bring her in.',
  'Twenty-two, Varick and Canal, lady with two bags. Twenty-two.',
  'All cars, Hudson’s closed Perry to Charles. The water main. Use Greenwich.',
  'Eight-G-forty-seven, come back. Benny’s holding the night man for you.',
  'Thirty-one, you’re clear for the airport. Take the tunnel, the bridge is a lot.',
  'Who’s near Penn, Eighth Avenue side? Anybody. Penn Station.',
  'Eight-G-forty-seven. Sal. Pick up.',
];
function twoWay() {
  const at = [0.16, 0.655, 0.7],
    where = point(...at),
    st = { on: false, next: 0, k: 0, audio: null, notify: null, led: [] };
  box(0.16, 0.655, 0.7, 0.17, 0.052, 0.13, 0x161718, 'white', 0, 0, 0, 'metal');
  box(0.16, 0.655, 0.633, 0.16, 0.044, 0.004, 0x2a2b2c);
  for (const u of [-0.05, 0.05])
    add('hub', 0.16 + u, 0.655, 0.628, 0.016, 0.01, 0.016, 0x8a8780, 'white', pi / 2, 0, 0, 'metal');
  for (let j = 0; j < 6; j++) box(0.13 + j * 0.008, 0.66, 0.631, 0.003, 0.026, 0.002, 0x0d0d0d);
  st.led = capture(() => ball(0.215, 0.668, 0.63, 0.006, 0.006, 0.004, 0xff3020, 'white', 'glow'));
  later.push(() => dim(st.led, false, 0.15));
  // The handset on its hook, its coiled cord down to the set.
  eased(0.27, 0.71, 0.64, 0.058, 0.094, 0.032, 0x171719, 0, 0, 0, 'vinyl', 'white', 0.44);
  eased(0.27, 0.764, 0.648, 0.038, 0.031, 0.018, ash);
  eased(0.239, 0.717, 0.637, 0.008, 0.031, 0.017, rubber);
  for (let j = -3; j <= 3; j++) box(0.27, 0.724 + 0.005 * j, 0.623, 0.039 - 0.0015 * j * j, 0.002, 0.003, 0x08080a);
  plane(
    0.27,
    0.683,
    0.623,
    0.04,
    0.012,
    white,
    label('carMic', 'T A L K', '#26262b', '#dddcc8', 'Arial', 3.4),
    pi,
    0,
    0,
    'sign',
  );
  plane(
    0.158,
    0.642,
    0.628,
    0.064,
    0.009,
    white,
    label('cabDispatch', 'DISPATCH  •  7', '#302d29', '#e2ba79', 'Arial', 6),
    pi,
    0,
    0,
    'sign',
  );
  const points = [[0.27, 0.67, 0.64]];
  for (let j = 0; j <= 120; j++) {
    const t = j / 120,
      a = t * 20 * pi;
    points.push([
      0.268 - 0.074 * t,
      0.65 - 0.051 * Math.sin(pi * 0.8 * t) + 0.008 * Math.sin(a),
      0.64 + 0.008 * Math.cos(a),
    ]);
  }
  points.push([0.183, 0.628, 0.639], [0.18, 0.642, 0.645]);
  add(pipe('cabFlex', points, 0.0021, 156, 6), 0, 0, 0, 1, 1, 1, rubber);
  animateParts(
    ...at,
    (m, t) => {
      if (!st.on || !st.audio) return;
      const now = performance.now() / 1000;
      if (now < st.next) return;
      st.next = now + 9 + 7 * ((st.k * 5) % 3);
      if (eye.position.distanceTo(where) > 4.5) return;
      st.audio.cars?.('radio', st.k);
      if (eye.position.distanceTo(where) < 2.6) st.notify?.('“' + calls[st.k % calls.length] + '”', 5200);
      st.k++;
    },
    () => box(0.16, 0.684, 0.7, 0.03, 0.006, 0.01, 0x222222),
    9,
  );
  touch(
    0.2,
    0.67,
    0.65,
    0.12,
    1.9,
    () => (st.on ? 'Turn off the two-way' : 'Turn on the two-way'),
    (audio, notify) => {
      st.on = !st.on;
      st.audio = audio;
      st.notify = notify;
      st.next = performance.now() / 1000 + 1.2;
      audio.cars?.('click');
      dim(st.led, st.on, 0.15);
      worked.listen?.('switch', { kind: 'switch', title: 'two-way' });
    },
  ).arm = true;
}
// The roof light's switch on the dash, by the meter. Sal left it on.
function roofSwitch(roofParts) {
  const glows = roofParts.filter((p) => p.id.includes(':glow:')),
    st = { on: true };
  eased(0.62, 0.8, 0.632, 0.078, 0.048, 0.012, ash);
  eased(0.62, 0.8, 0.626, 0.07, 0.042, 0.006, rubber);
  plane(
    0.598,
    0.8,
    0.622,
    0.024,
    0.012,
    white,
    label('cabRoof', 'ROOF', '#191a1b', '#ede8c6', 'Arial', 2),
    pi,
    0,
    0,
    'sign',
  );
  swing(
    0.62,
    0.8,
    0.626,
    0.5,
    {
      axis: 'x',
      open: true,
      title: ['Switch on the roof light', 'Switch off the roof light'],
      sound: 'switch',
      kind: 'switch',
      time: 0.08,
      reach: 1.9,
      hit: [0.62, 0.8, 0.62, 0.09, 0.07, 0.04],
      then: (on, audio) => {
        st.on = on;
        dim(glows, on, 0.18);
        audio.cars?.('click');
      },
    },
    () => box(0.62, 0.8, 0.622, 0.012, 0.03, 0.012, 0xc9c4b8, 'white', -0.25, 0, 0, 'metal'),
  );
}
// The driver's visor, hinged along its front edge. On its top, under the
// strap, the garage's card and a pen.
function visor() {
  const high = 1.45,
    front = 0.323,
    x = 0.387;
  box(0.231, high - 0.029, front, 0.086, 0.014, 0.011, ash, 'white', 0, 0, 0, 'metal');
  swing(
    x,
    high - 0.03,
    front,
    -1.175,
    {
      axis: 'x',
      title: ['Pull down the visor', 'Push up the visor'],
      sound: 'cloth',
      kind: 'flap',
      time: 0.35,
      reach: 1.8,
    },
    () => {
      eased(x, high - 0.04, front - 0.074, 0.421, 0.034, 0.157, cover, 0, 0, 0, 'vinyl', 'white', 0.42);
      line(x - 0.188, high - 0.03, front, x + 0.186, high - 0.03, front, 0.009, ash);
      for (const s of [-1, 1]) line(x + 0.153 * s, high - 0.03, front, x + 0.187 * s, high - 0.03, front, 0.014, ebony);
      box(x + 0.06, high - 0.022, front - 0.074, 0.03, 0.003, 0.15, 0x111111);
      paper('card', x - 0.07, high - 0.0215, front - 0.07, 0.089, 0.051, -pi / 2, pi, 0);
      line(x + 0.12, high - 0.019, front - 0.13, x + 0.12, high - 0.019, front - 0.01, 0.0045, 0x1d3c8f, 'pole');
    },
  );
}
// The back seat at 7 cm: the bench is a field of creased vinyl with a
// seam taped over, and down the back of it what fares have lost. Up from
// the road at the open back door.
function backSeat() {
  const top = 0.673;
  // The crease where the cushion meets the back, and the tape on a split.
  box(0, top - 0.004, -1.196, 1.4, 0.012, 0.03, 0x15120f, 'white', 0, 0, 0, 'vinyl');
  box(0.21, top + 0.001, -0.95, 0.19, 0.0016, 0.026, 0xd9c08a, 'white', 0.42, 0, 0, 'vinyl');
  box(0.21, top + 0.0005, -0.95, 0.22, 0.001, 0.004, 0x0f0d0b, 'white', 0.42, 0, 0, 'vinyl');
  for (const x of [-0.37, 0.37]) line(x, top + 0.001, -0.74, x, top + 0.001, -1.18, 0.0028, insert, 'rod', 'white', 'vinyl');
  // In the crease: coins, a dime on edge, the half of a clasp with two
  // pearls by it, a hair tie, a pen cap, a peppermint, a MetroCard.
  const coin = (x, z, r, c, tip = 0) => add('hub', x, top + 0.002 + tip * r, z, r * 2, 0.0018, r * 2, c, 'white', tip * 1.2, 0, 0, 'alloy');
  coin(-0.42, -1.17, 0.0121, 0xb8b4ac);
  coin(-0.4, -1.185, 0.0121, 0xaaa69e, 1);
  coin(0.08, -1.175, 0.0089, 0xc4c0b6);
  coin(0.55, -1.18, 0.0095, 0xb5733f);
  coin(0.6, -1.16, 0.0121, 0xb3afa7);
  // The clasp's other half: the box with the tongue, brass, and the
  // initials on its plate.
  const cx = 0.3,
    cz = -1.165;
  box(cx, top + 0.003, cz, 0.009, 0.005, 0.006, brass, 'white', 0.3, 0, 0, 'alloy');
  box(cx + 0.006, top + 0.003, cz + 0.002, 0.006, 0.0012, 0.003, brass, 'white', 0.3, 0, 0, 'alloy');
  plane(cx, top + 0.0057, cz, 0.006, 0.004, 0xfff3ce, 'monogram', 0.3, -pi / 2);
  ring(cx - 0.007, top + 0.003, cz - 0.002, 0.0025, 0.0006, brass, pi / 2, 0, 'alloy');
  for (const [u, v] of [
    [-0.014, 0.006],
    [0.018, -0.011],
  ])
    ball(cx + u, top + 0.0035, cz + v, 0.0068, 0.0068, 0.0068, 0xfff0dc, 'white', 'alloy');
  ring(-0.18, top + 0.002, -1.16, 0.012, 0.0025, 0x2e2a2c, pi / 2, 0, 'vinyl');
  line(-0.06, top + 0.003, -1.17, -0.035, top + 0.003, -1.178, 0.0042, 0x1d3c8f, 'pole', 'white', 'alloy');
  ball(0.44, top + 0.005, -1.14, 0.016, 0.009, 0.016, 0xf4efe6, 'white', 'alloy');
  for (const s of [-1, 1]) ball(0.44 + 0.012 * s, top + 0.005, -1.14, 0.009, 0.005, 0.007, 0xf4efe6, 'white', 'alloy');
  paper('metro', -0.25, top + 0.012, -1.185, 0.086, 0.054, -1.1, 0.4, 0);
  // The pay tray in the partition, with change nobody took.
  coin(0.03, -0.43, 0.0121, 0xb8b4ac);
  coin(-0.02, -0.425, 0.0089, 0xc8c4bb);
  // The floor mat in the back, ribbed, with what was dropped on it.
  box(0, 0.4, -0.52, 1.3, 0.006, 0.36, 0x1b1b1c, 'white', 0, 0, 0, 'vinyl');
  for (let j = 0; j < 9; j++) box(0, 0.404, -0.37 - j * 0.034, 1.24, 0.003, 0.006, 0x262627, 'white', 0, 0, 0, 'vinyl');
  add('hub', -0.31, 0.406, -0.5, 0.085, 0.008, 0.085, 0xf1ede4, 'white', 0, 0, 0, 'alloy');
  ball(0.3, 0.41, -0.44, 0.06, 0.03, 0.05, 0xeeeae0, 'white', 'vinyl');
  // Up from the road: a pull-up to the bench's door edge, which the shut
  // back door stands in front of.
  handhold('the back seat of the cab', point(0.05, 0, -0.965), point(0.05, 0, -1.965), 0.44, 1.44, top + 0.002, false, 0, 0.2);
  const a = point(-0.72, top, -0.74),
    b = point(0.72, top + 0.1, -1.19);
  nook('sal-back-seat', 'The back of the cab', 'Climbed into the back of Sal’s cab at 7 cm and walked the bench to the coins down its seam.', [a.x, a.y, a.z, b.x, b.y, b.z], { size: 0.071 });
}
// The boot: a lid hinged at the foot of the back window. In it the spare,
// the jack and its handle, cables, flares, a jug of washer fluid, and the
// suit a fare left on Tuesday with the garage's tag on it.
function boot(c, index) {
  const [, hy, hz] = cabSkins.cabHinge;
  const floor = 0.46,
    mat = 0x232221;
  for (const side of [-1, 1]) {
    line(side * 0.69, 0.899, -2.37, side * 0.69, 0.899, -1.74, 0.013, rubber);
    line(-0.69, 0.899, -2.055 + 0.315 * side, 0.69, 0.899, -2.055 + 0.315 * side, 0.013, rubber);
  }
  box(0, floor, -2.05, 1.36, 0.02, 0.62, mat, 'white', 0, 0, 0, 'vinyl');
  for (const s of [-1, 1]) box(0.69 * s, 0.68, -2.05, 0.02, 0.44, 0.62, mat, 'white', 0, 0, 0, 'vinyl');
  box(0, 0.68, -2.37, 1.36, 0.44, 0.02, mat, 'white', 0, 0, 0, 'vinyl');
  box(0, 0.68, -1.74, 1.36, 0.44, 0.02, mat, 'white', 0, 0, 0, 'vinyl');
  // The spare lies flat on the right, the jack beside it.
  add('hub', 0.36, floor + 0.09, -2.06, 0.6, 0.16, 0.6, rubber, 'white', 0, 0, 0, 'vinyl');
  add('hub', 0.36, floor + 0.172, -2.06, 0.38, 0.008, 0.38, 0x8b8b86, 'white', 0, 0, 0, 'alloy');
  add('hub', 0.36, floor + 0.178, -2.06, 0.12, 0.01, 0.12, 0x5d5d59, 'white', 0, 0, 0, 'alloy');
  box(-0.06, floor + 0.04, -1.86, 0.32, 0.05, 0.08, 0x2f3236, 'white', 0, 0, 0, 'metal');
  line(-0.2, floor + 0.07, -1.86, 0.08, floor + 0.12, -1.86, 0.012, 0x3a3d40, 'pole', 'white', 'metal');
  line(-0.25, floor + 0.022, -2.3, 0.15, floor + 0.022, -2.31, 0.011, 0x2a2b2c, 'pole', 'white', 'metal');
  // Jumper cables, a coil of red and black.
  for (let j = 0; j < 4; j++)
    ring(
      -0.43,
      floor + 0.016 + 0.008 * j,
      -1.88,
      0.11 - 0.006 * j,
      0.007,
      j % 2 ? 0x1b1b1b : 0xa3231b,
      pi / 2,
      0,
      'vinyl',
    );
  box(-0.56, floor + 0.05, -2.25, 0.2, 0.08, 0.1, 0xb8261d, 'white', 0.2);
  box(-0.2, floor + 0.11, -2.27, 0.12, 0.2, 0.08, 0x3d7cc0, 'white', 0, 0, 0, 'vinyl');
  pole(-0.2, floor + 0.225, -2.27, 0.018, 0.03, 0xe4e0d4);
  if (index) {
    // The other driver's boot: a crate of water, a folding chair, a
    // bucket with a sponge in it.
    box(-0.3, floor + 0.12, -2.05, 0.33, 0.22, 0.33, 0x2b4f8a, 'white', 0.1, 0, 0, 'vinyl');
    for (let j = 0; j < 4; j++)
      add(
        'pole',
        -0.38 + 0.08 * (j % 2) * 2,
        floor + 0.27,
        -2.12 + 0.12 * (j > 1),
        0.065,
        0.24,
        0.065,
        0xbfd4e2,
        'white',
        0,
        0,
        0,
        'alloy',
      );
    box(0.0, floor + 0.03, -1.9, 0.5, 0.04, 0.08, 0x3f5a3a, 'white', 0, 0, 0, 'vinyl');
    add('pole', -0.55, floor + 0.11, -2.25, 0.2, 0.2, 0.2, 0x6a6a68, 'white', 0, 0, 0, 'alloy');
    ball(-0.55, floor + 0.21, -2.25, 0.12, 0.05, 0.09, 0xe8c23a, 'white', 'vinyl');
  } else {
    // The fare's suit in its bag, folded over, the hanger's hook out of it.
    box(-0.3, floor + 0.035, -2.08, 0.5, 0.05, 0.36, 0x3b3f45, 'white', 0.12, 0, 0, 'vinyl');
    box(-0.3, floor + 0.063, -2.1, 0.44, 0.01, 0.3, 0x4a4f56, 'white', 0.12, 0, 0, 'vinyl');
    line(-0.06, floor + 0.07, -2.02, 0.03, floor + 0.075, -2.0, 0.003, 0x9a9790, 'pole', 'white', 'alloy');
    paper('tag', -0.12, floor + 0.072, -2.15, 0.08, 0.046, -pi / 2, 0.5, 0);
    line(-0.09, floor + 0.073, -2.14, -0.05, floor + 0.075, -2.07, 0.0012, 0xe8e0c8, 'rod');
  }
  swing(
    0,
    hy,
    hz,
    1.15,
    { axis: 'x', title: ['Open the boot', 'Shut the boot'], sound: 'lid', kind: 'lid', time: 0.8, reach: 1.9 },
    () => {
      add('cabLid', 0, 0, 0, 1, 1, 1, c, 'white', 0, 0, 0, 'enamel');
      box(0, hy - 0.035, hz - 0.31, 1.2, 0.012, 0.5, 0x2a2826, 'white', 0, -0.08);
      box(0, hy - 0.06, -2.37, 0.12, 0.03, 0.03, 0x5a5650, 'white', 0, 0, 0, 'metal');
    },
  );
}
export const cabFrame = { seams };
