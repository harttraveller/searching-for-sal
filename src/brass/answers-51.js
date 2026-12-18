// Brass & Bell, 51 Hudson: more of what a hand tries. The bench chair
// turns on its swivel toward the bench and back; the tall case clock's
// pendulum is stilled under a hand and set going again. Built in the
// frames named below.
import { swing, slide } from '../works.js';
import { touch } from '../touch.js';
import { box, group } from '../render.js';
import { doormat } from '../doorways.js';

// The swivel seat of the bench chair, in the chair's own group (seat at
// y 0.59 on its column at the origin): 'build' draws seat and back.
export function swivel(build) {
  swing(
    0,
    0.59,
    0,
    -0.85,
    {
      title: ['Turn the chair to the bench', 'Turn the chair back'],
      sound: 'cupboard',
      kind: 'chair',
      time: 0.6,
      reach: 1.8,
    },
    build,
  );
}

// The tall case clock's pendulum, stilled by a hand on the bob and set
// going again. 'swingOf()' scales its swing, 1 going, 0 held; it eases
// both ways as a real bob does under a finger and after a push.
const bob = { held: false, at: 1, last: 0 };
export function swingOf() {
  const t = performance.now() / 1000,
    dt = Math.min(0.1, Math.max(0, t - bob.last));
  bob.last = t;
  bob.at = bob.held ? Math.max(0, bob.at - dt * 1.6) : Math.min(1, bob.at + dt * 0.35);
  return bob.at;
}
// In the clock's frame: the bob hangs at (0, 0.433, -0.091).
export function bobTouch() {
  touch(0, 0.433, -0.05, 0.15, 1.9, () => (bob.held ? 'Set the pendulum going' : 'Still the pendulum'), (audio) => {
    bob.held = !bob.held;
    audio.answers?.('tick', bob.held ? 1 : 2);
  });
}

// The mat inside the door, in the shop's frame (door at x -0.25): under it
// a clock key dropped on the way out and a torn repair ticket stub.
export function brassDoor() {
  doormat(-0.25, -1.05, 1.1, 0.55, () => {
    group(-0.45, 0.004, -1.12, 0.7, () => {
      box(0, 0, 0, 0.009, 0.008, 0.05, 0xc29a4e, 'white', 0, 0, 0, 'alloy');
      box(0, 0, 0.03, 0.028, 0.004, 0.018, 0xc29a4e, 'white', 0, 0, 0, 'alloy');
    });
    box(0.05, 0.0025, -0.98, 0.045, 0.001, 0.028, 0xe9dcb8, 'white', -0.4);
  }, { coir: 0x6a4a2c, edge: 0x2b1d12 });
}

// The three-drawer chest behind the bench (timepieces.js walnutWall frame,
// +z out of the wall): each drawer pulls out on its runners. In them, top
// to bottom: winding keys on a card, spare crystals in papers, the oil
// pots and a rag.
export function chestDrawer(j, x, y, front, build) {
  slide(0, 0, 0, [0, 0, 0.26], { title: ['Open the drawer', 'Close the drawer'], sound: 'drawer', kind: 'drawer', time: 0.45, reach: 1.9 }, () => {
    build();
    const z = front - 0.2;
    box(x, y - 0.1, z, 0.62, 0.012, 0.36, 0x7a5236, 'wood');
    for (const s of [-1, 1]) box(x + s * 0.305, y - 0.06, z, 0.012, 0.09, 0.36, 0x7a5236, 'wood');
    box(x, y - 0.06, z - 0.18, 0.62, 0.09, 0.012, 0x7a5236, 'wood');
    if (j === 2) {
      box(x - 0.1, y - 0.092, z, 0.2, 0.004, 0.14, 0xe8dcc0);
      for (let k = 0; k < 5; k++) box(x - 0.18 + k * 0.04, y - 0.088, z, 0.012, 0.006, 0.07, 0xc29a4e, 'white', 0, 0, 0, 'alloy');
      box(x + 0.15, y - 0.085, z + 0.05, 0.12, 0.02, 0.08, 0x2a3a5a, 'white', 0.2);
    } else if (j === 1) {
      for (let k = 0; k < 6; k++) box(x - 0.2 + k * 0.08, y - 0.09, z - 0.05 + 0.04 * (k % 2), 0.06, 0.006, 0.06, 0xf0e8d8, 'white', 0.3 * k);
    } else {
      for (let k = 0; k < 3; k++) box(x - 0.15 + k * 0.08, y - 0.075, z, 0.04, 0.04, 0.04, 0x6a6a72, 'white', 0, 0, 0, 'metal');
      box(x + 0.15, y - 0.088, z + 0.02, 0.18, 0.012, 0.14, 0xc9b9a0, 'white', 0.5);
    }
  });
}

// Tea left to go cold on the bench: lifted and set down.
export function liftTea(build) {
  slide(0, 0, 0, [0, 0.07, 0.04], { title: ['Lift the cup', 'Set the cup down'], sound: 'glass', kind: 'cup', time: 0.45, reach: 1.8 }, build);
}
