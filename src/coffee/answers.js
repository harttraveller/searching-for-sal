// At the street door of Village Coffee: the mat, with the grounds that came
// off the step and a sugar stick under it, and a switch on the back of the
// south jamb for the front lamps. And a bag of the house beans in the
// window comes up in the hand to be read and goes back.
// Built in the shop frame (x across the shop, +z toward the street).
import { add, pi } from '../render.js';
import { lightSwitch, mover } from '../works.js';
import { doorMat } from '../sideb/answers.js';

export function coffeeDoor() {
  doorMat(0.22, -0.69, 0, () => {
    for (let k = 0; k < 14; k++) add('pebble', -0.2 + 0.03 * k, 0.0006, 0.1 + 0.02 * Math.sin(k * 1.7), 0.006, 0.001, 0.005, 0x2a160c, 'white', 0, k, 0, 'petal');
    add('box', 0.15, 0.001, -0.08, 0.09, 0.002, 0.018, 0xf1ece0, 'white', 0, 0.5, 0, 'petal');
  });
  lightSwitch(-0.655, 1.25, -0.36, pi);
}
// One bag in the window display, 'build' as it was drawn; it comes up
// and toward the shop, its label to the eye.
export function bagInHand(x, y, z, build) {
  mover(
    x,
    y,
    z,
    (m, s) => m.makeRotationY(pi * s).setPosition(0, 0.55 * s, -0.42 * s),
    {
      title: ['Pick up the bag', 'Put the bag back'],
      sound: 'none',
      kind: 'thing',
      time: 0.55,
      reach: 1.6,
      then: (up, audio) => audio.westAnswers?.('box', up ? 1 : 0),
    },
    build,
  );
}
