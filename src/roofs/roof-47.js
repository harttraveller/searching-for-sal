import { ribbon } from '../assets/minuscule.js';
import { cutout } from '../assets/miniatures.js';
import { vessel } from '../assets/miniatures.js';
// The roof of 47, Luca's (the Ferrara). Three uses of one roof: Vera on
// the fourth floor keeps a flagstaff on the front corner and a spyglass on
// a tripod beside it (thirty years a deckhand on the Staten Island boats,
// she reads the harbour and the pigeons across the street); the kitchen
// downstairs comes up between the lunch and the dinner (a bench on two
// crates, a can of sand, the basil and oregano in the big tomato tins, a
// string of bulbs Luca's nephew put up for the staff's August party and
// never took down); and Otis on the third floor has the cabin door of his
// father's boat on two trestles, stripped, its first coat of varnish on.
// The tank and its valve, the washing and the old chair are towers.js and
// high-life.js.
//
// Roof frame of 47 (see kit.js). Called from towers.js rooftopWorks(3).
import { add, ball, box, group, line, pi, pole, ring, section, solid, point } from '../render.js';
import { blade } from '../vines.js';
import { touch } from '../touch.js';
import { slide, worked } from '../works.js';
import { scope } from '../peephole.js';
import { pool, steam } from '../yards/yard-ground.js';
import { generator } from '../eggs/kit.js';
import { evening, shownWhile } from './kit-east.js';

const { sin, cos } = Math;
const brass = 0xb8904a,
  oak = 0x8a6a48,
  tin = 0xb9bbb5,
  wire = 0x23211f;

// A flag of the international code, drawn on both faces as thin panels in
// the frame of its hoist: the luff at x = 0, the fly toward +x, w by h.
function codeFlag(letter, y, w, h) {
  const point = (u, v) => [
    u * w,
    y + v * h - 0.073 * u * u + 0.019 * u * Math.sin(u * 8 + v),
    u * 0.078 * Math.sin(u * 8 + v),
  ];
  // Each strip shares both boundaries with the adjacent pieces.
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 6; i++) {
      const band = Math.min(i, j, 5 - i, 5 - j);
      const tint =
        letter === 'U'
          ? j < 3 === i < 3
            ? 0xefeadc
            : 0xc0282a
          : letter === 'W'
            ? [0x23407e, 0xefeadc, 0xc0282a][band]
            : letter === 'K'
              ? i < 3
                ? 0xf0c22e
                : 0x23407e
              : band === 2
                ? 0xefeadc
                : 0x23407e;
      ribbon('codeFlag' + y + '_' + i + '_' + j, 3, (t, s) => point((i + t) / 6, (j + s) / 6), tint);
    }
  for (const v of [0, 1])
    for (let i = 0; i < 18; i++) line(...point(i / 18, v), ...point((i + 1) / 18, v), 0.0017, 0xd2ab72);
  line(...point(0, 0), ...point(0, 1), 0.005, 0xe7ddc8);
}

// Vera's flagstaff in the front corner, its halyard to a cleat, and the
// hoist she runs up in the morning and brings down at dusk: U W, the
// harbour's thank-you and a good voyage, flown for the boats.
function flagstaff() {
  const x = 4.42,
    z = -0.42,
    top = 4.6;
  pole(x, top / 2, z, 0.035, top, 0xe9e5da, 'white', 'lit');
  pole(x, 0.08, z, 0.08, 0.16, 0x4f4a42, 'white', 'metal');
  ball(x, top + 0.04, z, 0.07, 0.07, 0.07, 0xd2b062, 'white', 'alloy');
  // Its stays to the parapet.
  for (const [dx, dz] of [[-0.6, 0.25], [0.35, -0.6]]) line(x, 2.4, z, x + dx, 0.75, z + dz, 0.004, 0x9a9890, 'pole', 'white', 'metal');
  solid(x, top / 2, z, 0.1, top, 0.1);
  // The halyard runs up one side of the staff to the truck and down the other.
  line(x + 0.05, 0.95, z, x + 0.05, top, z, 0.003, 0xd8d2c2, 'pole', 'white', 'lit');
  // The cleat.
  box(x + 0.045, 0.95, z, 0.02, 0.14, 0.03, 0x6d6a62, 'white', 0, 0, 0, 'metal');
  const w = 0.5,
    h = 0.4;
  const hoist = slide(
    x,
    1.0,
    z,
    [0, 2.95, 0],
    {
      title: ['Run up the flags', 'Haul down the flags'],
      sound: 'flag',
      kind: 'flag',
      time: 2.2,
      reach: 1.6,
      hit: [x + 0.25, 1.1, z, 0.7, 1.5, 0.25],
    },
    () =>
      group(x + 0.06, 0, z, 0.35, () => {
        // Bent on with toggles, U above W, the line running on below.
        line(0, 0.55, 0, 0, 1.7, 0, 0.003, 0xd8d2c2, 'pole', 'white', 'lit');
        codeFlag('U', 1.22, w, h);
        codeFlag('W', 0.75, w, h);
      }),
  );
  void hoist;
}

// The spyglass: brass, on a wooden survey tripod, trained across the
// street on the open trap of the pigeon loft on the roof of 46, where the
// club's racer comes and goes.
function spyglass() {
  const x = 2.75,
    z = -0.62;
  for (const [dx, dz] of [
    [0.28, -0.18],
    [-0.28, -0.18],
    [0, 0.32],
  ])
    line(x + dx, 0, z + dz, x, 1.28, z, 0.013, oak, 'pole', 'wood');
  pole(x, 1.3, z, 0.035, 0.05, 0x2a2724, 'white', 'metal');
  pole(x, 1.364, z, 0.019, 0.085, brass, 'white', 'alloy');
  box(x, 1.397, z, 0.1, 0.022, 0.036, brass, 'white', 0, 0, 0, 'alloy');
  for (const side of [-1, 1]) {
    box(x + side * 0.045, 1.43, z, 0.012, 0.076, 0.029, brass, 'white', 0, 0, 0, 'alloy');
    line(x + side * 0.03, 1.46, z, x + side * 0.055, 1.46, z, 0.011, 0x513a26, 'pole', 'white', 'metal');
  }
  const eye = [x - 0.01, 1.45, z - 0.4],
    glass = [x + 0.03, 1.47, z + 0.42];
  line(...eye, ...glass, 0.03, brass, 'pole', 'white', 'alloy');
  line(eye[0], eye[1], eye[2] - 0.05, ...eye, 0.017, brass, 'pole', 'white', 'alloy');
  // Two draws pulled out, and the leather on the barrel.
  for (const t of [0.25, 0.55])
    ring(
      eye[0] + (glass[0] - eye[0]) * t,
      eye[1] + (glass[1] - eye[1]) * t,
      eye[2] + (glass[2] - eye[2]) * t,
      0.034,
      0.005,
      0x7a5a30,
      -0.024,
      0.049,
      'alloy',
    );
  line(x, 1.46, z - 0.05, x + 0.02, 1.465, z + 0.25, 0.034, 0x4b2e1e, 'pole', 'white', 'velvet');
  ring(...glass, 0.034, 0.006, brass, 0.0, 0, 'alloy');
  solid(x, 0.65, z, 0.5, 1.3, 0.5);
  scope(eye[0], eye[1], eye[2] - 0.06, {
    title: ['Look through the spyglass', 'Step back'],
    kind: 'lens',
    world: [-7.25, 14.85, 5.29],
    fov: 6,
    swing: 0.12,
    box: [0.12, 0.12, 0.14],
    reach: 1.3,
    id: 'roof-47-spyglass',
  });
}

// The kitchen's corner: a plank on two crates, a coffee can of sand with
// the day's ends in it, an apron folded on the plank; and the herbs, in
// six-pound tomato tins with their labels long gone, along the parapet.
function kitchen() {
  const g = generator(4733);
  const bx = -0.95,
    bz = -4.75;
  for (const dz of [-0.48, 0.48])
    group(bx, 0, bz + dz, 0, () => {
      for (const s of [-1, 1]) {
        box(s * 0.162, 0.15, 0, 0.012, 0.3, 0.33, 0xb3352c);
        box(0, 0.15, s * 0.162, 0.33, 0.3, 0.012, 0xb3352c);
        for (const y of [0.07, 0.15, 0.23]) {
          box(s * 0.167, y, 0, 0.004, 0.026, 0.3, 0x8e2a23);
          box(0, y, s * 0.167, 0.3, 0.026, 0.004, 0x8e2a23);
        }
      }
    });
  box(bx, 0.32, bz, 0.26, 0.04, 1.6, 0x8c7a5e, 'wood');
  solid(bx, 0.17, bz, 0.36, 0.34, 1.6);
  // The apron, folded, its strings hanging over the edge.
  box(bx + 0.02, 0.348, bz + 0.38, 0.2, 0.016, 0.26, 0xe8e4da, 'white', 0.1, 0, 0, 'velvet');
  line(bx + 0.1, 0.35, bz + 0.3, bx + 0.14, 0.1, bz + 0.33, 0.004, 0xe8e4da, 'pole', 'white', 'velvet');
  // The can of sand and its ends.
  vessel(bx + 0.4, 0, bz - 0.55, 0.075, 0.18, 0x9b2c22, 'tin', 'metal');
  pole(bx + 0.4, 0.17, bz - 0.55, 0.07, 0.004, 0xc8b48c);
  for (let k = 0; k < 9; k++) {
    const a = g() * 2 * pi,
      d = g() * 0.05;
    add(
      'pole',
      bx + 0.4 + cos(a) * d,
      0.18,
      bz - 0.55 + sin(a) * d,
      0.008,
      0.03,
      0.008,
      k % 3 ? 0xe9e0c8 : 0xc98b4a,
      'white',
      g() - 0.5,
      0,
      g() - 0.5,
      'paper',
    );
  }
  // A bottle of seltzer and its cap on the plank.
  pole(bx - 0.02, 0.45, bz - 0.35, 0.035, 0.22, 0x8fb7a8, 'white', 'glass');
  // The tins, and what grows in them: basil gone leggy and black at the
  // tips after the first cold night, oregano, a rosemary that will live.
  const tins = [
    [-3.85, 'basil'],
    [-3.45, 'basil'],
    [-3.05, 'oregano'],
    [-2.65, 'rosemary'],
    [-2.25, 'basil'],
  ];
  for (const [x, kind] of tins) {
    const z = -0.42,
      r = 0.085;
    vessel(x, 0, z, r, 0.18, tin, 'tin', 'metal');
    for (const y of [0.03, 0.09, 0.15]) ring(x, y, z, r + 0.001, 0.0025, 0x9a9c96, pi / 2, 0, 'metal');
    // A rust ring where the label's glue held the wet.
    ring(x, 0.115, z, r + 0.0015, 0.008, 0x8a5a36, pi / 2, 0, 'metal');
    pole(x, 0.175, z, r * 0.95, 0.006, 0x3a2a1c);
    const n = kind === 'oregano' ? 26 : kind === 'rosemary' ? 14 : 9;
    for (let k = 0; k < n; k++) {
      const a = g() * 2 * pi,
        h = kind === 'oregano' ? 0.06 + g() * 0.08 : kind === 'rosemary' ? 0.18 + g() * 0.12 : 0.22 + g() * 0.18;
      const X = x + cos(a) * r * 0.5 * g(),
        Z = z + sin(a) * r * 0.5 * g(),
        TX = X + cos(a) * h * 0.3,
        TZ = Z + sin(a) * h * 0.3;
      line(X, 0.18, Z, TX, 0.18 + h, TZ, 0.003, kind === 'rosemary' ? 0x5c4a30 : 0x55642a, 'twig');
      const leaf = kind === 'basil' ? [0x3e6a26, 0x2f5a22, 0x2a2a1a][k % 3] : kind === 'oregano' ? 0x5a7a3a : 0x4f6650;
      const size = kind === 'basil' ? 0.06 : kind === 'oregano' ? 0.025 : 0.035;
      const count = kind === 'rosemary' ? 4 : 2;
      for (let j = 0; j < count; j++)
        blade(
          X + (TX - X) * (0.5 + j * 0.15),
          0.18 + h * (0.5 + j * 0.15),
          Z + (TZ - Z) * (0.5 + j * 0.15),
          size,
          size * (kind === 'rosemary' ? 0.15 : 0.6),
          a + j * 2.1,
          -0.2 + g() * 0.5,
          leaf,
          kind === 'basil' ? 'cordate' : 'lanceolate',
        );
    }
  }
}

// Otis's job: the little mahogany cabin door of his father's boat, the one
// with the hole in it, stripped and given its first coat, on two trestles.
function cabinDoor() {
  const x = -0.8,
    z = -2.6;
  for (const dz of [-0.45, 0.45])
    group(x, 0, z + dz, 0, () => {
      box(0, 0.6, 0, 0.7, 0.06, 0.08, 0x9c8462, 'wood');
      for (const s of [-1, 1])
        for (const t of [-1, 1]) line(s * 0.3, 0.58, 0, s * 0.36, 0, t * 0.18, 0.02, 0x9c8462, 'pole', 'wood');
    });
  solid(x, 0.32, z, 0.8, 0.64, 1.15);
  const mahog = 0xa0532e,
    y = 0.645,
    w = 0.52,
    l = 1.18;
  // Stiles and rails round a round light, the hole a child's head was
  // once got out of: the frame is solid wood, the hole open to the tar.
  box(x - w / 2 + 0.06, y, z, 0.12, 0.03, l, mahog, 'wood');
  box(x + w / 2 - 0.06, y, z, 0.12, 0.03, l, mahog, 'wood');
  box(x, y, z - l / 2 + 0.08, w - 0.24, 0.03, 0.16, mahog, 'wood');
  box(x, y, z + l / 2 - 0.08, w - 0.24, 0.03, 0.16, mahog, 'wood');
  const panel = cutout(
    'roundLight',
    [
      [-0.14, -0.43],
      [0.14, -0.43],
      [0.14, 0.43],
      [-0.14, 0.43],
    ],
    0.03,
    [[0, -0.2, 0.086]],
  );
  add(panel, x, y - 0.015, z, 1, 1, 1, mahog, 'wood');
  for (let i = 0; i < 8; i++)
    pole(
      x + 0.093 * cos((i * pi) / 4),
      y + 0.023,
      z - 0.2 + 0.093 * sin((i * pi) / 4),
      0.004,
      0.006,
      brass,
      'white',
      'metal',
    );
  ring(x, y + 0.012, z - 0.2, 0.09, 0.012, 0x5a2616, pi / 2, 0, 'lit');
  // The varnish, the brush laid across the open tin, a sheet of sandpaper.
  pole(x + 0.4, 0.06, z + 0.75, 0.06, 0.12, 0xb38a3a, 'white', 'metal');
  pole(x + 0.4, 0.121, z + 0.75, 0.055, 0.003, 0x6a3a12, 'white', 'glaze');
  line(x + 0.33, 0.13, z + 0.72, x + 0.52, 0.13, z + 0.8, 0.009, 0xc9a26a, 'pole', 'wood');
  box(x + 0.5, 0.131, z + 0.8, 0.04, 0.012, 0.03, 0x3a2a1a);
  box(x - 0.35, 0.002, z + 0.82, 0.23, 0.002, 0.28, 0xb59a6a, 'white', 0.4, 0, 0, 'paper');
  // Shavings and dust under the trestles.
  const g = generator(4791);
  for (let k = 0; k < 18; k++)
    add(
      'ball',
      x + (g() - 0.5) * 0.7,
      0.003,
      z + (g() - 0.5) * 1.1,
      0.03,
      0.004,
      0.012,
      0xb08050,
      'white',
      0,
      g() * pi,
      0,
      'paper',
    );
}

// The bulbs: a pole at the front corner, the tank's leg, a pole by the
// chimney; the switch on its cord at the first pole.
function bulbs() {
  const strings = [
    [[-4.45, 3.05, -0.4], [0.98, 3.2, -2.03], 14, 0.32],
    [[0.98, 3.2, -2.03], [-4.45, 3.0, -5.2], 14, 0.34],
  ];
  for (const [x, z] of [[-4.45, -0.4], [-4.45, -5.2]]) {
    pole(x, 1.55, z, 0.03, 3.1, 0x4a4844, 'white', 'metal');
    solid(x, 1.55, z, 0.07, 3.1, 0.07);
  }
  const lit = evening(() => {
    for (const [a, b, n, sag] of strings) {
      const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
      for (let j = 1; j < n; j++) {
        if (j === 9 && a[0] > 0) continue;
        const [x, y, z] = at(j / n);
        ball(x, y - 0.075, z, 0.05, 0.068, 0.05, 0xffc677, 'white', 'glow');
      }
    }
  }, () => (light.asleep = false));
  for (const [a, b, n, sag] of strings) {
    const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
    for (let j = 0; j < 20; j++) line(...at(j / 20), ...at((j + 1) / 20), 0.005, wire, 'twig');
    for (let j = 1; j < n; j++) {
      const [x, y, z] = at(j / n);
      pole(x, y - 0.03, z, 0.018, 0.035, 0x2b2926);
      // The one that went in August.
      if (j === 9 && a[0] > 0) ball(x, y - 0.075, z, 0.05, 0.068, 0.05, 0x8a8478, 'white', 'glass');
    }
  }
  // The light they put on the bench and the trestles, painted on the tar.
  const light = shownWhile(
    () => lit.state.on,
    () => {
      pool(-0.95, 0.008, -4.6, 2.6);
      pool(-0.8, 0.009, -2.4, 2.4);
      pool(-2.6, 0.01, -1.4, 2.2);
    },
  );
  // The switch: a grey weatherproof box on the cord, at the first pole.
  const sx = -4.4,
    sz = -0.33;
  box(sx, 1.25, sz, 0.09, 0.12, 0.05, 0x6b6e6a, 'white', 0, 0, 0, 'metal');
  box(sx, 1.25, sz + 0.03, 0.03, 0.05, 0.02, 0x1d1d1d);
  line(sx, 1.31, sz, sx, 3.0, sz - 0.05, 0.005, wire, 'twig');
  touch(sx, 1.25, sz + 0.03, 0.08, 1.6, () => (lit.state.on ? 'Switch off the bulbs' : 'Switch on the bulbs'), (audio) => {
    lit.toggle();
    light.asleep = false;
    audio.hand('switch', lit.state.on);
    worked.listen?.('switch', { id: 'roof-47-bulbs' });
  });
}

// The oven's flue: a steel liner run up through the old stack with a cap
// on it, and the wood smoke going off it in the late light.
function flue() {
  const x = -3.92,
    z = -3.84,
    top = 2.118;
  add('round', x + 0.12, top + 0.35, z, 0.18, 0.696, 0.18, 0x8f918c, 'white', 0, 0, 0, 'metal');
  pole(x + 0.12, top + 0.699, z, 0.084, 0.003, 0x272523);
  for (const rise of [0.019, 0.347, 0.691])
    ring(x + 0.12, top + rise, z, 0.091, 0.007, 0x575c5d, pi / 2, 0, 'metal');
  ring(x + 0.12, top + 0.744, z, 0.146, 0.006, 0x575c5d, pi / 2, 0, 'metal');
  add('cap', x + 0.12, top + 0.8, z, 0.3, 0.12, 0.3, 0x6f716c, 'white', 0, 0, 0, 'metal');
  for (const a of [0, 2.1, 4.2]) line(x + 0.12 + 0.07 * cos(a), top + 0.7, z + 0.07 * sin(a), x + 0.12 + 0.11 * cos(a), top + 0.76, z + 0.11 * sin(a), 0.006, 0x6f716c, 'pole', 'white', 'metal');
  steam(x + 0.12, top + 0.82, z, 1.4);
}

export function roof47() {
  // Seen from the street and the windows opposite: the flags, the bulbs,
  // the flue and its smoke.
  flagstaff();
  bulbs();
  flue();
  section(0, false, 'deck', () => {
    spyglass();
    kitchen();
    cabinDoor();
  });
  void point;
}
