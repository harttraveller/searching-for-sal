import { loft } from '../assets/profiles.js';
// The customer's end of the deli counter at Hudson Market, the first
// counter a stranger reaches: a roll of butcher paper on its cast-iron
// cutter, the last torn edge still ragged (pull out a length and tear it
// across the teeth); a gallon jar of half-sours, dill and garlic in the
// brine, its lid lifts; Benny's spike of filled orders. The bell and the
// green scale stand further along (deli.js).
// Built in the frame of the deli case's group (shops.js): x along the
// case, +z toward the shop floor, the counter top at 1.483.
import * as T from 'three';
import { add, animateParts, ball, box, group, line, pi, point, pole } from '../render.js';
import { touchBox } from '../touch.js';
import { swing } from '../works.js';
import { cell, slip } from './sheet.js';
import { write } from '../handwriting.js';

const top = 1.483,
  iron = 0x26231f,
  paper = 0xe6d2c4,
  glass = 0xdfe8de,
  clock = () => performance.now() / 1000,
  ease = (s) => s * s * (3 - 2 * s);

// Filled orders on the spike, in Benny's hand. Registered when the module
// loads: the market's sheet is drawn at its first label.
const benny = (c, text, x, y, px, width) => write(c, text, x, y, { who: 'benny', px, width, leading: px * 1.2 });
const spiked = [
  'Ellison 44|2 turkey on rolls|mustard side|pd 9.50',
  'Asha Rao 47|½ lb Genoa, thin|¼ lb provolone|chg',
  'Unit truck|12 egg sand.|3 coffee  pd cash|$41.75',
];
spiked.forEach((t, i) => cell('mkFirstSpike' + i, 0.78, (c, w, h) => benny(c, t, 10, 38, 22, w - 16)));

// ---- The butcher paper ------------------------------------------------------
// The roll on two cast-iron cheeks, the paper running out under the toothed
// bar toward the customer. A length is pulled out flat; torn, it is laid
// aside on the glass and the roll's edge is ragged again.
function butcherPaper() {
  const st = { phase: 0, pull: { from: 0.12, to: 0.12, t0: 0, dur: 0.01 }, torn: { t0: -9 } };
  group(-0.889, top, -0.535, 0, () => {
    for (const s of [-1, 1]) {
      group(s * 0.31, 0, 0, 0, () => {
        box(0, 0.011, 0.02, 0.03, 0.022, 0.3, iron, 'white', 0, 0, 0, 'metal');
        add('pole', 0, 0.12, 0, 0.17, 0.024, 0.17, iron, 'white', 0, 0, pi / 2, 'metal');
        line(0, 0.02, 0.13, 0, 0.12, 0, 0.014, iron, 'pole', 'white', 'metal');
        line(0, 0.02, -0.11, 0, 0.12, 0, 0.014, iron, 'pole', 'white', 'metal');
        ball(s * 0.016, 0.12, 0, 0.03, 0.03, 0.03, 0x8a7a5a, 'white', 'metal');
      });
    }
    // The roll, a little less than full, on its rod.
    add('pole', 0, 0.12, 0, 0.17, 0.58, 0.17, paper, 'white', 0, 0, pi / 2);
    add('pole', 0, 0.12, 0, 0.05, 0.585, 0.05, 0xa58a62, 'white', 0, 0, pi / 2);
    add('pole', 0, 0.12, 0, 0.022, 0.66, 0.022, 0x8a8678, 'white', 0, 0, pi / 2, 'metal');
    // The bed the paper runs over and the toothed bar across it.
    box(0, 0.026, 0.14, 0.6, 0.006, 0.12, iron, 'white', 0, 0, 0, 'metal');
    box(0, 0.03, 0.12, 0.58, 0.0015, 0.17, paper);
    box(0, 0.042, 0.2, 0.62, 0.012, 0.018, iron, 'white', 0, 0, 0, 'metal');
    for (let k = 0; k < 40; k++) box(-0.29 + k * 0.0149, 0.036, 0.211, 0.006, 0.006, 0.006, 0x9a978d, 'white', pi / 4, 0, 0, 'metal');
  });
  // The length out past the teeth: built at its full length, drawn short.
  const edge = (len) => {
    box(0, 0, len / 2, 0.58, 0.0015, len, paper);
    // Its torn end.
    for (let k = 0; k < 24; k++) box(-0.28 + k * 0.0243, 0, len + 0.003 * ((k * 7) % 3), 0.017, 0.0014, 0.017, paper, 'white', pi / 4 + 0.2 * Math.sin(k));
  };
  const at = [-0.889, top + 0.031, -0.535 + 0.215];
  const length = 0.34;
  const tongue = animateParts(
    ...at,
    (m) => {
      const p = st.pull,
        s = Math.min(1, Math.max(0, (clock() - p.t0) / p.dur)),
        k = p.from + (p.to - p.from) * ease(s);
      m.makeScale(1, 1, k);
      return s >= 1;
    },
    () => group(...at, 0, () => edge(length)),
    6,
  );
  // The torn length: from where the tongue was, onto the glass at the left.
  const torn = animateParts(
    ...at,
    (m) => {
      const s = Math.min(1, Math.max(0, (clock() - st.torn.t0) / 0.55));
      if (st.torn.t0 < 0) {
        m.makeScale(1, 1, 0.12);
        return true;
      }
      const e = ease(s);
      m.makeTranslation(-0.5 * e, 0.06 * Math.sin(pi * e), 0.05 * e);
      m.multiply(new T.Matrix4().makeRotationY(0.35 * e));
      return s >= 1;
    },
    () => group(...at, 0, () => edge(length)),
    6,
  );
  const b = new T.Box3();
  group(...at, 0, () => {
    for (const [x, z] of [[-0.3, -0.25], [0.3, length]]) b.expandByPoint(point(x, -0.03, z)).expandByPoint(point(x, 0.12, z));
  });
  touchBox(
    b,
    1.5,
    () => (st.phase ? 'Tear it off' : 'Pull out a length'),
    (audio) => {
      const now = clock();
      if (!st.phase) {
        st.pull = { from: 0.12, to: 1, t0: now, dur: 0.45 };
        audio.hand?.('paper', true);
      } else {
        st.pull = { from: 0.12, to: 0.12, t0: now, dur: 0.01 };
        st.torn.t0 = now;
        torn.asleep = false;
        audio.firstShops?.('tear');
      }
      st.phase = 1 - st.phase;
      tongue.asleep = false;
    },
  );
}

// ---- The jar of half-sours ----------------------------------------------------
function pickles() {
  group(-0.4, top, -0.3, 0.3, () => {
    const r = 0.085,
      h = 0.24;
    // The pickles standing in the brine, and the dill and garlic among them.
    const pickle = loft(
      'halfSour',
      [
        [0, 0],
        [0.003, 0.009],
        [0.013, 0.015],
        [0.04, 0.016, 0.016, 0.002],
        [0.079, 0.015, 0.016, 0.006],
        [0.11, 0.014, 0.015, 0.003],
        [0.134, 0.014, 0.014, -0.004],
        [0.144, 0.008, 0.008, -0.007],
        [0.146, 0, 0, -0.008],
      ],
      14,
    );
    for (let k = 0; k < 13; k++) {
      const a = k * 2.4,
        d = 0.061 * Math.sqrt((k + 0.5) / 13);
      group(d * Math.cos(a), 0.006, d * Math.sin(a), a + 0.25, () => {
        const scale = 0.86 + 0.105 * (k % 5);
        add(pickle, 0, 0, 0, 1, scale, 1, k % 3 ? 0x516224 : 0x79823a);
        for (let j = 0; j < 16; j++) {
          const t = j / 16,
            angle = j * 2.4;
          ball(
            0.014 * Math.cos(angle),
            (0.016 + t * 0.11) * scale,
            0.014 * Math.sin(angle) + 0.005 * Math.sin(t * 4),
            0.004,
            0.005,
            0.004,
            0x81964c,
          );
        }
      });
    }
    for (let k = 0; k < 4; k++)
      line(
        0.02 * Math.cos(k * 1.6),
        0.03,
        0.02 * Math.sin(k * 1.6),
        0.05 * Math.cos(k * 1.6 + 0.4),
        0.19,
        0.05 * Math.sin(k * 1.6 + 0.4),
        0.0018,
        0x5e6a2a,
      );
    for (let k = 0; k < 3; k++)
      ball(
        0.055 * Math.cos(k * 2.1 + 1),
        0.025 + k * 0.05,
        0.055 * Math.sin(k * 2.1 + 1),
        0.016,
        0.014,
        0.016,
        0xece4cc,
      );
    // The brine's top, cloudy, and the glass round it.
    pole(0, 0.2, 0, r - 0.006, 0.002, 0xb7b06a, 'white', 'bottleglass');
    pole(0, h / 2, 0, r, h, glass, 'white', 'bottleglass');
    pole(0, h + 0.004, 0, r - 0.004, 0.008, glass, 'white', 'bottleglass');
    // The tin lid lifts on its hinge of habit: set back crooked.
    swing(
      -r,
      h + 0.008,
      0,
      0.9,
      {
        axis: 'z',
        title: ['Lift the lid', 'Put the lid back'],
        sound: 'none',
        kind: 'lid',
        time: 0.35,
        reach: 1.5,
        then: (open, audio) => audio.firstShops?.('jar', open),
      },
      () => {
        pole(0, h + 0.02, 0, r + 0.004, 0.024, 0xc9c3b0, 'white', 'metal');
      },
    );
  });
}

// ---- The spike ------------------------------------------------------------
function spike() {
  group(-0.08, top, -0.24, -0.2, () => {
    pole(0, 0.006, 0, 0.07, 0.012, iron, 'white', 'metal');
    add(
      loft(
        'ticketSpike',
        [
          [0, 0.009],
          [0.016, 0.006],
          [0.02, 0.0025],
          [0.138, 0.0025],
          [0.165, 0],
        ],
        16,
      ),
      0,
      0.012,
      0,
      1,
      1,
      1,
      0xa39e93,
      'white',
      0,
      0,
      0,
      'metal',
    );
    spiked.forEach((_, i) => {
      group(0.004 * Math.sin(i * 3), 0.03 + i * 0.012, 0, 0.6 * i - 0.4, () =>
        slip('mkFirstSpike' + i, 0, 0, 0, 0.075, 0xfbf6e6, 0, -pi / 2, 0.08 * (i - 1)),
      );
    });
  });
}

export function marketCounter() {
  butcherPaper();
  pickles();
  spike();
}
