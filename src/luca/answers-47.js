// Luca's, 47 Hudson: the table things a hand tries first. The three
// shakers on every table (oregano, red pepper, grated cheese) are picked up,
// turned over and shaken over the cloth; the napkin box gives up a napkin;
// the menus by the street door are drawn out of their box; the mat inside
// the door lifts. Built in the frames named at each function.
import * as T from 'three';
import { box, pole, group, pi } from '../render.js';
import { doormat, turning, menuBox } from '../doorways.js';
import { touch } from '../touch.js';
import { slide } from '../works.js';
import { cell, slip } from './sheet.js';

// The takeout menu, printed by the job printer on Varick Street.
cell('lcMenu', 0.64, (c, w, h) => {
  c.fillStyle = '#fff';
  const row = (t, y, px, font = 'Georgia', align = 'center') => {
    c.font = px + 'px ' + font;
    c.textAlign = align;
    c.fillText(t, align === 'center' ? w / 2 : 14, y, w - 24);
  };
  row('LUCA’S PIZZA', 34, 26, 'bold Georgia');
  row('47 HUDSON STREET  ·  CHelsea 2-0147', 54, 11);
  c.fillRect(14, 62, w - 28, 2);
  const items = [
    ['Plain pie, 18 in.', '24.00'],
    ['Slice', '3.50'],
    ['Grandma, the tray', '32.00'],
    ['Sicilian square', '4.25'],
    ['Each topping, pie', '4.00'],
    ['Garlic knots (6)', '5.00'],
    ['Calzone, ricotta', '12.50'],
    ['Soda, can', '2.00'],
  ];
  items.forEach(([a, b], k) => {
    row(a, 88 + k * 20, 13, 'Georgia', 'left');
    c.textAlign = 'right';
    c.fillText(b, w - 14, 88 + k * 20);
  });
  c.fillRect(14, 252, w - 28, 1);
  row('We deliver Perry to Charles, Greenwich to West', 270, 10);
  row('Open 11 to 11  ·  Closed Mondays', 285, 10);
});

const { sin, min } = Math;

// One shaker, in the condiment group's frame, standing at (x, 0, z) with
// its middle at y 0.064. 'build' draws it at rest.
const what = ['Shake out some oregano', 'Shake out some red pepper', 'Shake out some cheese'];
export function shaker(x, z, i, build) {
  const T0 = 1.7,
    tilt = new T.Matrix4();
  const st = turning(
    x,
    0.064,
    z,
    (m, e) => {
      if (!(e < T0)) {
        m.identity();
        return true;
      }
      // Up and over toward the middle of the table, four shakes, back down.
      const up = min(1, e / 0.25, (T0 - e) / 0.25),
        shake = e > 0.3 && e < T0 - 0.35 ? 0.025 * sin((e - 0.3) * 22) : 0;
      m.makeTranslation(0, 0.12 * up + shake, 0.06 * up).multiply(tilt.makeRotationX(2.4 * up));
      return false;
    },
    build,
    5,
  );
  touch(x, 0.07, z, 0.05, 1.6, () => (st.busy(T0) ? 'Shake it again' : what[i]), (audio) => {
    if (!st.busy(T0 - 0.3)) st.start();
    audio.answers?.('beads', 4);
  });
}

// The napkin box (condiment k 1): a napkin drawn up out of its slot. In the
// condiment group's frame; the slot faces +z rotated by 'yaw' about y.
export function napkin(x, y, z, yaw) {
  const st = turning(
    x,
    y,
    z,
    (m, e) => {
      const u = !(e < 4) ? 0 : min(1, e / 0.3, (4 - e) / 0.4);
      m.makeTranslation(0, 0.05 * u, 0);
      return !(e < 4);
    },
    () => group(x, y, z, yaw, () => {
      group(0, 0, 0.004, 0, () => {
        box(0, 0, 0, 0.1, 0.049, 0.0016, 0xfbf6ea);
        box(-0.003, 0.001, 0.0009, 0.094, 0.047, 0.0004, 0xfffdf2);
        // Folded lip and lightly pressed borders stay on the moving sheet.
        box(0, 0.0244, 0, 0.1, 0.0012, 0.002, 0xe5d7bd);
        for (const h of [0.016, 0.019]) box(-0.003, h, 0.0012, 0.092, 0.00065, 0.00025, 0xe7d7bf);
      }, 1, -0.1);
    }),
    5,
  );
  touch(x, y + 0.02, z, 0.06, 1.6, () => (st.busy(3.6) ? 'Tuck the napkin back' : 'Pull out a napkin'), (audio) => {
    if (st.busy(3.6)) st.t0 = performance.now() / 1000 - 3.6;
    else st.start();
    audio.answers?.('paper');
  });
}

// A slice lifted off a pie on its tray and put back, in the pie's frame:
// 'a' the slice's turn about the middle of the pie.
export function liftSlice(a, build) {
  slide(
    0,
    0,
    0,
    [0.045 * Math.sin(a), 0.075, 0.045 * Math.cos(a)],
    {
      title: ['Lift a slice', 'Put the slice back'],
      sound: 'none',
      kind: 'slice',
      time: 0.5,
      reach: 1.7,
      then: (up, audio) => audio.answers?.('paper'),
    },
    build,
  );
}

// Inside the street door (door at x 0.3, 1.75 m wide), in the shop's frame.
// Under the mat: a book of matches from the shop and a quarter.
export function lucaDoor() {
  // A menu stand on the hinge side of the door: a post, a slant box of
  // menus, one drawn out on a touch.
  group(1.45, 0, -0.85, pi - 0.45, () => {
    pole(0, 0.012, 0, 0.16, 0.024, 0x2a1a12);
    pole(0, 0.45, 0, 0.022, 0.88, 0x2a1a12);
    group(0, 0.9, 0, 0, () => {
      menuBox(
        () => {
          box(0, 0.06, -0.012, 0.25, 0.14, 0.012, 0x5a2a1a, 'wood');
          box(0, 0.035, 0.012, 0.25, 0.07, 0.01, 0x5a2a1a, 'wood');
          for (const s of [-1, 1]) box(s * 0.12, 0.05, 0, 0.012, 0.1, 0.03, 0x5a2a1a, 'wood');
          box(0, 0.172, -0.002, 0.215, 0.333, 0.006, 0xe8d8b6);
          for (const y of [0.012, 0.064]) box(0, y, 0.0175, 0.244, 0.002, 0.001, 0xd8ae5c);
          box(0, 0.002, 0, 0.25, 0.006, 0.036, 0x3a1a10, 'wood');
        },
        () => slip('lcMenu', 0, 0.174, 0.002, 0.2, 0xf3ead6),
      );
    });
  });
  doormat(0.3, -1.05, 1.1, 0.55, () => {
    group(0.05, 0.003, -1.15, 0.5, () => {
      box(0, 0, 0, 0.04, 0.004, 0.022, 0x983024);
      box(-0.012, 0.0025, 0, 0.014, 0.001, 0.02, 0xefe1b6);
    });
    box(0.52, 0.002, -0.95, 0.024, 0.002, 0.024, 0xb8b6ae, 'white', 0, 0, 0, 'metal');
  });
}

// Picked up off the staff table and set down again (luca/room.js frame):
// the espresso, the house red, the Courier.
export function lift(title, kind, build, d = [0, 0.07, 0.02], sound = 'glass') {
  slide(0, 0, 0, d, { title, sound, kind, time: 0.45, reach: 1.8 }, build);
}

// A thing hung on a hook, set swinging by a hand: pivot at the hook,
// rocking about x (along the wall), dying away over a few seconds.
export function sway(x, y, z, at, r, titles, amp, build, sound) {
  const st = turning(
    x,
    y,
    z,
    (m, e) => {
      m.makeRotationX(e < 5 ? amp * Math.exp(-0.8 * e) * Math.sin(5 * e) : 0);
      return !(e < 5.2);
    },
    build,
    4,
  );
  touch(...at, r, 1.9, () => (st.busy(4) ? titles[1] : titles[0]), (audio) => {
    st.start();
    audio.answers?.(sound);
  });
}
