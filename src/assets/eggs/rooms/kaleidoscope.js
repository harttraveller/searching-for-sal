import { box, line, ring } from '../../../render.js';
import { scope } from '../../../peephole.js';
import { baysFor } from '../../../addresses.js';
import { egg } from '../../../eggs/kit.js';
import { worked } from '../../../works.js';

// 45, third floor, the Parks': on the boards by the twins' play mat, a
// cardboard kaleidoscope rolled there and left pointing at the window.
// Put an eye to it and the window, the lamp-post and the dusk come
// round in a three-mirror star; the hand turns the tube.
export function kaleidoscope() {
  const x = 3.9,
    z = -3.0,
    r = 0.022,
    len = 0.24,
    // Rolled a little way off square with the room.
    a = 0.22,
    dx = Math.sin(a) * len,
    dz = Math.cos(a) * len,
    // The eyepiece end, away from the window (the window is toward +z).
    e = [x - dx / 2, r, z - dz / 2],
    o = [x + dx / 2, r, z + dz / 2];
  line(...e, ...o, r, 0x2f5a8a, 'pole', 'white', 'lit');
  // Paper stars on the tube, and the brass caps.
  for (let k = 0; k < 5; k++) {
    const t = 0.15 + k * 0.17;
    ring(e[0] + (o[0] - e[0]) * t, r, e[2] + (o[2] - e[2]) * t, r * 1.01, 0.0016, k % 2 ? 0xe9c25a : 0xd94c3a, 0, a, 'lit');
  }
  ring(...e, r * 0.98, 0.003, 0xb7924a, 0, a, 'alloy');
  ring(...o, r * 1.04, 0.004, 0xb7924a, 0, a, 'alloy');
  line(...o, o[0] + dx * 0.01, r, o[2] + dz * 0.01, r * 0.92, 0xe8eef0, 'pole', 'white', 'glass');
  const win = baysFor(1, 2).reduce((b, w) => (Math.abs(w - x) < Math.abs(b - x) ? w : b));
  scope(e[0], r, e[2], {
    kind: 'kaleidoscope',
    title: ['Look into the kaleidoscope', 'Put it down'],
    at: [e[0] - dx * 0.08, r, e[2] - dz * 0.08],
    toward: [win, 1.45, 0],
    mirrors: 3,
    fov: 30,
    box: [0.09, 0.06, 0.09],
    reach: 1.9,
    id: 'kaleidoscope-45',
  });
  worked.hear((kind, d) => {
    if (kind === 'scope' && d?.id === 'kaleidoscope-45')
      egg('kaleidoscope-45', 'Three mirrors', 'Lay down on the floor of the twins’ room at 45 Hudson and looked at the window through their kaleidoscope.');
  });
}
