// The Night Owl, 49 Hudson: what a hand tries first and found dead. The
// bar stools turn on their columns; each table's candle is pinched out and
// lit again from its matchbook; the mat inside the street door lifts. In
// the shop frame (x across the room, +z toward the street).
import { ball, box, group, pole, tintPart, pi } from '../render.js';
import { doormat, turning } from '../doorways.js';
import { touch } from '../touch.js';
import { slide } from '../works.js';

const { min, exp } = Math;

// A bar stool's seat, turned by a hand and running down on its bearing.
// (x, z) the column; 'build' draws the seat as it stands.
export function stoolSeat(x, y, z, build, k) {
  const T0 = 4.5;
  const st = turning(
    x,
    y,
    z,
    (m, e) => {
      // Up to two turns a second at once, running down on the bearing.
      const u = Number.isFinite(e) ? min(e, T0) : T0;
      m.makeRotationY(spun[k] + 4.2 * (1 - exp(-u * 0.9)));
      return !(e < T0);
    },
    () => {
      build();
      // The seam of the cover and its two tacks, so the turn shows.
      box(x, y + 0.062, z, 0.42, 0.003, 0.012, 0x3a1214);
      for (const s of [-1, 1]) pole(x + 0.24 * s, y, z, 0.012, 0.03, 0xc8a050, 'white', 'metal');
    },
    5,
  );
  touch(x, y + 0.05, z, 0.24, 1.7, () => (st.busy(T0) ? 'Spin it again' : 'Spin the stool'), (audio) => {
    if (st.busy(T0)) spun[k] += 4.2 * (1 - exp(-(performance.now() / 1000 - st.t0) * 0.9));
    st.start();
    audio.answers?.('spring');
  });
}
const spun = [0, 0, 0, 0, 0, 0];

// A table's candle in its red glass: pinched out, and lit again from the
// matchbook beside it. 'glows' are the flame and the lit glass, as built.
export function candle(x, y, z, glows, mx, mz) {
  let lit = true;
  const light = (on, audio) => {
    lit = on;
    for (const p of glows) tintPart(p, lit ? 1 : 0.06);
  };
  touch(x, y + 0.06, z, 0.07, 1.6, () => (lit ? 'Pinch out the candle' : 'Light the candle'), (audio) => {
    if (lit) {
      light(false);
      audio.hand('cloth');
    } else strike(audio);
  });
  // The matchbook: a match struck burns a few seconds over it, and lights
  // the candle if the candle is out.
  const flame = turning(
    mx,
    y,
    mz,
    (m, e) => {
      const on = e < 3.2 ? 1 : 0;
      m.makeTranslation(0, 0.05 * on + 0.002 * Math.sin(e * 31) * on, 0);
      return !(e < 3.2);
    },
    () => {
      pole(mx, y - 0.035, mz, 0.0015, 0.04, 0xe8dcc0);
      ball(mx, y - 0.012, mz, 0.008, 0.016, 0.008, 0xffb040, 'white', 'glow');
    },
    4,
  );
  const strike = (audio) => {
    flame.start();
    audio.answers?.('spring');
    if (!lit) setTimeout(() => light(true), 600);
  };
  touch(mx, y + 0.01, mz, 0.06, 1.8, () => (flame.busy(3.2) ? 'Strike another match' : 'Strike a match'), strike);
}

// Inside the street door (at x 0.08, 1.75 m wide). Under the mat: a
// cloakroom ticket and a guitar pick.
export function owlDoor() {
  // East of the door stand (at x -0.55, z -1.3).
  doormat(0.36, -0.95, 1.05, 0.5, () => {
    box(0.15, 0.0025, -1.0, 0.03, 0.001, 0.055, 0xd8b65a, 'white', 0.3);
    group(0.52, 0.003, -0.9, 1.1, () => box(0, 0, 0, 0.026, 0.002, 0.03, 0x7a3a2a));
  }, { coir: 0x5a3a2a, edge: 0x2a1a14 });
}

// The stemware hung by its feet over the back bar, in the rack's frame:
// a finger run along the bowls sets each ringing and swinging in turn.
export function stemware(xs, build) {
  const parts = xs.map((x, k) =>
    turning(
      x,
      2.665,
      0.251,
      (m, e) => {
        const t = e - 0.12 * k;
        m.makeRotationX(t > 0 && t < 4 ? 0.12 * Math.exp(-1.2 * t) * Math.sin(7 * t) : 0);
        return !(e < 4.6);
      },
      () => build(x),
      5,
    ),
  );
  touch(0.028, 2.52, 0.251, 0.4, 2.2, () => (parts[0].busy(2) ? 'Run a finger back along them' : 'Run a finger along the glasses'), (audio) => {
    for (const p of parts) p.start();
    const notes = [84, 86, 88, 91, 93];
    notes.forEach((m, k) => setTimeout(() => audio.answers?.('note', m), 120 * k));
  });
}

// A drink left on a table, lifted and set down again, in the frame it is
// built in.
export function liftDrink(build) {
  slide(0, 0, 0, [0, 0.08, 0.03], { title: ['Lift the drink', 'Set the drink down'], sound: 'glass', kind: 'glass', time: 0.45, reach: 1.8 }, build);
}

// The snare brushes laid on the drummer's stool side, in the shop frame:
// a hand sweeps them round on their handles and back, a soft swish.
export function brushes(x, y, z, build) {
  const st = turning(
    x,
    y,
    z,
    (m, e) => {
      m.makeRotationY(e < 1.2 ? 0.35 * Math.sin((pi * e) / 1.2) * Math.sin((pi * e) / 0.6) : 0);
      return !(e < 1.3);
    },
    build,
    4,
  );
  touch(x + 0.12, y, z, 0.17, 1.9, () => (st.busy(1.3) ? 'Sweep the brushes again' : 'Sweep the brushes'), (audio) => {
    st.start();
    audio.answers?.('paper');
    setTimeout(() => audio.answers?.('paper'), 600);
  });
}
