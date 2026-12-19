import { ribbon, fluff } from '../assets/minuscule.js';
import { loft } from '../assets/profiles.js';
import { tub, spray, gardenSnail } from '../assets/sapling.js';
import { vessel, milkCrate } from '../assets/miniatures.js';
// The back yard of 49 Hudson, in the yard frame of yards.js (see
// agents/claude/lore/yards-plan.md). Called once, inside the yard's section.
// East side: local +x is south, toward the fence of 47; the fence to 51 is
// at x = -5, the north side, which never gets the sun.
//
// The Night Owl's yard is where the staff eat at a quarter past four and
// where the trio sit between sets. The club's old Sohmer upright stands
// out here under a tarp, put out in the spring to make room and offered
// in the paper to whoever will carry it; June Lee still runs a tune on it
// when the room piano is shut. The barback makes figures from the wire
// cages off champagne corks and stands them on a shelf on the fence. The
// staff meal is over; the candles out of the club's red jars burn down on
// the bar before they are scraped for tonight.
import { add, box, ball, pole, plane, line, ring, group, solid, pi, point, animateParts, capture, tintPart, canvas } from '../render.js';
import { hourUniforms } from '../weather.js';
const { yardLit } = hourUniforms;
import { label } from '../block.js';
import { blade, creeper, fern } from '../vines.js';
import { variation } from '../street-trees.js';
import { terrain } from '../perches.js';
import { touch } from '../touch.js';
import { worked } from '../works.js';
import { write } from '../handwriting.js';
import { pot } from './yard-44.js';
import { pool, bed, bricks, mossJoints, drift, spin, hinge } from './yard-ground.js';

const { sin, cos, PI } = Math;
const walnut = 0x4a2a1c,
  ivory = 0xe6dcc2,
  cork = 0xc49a64,
  wire = 0x9a9a92,
  tarp = 0x2f5f9e,
  redJar = 0x9a1c1e,
  crates = [0xb3261e, 0x2b5aa0, 0xd8a21e, 0x2f6a3a];

// ---- papers --------------------------------------------------------------
function papers() {
  // June's set for nine o'clock, on the back of a bar chit, pegged to the
  // music desk of the old upright where she ran the order at the meal.
  canvas('y49set', 180, 250, (c, w, h) => {
    c.fillStyle = '#efe7d4';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#b9a98a';
    c.font = '9px Georgia';
    c.fillText('THE NIGHT OWL · 49 HUDSON · TAB No.', 8, 12);
    const o = { who: 'june', px: 19, color: '#1e1c2a', tool: 'felt' };
    write(c, 'Thurs 9:00', 12, 38, o);
    write(c, 'Sunday Coat  B♭|Next Train  F|   (me 2nd)|Blue Hour  A♭|   Theo sits in|Three Down  C', 12, 72, { ...o, px: 17, leading: 24 });
    write(c, '11 — same, Next|Train last', 12, 222, { ...o, px: 14, tool: 'pencil', color: '#555' });
  });
  // Inside the top of the upright: the tuners' marks of sixty years and
  // the maker's stencil on the plank.
  canvas('y49tune', 300, 170, (c, w, h) => {
    c.fillStyle = '#7a5434';
    c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(230,200,140,0.75)';
    c.font = 'bold 15px Georgia';
    c.textAlign = 'center';
    c.fillText('SOHMER & CO · NEW YORK', w / 2, 20);
    c.font = '11px Georgia';
    c.fillText('108527', w / 2, 34);
    c.textAlign = 'left';
    const marks = [
      ['J. Ferraro 4·11·58  A435', 'j ferraro tuner 1958'],
      ['J.F. 9/66  up to 440', 'j ferraro tuner 1958'],
      ['Ferraro 2/79 — 2 bass strings', 'j ferraro tuner 1958'],
      ['L. Ferraro 10/94 hammers filed', 'l ferraro tuner'],
      ['L.F. 3/08 bridge cracked — club only', 'l ferraro tuner'],
      ['L.F. 5/19 won’t hold. told Vic', 'l ferraro tuner'],
    ];
    marks.forEach(([t, who], k) => write(c, t, 10 + (k % 2) * 6, 58 + k * 19, { who, px: 14, tool: 'pencil', color: '#2a1a10' }));
  });
  // The old stair runner from the club, laid on the flags to the piano.
  canvas('y49runner', 64, 384, (c, w, h) => {
    const r = variation(4921);
    c.fillStyle = '#6e1a1c';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#b08a3a';
    c.fillRect(4, 0, 3, h);
    c.fillRect(w - 7, 0, 3, h);
    for (let y = 10; y < h; y += 26) {
      c.beginPath();
      c.moveTo(w / 2, y);
      c.lineTo(w / 2 + 10, y + 10);
      c.lineTo(w / 2, y + 20);
      c.lineTo(w / 2 - 10, y + 10);
      c.fill();
    }
    // Worn to the weave where the feet go.
    for (let k = 0; k < 500; k++) {
      const x = w / 2 + (r() - 0.5) * w * 0.7 * r(),
        y = r(0, h);
      c.fillStyle = `rgba(${60 + r(0, 40)},${30 + r(0, 20)},${25},${r(0.2, 0.5)})`;
      c.fillRect(x, y, r(1, 3), r(1, 4));
    }
  });
}

// ---- the upright ---------------------------------------------------------
// Three Down, June's tune, a bar at a press. The lowest C on this piano
// has not sounded since 2019.
const tune = [
  [[0, 36], [0, 60], [0.3, 63], [0.6, 64], [0.9, 67]],
  [[0, 43], [0, 70], [0.35, 69], [0.7, 67], [1.1, 64]],
  [[0, 41], [0, 65], [0.3, 68], [0.6, 69], [0.9, 72]],
  [[0, 41], [0, 75], [0.4, 74], [0.8, 72], [1.2, 69]],
  [[0, 36], [0, 67], [0.3, 64], [0.6, 63], [0.9, 60]],
  [[0, 45], [0, 57], [0.3, 60], [0.6, 64], [0.9, 69]],
  [[0, 38], [0, 65], [0.3, 64], [0.5, 62], [0.75, 59], [1.0, 62]],
  [[0, 43], [0, 59], [0.25, 62], [0.5, 65], [0.8, 67], [1.4, 36], [1.4, 72], [1.4, 64], [1.4, 67]],
];
function upright() {
  let bar = 0,
    played = 0;
  group(0.35, 0, -14.35, 0.6, () => {
    const g = variation(4931);
    for (const s of [-1, 1]) {
      for (const z of [-0.26, 0.26]) box(s * 0.728, 0.63, z, 0.036, 1.26, 0.04, 0x482b1c, 'wood');
      box(s * 0.71, 0.63, 0, 0.06, 1.26, 0.6, walnut, 'wood');
      // Front legs and toe blocks.
      pole(s * 0.64, 0.34, 0.5, 0.055, 0.68, walnut, 'wood');
      box(s * 0.64, 0.03, 0.4, 0.07, 0.06, 0.34, walnut, 'wood');
      box(s * 0.65, 0.75, 0.42, 0.07, 0.1, 0.32, walnut, 'wood');
    }
    box(0, 0.63, -0.27, 1.36, 1.26, 0.06, walnut, 'wood');
    // The bottom board is off and leans on the end: the bass strings and
    // the pedal rods show, dark inside.
    box(0, 0.36, -0.1, 1.36, 0.6, 0.3, 0x24180f, 'wood');
    for (let k = 0; k < 22; k++) {
      const x = -0.6 + k * 0.05;
      line(x, 0.1, 0.06, x + 0.12, 0.64, 0.06, 0.0035, k < 9 ? 0xb07040 : 0xb9b6ae, 'pole', 'white', 'alloy');
    }
    for (const x of [-0.12, 0, 0.12]) {
      line(x, 0.04, 0.28, x, 0.6, 0.2, 0.008, 0x6a6a64, 'pole', 'white', 'metal');
      box(x, 0.05, 0.36, 0.04, 0.02, 0.12, 0xb08a4a, 'white', 0, 0, 0, 'metal');
    }
    box(0, 0.04, 0.27, 1.36, 0.08, 0.06, walnut, 'wood');
    group(0.84, 0, 0.12, 0, () => box(0, 0.3, 0, 0.025, 0.58, 1.3, 0x55301f, 'wood', 0, 0, -0.14));
    // Keybed, keys, fallboard folded back, the upper panel.
    box(0, 0.69, 0.4, 1.36, 0.05, 0.3, walnut, 'wood');
    box(0, 0.725, 0.43, 1.22, 0.02, 0.15, ivory, 'white');
    const white = 1.22 / 52;
    for (let k = 0; k < 51; k++) {
      box(-0.61 + (k + 1) * white, 0.736, 0.43, 0.0012, 0.002, 0.15, 0x8a7a5a, 'white');
      const n = k % 7;
      if (n === 2 || n === 6) continue;
      box(-0.61 + (k + 1) * white, 0.745, 0.405, 0.012, 0.018, 0.09, 0x1a1412, 'white');
    }
    // Three ivories gone to the wood.
    for (const k of [11, 26, 27])
      box(-0.61 + (k + 0.5) * white, 0.7365, 0.47, white - 0.003, 0.002, 0.06, 0x9a8a68, 'wood');
    box(0, 0.87, 0.3, 1.24, 0.12, 0.02, walnut, 'wood', 0, -0.2);
    box(0, 1.03, 0.255, 1.36, 0.46, 0.04, walnut, 'wood');
    box(0, 1.03, 0.278, 1.18, 0.34, 0.006, 0x5a3424, 'wood');
    // The set, pegged to the panel.
    plane(-0.22, 1.05, 0.283, 0.13, 0.18, 0xffffff, 'y49set', 0, 0, 0.04, 'sign');
    box(-0.22, 1.145, 0.288, 0.012, 0.05, 0.012, 0xc8a876, 'wood');
    // The fixed half of the top, under the tarp, and pots on it.
    box(-0.48, 1.275, 0, 0.56, 0.03, 0.62, walnut, 'wood');
    box(-0.52, 1.295, 0.02, 0.5, 0.012, 0.7, tarp, 'linen', 0, 0, 0.04);
    box(-0.765, 0.93, 0.03, 0.012, 0.74, 0.7, tarp, 'linen', 0, 0, 0.03);
    box(-0.98, 0.012, 0.15, 0.42, 0.02, 0.78, tarp, 'linen', 0.25);
    box(-0.6, 1.33, -0.2, 0.21, 0.065, 0.1, 0x9a4a36, 'brick', 0.3);
    pot(g, -0.62, 0.17, 0.13, 'cutting', 1.3, false);
    pot(g, -0.45, -0.02, 0.1, 'succulent', 1.3, false);
    // Inside the top: the pin plank and its marks, the tops of the dampers.
    plane(0.27, 1.252, -0.12, 0.9, 0.3, 0xffffff, 'y49tune', 0, -pi / 2, 0, 'sign');
    for (let k = 0; k < 40; k++)
      box(
        -0.15 + (k % 20) * 0.042,
        1.256,
        -0.02 + floorDiv(k) * 0.03,
        0.008,
        0.012,
        0.008,
        0x8a8a84,
        'white',
        0,
        0,
        0,
        'alloy',
      );
    // The case stands in short pieces, so that its turned box does not
    // swell over the keys and hide them from the hand.
    for (const u of [-0.6, -0.3, 0, 0.3, 0.6]) {
      solid(u, 0.66, -0.06, 0.3, 1.32, 0.52);
      solid(u, 0.36, 0.32, 0.3, 0.72, 0.24);
    }
  });
  // The lid of the open half lifts at its back edge.
  group(0.35, 0, -14.35, 0.6, () => {
    hinge(
      0.27,
      1.29,
      -0.31,
      -1.3,
      { axis: 'x', title: ['Lift the lid', 'Lower the lid'], sound: 'lid', time: 0.6, reach: 1.9 },
      () => {
        box(0, 0, 0.31, 0.94, 0.028, 0.62, walnut, 'wood');
        box(0, -0.016, 0.6, 0.94, 0.006, 0.04, 0x3a2216, 'wood');
      },
    );
  });
  // The keys. A bar of the tune at each press, in June's order; the dead
  // low C knocks instead of sounding.
  group(0.35, 0, -14.35, 0.6, () =>
    touch(0, 0.74, 0.44, 0.4, 1.6, 'Play the piano', (audio) => {
      const phrase = tune[bar];
      for (const [t, m] of phrase)
        setTimeout(() => (m === 36 ? audio.hand('thud') : audio.piano(m + (m % 5 === 0 ? 0.3 : 0))), t * 1000);
      worked.listen?.('piano', { id: 'yard-49', bar });
      bar = (bar + 1) % tune.length;
      if (++played === tune.length) {
        worked.listen?.('egg', {
          id: 'three-down-49',
          name: 'Three Down',
          line: 'You played June Lee’s tune through on the old upright in the Night Owl’s yard, dead low C and all.',
        });
      }
    }),
  );
}
const floorDiv = (k) => Math.floor(k / 20);

// ---- the bandstand: pallets, a pew, the keg ------------------------------
function chair(paint, seat) {
  for (const [u, v] of [
    [-0.18, -0.17],
    [0.18, -0.17],
    [-0.17, 0.17],
    [0.17, 0.17],
  ])
    line(u, 0, v, u * 0.85, 0.45, v * 0.85, 0.022, paint, 'pole', 'wood');
  pole(0, 0.46, 0, 0.214, 0.04, seat, 'velvet');
  ring(0, 0.25, 0, 0.226, 0.011, paint, pi / 2);
  for (const s of [-1, 1]) line(s * 0.16, 0.46, -0.15, s * 0.15, 0.92, -0.19, 0.022, paint, 'pole', 'wood');
  box(0, 0.84, -0.19, 0.3, 0.06, 0.02, paint, 'wood');
}
function bandstand() {
  const x0 = -4.55,
    x1 = -2.0,
    z0 = -15.95,
    z1 = -17.85,
    top = 0.145;
  terrain(point((x0 + x1) / 2, 0, (z0 + z1) / 2), point((x0 + x1) / 2 + 1, 0, (z0 + z1) / 2), x1 - x0, z0 - z1, () => top);
  // Four pallets, their top slats grey with weather, one stained.
  for (let k = 0; k < 15; k++) {
    const z = z0 - 0.06 - k * ((z0 - z1 - 0.12) / 14);
    box((x0 + x1) / 2, top - 0.011, z, x1 - x0, 0.022, 0.1, [0x8c8272, 0x958a78, 0x7a7062][k % 3], 'wood');
  }
  for (const z of [z0 + 0.0, (z0 + z1) / 2, z1 + 0.0])
    for (const x of [x0 + 0.05, (x0 + x1) / 2, x1 - 0.05]) box(x, 0.06, z - Math.sign(z - (z0 + z1) / 2) * 0.05, 0.09, 0.12, 0.09, 0x6a5e4e, 'wood');
  box((x0 + x1) / 2, 0.06, z0 - 0.02, x1 - x0, 0.12, 0.012, 0x5e5446, 'wood');
  box(x1 - 0.006, 0.06, (z0 + z1) / 2, 0.012, 0.12, z0 - z1, 0x5e5446, 'wood');
  // The pew, out of St Veronica's on Christopher Street, its back to the wall.
  group(-3.35, top, -17.5, 0, () => {
    box(0, 0.44, 0, 1.9, 0.05, 0.42, 0x6a4026, 'wood');
    box(0, 0.7, -0.2, 1.9, 0.5, 0.04, 0x6a4026, 'wood', 0, -0.12);
    box(0, 0.96, -0.23, 1.94, 0.05, 0.08, 0x5a3420, 'wood');
    for (const s of [-1, 1]) box(s * 0.95, 0.45, -0.02, 0.05, 0.9, 0.46, 0x5a3420, 'wood');
    // The banquette cushion from the club, split along the seam.
    box(0.35, 0.49, 0.02, 0.9, 0.06, 0.38, 0x7a1e22, 'white', 0, 0, 0, 'velvet');
    box(0.35, 0.522, 0.12, 0.25, 0.006, 0.02, 0xd8c8a0, 'white');
    solid(0, 0.48, -0.02, 1.95, 0.96, 0.46);
  });
  // The keg for a table.
  const kx = -3.25,
    kz = -16.7;
  group(kx, top, kz, 0.3, () => {
    pole(0, 0.29, 0, 0.2, 0.58, 0xa8aca8, 'white', 'metal');
    for (const y of [0.06, 0.52]) ring(0, y, 0, 0.205, 0.018, 0x8a8e8a, pi / 2, 0, 'metal');
    box(0, 0.595, 0, 0.5, 0.012, 0.36, 0x7e7a6e, 'white', 0, 0, 0, 'metal');
    // Two rocks glasses, one with lipstick; the ashtray a coffee can of sand.
    for (const [x, z] of [
      [0.12, 0.08],
      [-0.06, 0.12],
    ]) {
      pole(x, 0.64, z, 0.035, 0.08, 0xdce6e4, 'white', 'bottleglass');
      pole(x, 0.61, z, 0.03, 0.02, 0x9a5a22, 'white', 'porcelain');
    }
    box(0.12 + 0.034, 0.675, 0.08, 0.004, 0.006, 0.014, 0xb0242a, 'white');
    pole(-0.16, 0.65, -0.08, 0.05, 0.11, 0xb8322a, 'white', 'metal');
    pole(-0.16, 0.7, -0.08, 0.045, 0.004, 0xcdb98e, 'stone');
    for (let k = 0; k < 5; k++) line(-0.16 + cos(k * 1.3) * 0.02, 0.702, -0.08 + sin(k * 1.3) * 0.02, -0.16 + cos(k * 1.3) * 0.045, 0.72, -0.08 + sin(k * 1.3) * 0.045, 0.004, k % 2 ? 0xe8e0d0 : 0xd0a060);
    // Frankie's brushes, crossed.
    for (const s of [-1, 1]) line(0.05, 0.606, -0.12 + s * 0.02, 0.22, 0.606, -0.05 - s * 0.04, 0.007, 0x1a1a1a);
    solid(0, 0.3, 0, 0.42, 0.6, 0.42);
  });
  // Two chairs from the club, one turned away where someone got up.
  group(-2.7, top, -16.4, -2.3, () => chair(0x2a1a12, 0x7a1e22));
  group(-3.95, top, -16.35, 1.9, () => chair(0x2a1a12, 0x6a1a1e));
  solid(-2.7, top + 0.23, -16.4, 0.42, 0.46, 0.42);
  solid(-3.95, top + 0.23, -16.35, 0.42, 0.46, 0.42);
}

// ---- Frankie Ortega's trap case: it opens ---------------------------------
function trapCase() {
  const X = -4.42,
    Z = -13.55;
  group(X, 0, Z, 0, () => {
    box(0, 0.2, 0, 0.5, 0.3, 0.9, 0x1d1c1b, 'white');
    for (const s of [-1, 1]) for (const t of [-1, 1]) pole(s * 0.2, 0.025, t * 0.38, 0.025, 0.05, 0x333333, 'white');
    for (const s of [-1, 1]) box(0, 0.2, s * 0.452, 0.52, 0.31, 0.006, 0x8a8a84, 'white', 0, 0, 0, 'metal');
    for (const s of [-1, 1]) {
      for (const t of [-1, 1]) {
        box(0.081 * t, 0.2, 0.46 * s, 0.052, 0.08, 0.012, 0x525251, 'white', 0, 0, 0, 'metal');
        line(0.081 * t, 0.2, 0.46 * s, 0.081 * t, 0.2, 0.508 * s, 0.01, 0xbcbbb0, 'pole', 'white', 'metal');
      }
      line(-0.082, 0.2, 0.508 * s, 0.082, 0.2, 0.508 * s, 0.015, 0x242121);
    }
    plane(
      0.252,
      0.22,
      0,
      0.6,
      0.11,
      0xffffff,
      label('y49case', 'F. ORTEGA', '#1d1c1b', '#e8e2d0', 'Arial', 5.5),
      pi / 2,
      0,
      0,
      'sign',
    );
    // Inside: cymbals in their bag, a stick bag, the hi-hat clutch, tape.
    box(0, 0.352, 0, 0.46, 0.006, 0.86, 0x3a2a3a, 'velvet');
    for (let k = 0; k < 3; k++) pole(0.02, 0.36 + k * 0.012, -0.18, 0.18 - k * 0.02, 0.008, 0xc8a24a, 'white', 'metal');
    box(-0.1, 0.38, 0.22, 0.14, 0.05, 0.4, 0x4a3a2a, 'linen');
    for (let k = 0; k < 4; k++) line(-0.12 + k * 0.025, 0.41, 0.03, -0.12 + k * 0.025, 0.41, 0.44, 0.012, 0xd8b88a);
    ring(0.13, 0.37, 0.25, 0.05, 0.02, 0xb9b6ae, pi / 2, 0, 'metal');
    solid(0, 0.2, 0, 0.5, 0.4, 0.9);
  });
  // A milk crate for a seat beside it, a practice pad on it.
  group(X + 0.15, 0, Z - 0.85, 0.2, () => {
    milkCrate(0, 0, 0, 0.33, 0.33, 0.33, crates[1]);
    for (const y of [0.08, 0.25]) box(0, y, 0, 0.335, 0.04, 0.335, 0x1e1d1c, 'white');
    pole(0, 0.34, 0, 0.11, 0.02, 0x2a2a2a, 'white');
    pole(0, 0.352, 0, 0.09, 0.004, 0x6a6a64, 'white');
    solid(0, 0.17, 0, 0.34, 0.36, 0.34);
  });
  hinge(
    X - 0.25,
    0.35,
    Z,
    1.85,
    { axis: 'z', title: ['Open the trap case', 'Close the trap case'], sound: 'lid', time: 0.6, reach: 1.7 },
    () => {
      box(0.25, 0.05, 0, 0.5, 0.1, 0.9, 0x232221, 'white');
      for (const s of [-1, 1]) box(0.5, 0.0, s * 0.3, 0.02, 0.05, 0.06, 0x8a8a84, 'white', 0, 0, 0, 'metal');
      box(0.25, 0.101, 0, 0.3, 0.004, 0.5, 0x3a3836, 'white');
    },
  );
}

// ---- the barback's band of cork and wire, on a shelf on 47's fence -------
function figure(kind, seed) {
  const g = variation(seed);
  // The body is a cork, the head a slice of one; the hat the plaque off the
  // cage, the limbs its wire.
  pole(0, 0.022, 0, 0.012, 0.044, cork, 'wood');
  ball(0, 0.054, 0, 0.018, 0.02, 0.018, 0xd0a874, 'wood');
  pole(0, 0.066, 0, 0.015, 0.003, [0xc8a24a, 0x9a1c1e, 0x2a4a8a, 0xe0dcd0][seed % 4], 'white', 'metal');
  for (const s of [-1, 1]) {
    line(s * 0.011, 0.034, 0, s * 0.028, 0.02 + g(0, 0.02), 0.016, 0.0016, wire, 'pole', 'white', 'metal');
    line(s * 0.006, 0.002, 0, s * 0.012, -0.0, 0.012, 0.0016, wire, 'pole', 'white', 'metal');
  }
  if (kind === 'bass') {
    ball(0.035, 0.045, 0.01, 0.03, 0.06, 0.012, 0x7a4020, 'wood');
    line(0.035, 0.07, 0.01, 0.033, 0.12, 0.01, 0.003, 0x1a1a1a);
  } else if (kind === 'drums') {
    pole(0, 0.015, 0.035, 0.02, 0.03, 0xc8a24a, 'white', 'metal');
    pole(0.035, 0.04, 0.025, 0.014, 0.004, 0xc8a24a, 'white', 'metal');
    line(0.035, 0.0, 0.025, 0.035, 0.04, 0.025, 0.0015, wire, 'pole', 'white', 'metal');
  } else if (kind === 'piano') {
    box(0, 0.024, 0.035, 0.07, 0.048, 0.025, 0x1a1a1a, 'white');
    box(0, 0.05, 0.048, 0.06, 0.004, 0.012, ivory, 'white');
  } else if (kind === 'horn') {
    line(0.015, 0.05, 0.015, 0.02, 0.02, 0.025, 0.003, 0xc8a24a, 'pole', 'white', 'metal');
    add('cap', 0.024, 0.012, 0.028, 0.012, 0.014, 0.012, 0xc8a24a, 'white', pi, 0, 0, 'metal');
  } else if (kind === 'chair') {
    pole(0, 0.031, 0, 0.018, 0.003, 0xb49250, 'white', 'metal');
    ring(0, 0.032, 0, 0.018, 0.001, wire, pi / 2, 0, 'metal');
    ring(0, 0.045, -0.013, 0.014, 0.0014, wire, 0, 0, 'metal');
    // An empty muselet chair, the plaque for a seat.
    for (const s of [-1, 1])
      for (const t of [-1, 1])
        line(s * 0.012, -0.0, t * 0.012, s * 0.012, 0.03, t * 0.012, 0.0015, wire, 'pole', 'white', 'metal');
  }
}
function wireBand() {
  const X = 4.86;
  box(X, 1.2, -14.9, 0.15, 0.025, 2.6, 0x7a6a58, 'wood');
  for (const z of [-13.8, -16.0]) line(4.96, 1.12, z, X, 1.19, z, 0.012, 0x2b2926, 'pole', 'white', 'metal');
  const kinds = ['chair', 'horn', 'bass', 'piano', 'drums', 'chair', 'chair', 'horn', 'bass', 'piano', 'chair', 'drums', 'horn', 'chair', 'chair', 'bass'];
  kinds.forEach((k, i) => group(X, 1.2125, -13.75 - i * 0.145, -pi / 2 + (i % 3 - 1) * 0.15, () => figure(k, 4940 + i)));
  // A jar of corks waiting to be made into more.
  pole(X, 1.27, -16.12, 0.045, 0.12, 0xdce6e4, 'white', 'bottleglass');
  for (let k = 0; k < 8; k++) pole(X + cos(k) * 0.02, 1.235 + (k % 3) * 0.02, -16.12 + sin(k) * 0.02, 0.011, 0.044, cork, 'wood');
}

// ---- pots: the club's containers, dozens -----------------------------------
function tin(x, y, z, r, col) {
  const shell = loft('clubHerbTin', [
    [0, 0], [0, 1], [0.012, 1.025], [0.066, 1.025], [0.09, 0.997],
    [0.19, 0.997], [0.22, 1.016], [0.25, 0.997], [0.31, 0.997], [0.34, 1.016],
    [0.37, 0.997], [1.73, 0.997], [1.76, 1.016], [1.79, 0.997], [1.85, 0.997],
    [1.88, 1.016], [1.91, 0.997], [2.13, 0.997], [2.16, 1.03], [2.21, 1.03],
    [2.23, 0.99], [2.21, 0.966], [2.12, 0.966],
  ]);
  add(shell, x, y, z, r, r, r, 0x8a8a84, 'white', 0, 0, 0, 'metal');
  add('round', x, y + r * 1.05, z, r * 2.04, r * 1.2, r * 2.04, col);
  for (const offset of [0.53, 1.57])
    add('round', x, y + r * offset, z, r * 2.052, r * 0.037, r * 2.052, 0xe6cb8c);
  add('round', x, y + r * 2.15, z, r * 1.963, r * 0.074, r * 1.963, 0x3a2b1f, 'stone');
  return y + r * 2.2;
}
function pots() {
  const g = variation(4951);
  const kinds = ['geranium', 'rosemary', 'thyme', 'succulent', 'grass', 'spent', 'cutting', 'geranium'];
  // Beer crates stepped along the fence to 47.
  let n = 0;
  for (let k = 0; k < 8; k++) {
    const z = -13.5 - k * 0.37,
      high = k % 3 === 1 ? 2 : 1;
    for (let j = 0; j < high; j++) {
      milkCrate(4.72, 0.3 * j, z, 0.4, 0.3, 0.36, crates[(k + j) % 4]);
    }
    solid(4.72, 0.15 * high, z, 0.4, 0.3 * high, 0.36);
    const y = 0.3 * high;
    pot(g, 4.7, z - 0.06, g(0.14, 0.22), kinds[n++ % 8], y, false);
    if (k % 2) pot(g, 4.78, z + 0.1, 0.1, kinds[n++ % 8], y, false);
    // Lower down, on the bed, olive tins and an ice bucket of mint.
    const tz = z - 0.18;
    if (k % 2 === 0) {
      const top = tin(4.32, 0, tz, 0.11, [0x2f6a3a, 0xc8a24a, 0x9a1c1e][k % 3]);
      for (let j = 0; j < 12; j++) {
        const a = j * 2.4;
        blade(
          4.32 + cos(a) * 0.05,
          top + g(0.05, 0.2),
          tz + sin(a) * 0.05,
          0.06,
          0.04,
          a,
          g(-0.6, 0.2),
          [0x4f7a35, 0x3e6b2c, 0x6a8a3a][j % 3],
        );
      }
      solid(4.32, 0.12, tz, 0.22, 0.24, 0.22);
    } else pot(g, 4.3, tz, g(0.18, 0.28), kinds[n++ % 8], 0, k % 3 === 0);
  }
  // The ice bucket of mint by the bar, for the drinks.
  group(3.75, 0, -16.55, 0, () => {
    add('cap', 0, 0.12, 0, 0.26, 0.24, 0.26, 0xb9bcbc, 'white', pi, 0, 0, 'metal');
    for (let j = 0; j < 14; j++) {
      const a = j * 2.4,
        h = g(0.12, 0.3);
      line(cos(a) * 0.05, 0.23, sin(a) * 0.05, cos(a) * 0.08, 0.23 + h, sin(a) * 0.08, 0.003, 0x4a5a2a, 'twig');
      blade(cos(a) * 0.08, 0.23 + h, sin(a) * 0.08, 0.045, 0.035, a, -0.2, [0x5a8a3a, 0x4a7a30][j % 2]);
    }
    solid(0, 0.12, 0, 0.26, 0.24, 0.26);
  });
  // Round the piano's feet and along the back wall between the pew and the bar.
  for (let i = 0; i < 6; i++)
    pot(g, -1.55 + i * 0.34, -17.58 + (i % 2) * 0.12, g(0.14, 0.3), kinds[(i + 3) % 8], 0, i % 2 === 0);
  for (const [x, z, s] of [
    [-0.85, -13.75, 0.22],
    [-0.62, -13.45, 0.14],
    [1.2, -15.15, 0.26],
    [1.45, -14.95, 0.15],
  ])
    pot(g, x, z, s, kinds[n++ % 8], 0, s < 0.2);
}

// A Meyer lemon in a half barrel by the door: the bar's, out until frost.
function lemon() {
  const g = variation(4961);
  group(3.35, 0, -13.75, 0, () => {
    tub(0.33, 0.48);
    line(0, 0.46, 0, 0.05, 0.95, 0.02, 0.035, 0x5a4a3a, 'twig');
    const limbs = [];
    for (let k = 0; k < 5; k++) {
      const a = k * 1.26 + 0.3,
        r = g(0.3, 0.5),
        end = [cos(a) * r, g(1.3, 1.75), sin(a) * r];
      line(0.05, 0.95, 0.02, ...end, 0.016, 0x5a4a3a, 'twig');
      limbs.push(end);
    }
    for (const tip of limbs) spray([0.05, 0.95, 0.02], tip, g, 'lemon', 6);
    solid(0, 0.24, 0, 0.62, 0.48, 0.62);
  });
}

// ---- the bar after the meal -----------------------------------------------
function barTop() {
  group(2.336, 0, -16.911, 0.115, () => {
    const y = 0.916;
    // Plates stacked, a hotel pan with its foil peeled back, forks in a glass.
    for (let k = 0; k < 7; k++) vessel(-0.75, y + k * 0.012, 0.12, 0.12, 0.019, 0xf2eee4, 'bowl', 'porcelain');
    box(0.0, y + 0.035, 0.18, 0.5, 0.07, 0.3, 0xb9bcbc, 'white', 0, 0, 0, 'metal');
    box(0.0, y + 0.068, 0.18, 0.46, 0.004, 0.26, 0x6a3a1a, 'white');
    group(0.25, y + 0.071, 0.18, 0, () => {
      for (let j = 0; j < 7; j++)
        ribbon(
          'foilTurn' + j,
          14,
          (t, s) => {
            const v = (j + s) / 7;
            return [-0.24 * t, 0.002 + 0.088 * t + 0.018 * t * sin(9 * v + 15 * t), 0.3 * (v - 0.5)];
          },
          j % 2 ? 0xd0cdca : 0xb0afb4,
        );
    });
    pole(0.45, y + 0.06, 0.2, 0.04, 0.12, 0xdce6e4, 'white', 'bottleglass');
    for (let k = 0; k < 4; k++)
      line(
        0.45 + (k - 1.5) * 0.008,
        y + 0.02,
        0.2,
        0.45 + (k - 1.5) * 0.015,
        y + 0.17,
        0.2 + (k % 2) * 0.01,
        0.003,
        0xb9bcbc,
        'pole',
        'white',
        'alloy',
      );
  });
}

// The candles from the club's red jars, burnt down on the bar and on the
// keg; one stub on the deck's edge for whoever is small.
function candles() {
  const spots = [
    [1.82, 0.916, -16.67, 0.07],
    [2.98, 0.916, -16.8, 0.04],
    [1.95, 0.916, -16.8, 0.06],
    [-3.25, 0.145 + 0.601, -16.7, 0.05],
    [-2.0, 0.0, -15.88, 0.02],
  ];
  const glass = [];
  for (const [x, y, z, h] of spots) {
    glass.push(...capture(() => vessel(x, y, z, 0.035, 0.09, redJar, 'tin', 'bottleglass')));
    pole(x, y + h + 0.009, z, 0.001, 0.013, 0x382015);
    pole(x, y + 0.005 + h / 2, z, 0.025, h, 0xefe6d0, 'white');
  }
  let lit = true;
  const flames = capture(() => {
    for (const [x, y, z, h] of spots) {
      for (const a of [0, pi / 2]) plane(x, y + h + 0.02, z, 0.012, 0.028, 0xffffff, 'white', a, 0, 0, 'fire');
      ball(x, y + h + 0.016, z, 0.008, 0.014, 0.008, 0xffcf7a, 'white', 'glow');
    }
  });
  const glow = animateParts(
    0,
    0,
    0,
    (m) => {
      m.makeTranslation(0, lit ? 0 : -3, 0);
      return true;
    },
    () => {
      pool(2.3, 0.925, -16.75, 1.0);
      pool(2.3, 1.4, -17.2, 1.6, 0.115);
      pool(-3.25, 0.76, -16.7, 0.8);
      pool(-3.25, 0.152, -16.7, 1.6);
      pool(-2.0, 0.153, -15.9, 0.5);
    },
    30,
  );
  touch(
    -3.25,
    0.8,
    -16.7,
    0.15,
    1.9,
    () => (lit ? 'Blow out the candles' : 'Light the candles'),
    (audio) => {
      lit = !lit;
      glow.asleep = false;
      for (const p of flames) tintPart(p, lit ? 1 : 0);
      for (const p of glass) tintPart(p, lit ? 1 : 0.25);
      audio.hand(lit ? 'key' : 'cloth', lit);
      worked.listen?.('candles', { id: 'yard-49', lit });
    },
  );
}

// ---- the bulbs -------------------------------------------------------------
function bulbs(a, b, n, sag, dead) {
  const at = (t) => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t),
    a[2] + (b[2] - a[2]) * t,
  ];
  for (let j = 0; j < 20; j++) line(...at(j / 20), ...at((j + 1) / 20), 0.005, 0x23211f, 'twig');
  const lit = [];
  for (let j = 1; j < n; j++) {
    const [x, y, z] = at(j / n);
    pole(x, y - 0.009, z, 0.008, 0.022, 0x24231f);
    pole(x, y - 0.03, z, 0.02, 0.03, 0x2b2926, 'white');
    if (j === dead) ball(x, y - 0.07, z, 0.045, 0.06, 0.045, 0x8a8478, 'white', 'glass');
    else lit.push(...capture(() => ball(x, y - 0.07, z, 0.045, 0.06, 0.045, 0xffc677, 'white', 'glow')));
  }
  return { lit, at };
}
function lights() {
  const one = bulbs([2.8, 2.6, -11.2], [-3.0, 2.25, -17.84], 17, 0.38, 6),
    two = bulbs([4.9, 2.1, -16.6], [-4.95, 2.15, -13.4], 18, 0.45, 13);
  const lit = [...one.lit, ...two.lit];
  line(2.8, 2.6, -11.12, 2.8, 1.12, -11.12, 0.006, 0x23211f, 'twig');
  box(2.8, 1.05, -11.1, 0.1, 0.13, 0.05, 0x5b5d59, 'white', 0, 0, 0, 'metal');
  box(2.8, 1.0, -11.15, 0.035, 0.06, 0.025, 0xe9e2d0, 'white');
  let on = true;
  const throw49 = animateParts(0, 0, 0, (m) => {
    m.makeTranslation(0, on ? 0 : -3, 0);
    return true;
  }, () => {
    for (const t of [0.25, 0.5, 0.75]) {
      const [x, , z] = one.at(t);
      pool(x, 0.006 + t * 0.001, z, 2.1);
    }
    for (const t of [0.3, 0.7]) {
      const [x, , z] = two.at(t);
      pool(x, 0.0075 + t * 0.001, z, 1.9);
    }
    // The piano's front and the runner under the crossing wires.
    pool(0.75, 0.0095, -13.75, 2.6);
    pool(0.6, 1.0, -14.05, 1.4, 0.6);
  }, 30);
  touch(2.8, 1.0, -11.15, 0.05, 1.7, () => (on ? 'Switch off the lights' : 'Switch on the lights'), (audio) => {
    on = !on;
    throw49.asleep = false;
    for (const p of lit) tintPart(p, on ? 1 : 0.11);
    yardLit.value[5] = on ? 1 : 0;
    audio.hand('switch', on);
    worked.listen?.('switch', { id: 'yard-49' });
  });
}

// ---- the metronome on the piano: it ticks ----------------------------------
function metronome() {
  let going = false,
    since = 0,
    sound = null,
    last = 0;
  group(0.35, 0, -14.35, 0.6, () => {
    const X = -0.28,
      Y = 1.29,
      Z = 0.12;
    add('cap', X, Y + 0.1, Z, 0.07, 0.2, 0.06, 0x3a2216, 'wood');
    box(X, Y + 0.1, Z + 0.022, 0.031, 0.15, 0.022, 0xd8c8a0, 'white');
    for (let k = 0; k < 22; k++)
      box(X - 0.008, Y + 0.052 + 0.0054 * k, Z + 0.0334, k % 4 ? 0.006 : 0.013, 0.00097, 0.001, 0x2a1e18);
    const arm = spin(
      X,
      Y + 0.04,
      Z + 0.036,
      (m) => {
        const t = performance.now() / 1000 - since,
          a = going ? 0.42 * sin(t * pi * (92 / 60)) : 0;
        m.makeRotationZ(a);
        const beat = Math.floor((t * 92) / 60);
        if (going && beat !== last) {
          last = beat;
          sound?.hand('key');
        }
        return !going;
      },
      () => {
        line(0, 0, 0, 0, 0.16, 0, 0.003, 0xb9b6ae, 'pole', 'white', 'alloy');
        box(0, 0.11, 0, 0.016, 0.014, 0.006, 0xc8a24a, 'white', 0, 0, 0, 'metal');
      },
    );
    touch(
      X,
      Y + 0.1,
      Z,
      0.1,
      1.9,
      () => (going ? 'Stop the metronome' : 'Start the metronome'),
      (audio) => {
        going = !going;
        sound = audio;
        since = performance.now() / 1000;
        last = 0;
        arm.asleep = false;
        audio.hand('key');
        worked.listen?.('metronome', { id: 'yard-49', going });
      },
    );
  });
}

// ---- small places ----------------------------------------------------------
function small() {
  const g = variation(4971);
  // 34 cm: Dutch's bed under the upright, a bar towel with grey fur in it,
  // and the way through the boards to 51.
  group(0.35, 0, -14.35, 0.6, () => {
    group(0.1, 0, -0.05, 0.2, () => {
      for (let k = 0; k < 12; k++) {
        ribbon(
          'towel' + k,
          20,
          (t, s) => {
            const v = (k + s) / 12;
            return [t * 0.42 - 0.21, 0.014 + 0.007 * sin(t * 17 + v) + 0.003 * cos(v * 32), 0.3 * v - 0.15];
          },
          k % 3 === 1 ? 0xaa332d : 0xe6dcc0,
        );
      }
      for (let k = 0; k < 9; k++) {
        const t = g(0.16, 0.82),
          v = g(0.16, 0.91);
        group(t * 0.42 - 0.21, 0.014 + 0.007 * sin(t * 17 + v) + 0.003 * cos(v * 32), 0.3 * v - 0.15, 0, () =>
          fluff(0, 0, 0.008, 0x888477),
        );
      }
    });
  });
  for (let k = 0; k < 7; k++)
    line(
      -4.96,
      0.152,
      -15.2 + k * 0.006,
      -4.94 + g(-0.01, 0.01),
      0.13 + g(0, 0.02),
      -15.2 + k * 0.007,
      0.0006,
      0x8a8478,
      'twig',
      'white',
      'fur',
    );
  // 8 mm: moss in the north corner behind the stand, a fern or two, a
  // saucer of rain with a lemon leaf, the underside of a pot on feet.
  fern(-4.8, 0, -17.6, 0.34, 4973, true);
  for (let k = 0; k < 50; k++) {
    const x = -4.97 + g(0, 1) ** 2 * 0.45,
      z = -17.86 + g(0, 1) ** 1.5 * 2.2,
      s = g(0.015, 0.05);
    ball(x, 0.001, z, s, s * 0.35, s, [0x4f6e26, 0x6c8a32, 0x3d5a22, 0x7e9440][k % 4], 'white', 'bryum');
  }
  pole(1.0, 0.008, -15.6, 0.1, 0.016, 0xa65a3a, 'stone', 'porcelain');
  plane(1.0, 0.0135, -15.6, 0.17, 0.17, 0x6c7a78, 'white', 0, -pi / 2, 0, 'dew');
  blade(1.02, 0.014, -15.58, 0.06, 0.03, 0.7, -pi / 2 + 0.05, 0x3e6b2c, 'lanceolate');
  for (let k = 0; k < 3; k++)
    box(-0.9 + 0.12 * cos(k * 2.1), 0.012, -15.3 + 0.12 * sin(k * 2.1), 0.03, 0.024, 0.03, 0x9a5a3e, 'stone');
  for (let k = 0; k < 6; k++)
    ball(-0.9 + g(-0.07, 0.07), 0.003, -15.3 + g(-0.07, 0.07), 0.012, 0.005, 0.007, 0x6a6a68, 'white', 'porcelain');
  pot(g, -0.9, -15.3, 0.3, 'rosemary', 0.024);
  // A snail on the edge of the stand and its silver across a slat.
  group(-2.03, 0.1, -16.9, -pi / 2, () => {
    gardenSnail(0, 0, 0, pi);
  });
  for (let k = 0; k < 14; k++)
    plane(-2.1 - k * 0.03, 0.1452, -16.9 + 0.03 * sin(k * 0.6), 0.03, 0.006, 0xb9c3c6, 'white', 0, -pi / 2, 0, 'dew');
}

export function yard49() {
  papers();
  upright();
  metronome();
  bandstand();
  trapCase();
  wireBand();
  pots();
  lemon();
  barTop();
  candles();
  lights();
  small();
  // Climbers on wires up the back wall, the brick between.
  for (const y of [0.8, 1.4, 2.0]) line(-1.6, y, -17.85, 1.1, y, -17.85, 0.0012, 0x8a8a84, 'twig');
  for (let k = 0; k < 2; k++) group(-1.1 + k * 1.6, 0, -17.84, 0, () => creeper(0, 0, 0, 2.0, 4980 + k, k % 2 === 1));
  group(-4.94, 0, -12.8, -pi / 2, () => creeper(0, 0, 0, 1.7, 4985, true));
  // The door lamp on the wall and the flags, the bar's own bulb under its roof.
  pool(3.31, 1.75, -11.085, 2.3, pi);
  pool(3.31, 0.005, -11.85, 2.4);
  // The ground: the runner from the door, brick under the piano, a bed
  // under the crates, moss in the joints on the shady side, leaves.
  plane(2.45, 0.004, -12.7, 0.72, 3.9, 0xffffff, 'y49runner', 0.912, -pi / 2);
  bricks(0.35, -14.6, 2.9, 2.4, 0.6);
  bed(4.5, -15.0, 0.9, 3.0);
  mossJoints(12, 8, -5, -1.8, 4991);
  drift(-4.6, -11.6, 0.35, 0.3, 30, 4992);
  drift(3.1, -17.6, 0.8, 0.2, 35, 4993);
  drift(-1.8, -16.2, 0.5, 0.4, 25, 4994);
  drift(1.0, -12.4, 0.6, 0.3, 20, 4995);
}
