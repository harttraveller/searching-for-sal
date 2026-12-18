// The pay station's keys click, and the green key prints a slip: no plate
// entered, no payment taken, the meter's number and the time. The slip
// hangs from the slot until it is torn off. Built in the station's frame,
// face +z, keypad at z 0.205, slot at y 1.151.
import { animateParts, plane } from '../render.js';
import { touch } from '../touch.js';
import { worked } from '../works.js';
import { cell, papers } from './papers.js';

const { min, max } = Math;
const now = () => performance.now() / 1000;
const ease = (s) => s * s * (3 - 2 * s);
export function meterWorks() {
  papers();
  const st = { s: 0, goal: 0, last: 0, printed: false },
    sx = -0.031,
    sy = 1.151,
    sz = 0.214;
  const slip = animateParts(
    sx,
    sy,
    sz,
    (m) => {
      const t = now(),
        dt = min(0.05, max(0, t - st.last));
      st.last = t;
      st.s = st.goal > st.s ? min(1, st.s + dt / 1.2) : 0;
      // Fed down out of the slot, curling a little toward the street.
      const e = ease(st.s);
      if (e <= 0) m.makeScale(0, 0, 0);
      else m.makeScale(1, e, 1).setPosition(0, 0, 0);
      return st.s === st.goal;
    },
    () => plane(sx, sy - 0.05, sz, 0.05, 0.1, 0xffffff, cell('slip'), 0, -0.12, 0, 'paper'),
    8,
  );
  slip.asleep = true;
  let typed = 0;
  touch(0.075, 1.272, 0.21, 0.09, 1.2, 'Press the keys', (audio, notify) => {
    audio.street?.('keys');
    typed++;
    notify(typed % 4 ? 'ENTER PLATE  ' + 'X'.repeat(min(8, typed)) : 'ENTER PLATE  — press OK', 1800);
  }).arm = true;
  touch(-0.124, 1.238, 0.212, 0.05, 1.2, () => (st.goal ? 'Tear off the slip' : 'Press OK'), (audio, notify) => {
    st.last = now();
    slip.asleep = false;
    if (st.goal) {
      st.goal = 0;
      audio.hand('paper');
      return;
    }
    st.goal = 1;
    audio.street?.('slip');
    notify('NO PAYMENT TAKEN. The station prints its slip anyway.', 2800);
    if (!st.printed) {
      st.printed = true;
      worked.listen?.('egg', {
        id: 'pay-slip',
        name: 'No payment taken',
        line: 'Pressed OK on the pay station by Lenox Books with no plate entered and got a slip for it.',
      });
    }
  }).arm = true;
}
