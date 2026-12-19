import { vessel } from '../assets/miniatures.js';
// Against the front of Village Coffee, north of its door: the steel bowl
// the café fills for dogs every morning, two plane leaves floating in it.
// At cat height it is a drink, and the water rings out from the tongue.
// World frame, from street().
import { animateParts, add, pole, ring, pi } from '../render.js';
import { touch } from '../touch.js';
import { egg, play, visitor } from './kit.js';

// The café's door, seen from the pavement, is at about z = -7.7 with its
// planter to the south; the bowl stands under the window on the north.
const X = -3.08,
  Z = -8.62;
export function bowl() {
  const steel = 0xa9aeb0,
    rim = 0.062;
  vessel(X, 0, Z, 0.105, 0.063, steel, 'bowl', 'alloy');
  ring(X, rim, Z, 0.105, 0.006, 0xc4c8c9, pi / 2, 0, 'alloy');
  pole(X, rim - 0.012, Z, 0.089, 0.002, 0x496770, 'white', 'glass');
  // Two leaves come down off the street tree.
  add('planeLeaf', X + 0.03, rim - 0.01, Z - 0.02, 0.05, 0.05, 0.05, 0xe0902e, 'veins', 0, 0.7, 0, 'leaf');
  add('planeLeaf', X - 0.04, rim - 0.01, Z + 0.03, 0.04, 0.04, 0.04, 0xc8641c, 'veins', 0, 2.6, 0, 'leaf');
  let since = -99;
  const ripple = animateParts(
    X,
    rim - 0.0105,
    Z,
    (m) => {
      const t = (performance.now() / 1000 - since) % 0.9,
        on = performance.now() / 1000 - since < 2.7,
        s = on ? 0.15 + t : 0.15;
      m.makeScale(s, 1, s).setPosition(0, on ? 0 : -0.02, 0);
      return !on;
    },
    () => ring(X, rim - 0.0105, Z, 0.085, 0.0012, 0x9aa8ad, pi / 2, 0, 'alloy'),
    2,
  );
  ripple.asleep = true;
  // At rest the ripple ring sits just under the water.
  touch(
    X,
    rim - 0.01,
    Z,
    0.09,
    0.5,
    'Drink from the bowl',
    () => {
      since = performance.now() / 1000;
      ripple.asleep = false;
      play('lap', 0);
      egg(
        'dog-bowl',
        'The dogs’ bowl',
        'Drank at cat height from the bowl of water Village Coffee leaves out for dogs.',
      );
    },
    () => visitor.size === 1,
  );
}
