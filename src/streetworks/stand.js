import { radioFace } from '../assets/roof-hardware.js';
// The Village Press newsstand with nobody in it. Al has stepped out: his
// card on the counter, his radio on low at the back of it. A paper comes off the top of its stack and is
// held up to read; it goes back folded. The shutter comes down over the
// magazines and goes back up. Built in the stand's own frame, open side
// +z toward the road, counter top at y 0.917.
import * as T from 'three';
import { animateParts, line, group, box, plane, point, add, eye } from '../render.js';
import { touch } from '../touch.js';
import { worked } from '../works.js';
import { paper, papers } from './papers.js';
import { heard } from './ear.js';

const { min, max } = Math;
const now = () => performance.now() / 1000;
const ease = (s) => s * s * (3 - 2 * s);
const counter = 0.917;
const T0 = new T.Matrix4(),
  T1 = new T.Matrix4(),
  P = new T.Vector3(),
  Q = new T.Quaternion(),
  S = new T.Vector3(),
  Pi = new T.Vector3(),
  Qi = new T.Quaternion(),
  I = new T.Quaternion(),
  Up = new T.Vector3(0, 1, 0);
let held = null,
  paid = false;
// The top paper of a stack at (x, y, z), its page 'map'.
function daily(x, y, z, yaw, map) {
  const st = { s: 0, goal: 0, last: 0 };
  const motion = animateParts(
    x,
    y,
    z,
    (m) => {
      const t = now(),
        dt = min(0.05, max(0, t - st.last));
      st.last = t;
      st.s = st.goal > st.s ? min(1, st.s + dt / 0.6) : max(0, st.s - dt / 0.5);
      const e = ease(st.s);
      if (e <= 0) {
        m.identity();
        return st.goal === 0;
      }
      // Held up a forearm's length in front of the eye, square to it,
      // a little below the line of sight.
      const h = Math.max(0.3, Math.min(1.75, eye.position.y * 1.08));
      const dir = new T.Vector3();
      eye.getWorldDirection(dir);
      dir.y = 0;
      dir.normalize();
      const at = eye.position.clone().addScaledVector(dir, 0.36 * (h / 1.75) + 0.05);
      at.y -= 0.12 * (h / 1.75);
      // The world pose wanted for the page, as a change in the pivot's frame.
      T1.lookAt(eye.position, at, Up);
      T1.setPosition(at);
      T1.multiply(T0.makeRotationX(Math.PI / 2));
      T1.multiply(T0.makeRotationY(-yaw));
      T1.premultiply(motion.inverse);
      T1.decompose(P, Q, S);
      Pi.set(0, 0, 0).lerp(P, e);
      Qi.copy(I).slerp(Q, e);
      m.compose(Pi, Qi, S.set(1, 1, 1).lerp(S, e));
      return false;
    },
    () => plane(x, y + 0.0042, z, 0.236, 0.249, 0xffffff, map, yaw, -Math.PI / 2, 0, 'label'),
    6,
  );
  motion.asleep = true;
  // Aimed at the lip of the counter over the stack: the papers lie under it.
  touch(
    x,
    0.8,
    0.6,
    0.16,
    2.2,
    () => (st.goal ? 'Put the paper back' : held ? 'Put the other paper back first' : 'Take a paper'),
    (audio, notify) => {
      if (held && held !== st) return;
      st.goal = 1 - st.goal;
      st.last = now();
      motion.asleep = false;
      held = st.goal ? st : null;
      audio.hand('paper', st.goal === 1);
      if (st.goal && !paid) {
        paid = true;
        worked.listen?.('egg', {
          id: 'honor-tray',
          name: 'On the honor system',
          line: 'Took a paper from the empty newsstand on Hudson and left the price on the tray.',
        });
        notify('You leave the price on the brass tray with the other coins.', 3000);
      }
      worked.listen?.('drawer', { id: 'newspaper', open: st.goal === 1 });
    },
  ).arm = true;
}
export function standWorks(stacks) {
  papers();
  // The dailies: three stacks have a top paper that comes off.
  for (const [x, y, z, yaw, map] of stacks) daily(x, y, z, yaw, map);
  // Al's card, propped against the mint boxes, and his stool.
  paper('back5', -0.05, counter + 0.07, 0.235, 0.15, 0.1, 0, -0.32, 0);
  box(-0.05, counter + 0.004, 0.205, 0.15, 0.004, 0.02, 0xc9c2ae, 'white', 0, 0, 0, 'paper');
  // The radio on the counter's back corner, a Panasonic in a leather case.
  const rx = 0.06,
    rz = -0.24,
    ry = counter;
  box(rx, ry + 0.06, rz, 0.17, 0.11, 0.055, 0x5b3a26, 'white', 0.35);
  group(rx, ry + 0.06, rz, 0.35, () => {
    group(0, 0, 0.029, 0, () => radioFace(0xd3bb8d), 0.565);
    for (const s of [-1, 1]) {
      box(0.061 * s, -0.057, 0, 0.025, 0.006, 0.036, 0x36281e);
      line(0.067 * s, 0.053, 0, 0.067 * s, 0.081, 0, 0.0035, 0x603a2a);
    }
    line(-0.068, 0.081, 0, 0.068, 0.081, 0, 0.0035, 0x603a2a);
    line(0.052, 0.051, -0.018, 0.11, 0.264, -0.029, 0.0021, 0xc8c8c0);
  });
  const at = point(rx, ry + 0.06, rz);
  const radio = { on: true };
  heard.push(['bed', 'standRadio', 'radio', true, [at.x, at.y, at.z]]);
  touch(
    rx,
    ry + 0.06,
    rz,
    0.12,
    2.2,
    () => (radio.on ? 'Turn the radio off' : 'Turn the radio on'),
    (audio) => {
      radio.on = !radio.on;
      audio.hand('switch', radio.on);
      heard.push(['bed', 'standRadio', 'radio', radio.on, [at.x, at.y, at.z]]);
      worked.listen?.('radio', { id: 'newsstand', on: radio.on });
    },
  ).arm = true;
  // The roll shutter, rolled up behind the sign board. It comes down in
  // front of the magazines and stops on the counter.
  const sh = { s: 0, goal: 0, last: 0 };
  const top = 1.995,
    sz = 0.525;
  const roll = animateParts(
    0,
    top,
    sz,
    (m) => {
      const t = now(),
        dt = min(0.05, max(0, t - sh.last));
      sh.last = t;
      sh.s = sh.goal > sh.s ? min(1, sh.s + dt / 1.1) : max(0, sh.s - dt / 0.8);
      m.makeScale(1, 0.025 + 0.975 * ease(sh.s), 1);
      return sh.s === sh.goal;
    },
    () => {
      for (let j = 0; j < 14; j++)
        box(
          0,
          top - 0.039 - j * 0.0757,
          sz,
          1.0,
          0.074,
          0.012,
          j % 2 ? 0x6f7a74 : 0x77837c,
          'white',
          0,
          0.05,
          0,
          'metal',
        );
      box(0, top - 1.07, sz + 0.008, 1.02, 0.03, 0.026, 0x3a3f3d, 'white', 0, 0, 0, 'metal');
    },
    60,
  );
  touch(
    0,
    1.97,
    sz + 0.03,
    0.2,
    2.4,
    () => (sh.goal ? 'Push the shutter up' : 'Pull the shutter down'),
    (audio) => {
      sh.goal = 1 - sh.goal;
      sh.last = now();
      roll.asleep = false;
      audio.street?.('shutter');
      worked.listen?.('door', { id: 'newsstand-shutter', down: sh.goal === 1 });
    },
  ).arm = true;
}
