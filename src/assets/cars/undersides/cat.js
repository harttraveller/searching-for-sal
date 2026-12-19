import { line, group } from '../../../render.js';
import { tabby } from '../../../tabby.js';
import { touch } from '../../../touch.js';
import { worked } from '../../../works.js';

// Marmalade: a tortoiseshell, crouched in the dry under the green sedan
// with her paws tucked, watching the kerb. She turns her head to a hand.
export function cat() {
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
