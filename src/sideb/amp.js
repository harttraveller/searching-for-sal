// The valve amplifier on the repair stool. A mains toggle on the back
// panel: the pilot lamp lights at once, the heaters come up dull red and
// then orange over six seconds, and the hum comes in when they are warm.
// Off, they fade.
//
// At 7 cm it is the short lease's drying room on Thursdays: a line strung
// across the left channel, its notice taped to the chassis, a thimble on
// the output transformer. Built in the frame of amplifier() in side-b.js.
import { cutout } from '../assets/miniatures.js';
import { loft } from '../assets/profiles.js';
import { add, pi, ring, animateParts, box, capture, eye, line, pole, point, tintPart } from '../render.js';
import { touch } from '../touch.js';
import { worked } from '../works.js';
import { lens } from '../lens.js';
import { brass } from '../block.js';
import { slip } from './sheet.js';
import './words.js';

const egg = (id, name, line) => worked.listen?.('egg', { id, name, line });

// 'heaters' glow, 'glass' are the envelopes: handles from capture().
export function warmth(heaters, glass) {
  const state = { on: false, s: 0, last: 0 };
  const set = (s) => {
    const red = Math.min(1, s * 1.6),
      gold = Math.max(0, s * 1.4 - 0.4);
    for (const h of heaters) tintPart(h, 0.04 + 0.5 * red + 0.6 * gold);
    for (const g of glass) tintPart(g, 0.42 + 0.58 * gold);
  };
  set(0);
  // The pilot jewel, red when the mains are on.
  let pilot;
  const motion = animateParts(
    0.28,
    0.56,
    -0.244,
    () => {
      const t = performance.now() / 1000,
        dt = Math.min(0.1, Math.max(0, t - state.last));
      state.last = t;
      const goal = state.on ? 1 : 0;
      state.s = goal > state.s ? Math.min(1, state.s + dt / 6) : Math.max(0, state.s - dt / 4);
      set(state.s);
      if (pilot) tintPart(pilot, state.on ? 1 : 0.12);
      if (state.s === goal) return true;
    },
    () => {
      pilot = capture(() => box(0.28, 0.585, -0.244, 0.012, 0.012, 0.008, 0xff3a22, 'white', 0, 0, 0, 'glow'))[0];
    },
    14,
  );
  // Theo's repair tag on a string from the handle.
  line(0.33, 0.66, -0.25, 0.345, 0.6, -0.235, 0.0006, 0xe8e0cc, 'pole', 'white', 'petal');
  slip('sbAmpTag', 0.35, 0.56, -0.232, 0.045, 0xd9c08a, 0, 0, 0.12);
  // The toggle itself: a bat handle through a ring nut.
  const nut = loft(
    'lockNut',
    [
      [0, 0.005],
      [0, 0.011],
      [0.005, 0.011],
      [0.006, 0.009],
      [0.006, 0.005],
    ],
    6,
  );
  add(nut, 0.28, 0.55, -0.249, 1, 1, 1, 0xb7afa2, 'white', pi / 2, 0, 0, 'metal');
  ring(0.28, 0.55, -0.243, 0.0054, 0.0015, 0x302b26);
  animateParts(
    0.28,
    0.55,
    -0.243,
    (m) => m.makeRotationX(state.on ? -0.46 : 0.46),
    () => {
      const lever = loft('batHandle', [
        [0, 0.002],
        [0.009, 0.002],
        [0.018, 0.0038],
        [0.021, 0.0038],
        [0.023, 0],
      ]);
      add(lever, 0.28, 0.55, -0.243, 1, 1, 1, 0xe0d6bf, 'white', pi / 2, 0, 0, 'metal');
    },
    4,
  );
  const c = point(0.28, 0.55, -0.24);
  let heard = null;
  touch(
    0.28,
    0.55,
    -0.24,
    0.03,
    1.5,
    () => (state.on ? 'Switch the amplifier off' : 'Switch the amplifier on'),
    (audio) => {
      state.on = !state.on;
      motion.asleep = false;
      audio.sideB?.('amp', state.on);
      clearTimeout(heard);
      if (state.on) heard = setTimeout(() => audio.sideB?.('valves', true, [c.x, c.y, c.z]), 5000);
      else audio.sideB?.('valves', false, [c.x, c.y, c.z]);
    },
  ).arm = true;
  return state;
}

// The drying line, its notice and the thimble, for a visitor 7 cm tall.
export function dryingRoom(state) {
  const top = 0.368;
  // Two lengths of solder wire stood in lumps of grey putty, a line of
  // button thread between them, across the front of the left channel.
  for (const x of [-0.33, -0.02]) {
    box(x, top + 0.004, 0.035, 0.012, 0.008, 0.012, 0x8a8c86);
    line(x, top + 0.004, 0.035, x + 0.002, top + 0.068, 0.035, 0.0007, 0xc2c4c0, 'pole', 'white', 'metal');
  }
  line(-0.328, top + 0.064, 0.035, -0.022, top + 0.062, 0.035, 0.00025, 0xe8e0cc, 'pole', 'white', 'petal');
  // Washing, pegged with bent staples: a shirt cut down from a glove's
  // fingertip, a square of handkerchief, two socks, an apron of ribbon.
  const wash = [
    [-0.29, 0.016, 0.02, 0x7d8fb0],
    [-0.255, 0.022, 0.024, 0xf1eadb],
    [-0.222, 0.013, 0.008, 0x9b3328],
    [-0.209, 0.013, 0.008, 0x9b3328],
    [-0.18, 0.02, 0.016, 0x3f6b4e],
    [-0.14, 0.024, 0.026, 0xe9dcc0],
    [-0.1, 0.018, 0.014, 0xc7a14a],
    [-0.066, 0.015, 0.02, 0x6e4b72],
  ];
  wash.forEach(([x, h, w, c], k) => {
    const y = top + 0.063 - h / 2;
    animateParts(
      x,
      top + 0.063,
      0.035,
      (m, t) =>
        m.makeRotationX((state.s > 0.5 ? 0.12 : 0.02) * Math.sin(t * 1.3 + k * 1.7) + (state.s > 0.5 ? 0.08 : 0)),
      () => {
        const shirt = [
          [-0.31, 1],
          [-0.31, 0.37],
          [-0.48, 0.42],
          [-0.55, 0.13],
          [-0.26, 0],
          [-0.13, 0],
          [0, 0.109],
          [0.13, 0],
          [0.26, 0],
          [0.55, 0.13],
          [0.48, 0.42],
          [0.31, 0.37],
          [0.31, 1],
        ];
        const sock = [
          [-0.34, 0],
          [0.28, 0],
          [0.28, 0.69],
          [0.59, 0.77],
          [0.62, 0.94],
          [0.43, 1],
          [-0.32, 0.954],
          [-0.422, 0.8],
        ];
        const apron = [
          [-0.49, 1],
          [-0.38, 0.47],
          [-0.22, 0.399],
          [-0.18, 0],
          [0.18, 0],
          [0.22, 0.399],
          [0.38, 0.47],
          [0.49, 1],
        ];
        const kind = [0, 1, 2, 2, 3, 1, 0, 0][k],
          outline = [
            shirt,
            [
              [-0.5, 0],
              [0.5, 0],
              [0.5, 0.94],
              [-0.5, 1],
            ],
            sock,
            apron,
          ][kind];
        add(cutout('leaseWear' + kind, outline, 0.00062), x, y + h / 2, 0.0347, w, 1, h, c, 'white', pi / 2);
        if (kind === 0) box(x, y, 0.0354, 0.00064, h * 0.76, 0.00022, 0xf8e4ce);
        if (kind === 3) box(x, y - h * 0.22, 0.0354, w * 0.43, h * 0.21, 0.00022, 0x91af8e);
        if (kind === 2) box(x, y + h * 0.4, 0.0354, w * 0.63, h * 0.055, 0.00022, 0xe5d3a7);
        for (const s of [-1, 1])
          box(x + s * w * 0.16, top + 0.0628, 0.035, 0.0012, 0.003, 0.0014, 0xb8b8b0, 'white', 0, 0, 0, 'alloy');
      },
      1.5,
    );
  });
  // The notice, taped to the chassis below the left valves.
  slip('sbLease', -0.17, top + 0.019, -0.05, 0.05, 0xf2ead6, 0, -0.35);
  box(-0.17, top + 0.04, -0.056, 0.012, 0.004, 0.0004, 0xe9e2c0, 'white', 0, -0.35, 0, 'petal');
  // A brass thimble on the output transformer for water, a wooden thread
  // reel to sit on beside the line.
  pole(-0.236, 0.514, -0.09, 0.0075, 0.017, brass, 'white', 'metal');
  pole(-0.236, 0.5225, -0.09, 0.0062, 0.0004, 0x9fb7c2, 'white', 'dew');
  pole(-0.05, top + 0.01, 0.075, 0.011, 0.02, 0xc9a46c, 'wood');
  const notice = point(-0.17, top + 0.02, -0.05);
  let told = false;
  // Found by a visitor of the tenants' size standing by the line while the
  // amplifier is warm.
  animateParts(
    -0.05,
    top + 0.01,
    0.075,
    () => {
      if (told || lens.height > 0.1 || state.s < 0.6) return;
      if (eye.position.distanceTo(notice) < 0.14) {
        told = true;
        egg(
          'sideb-lease',
          'Thursdays after seven',
          'Stood by the washing drying on the warm amplifier at Side B and read the short lease’s notice.',
        );
      }
    },
    () => box(-0.05, top + 0.0205, 0.075, 0.014, 0.001, 0.014, 0xb8915c, 'wood'),
    0.5,
  );
}
