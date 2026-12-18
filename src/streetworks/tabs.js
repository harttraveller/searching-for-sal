// The tear-off tabs on the missing-man flyer at the hollow lamp post. Each
// use tears the next one off, and it goes with the visitor; the row
// thins. Built in the flyer's frame.
import { animateParts } from '../render.js';
import { touch } from '../touch.js';
import { worked } from '../works.js';

const tabs = [];
let torn = 0;
export function tab(x, y, z, build) {
  const st = { t: -1 };
  st.motion = animateParts(
    x,
    y + 0.026,
    z,
    (m) => {
      if (st.t < 0) return true;
      const s = Math.min(1, (performance.now() / 1000 - st.t) / 0.35);
      if (s >= 1) m.makeScale(0, 0, 0);
      else m.makeRotationX(-0.9 * s).setPosition(0, -0.02 * s, 0.03 * s);
      return s >= 1;
    },
    build,
    6,
  );
  st.motion.asleep = true;
  tabs.push(st);
}
export function tabRow(x, y, z) {
  touch(
    x,
    y,
    z,
    0.085,
    1.65,
    () => (torn ? 'Tear off another tab' : 'Tear off a tab'),
    (audio, notify) => {
      const st = tabs[torn++];
      st.t = performance.now() / 1000;
      st.motion.asleep = false;
      audio.hand('paper');
      const left = tabs.length - torn;
      notify(left ? '212 555 0107, in a hand that pressed hard. ' + left + (left > 1 ? ' tabs left.' : ' tab left.') : 'The last one. Only the stubs are left.', 2800);
      if (torn === 1)
        worked.listen?.('egg', {
          id: 'flyer-tab',
          name: 'Have you seen him?',
          line: 'Tore a tab with a phone number off the missing-man flyer on the lamp post outside Village Coffee.',
        });
    },
    () => torn < tabs.length,
  ).arm = true;
}
