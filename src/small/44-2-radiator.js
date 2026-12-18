// 44 Hudson, 2nd floor (Ruth Ellison): under the radiator, 8 mm.
// Five centimetres under the ribs, in the dust the heat keeps dry: half a
// Bijou ticket that came home in a coat pocket and fell, and a silverfish
// grazing the size off its torn edge, which it has eaten into lace. From
// the room the stub is a pale scrap under the heater; at 8 mm it is a
// field, the silverfish is the length of the visitor, and it feeds.
// Flat frame of floor 2.
import { add, animateParts, ball, group, line, pi, plane } from '../render.js';
import { cell, tag, found, seeded } from './kit-44-46.js';

cell('r44stub', 2.2, (c, w, h) => {
  c.fillRect(6, 6, w - 12, 3);
  c.fillRect(6, h - 9, w - 12, 3);
  c.font = 'bold 34px Georgia';
  c.fillText('BIJOU', 22, 52);
  c.font = '19px Georgia';
  c.fillText('ADMIT ONE', 24, 84);
  c.font = '17px Georgia';
  c.fillText('No. 018832', 24, 110);
  c.font = 'bold 40px Georgia';
  c.fillText('A', w - 52, 92);
});

// A silverfish, 10 mm with its tails, head to +x, on the floor.
function silverfish() {
  const scale = 0xb8bcc0;
  for (let k = 0; k < 9; k++) {
    const u = k / 8,
      wd = 0.0021 * (1 - 0.7 * u) + 0.0006;
    add('ball', 0.0034 - u * 0.0068, 0.0005, 0, 0.0012, 0.0008, wd, k % 2 ? scale : 0xa6aab0, 'white', 0, 0, 0, 'alloy');
  }
  ball(0.0042, 0.0005, 0, 0.0012, 0.0007, 0.0015, 0x8c8478, 'white', 'petal');
  for (const s of [-1, 1]) {
    // Long antennae, three long tails.
    line(0.0047, 0.0006, s * 0.0004, 0.0085, 0.0014, s * 0.0028, 0.00006, 0x6a645c, 'pole', 'white', 'petal');
    line(0.0085, 0.0014, s * 0.0028, 0.011, 0.0006, s * 0.005, 0.00005, 0x6a645c, 'pole', 'white', 'petal');
    line(-0.0034, 0.0005, s * 0.0002, -0.0078, 0.0004, s * 0.0016, 0.00005, 0x8a847c, 'pole', 'white', 'petal');
    for (const k of [-1, 0, 1]) line(0.0016 + k * 0.0011, 0.0004, s * 0.0008, 0.0018 + k * 0.0013, 0, s * 0.0019, 0.00007, 0x9a948c, 'pole', 'white', 'petal');
  }
  line(-0.0034, 0.0005, 0, -0.0084, 0.0005, 0, 0.00005, 0x8a847c, 'pole', 'white', 'petal');
}

export function radiator44() {
  const x = 1.615,
    z = -0.34;
  // The stub, face up, its torn edge toward the wall.
  group(x - 0.12, 0.0006, z + 0.03, 0.35, () => {
    plane(0, 0, 0, 0.052, 0.024, 0xe9c9a8, 'white', 0, -pi / 2, 0, 'petal');
    tag('r44stub', 0, 0.0003, 0, 0.05, 0, -pi / 2);
    // The grazed edge: bites through to the boards.
    const r = seeded(4471);
    for (let k = 0; k < 11; k++)
      add('pebble', -0.024 + k * 0.0048, 0.0004, -0.0118 + 0.0015 * r(), 0.004 + 0.002 * r(), 0.0003, 0.0035 + 0.002 * r(), 0x4a3424, 'white', 0, r() * 3, 0, 'petal');
    // Silverfish droppings, pepper on the card.
    for (let k = 0; k < 9; k++) ball(-0.015 + 0.004 * k, 0.0005, -0.004 + 0.003 * Math.sin(k * 2.3), 0.0005, 0.0004, 0.0005, 0x1c1814, 'white', 'petal');
  });
  // The grazer, at the torn edge, swinging its head along it.
  animateParts(
    x - 0.12 - 0.006,
    0.0009,
    z + 0.03 - 0.016,
    (m, t) => m.makeRotationY(0.22 * Math.sin(t * 0.9)).setPosition(0.0018 * Math.sin(t * 0.37), 0, 0),
    () => group(x - 0.12 - 0.006, 0.0009, z + 0.03 - 0.016, 1.2, silverfish),
    0.3,
  );
  // The dust of the heater's dry corner: fluff, a hair, grit, a cast skin.
  const r = seeded(812);
  for (let k = 0; k < 7; k++)
    ball(x - 0.25 + r() * 0.4, 0.002, z - 0.04 + r() * 0.08, 0.008 + r() * 0.01, 0.003, 0.006 + r() * 0.008, 0x9a948a, 'white', 'petal');
  for (let k = 0; k < 18; k++) add('pebble', x - 0.2 + r() * 0.3, 0.0004, z - 0.03 + r() * 0.07, 0.0008, 0.0006, 0.0009, r() < 0.5 ? 0x5a5048 : 0x8a7a66, 'white', 0, r() * 3, 0, 'petal');
  line(x - 0.22, 0.0003, z + 0.01, x - 0.04, 0.0003, z - 0.02, 0.00005, 0x2a1a12, 'pole', 'white', 'petal');
  group(x - 0.07, 0.0006, z + 0.045, 2.1, () => {
    for (let k = 0; k < 6; k++) add('ball', 0.003 - k * 0.0012, 0, 0, 0.0011, 0.0005, 0.0024 - k * 0.0003, 0xe4e0d6, 'white', 0, 0, 0, 'petal');
  });
  found('44-2-radiator', 'Lace', 'Walked under Ruth Ellison’s radiator at 8 mm and watched a silverfish eat a Bijou ticket.', x - 0.12, 0, z + 0.02, 0.05, 0.009);
}
