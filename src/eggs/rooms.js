// Finds inside the flats, called with one line from the flat builder in
// upstairs.js, in the flat's own frame (x along the front, z negative
// into the house, y from the floor).
import { add, ball, box, group, line, ring } from '../render.js';
import { swing } from '../works.js';
import { scope } from '../peephole.js';
import { baysFor } from '../addresses.js';
import { egg } from './kit.js';
import { worked } from '../works.js';

// Where Lou Byrne's loose board lies: x, z, yaw in the flat's frame.
const BOARD = [3.6, -0.75, Math.PI / 2];
export function roomEggs(id, j) {
  if (id === 1 && j === 2) kaleidoscope();
  if (id === 1 && j === 1) looseBoard(BOARD[0], BOARD[1], BOARD[2]);
}

// 45, third floor, the Parks': on the boards by the twins' play mat, a
// cardboard kaleidoscope rolled there and left pointing at the window.
// Put an eye to it and the window, the lamp-post and the dusk come
// round in a three-mirror star; the hand turns the tube.
function kaleidoscope() {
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

// 45, second floor, Lou Byrne's: the flat he grew up in. One short board
// by the window is loose, a nail gone and its end worn darker by a thumb.
// Lift it and in the joist bay is what a boy put there: marbles, the
// steelie among them, a jackknife, a tin soldier. In the flat's frame.
export function looseBoard(x, z, yaw) {
  group(x, 0, z, yaw, () => {
    const oak = 0x8a6440,
      L = 0.62,
      W = 0.095;
    // The bay under it: dark, and what is in it.
    box(0, 0.0012, 0, L - 0.01, 0.001, W - 0.01, 0x17110c, 'white', 0, 0, 0, 'lit');
    const glass = [0x3d7fb8, 0xd8a531, 0x9b2f2a, 0x3f8a57, 0xc9ccd0];
    glass.forEach((c, k) => ball(-0.2 + k * 0.045, 0.006, -0.02 + 0.03 * Math.sin(k * 2.1), 0.016, 0.009, 0.016, c, 'white', k === 4 ? 'alloy' : 'glass'));
    box(0.12, 0.0035, 0.012, 0.085, 0.005, 0.018, 0x5a4636, 'white', 0, 0.3, 0, 'lit');
    box(0.12, 0.0042, 0.012, 0.03, 0.002, 0.012, 0xbfc2c4, 'white', 0, 0.3, 0, 'alloy');
    box(0.22, 0.006, -0.018, 0.012, 0.009, 0.006, 0x4a5a3a, 'white', 0, 1.1, 0, 'metal');
    swing(
      -L / 2,
      0.0125,
      0,
      -0.55,
      {
        axis: 'z',
        title: ['Lift the loose board', 'Put the board back'],
        sound: 'lid',
        kind: 'thing',
        time: 0.5,
        reach: 1.9,
        then: (open) =>
          open && egg('loose-board', 'Under the board', 'Lifted the loose floorboard in Lou Byrne’s flat at 45 Hudson and found what a boy kept under it.'),
      },
      () => {
        box(0, 0.007, 0, L, 0.011, W, oak, 'wood');
        // The worn end and the empty nail hole.
        box(L / 2 - 0.04, 0.0127, 0, 0.07, 0.0005, W - 0.012, 0x5b3e26, 'white', 0, 0, 0, 'lit');
        add('pole', L / 2 - 0.02, 0.0128, 0.03, 0.004, 0.0004, 0.004, 0x0c0a08, 'white');
      },
    );
  });
}
