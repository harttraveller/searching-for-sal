import { eased } from '../edges.js';
import { loft } from '../assets/profiles.js';
// Benny's side of the deli counter at Hudson Market, with Benny stepped
// away: the slicer with the ham still on its carriage, the roll for the
// cab order opened and waiting on the Swiss that came short, the phone
// order on the pad. The slicer runs. The scale weighs the ham and prints
// its ticket. The bell on the case rings; take a number and ring twice,
// and the counter moves on to it.
// Built in the frame of the deli case's group in shops.js: x along the
// case, +z toward the shop floor, the counter top at 1.483.
import { add, animateParts, ball, box, group, line, pi, point, pole, ring } from '../render.js';
import { touch } from '../touch.js';
import { paper, print } from '../printshop.js';
import { egg } from '../eggs/kit.js';
import { brass, cream, iron, green } from '../block.js';
import { slip } from './sheet.js';
import './words.js';

const top = 1.483,
  enamel = 0x9b2a1f,
  steel = 0xb9bcbd,
  ham = 0xd98f8a,
  now = () => performance.now() / 1000,
  where = (x, y, z) => {
    const p = point(x, y, z);
    return [p.x, p.y, p.z];
  };

// ---- The slicer --------------------------------------------------------
// A gravity-feed flywheel slicer in red enamel, the blade's face along the
// case, the carriage on Benny's side of it with the ham still on.
function slicer() {
  const run = { on: false, speed: 0, angle: 0, travel: 0, last: now() },
    at = [-0.3, top, -0.66];
  group(at[0], at[1], at[2], 0, () => {
    const sound = where(0, 0.2, 0);
    box(0, 0.045, 0, 0.46, 0.09, 0.38, enamel);
    for (const x of [-0.2, 0.2]) for (const z of [-0.16, 0.16]) pole(x, -0.001, z, 0.018, 0.012, iron);
    box(0.03, 0.15, 0.12, 0.12, 0.13, 0.08, enamel);
    // The motor behind the blade and its badge.
    add('pole', 0.03, 0.235, 0.17, 0.15, 0.09, 0.15, enamel, 'white', pi / 2);
    add('pole', 0.03, 0.235, 0.217, 0.07, 0.006, 0.07, brass, 'white', pi / 2, 0, 0, 'metal');
    // The guard round the edge, the gauge plate beside it, the knob that
    // sets the thickness, the sharpener on top.
    ring(0.03, 0.235, 0.085, 0.158, 0.012, steel, 0, 0, 'metal');
    box(-0.155, 0.17, 0.05, 0.1, 0.17, 0.012, steel, 'white', 0, 0, 0, 'metal');
    add('pole', -0.25, 0.1, 0.02, 0.07, 0.04, 0.07, 0x1a1715, 'white', 0, 0, pi / 2);
    pole(0.03, 0.4, 0.08, 0.022, 0.03, steel, 'white', 'metal');
    ball(0.03, 0.42, 0.08, 0.03, 0.022, 0.03, 0x1a1715);
    // The receiving plate behind the blade: what has been cut so far.
    box(0.05, 0.095, 0.15, 0.24, 0.006, 0.08, steel, 'white', 0, 0, 0, 'metal');
    for (let k = 0; k < 7; k++)
      add(
        'ball',
        0.05 + 0.006 * Math.sin(k * 2.1),
        0.1 + k * 0.0022,
        0.15 + 0.004 * Math.cos(k * 1.3),
        0.1,
        0.0026,
        0.07,
        k % 3 ? ham : 0xe3a29b,
        'white',
        0,
        k * 0.4,
        0,
      );
    // The blade spins; a notch from the sharpener and three hub bolts let
    // the eye see it turn.
    const blade = animateParts(
      0.03,
      0.235,
      0.085,
      (m) => {
        const t = now(),
          dt = Math.min(0.05, t - run.last);
        run.last = t;
        run.speed += ((run.on ? 1 : 0) - run.speed) * Math.min(1, dt * (run.on ? 1.6 : 0.7));
        run.angle -= dt * run.speed * 15;
        run.travel += dt * run.speed * 4.4;
        m.makeRotationZ(run.angle);
        if (!run.on && run.speed < 0.003) {
          run.speed = 0;
          return true;
        }
      },
      () => {
        add('pole', 0.03, 0.235, 0.085, 0.29, 0.004, 0.29, steel, 'white', pi / 2, 0, 0, 'metal');
        add('pole', 0.03, 0.235, 0.08, 0.08, 0.008, 0.08, 0xd9dcdc, 'white', pi / 2, 0, 0, 'metal');
        for (let k = 0; k < 3; k++) {
          const a = (k * 2 * pi) / 3;
          ball(0.03 + 0.024 * Math.cos(a), 0.235 + 0.024 * Math.sin(a), 0.075, 0.009, 0.009, 0.006, iron);
        }
        box(0.03, 0.235 + 0.115, 0.082, 0.006, 0.02, 0.002, 0x6b6e70);
      },
      9,
    );
    // The carriage runs back and forth with the blade, the ham on it.
    const carriage = animateParts(
      0,
      0,
      0,
      (m) => {
        m.makeTranslation(0.11 * Math.sin(run.travel), 0, 0);
        if (!run.on && run.speed === 0) return true;
      },
      () => {
        box(0, 0.105, -0.06, 0.24, 0.012, 0.17, steel, 'white', 0, 0, 0, 'metal');
        box(-0.115, 0.14, -0.06, 0.012, 0.06, 0.17, steel, 'white', 0, 0, 0, 'metal');
        add('pole', -0.01, 0.17, -0.06, 0.12, 0.15, 0.12, ham, 'white', pi / 2);
        add('pole', -0.01, 0.17, 0.016, 0.118, 0.002, 0.118, 0xf0b3ad, 'white', pi / 2);
        add('pole', -0.01, 0.17, -0.137, 0.11, 0.004, 0.11, 0xb0634d, 'white', pi / 2);
        // The pusher arm with its prongs, and its black handle.
        add('round', -0.01, 0.17, -0.148, 0.104, 0.012, 0.104, steel, 'white', pi / 2, 0, 0, 'metal');
        for (let j = 0; j < 7; j++) {
          const a = (j * 2 * pi) / 7;
          add(
            'pole',
            -0.01 + 0.035 * Math.sin(a),
            0.17 + 0.035 * Math.cos(a),
            -0.14,
            0.006,
            0.014,
            0.006,
            steel,
            'white',
            pi / 2,
          );
        }
        line(-0.092, 0.12, -0.143, -0.092, 0.17, -0.159, 0.009, steel);
        line(-0.092, 0.17, -0.159, -0.01, 0.17, -0.159, 0.009, steel);
        line(-0.01, 0.17, -0.157, -0.01, 0.33, -0.2, 0.008, steel, 'pole', 'white', 'metal');
        add('ball', -0.01, 0.34, -0.205, 0.05, 0.035, 0.035, 0x1a1715);
      },
      9,
    );
    touch(
      0,
      0.2,
      -0.05,
      0.2,
      1.6,
      () => (run.on ? 'Stop the slicer' : 'Start the slicer'),
      (a) => {
        run.on = !run.on;
        run.last = now();
        blade.asleep = carriage.asleep = false;
        a.market?.('slicer', run.on, sound);
        a.market?.('switch', run.on);
      },
    );
  });
}

// ---- The half-made order -----------------------------------------------
// Ham & Swiss on a roll for the cab, pick up 4:30: the ham is on, the
// Swiss is not. The phone order beside it, taken at 4:52.
function waiting() {
  group(0.12, top, -0.72, 0.2, () => {
    box(0, 0.001, 0, 0.32, 0.002, 0.3, 0xf2ead8, 'white', 0, 0, 0, 'petal');
    for (const [x, open] of [
      [-0.065, 0],
      [0.075, 1],
    ]) {
      const roll = loft('deliRoll', [
        [0, 0],
        [0.003, 0.033],
        [0.011, 0.05],
        [0.021, 0.056],
        [0.03, 0.054],
        [0.031, 0],
      ]);
      add(roll, x, 0.002, 0, 1, 1, 0.95, 0xc98a45);
      pole(x, 0.033, 0, 0.049, 0.001, 0xf3d6a3);
      if (!open)
        for (let k = 0; k < 5; k++) {
          const a = (k * 2 * pi) / 5;
          group(x, 0.035 + k * 0.002, 0, a, () => {
            add('ball', 0.018, 0.002, 0, 0.081, 0.005, 0.067, ham, 'white', 0.12);
            add('ball', 0.015, 0.008, 0.017, 0.08, 0.006, 0.031, k % 2 ? 0xe3a29b : ham, 'white', -0.26);
          });
        }
    }
    // Mustard on the open half, the knife left across the paper.
    add('ball', 0.075, 0.033, 0.005, 0.07, 0.003, 0.05, 0xcf9e1f, 'white', 0, 0.3, 0);
    line(-0.13, 0.004, 0.11, 0.06, 0.004, 0.12, 0.006, steel, 'pole', 'white', 'metal');
    line(0.06, 0.005, 0.12, 0.14, 0.006, 0.125, 0.009, 0x2b1d16);
  });
  group(-1.02, top, -0.79, -0.15, () => {
    slip('mkPad', 0, 0.002, 0, 0.1, 0xfffcf1, 0, -pi / 2, 0);
    line(0.07, 0.004, -0.05, 0.075, 0.004, 0.06, 0.0035, 0xd8a13a);
  });
}

// ---- The scale ---------------------------------------------------------
// The green dial scale, three pounds by fifteenths. The ham, wrapped, goes
// on the pan, the needle swings to it and the ticket comes out of the base.
function scale() {
  const st = { on: false, s: 0, last: now(), angle: 0.923, vel: 0 },
    zero = 0.923,
    full = zero + 8.1 * 0.098;
  group(1.219, top, -0.421, 0, () => {
    eased(0, 0.043, 0, 0.422, 0.084, 0.368, green);
    eased(0, 0.104, 0, 0.19, 0.052, 0.188, green);
    box(0.1, 0.052, 0.184, 0.091, 0.006, 0.005, 0x171a17);
    ring(0, 0.246, 0.142, 0.147, 0.008, brass);
    add('round', 0, 0.246, 0, 0.316, 0.252, 0.316, green, 'white', pi / 2);
    add('round', 0, 0.246, 0.131, 0.289, 0.027, 0.289, cream, 'white', pi / 2);
    for (let n = 0; n < 46; n++) {
      const a = 0.923 + n * 0.098;
      box(
        0.123 * Math.sin(a),
        0.246 - 0.123 * Math.cos(a),
        0.149,
        0.003,
        n % 5 ? 0.014 : 0.039,
        0.005,
        iron,
        'white',
        0,
        0,
        a,
      );
    }
    ball(0, 0.246, 0.154, 0.018, 0.018, 0.016, brass);
    pole(0, 0.409, 0, 0.035, 0.093, brass);
    const pan = loft(
      'scalePan',
      [
        [0, 0],
        [0, 0.053],
        [0.011, 0.118],
        [0.052, 0.211],
        [0.071, 0.22],
        [0.071, 0.213],
        [0.055, 0.205],
        [0.017, 0.115],
        [0.009, 0.053],
        [0.009, 0],
      ],
      48,
    );
    add(pan, 0, 0.444, 0, 1, 1, 1, steel, 'white', 0, 0, 0, 'metal');
    ring(0, 0.515, 0, 0.22, 0.008, brass, pi / 2);
    const sound = where(0, 0.3, 0);
    const tick = () => {
      const t = now(),
        dt = Math.min(0.05, t - st.last);
      st.last = t;
      st.s = st.on ? Math.min(1, st.s + dt / 0.55) : Math.max(0, st.s - dt / 0.4);
      const goal = st.s >= 1 ? full : zero;
      st.vel += ((goal - st.angle) * 60 - st.vel * 5.5) * dt;
      st.angle += st.vel * dt;
      return dt;
    };
    const still = () =>
      (st.s === 0 || st.s === 1) && Math.abs(st.vel) < 2e-3 && Math.abs(st.angle - (st.s ? full : zero)) < 2e-3;
    // The parcel, from beside the scale up onto the pan.
    const from = [-0.37, 0.018, -0.33],
      to = [0, 0.477, 0];
    const parcel = animateParts(
      from[0],
      from[1],
      from[2],
      (m) => {
        tick();
        const e = st.s * st.s * (3 - 2 * st.s);
        m.makeTranslation(
          (to[0] - from[0]) * e,
          (to[1] - from[1]) * e + 0.12 * Math.sin(pi * e),
          (to[2] - from[2]) * e,
        );
        if (still()) return true;
      },
      () => {
        eased(...from, 0.15, 0.032, 0.11, 0xf4ecda, 0, 0, 0, 'lit', 'white', 0.22);
        for (const s of [-1, 1]) {
          box(from[0] + s * 0.075, from[1], from[2], 0.002, 0.032, 0.012, 0xc73921);
          box(from[0], from[1], from[2] + s * 0.055, 0.012, 0.032, 0.002, 0xc73921);
        }
        box(from[0], from[1] + 0.0165, from[2], 0.012, 0.002, 0.11, 0xc73921);
        box(from[0], from[1] + 0.017, from[2], 0.152, 0.003, 0.012, 0xc73921);
        box(from[0] - 0.02, from[1] + 0.0175, from[2], 0.05, 0.002, 0.03, 0xe7d9b9);
      },
      9,
    );
    const needle = animateParts(
      0,
      0.246,
      0.153,
      (m) => {
        m.makeRotationZ(pi + st.angle);
        if (still()) return true;
      },
      () => {
        line(0, 0.236, 0.153, 0, 0.352, 0.153, 0.0035, 0xb3271d);
      },
      9,
    );
    const ticket = animateParts(
      0,
      0,
      0,
      (m) => {
        const out = st.on ? Math.max(0, Math.min(1, (st.s - 0.75) * 4)) : 0;
        m.makeTranslation(0, -0.004 * out, 0.1 * out);
        if (still()) return true;
      },
      () => group(0.1, 0.045, 0.12, 0, () => slip('mkTicket', 0, 0, 0, 0.075, 0xfffdf6, 0, -0.25, 0)),
      9,
    );
    touch(
      0,
      0.46,
      0,
      0.26,
      1.6,
      () => (st.on ? 'Take the ham off the scale' : 'Weigh the ham'),
      (a) => {
        st.on = !st.on;
        st.last = now();
        parcel.asleep = needle.asleep = ticket.asleep = false;
        a.market?.('scale', st.on, sound);
      },
    );
  });
}

// ---- The bell and the numbers ------------------------------------------
function bell() {
  const st = { taken: false, served: false, rings: [], press: 0, tab: 0, flip: 0, last: now() };
  // The display's other number, kept out of sight in its box until 43 is
  // served (the 42 is drawn by delicatessen() in groceries.js).
  const shown = animateParts(
    0,
    0,
    0,
    (m) => {
      const t = now(),
        dt = Math.min(0.05, t - st.last);
      st.last = t;
      st.flip = st.served ? Math.min(1, st.flip + dt / 0.2) : 0;
      m.makeTranslation(0, 0, 0.062 * st.flip);
      if (st.flip >= 1) return true;
    },
    () => {
      const next = paper('nowServing43', 'NOW SERVING|43', 0.465, 0.219, '#331916', '#ff7140', 'Courier');
      print(0.261, 2.68, -0.162, 0.465, 0.219, next, 0, 0, 0, 'display');
    },
    9,
  );
  // The take-a-number roll: 43 comes away and 44 is behind it.
  group(-1.303, top, -0.147, -0.221, () => {
    print(0, 0.212, 0.1685, 0.076, 0.079, paper('deli44', '44', 0.076, 0.079, '#ffecca', '#a01f14', 'Arial'), 0, -0.735);
  });
  // The tab that comes away is the one drawn in groceries.js; it is
  // covered by a copy here that moves, so nothing there need change.
  const tab = animateParts(
    -1.303,
    top,
    -0.147,
    (m) => {
      st.tab = st.taken ? Math.min(1, st.tab + 0.06) : 0;
      m.makeTranslation(-0.09 * st.tab * Math.sin(-0.221), 0.03 * st.tab, -0.09 * st.tab * Math.cos(-0.221));
      if (st.tab >= 1) return true;
    },
    () =>
      group(-1.303, top, -0.147, -0.221, () =>
        print(0, 0.212, 0.1725, 0.076, 0.079, paper('deli43', '43', 0.076, 0.079, '#ffecca', '#a01f14', 'Arial'), 0, -0.735),
      ),
    9,
  );
  group(-1.303, top, -0.147, -0.221, () =>
    touch(0, 0.22, 0.16, 0.08, 1.4, 'Take a number', (a) => {
      st.taken = true;
      tab.asleep = false;
      a.market?.('tab');
    }, () => !st.taken),
  );
  // A brass push bell on the glass, for Benny.
  group(0.55, top, -0.13, 0, () => {
    pole(0, 0.01, 0, 0.05, 0.02, 0x1d1a17);
    ball(0, 0.02, 0, 0.085, 0.07, 0.085, brass, 'white', 'metal');
    const plunger = animateParts(
      0,
      0,
      0,
      (m) => {
        const d = now() - st.press;
        m.makeTranslation(0, d < 0.12 ? -0.006 : 0, 0);
        if (d >= 0.12) return true;
      },
      () => {
        pole(0, 0.058, 0, 0.004, 0.012, brass, 'white', 'metal');
        ball(0, 0.066, 0, 0.016, 0.01, 0.016, 0x1d1a17);
      },
      9,
    );
    touch(0, 0.04, 0, 0.07, 1.4, 'Ring the bell', (a) => {
      const t = now();
      st.press = t;
      plunger.asleep = false;
      a.market?.('bell');
      st.rings = [...st.rings.filter((r) => t - r < 1.6), t];
      if (st.taken && !st.served && st.rings.length >= 2) {
        st.served = true;
        setTimeout(() => {
          shown.asleep = false;
          a.market?.('serve');
          egg('twice-for-benny', 'Ring twice for Benny', 'Took number 43 at the deli counter, rang twice, and was served.');
        }, 1100);
      }
    });
  });
}

export function deliWorks() {
  slicer();
  waiting();
  scale();
  bell();
}
