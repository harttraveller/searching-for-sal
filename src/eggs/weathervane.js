// On the front parapet of 45, an iron post with a copper vane cut as a
// Hudson River sloop, gone green. It sits into the west wind, ticking a
// little either way. Spin it and it runs on, slows, and swings back to the
// west. Roof frame of 45.
import { animateParts, box, line, pi, pole, solid } from '../render.js';
import { touch } from '../touch.js';
import { egg } from './kit.js';

export function weathervane(id) {
  if (id !== 1) return;
  const x = 3.3,
    z = -0.5,
    top = 2.05,
    iron = 0x2a2724,
    copper = 0x5f8f78;
  pole(x, top / 2, z, 0.018, top, iron, 'white', 'metal');
  solid(x, top / 2, z, 0.05, top, 0.05);
  // Its stay to the parapet, and the letters of the compass.
  line(x, 0.6, z, x, 0.9, z + 0.42, 0.008, iron);
  for (let k = 0; k < 4; k++) {
    const a = (k * pi) / 2;
    line(x, top - 0.25, z, x + 0.22 * Math.sin(a), top - 0.25, z + 0.22 * Math.cos(a), 0.005, iron);
  }
  let since = -1;
  animateParts(
    x,
    top,
    z,
    (m, time) => {
      const t = since < 0 ? 99 : (performance.now() - since) / 1000;
      // Three turns run down, then a swing back to the wind.
      const spun = t < 12 ? 6 * pi * (1 - Math.exp(-t / 1.6)) + 0.5 * Math.exp(-t / 2.5) * Math.sin(2.4 * t) : 0;
      m.makeRotationY(spun + 0.07 * Math.sin(0.7 * time) + 0.04 * Math.sin(1.9 * time));
    },
    () => {
      // The sloop: hull, mast, mainsail and jib, flat in the plane of the
      // spindle, the bow into the wind (local +z, the street, is west).
      box(0, 0.06, 0.05, 0.012, 0.06, 0.42, copper, 'white', 0, 0, 0, 'alloy');
      box(0, 0.1, -0.02, 0.006, 0.02, 0.36, copper, 'white', 0, 0, 0, 'alloy');
      box(0, 0.24, -0.04, 0.004, 0.26, 0.2, copper, 'white', 0, 0, 0, 'alloy');
      box(0, 0.2, 0.13, 0.004, 0.16, 0.1, copper, 'white', 0, -0.35, 0, 'alloy');
      pole(0, 0.2, 0.06, 0.004, 0.3, copper, 'white', 'alloy');
      // A tail fin behind, so it weathers.
      box(0, 0.06, -0.26, 0.004, 0.12, 0.12, copper, 'white', 0, 0, 0, 'alloy');
    },
    16,
  );
  touch(x, top + 0.15, z, 0.3, 1.5, 'Spin the weathervane', (audio) => {
    since = performance.now();
    audio.egg?.('vane');
    egg('weathervane', 'Back to the west', 'Spun the weathervane on 45 and watched it come round to the west wind again.');
  });
}
