// The carrier's spill by the hydrant and the box at Hudson & Charles. The
// five letters lift off the flags one at a time; the box's pull-down door
// takes them one at a time. The fifth shakes loose a card that has been
// lodged in the throat of the chute since the tube service ended.
import * as T from 'three';
import { animateParts, plane } from '../render.js';
import { touch } from '../touch.js';
import { worked } from '../works.js';
import { cell, papers } from './papers.js';

const { min, max, sin } = Math;
const turn = new T.Matrix4();
const now = () => performance.now() / 1000;
const ease = (s) => s * s * (3 - 2 * s);
const bag = [];
let posted = 0,
  card = null;
// What the hand learns that the eye on the flags did not.
const feel = [
  'Seeds shift inside the packet. Postmarked Tulsa OK, 24 Oct.',
  'A window envelope with a stiff form inside. Postmarked New York NY 100, 27 Oct.',
  'Readdressed in ballpoint over the window. A grey bootprint across the back.',
  'The flap is tucked in, not sealed. One of the trio\u2019s cards, off the top of the packet.',
  'Folded thick, carbons by the feel. A rubber band\u2019s dent across it.',
];
// One letter of the spill, built by 'build' in the frame it is called in.
// (x, z) is where it lies; it rises and is gone when picked up.
export function spilled(j, x, z, build) {
  const st = { t: -1 };
  st.motion = animateParts(
    x,
    0,
    z,
    (m) => {
      if (st.t < 0) return true;
      const s = min(1, (now() - st.t) / 0.55),
        e = ease(s);
      if (s >= 1) {
        m.makeScale(0, 0, 0);
        return true;
      }
      m.makeRotationY(0.9 * e * (j % 2 ? 1 : -1));
      m.elements[13] = 0.62 * e;
    },
    build,
    12,
  );
  st.motion.asleep = true;
  touch(
    x,
    0.008,
    z,
    0.1,
    2.05,
    () => (bag.length ? 'Pick up another letter' : 'Pick up the letter'),
    (audio, notify) => {
      if (st.t >= 0) return;
      st.t = now();
      st.motion.asleep = false;
      bag.push(j);
      audio.hand('paper');
      notify(feel[j], 3600);
      worked.listen?.('lift', { id: 'spilled-letter', j });
    },
    () => st.t < 0,
  ).arm = true;
}
// The pull-down door of the mailbox, in the box's own frame (front +z).
// 'parts' builds the door; the hinge is its lower edge.
export function postDoor(hinge, parts) {
  const st = { s: 0, goal: 0, last: 0, shut: 0 };
  const motion = animateParts(
    ...hinge,
    (m) => {
      const t = now(),
        dt = min(0.05, max(0, t - st.last));
      st.last = t;
      if (st.shut && t > st.shut) {
        st.shut = 0;
        st.goal = 0;
        st.thud = true;
      }
      st.s = st.goal > st.s ? min(1, st.s + dt / 0.3) : max(0, st.s - dt / 0.22);
      m.makeRotationX(0.98 * ease(st.s));
      if (st.s === 0 && st.thud) {
        st.thud = false;
        st.audio?.hand('metal', false);
      }
      return st.s === st.goal && !st.shut;
    },
    parts,
    16,
  );
  motion.asleep = true;
  const [hx, hy, hz] = hinge;
  touch(
    hx,
    hy + 0.08,
    hz + 0.04,
    0.17,
    1.45,
    () =>
      bag.length
        ? bag.length > 1
          ? 'Post a letter'
          : 'Post the letter'
        : st.goal
          ? 'Let the door shut'
          : 'Pull the door down',
    (audio, notify) => {
      st.audio = audio;
      motion.asleep = false;
      st.last = now();
      if (!bag.length) {
        st.goal = 1 - st.goal;
        st.shut = 0;
        audio.hand('metal', st.goal === 1);
        worked.listen?.('door', { id: 'mailbox' });
        return;
      }
      bag.shift();
      posted++;
      st.goal = 1;
      st.shut = now() + 0.85;
      audio.hand('metal', true);
      audio.street?.('post', posted);
      worked.listen?.('drawer', { id: 'mailbox', posted });
      if (posted === 1) notify('It slides off the door and drops a long way onto other mail.', 3200);
      if (posted === 5) {
        card.t = now() + 0.95;
        card.motion.asleep = false;
        notify(
          'The fifth goes down, and something stiff that was lodged in the chute comes back up with the door.',
          4200,
        );
        worked.listen?.('egg', {
          id: 'spilled-post',
          name: 'Return to sender',
          line: 'Picked the carrier\u2019s spill up off the flags and posted all five letters at Hudson & Charles.',
        });
      }
    },
  ).arm = true;
}
// The 1953 card, in the box's frame: hidden in the chute until the fifth
// letter, then it slides out over the open door and drops face up on the
// flags in front of the box.
export function lodged(from, to) {
  papers();
  const back = cell('cardBack'),
    front = cell('cardFront');
  card = { t: -1 };
  const [ax, ay, az] = from,
    [bx, by, bz] = to;
  card.motion = animateParts(
    ax,
    ay,
    az,
    (m) => {
      if (card.t < 0 || now() < card.t) {
        m.makeScale(0, 0, 0);
        return card.t < 0;
      }
      const s = min(1, (now() - card.t) / 0.8),
        e = s * s;
      // Out over the lip, a tumble, flat on the stone.
      m.makeRotationX(-1.2 * (1 - ease(s)));
      m.multiply(turn.makeRotationY(0.35 * e));
      m.elements[12] = (bx - ax) * ease(s);
      m.elements[13] = (by - ay) * e + 0.05 * sin(3.14 * s);
      m.elements[14] = (bz - az) * ease(s);
      return s >= 1;
    },
    () => {
      // Built flat, as it lies when it lands: message up.
      plane(ax, ay + 0.0012, az, 0.14, 0.088, 0xffffff, back, 0, -Math.PI / 2, 0, 'paper');
      plane(ax, ay + 0.0006, az, 0.14, 0.088, 0xffffff, front, 0, Math.PI / 2, 0, 'paper');
    },
    16,
  );
  touch(
    bx,
    by + 0.01,
    bz,
    0.09,
    2.05,
    'Pick up the postcard',
    (audio, notify) => {
      audio.hand('paper');
      notify(
        'Post Office Department, Village Station, 21 Dec 1953, to Carmody Estates: pneumatic service to the Hudson Street boxes ceases at close of business 31 December. Return the keys of the Charles Street box access door.',
        9000,
      );
    },
    () => card.t > 0 && now() > card.t + 0.8,
  ).arm = true;
}
