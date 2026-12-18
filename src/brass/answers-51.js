// Brass & Bell, 51 Hudson: more of what a hand tries. The bench chair
// turns on its swivel toward the bench and back; the tall case clock's
// pendulum is stilled under a hand and set going again. Built in the
// frames named below.
import { swing } from '../works.js';
import { touch } from '../touch.js';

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
