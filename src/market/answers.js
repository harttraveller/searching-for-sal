import { eased } from '../edges.js';
import { loft } from '../assets/profiles.js';
// What else a hand goes to at Hudson Market. A loose apple on the Macouns,
// a pear off the Seckels and a sugar pie pumpkin by the window come up in
// the hand and go back. The salamis over the deli rail swing when pushed,
// each on its own string.
// Four of the pantry's small drawers run out: string and the spike, the
// candles kept for when the power goes, the price gun, the cellar key on
// Brannigan's tag.
// World frame, as the rest of the shop is, except where a frame is named.
import * as T from 'three';
import { add, animateParts, ball, box, group, line, pi, pole, ring } from '../render.js';
import { lightSwitch, mover, slide, worked } from '../works.js';
import { doorMat } from '../sideb/answers.js';
import { touch } from '../touch.js';
import { brass, iron } from '../block.js';
import { cell, slip } from './sheet.js';
import { write } from '../handwriting.js';

const now = () => performance.now() / 1000;

// ---- Brannigan's tag on the cellar key -----------------------------------
cell('mkAnsKey', 1.7, (c, w, h) => {
  c.lineWidth = 2;
  c.beginPath();
  c.arc(18, h / 2, 7, 0, 2 * pi);
  c.stroke();
  write(c, '46 cellar - spare|stays in the shop|Brannigan', 34, h * 0.3, { who: 'w. brannigan superintendent', px: 30, width: w - 40, leading: 34 });
});
// ---- The price gun's last label, on the backing -----------------------------
cell('mkAnsPrice', 2.4, (c, w, h) => {
  c.font = 'bold 54px Arial';
  c.textAlign = 'center';
  c.fillText('1.89', w / 2, 58, w);
  c.font = '22px Arial';
  c.fillText('HUDSON MKT', w / 2, h - 14);
});

// ---- Produce: one loose on each crate ------------------------------------
// The crates stand inside the window at x -5.11 (shops.js market()).
function held(x, y, z, title, build, extra = {}) {
  // Lifted to the hand, a little toward the shop, and turned to be seen.
  return mover(
    x,
    y,
    z,
    (m, s) => m.makeRotationY(1.9 * s).setPosition(-0.34 * s, 0.86 * s, 0.05 * s),
    {
      title,
      sound: 'none',
      kind: 'thing',
      reach: 1.7,
      time: extra.time ?? 0.55,
      then: (up, audio) => audio.westAnswers?.(extra.sound ?? 'fruit', up ? 1 : 0),
    },
    build,
  );
}
function produce() {
  // A Macoun, dark red with its leaf, on the heap.
  held(-5.02, 0.345, 2.18, ['Take an apple', 'Put the apple back'], () => {
    ball(-5.02, 0.345, 2.18, 0.084, 0.078, 0.083, 0xa8231a);
    ball(-5.005, 0.352, 2.2, 0.06, 0.05, 0.06, 0xc8402a);
    line(-5.02, 0.38, 2.18, -5.012, 0.402, 2.182, 0.003, 0x4a3a1c);
    add('ball', -5.0, 0.398, 2.18, 0.04, 0.006, 0.017, 0x385826, 'white', 0, 0.5, 0.3);
  });
  // A Seckel pear, small and russet, lying on its side.
  held(-5.2, 0.335, 1.24, ['Take a pear', 'Put the pear back'], () => {
    const pear = loft('seckel', [
      [-0.034, 0],
      [-0.031, 0.019],
      [-0.022, 0.03],
      [-0.005, 0.035],
      [0.009, 0.034],
      [0.028, 0.024, 0.024, 0.002],
      [0.049, 0.017, 0.017, 0.003],
      [0.061, 0.012],
      [0.064, 0],
    ]);
    add(pear, -5.2, 0.335, 1.24, 1, 1, 1, 0x9c8538, 'white', 0, 0, -1.49);
    line(-5.137, 0.34, 1.24, -5.112, 0.345, 1.244, 0.003, 0x4a3a1c);
  });
  // A sugar pie pumpkin on the top of its two, ribbed, its stem cut.
  held(
    -4.98,
    0.43,
    0.3,
    ['Lift the pumpkin', 'Set the pumpkin down'],
    () => {
      for (let j = 0; j < 9; j++)
        ball(
          -4.98 + 0.06 * Math.cos(j * 0.698),
          0.43,
          0.3 + 0.06 * Math.sin(j * 0.698),
          0.085,
          0.15,
          0.085,
          j % 2 ? 0xe2701a : 0xd8661a,
        );
      ball(-4.98, 0.43, 0.3, 0.156, 0.136, 0.156, 0xd8661a);
      pole(-4.98, 0.493, 0.3, 0.019, 0.017, 0x71682c);
      line(-4.98, 0.5, 0.3, -4.99, 0.545, 0.305, 0.012, 0x5d5428);
    },
    { sound: 'pumpkin', time: 0.7 },
  );
}

// ---- The salamis over the deli rail ---------------------------------------
// Called from delicatessen() in groceries.js, in the deli case's frame:
// x along the case, +z toward the shop floor. Each hangs by its string
// from (x, y, z) and is built by 'build' as it was before.
const hang = { push: -9, calm: -9, list: [] },
  twist = new T.Matrix4();
export function hung(x, y, z, j, build) {
  const lag = 0.11 * j + 0.07 * Math.sin(j * 2.3),
    w = 4.6 + 0.35 * Math.sin(j * 1.7),
    sway = (t) => {
      const since = t - hang.push - lag;
      if (since < 0) return 0;
      const fade = hang.calm > hang.push ? Math.exp(-7 * (t - hang.calm)) : 1;
      return 0.2 * Math.exp(-0.45 * since) * fade * Math.sin(w * since);
    };
  const part = animateParts(
    x,
    y,
    z,
    (m) => {
      const a = sway(now());
      m.makeRotationX(a).multiply(twist.makeRotationZ(0.3 * a * Math.sin(j)));
      if (Math.abs(a) < 0.002 && now() - hang.push > 2) return true;
    },
    build,
    9,
  );
  hang.list.push(part);
  if (j === 4)
    touch(
      x,
      y - 0.38,
      z,
      0.55,
      2.5,
      () => (now() - hang.push < 6 && hang.calm < hang.push ? 'Steady the salamis' : 'Set the salamis swinging'),
      (audio) => {
        const t = now();
        if (t - hang.push < 6 && hang.calm < hang.push) {
          hang.calm = t;
          audio.westAnswers?.('steady');
        } else {
          hang.push = t;
          audio.westAnswers?.('salami');
        }
        for (const p of hang.list) p.asleep = false;
        worked.listen?.('thing', { kind: 'salami' });
      },
    );
}

// ---- Four of the pantry drawers -------------------------------------------
// In the frame of the pantry's group in shops.js: x across the pantry, +z
// toward the shop floor. The fronts are at z 0.018, 0.24 by 0.342; the
// columns either side are 0.46 deep, so a drawer runs 0.28 out of 0.32.
const insides = {
  // Butcher's string and the paid spike, laid in.
  '-1.44,1': () => {
    add('ball', 0, -0.06, -0.08, 0.11, 0.09, 0.11, 0xe9dfc8, 'white', 0, 0, pi / 2);
    for (let k = 0; k < 7; k++) ring(0, -0.06, -0.08, 0.05 - 0.003 * (k % 3), 0.003, 0xd8ccb0, 0, k * 0.45);
    line(0.03, -0.03, -0.08, 0.08, -0.09, -0.02, 0.0012, 0xe9dfc8);
    group(-0.05, -0.1, -0.2, 0, () => {
      pole(0, 0.005, 0, 0.03, 0.01, iron);
      pole(0, 0.07, 0, 0.002, 0.13, 0xb9bcbd, 'white', 'metal');
      for (let k = 0; k < 9; k++) add('plane', 0, 0.02 + k * 0.006, 0, 0.07, 0.09, 1, 0xf3ecd8, 'white', -pi / 2, k * 0.7, 0);
    });
  },
  // For when the power goes: candles, a box of kitchen matches, a torch.
  '1.44,1': () => {
    for (let k = 0; k < 4; k++) add('pole', -0.06 + k * 0.022, -0.1, -0.12, 0.02, 0.2, 0.02, 0xf2ecd9, 'white', pi / 2, 0.05 * k, 0);
    box(0.05, -0.098, -0.05, 0.06, 0.02, 0.11, 0xc8332a, 'white', 0.2);
    box(0.05, -0.087, -0.05, 0.045, 0.002, 0.08, 0xe8d23a, 'white', 0.2);
    add('pole', 0.05, -0.095, -0.2, 0.035, 0.16, 0.035, 0x2a2b2d, 'white', pi / 2, 0, 0, 'metal');
    add('pole', 0.05, -0.095, -0.12, 0.045, 0.02, 0.045, 0xb9bcbd, 'white', pi / 2, 0, 0, 'metal');
  },
  // The price gun, its roll nearly done, and a strip of its labels.
  '-1.44,2': () => {
    group(0, -0.09, -0.14, 0.4, () => {
      box(0, 0.02, 0, 0.05, 0.05, 0.16, 0x5c6066);
      box(0, -0.02, 0.05, 0.035, 0.07, 0.035, 0x3a3d40, 'white', 0, -0.4);
      add('pole', 0, 0.025, -0.06, 0.06, 0.03, 0.06, 0xf08a2a, 'white', 0, 0, pi / 2);
    });
    group(0.03, -0.112, -0.03, -0.2, () => slip('mkAnsPrice', 0, 0, 0, 0.07, 0xf6c34a, 0, -pi / 2, 0, 1.06));
  },
  // The spare cellar key on its tag, and a tin of cough drops.
  '1.44,2': () => {
    group(-0.02, -0.11, -0.08, 0.5, () => {
      ring(-0.045, 0.002, 0, 0.012, 0.002, brass, pi / 2, 0, 'metal');
      box(-0.075, 0.002, 0, 0.05, 0.003, 0.012, brass, 'white', 0, 0, 0, 'metal');
      slip('mkAnsKey', 0.01, 0.003, 0, 0.09, 0xd8c49a, 0, -pi / 2, 0, 1.06);
    });
    box(0.06, -0.103, -0.2, 0.07, 0.016, 0.05, 0x8a2a2a, 'white', 0, 0, 0, 'metal');
  },
};
export function pantryDrawer(x, k) {
  const inside = insides[x + ',' + k];
  if (!inside) return false;
  const y = 0.48 + k * 0.385;
  slide(
    x,
    y,
    0.018,
    [0, 0, 0.28],
    {
      title: ['Open the drawer', 'Close the drawer'],
      sound: 'drawer',
      kind: 'drawer',
      time: 0.38,
      reach: 1.5,
    },
    () =>
      group(x, y, 0, 0, () => {
        eased(0, 0, 0.018, 0.24, 0.342, 0.055, 0xb58250, 0, 0, 0, 'lit', 'wood');
        add('round', 0, 0, 0.046, 0.071, 0.007, 0.071, 0x66371c, 'white', pi / 2);
        ball(0, 0, 0.062, 0.045, 0.046, 0.058, brass);
        // The drawer behind its front, in the column until it runs out.
        box(0, -0.125, -0.15, 0.21, 0.012, 0.3, 0x9a6a3e, 'wood');
        for (const s of [-1, 1]) box(s * 0.1, -0.06, -0.15, 0.01, 0.14, 0.3, 0x9a6a3e, 'wood');
        box(0, -0.06, -0.295, 0.21, 0.14, 0.01, 0x9a6a3e, 'wood');
        inside();
      }),
  );
  return true;
}

// ---- At the door ----------------------------------------------------------
// The mat inside the door, and under it a twist tie, a seltzer cap and the
// grit off Hudson Street; the switch on the back of the south jamb.
function door() {
  doorMat(-4.44, 4.58, pi / 2, () => {
    line(-0.2, 0.0006, 0.05, -0.12, 0.0006, 0.09, 0.0015, 0x3c7a3c, 'pole', 'white', 'petal');
    add('round', 0.16, 0.0008, -0.04, 0.03, 0.0012, 0.03, 0x2f5a8e, 'white', 0, 0.4, 0, 'petal');
    for (let k = 0; k < 9; k++) add('pebble', -0.35 + k * 0.085, 0.0006, 0.24 + 0.012 * Math.sin(k * 2.1), 0.012, 0.001, 0.008, 0x6a5a48, 'white', 0, k, 0, 'petal');
  });
  lightSwitch(-4.105, 1.25, 3.705, -pi / 2);
}
export function marketAnswers() {
  produce();
  door();
}
