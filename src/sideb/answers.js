// Things at Side B Records that answered nothing: Celeste's umbrella comes
// a hand's length up out of the stand by the door and goes back; the
// counter stool's seat turns on its pin, the split in its vinyl going
// round with it. Each wraps what was built before, in the frame it was
// built in.
import { add, box, group, pi } from '../render.js';
import { lightSwitch, mover, slide } from '../works.js';

// The umbrella, drawn up by its crook. 'build' is the umbrella as it was.
export function brolly(build) {
  slide(
    0,
    0.2,
    0,
    [0, 0.17, 0],
    {
      title: ['Lift the umbrella out', 'Drop it back in the stand'],
      sound: 'none',
      kind: 'thing',
      time: 0.4,
      reach: 1.6,
      then: (up, audio) => audio.westAnswers?.('umbrella', up ? 1 : 0),
    },
    build,
  );
}

// The stool's seat, a red vinyl round on a pin, with a split taped over.
export function swivel(top, colour) {
  mover(
    0,
    top,
    0,
    (m, s) => m.makeRotationY(2.4 * s),
    {
      title: ['Turn the stool', 'Turn the stool back'],
      sound: 'none',
      kind: 'thing',
      time: 0.7,
      reach: 1.5,
      then: (on, audio) => audio.westAnswers?.('stool', on ? 1 : 0),
    },
    () => {
      add('round', 0, top, 0, 0.34, 0.04, 0.34, colour, 'white', 0, 0, 0, 'velvet');
      // The split, and the black tape across it.
      box(0.06, top + 0.021, 0.02, 0.13, 0.002, 0.045, 0x1b1a1a, 'white', 0.5);
      box(0.075, top + 0.0205, 0.03, 0.09, 0.002, 0.004, 0x3a1410, 'white', 0.5);
    },
  );
}

// A coir mat just inside a shop's street door, lying at (x, z) in the
// frame it is built in, its long side across the door. It lifts by its
// street edge on its inner one. 'under' builds what lies beneath, flat on
// the boards; the mat is all moving parts, so it is no step at any size.
export function doorMat(x, z, yaw, under, { w = 0.86, d = 0.56, colour = 0x8a6a3e } = {}) {
  group(x, 0, z, yaw, () => {
    under?.();
    mover(
      0,
      0.004,
      -d / 2,
      (m, s) => m.makeRotationX(-0.95 * s),
      {
        title: ['Lift the mat', 'Lay the mat down'],
        sound: 'none',
        kind: 'mat',
        time: 0.45,
        reach: 1.7,
        then: (up, audio) => audio.westAnswers?.('mat', up ? 1 : 0),
      },
      () => {
        box(0, 0.005, 0, w, 0.009, d, colour);
        for (const s of [-1, 1]) {
          box(s * (w / 2 - 0.03), 0.0098, 0, 0.05, 0.002, d - 0.02, 0x5a4428);
          box(0, 0.0098, s * (d / 2 - 0.03), w - 0.02, 0.002, 0.05, 0x5a4428);
        }
      },
    );
  });
}

// ---- At the door of 44 ----------------------------------------------------
// In the shop frame. The mat, and under it a pick and a 45 adaptor that
// went that way; a switch on the back of the jamb for the front lamps.
export function sideBDoor() {
  doorMat(0, -0.67, 0, () => {
    add('round', 0.18, 0.0008, 0.06, 0.028, 0.0012, 0.03, 0x9a3a22, 'white', 0, 0.6, 0, 'petal');
    add('round', -0.22, 0.0009, -0.1, 0.038, 0.0016, 0.038, 0xf0bd1c, 'white', 0, 0.2, 0, 'petal');
    for (let k = 0; k < 9; k++) add('pebble', -0.35 + k * 0.085, 0.0006, 0.24 + 0.012 * Math.sin(k * 2.1), 0.012, 0.001, 0.008, 0x6a5a48, 'white', 0, k, 0, 'petal');
  });
  lightSwitch(-0.875, 1.25, -0.345, pi);
}
