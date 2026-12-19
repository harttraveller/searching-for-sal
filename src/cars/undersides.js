// Under each parked car, what a 7 cm visitor sees overhead and underfoot:
// the fuel tank on its straps, the heat shields over the pipe, the sooted
// tailpipe, a drip from the sump and the stain the drips have made on the
// asphalt, the grit the gutter wind leaves. Under three of them something
// to find: the tortoiseshell cat from the lamp post's poster under the
// green sedan, a lost hubcap under the cream coupe, a pink rubber ball
// under the silver wagon.
//
// Built in the car's frame: y 0 is the road, +z the nose. Everything a
// small visitor could walk into stays above 0.1 m (a 7 cm visitor walks
// under it) or is in a mode that does not collide ('alloy', 'vinyl', the
// oil's own modes), so the hiding places under three of the cars and the
// ways to them are as they were.
import { add, ball, box, line, plane, ring, animateParts, group } from '../render.js';
import { tabby } from '../tabby.js';
import { touch } from '../touch.js';
import { worked } from '../works.js';

const pi = Math.PI;
// A generator of its own: never the world's rand().
function variation(seed) {
  let a = seed * 2654435761;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function underside(index, type, taxi) {
  const r = variation(index + 11),
    steel = 0x6f6a60,
    rust = 0x7a4a2e,
    soot = 0x2b2622;
  // The fuel tank ahead of the rear axle, on two steel straps, and its
  // filler neck running up to the flank.
  box(0.05, 0.215, -0.92, 0.86, 0.12, 0.46, index % 3 ? 0x3b3833 : 0x4a443b, 'white', 0, 0, 0, 'metal');
  for (const z of [-0.77, -1.07]) box(0.05, 0.152, z, 0.9, 0.006, 0.04, index === 1 || index === 6 ? rust : steel, 'white', 0, 0, 0, 'alloy');
  line(0.45, 0.24, -1.0, 0.74, 0.38, -1.18, 0.022, soot, 'pole', 'white', 'alloy');
  // Crimped heat shields over the pipe where it passes the floor.
  for (const z of [0.1, -0.35]) {
    box(0, 0.178, z, 0.16, 0.006, 0.34, 0x9c968a, 'white', 0, 0, 0, 'alloy');
    for (let k = -3; k <= 3; k++) box(0.02 * k, 0.174, z, 0.004, 0.004, 0.32, 0x7b766c, 'white', 0, 0, 0, 'alloy');
  }
  // The tailpipe's mouth, sooted, and a ring of rust where it meets the
  // silencer.
  ring(-0.51, 0.175, -2.461, 0.034, 0.006, 0x141210, 0, 0, 'alloy');
  ring(-0.51, 0.175, -2.16, 0.048, 0.007, rust, 0, 0, 'alloy');
  // The sump's drip and the stain: older cars leak more.
  const leaks = [false, false, true, true, false, true, true, true, true][index];
  if (leaks) {
    const z = 1.5 + 0.08 * r(),
      x = -0.05 + 0.1 * r(),
      size = 0.18 + 0.2 * r();
    plane(x, 0.0005, z, size, size * (0.7 + 0.3 * r()), 0xffffff, 'white', r() * 3, -pi / 2, 0, index % 2 ? 'engineOil' : 'gearOil');
    plane(x + 0.12, 0.0004, z - 0.3, size * 0.6, size * 0.45, 0xffffff, 'white', r() * 3, -pi / 2, 0, 'gearOil');
    const cycle = 5.3 + 2.1 * r();
    animateParts(
      x,
      0.084,
      z,
      (m, t) => {
        const age = (t + index) % cycle;
        const dy = 0.073 - Math.min(0.073, 4.91 * age * age);
        const s = age < 0.126 ? 1 : Math.min(1, (age - 0.126) / (cycle - 1));
        m.makeScale(s, 0.96 * s + 0.067 * s * s, s);
        m.setPosition(0, age < 0.126 ? dy - 0.073 : -0.002 * s, 0);
      },
      () => ball(x, 0.078, z, 0.008, 0.013, 0.008, 0x3b220f, 'white', 'metal'),
      4,
    );
  }
  // Grit the gutter wind has left under every car: a few pebbles, a
  // bottle cap, a curl of leaf, a cigarette's end.
  for (let k = 0; k < 7; k++) {
    const x = (r() - 0.5) * 1.5,
      z = (r() - 0.5) * 4;
    add('pebble', x, 0.003, z, 0.006 + 0.008 * r(), 0.004, 0.005 + 0.006 * r(), [0x55504a, 0x6b645a, 0x403b36][k % 3], 'white', r() * 3, r() * 3);
  }
  box(-0.3 + 0.6 * r(), 0.002, -1.6 + 3 * r(), 0.026, 0.004, 0.026, [0xb33a2a, 0xc9b26a, 0x2f5a3a][index % 3], 'white', r() * 3, 0, 0, 'alloy');
  line(0.2 * r(), 0.004, 0.6, 0.2 * r() + 0.025, 0.004, 0.62, 0.0042, 0xd8cdb5, 'pole', 'white', 'vinyl');
  box(0.5 * r() - 0.2, 0.002, -0.4, 0.05, 0.002, 0.03, 0x7a4b22, 'white', r() * 3, 0.1, 0, 'vinyl');
  if (index === 6) cat();
  if (index === 5) hubcap();
  if (index === 7) spaldeen();
}
// Marmalade: a tortoiseshell, crouched in the dry under the green sedan
// with her paws tucked, watching the kerb. She turns her head to a hand.
function cat() {
  const x = 0.25,
    z = 0.55,
    st = { goal: 0, s: 0, last: 0 };
  group(x, 0, z, 0, () => tabby(st));
  let found = false;
  touch(x, 0.1, z + 0.15, 0.14, 1.2, () => (st.goal ? 'Leave her be' : 'Hold out a hand to the cat'), (audio, notify) => {
    st.goal = st.goal ? 0 : 1;
    audio.cars?.('mew');
    if (st.goal) notify('She looks at the hand and does not come out. Tortoiseshell, the poster said.', 3600);
    if (!found) {
      found = true;
      worked.listen?.('egg', {
        id: 'cat-under-car',
        name: 'Have you seen her?',
        line: 'Found the tortoiseshell cat from the lamp post’s poster under a green sedan on Hudson Street.',
      });
    }
  });
}
// A full-size hubcap lost off another car, lying dished side up with the
// last of the rain and two leaves in it.
function hubcap() {
  const x = -0.3,
    z = -0.5;
  add('hub', x, 0.012, z, 0.38, 0.02, 0.38, 0xc9c6be, 'white', 0.05, 0, 0.03, 'alloy');
  ring(x, 0.022, z, 0.185, 0.008, 0xa9a69e, pi / 2, 0, 'alloy');
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * 2 * pi;
    box(x + 0.12 * Math.cos(a), 0.024, z + 0.12 * Math.sin(a), 0.07, 0.004, 0.012, 0xdedbd2, 'white', -a, 0, 0, 'alloy');
  }
  add('hub', x, 0.026, z, 0.06, 0.006, 0.06, 0x8b8880, 'white', 0, 0, 0, 'alloy');
  plane(x + 0.03, 0.0245, z + 0.04, 0.2, 0.16, 0xffffff, 'white', 0.4, -pi / 2, 0, 'rainpool');
  for (const [u, v, c] of [
    [0.05, 0.06, 0xb8862e],
    [-0.07, -0.02, 0x8a5a24],
  ])
    box(x + u, 0.027, z + v, 0.05, 0.002, 0.03, c, 'white', u * 20, 0.1, 0, 'vinyl');
}
// A pink rubber ball, the kind a stickball game loses under a car.
function spaldeen() {
  ball(0.42, 0.031, 0.9, 0.062, 0.062, 0.062, 0xf08aa8, 'white', 'vinyl');
  ball(0.425, 0.05, 0.905, 0.02, 0.008, 0.02, 0xf7b9cb, 'white', 'vinyl');
}
