import { cutout } from '../assets/miniatures.js';
// On the front parapet of 45, an iron post with a copper vane cut as a
// Hudson River sloop, gone green. It sits into the west wind, ticking a
// little either way. Spin it and it runs on, slows, and swings back to the
// west. Roof frame of 45.
import { animateParts, add, group, ball, line, pi, pole, solid } from '../render.js';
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
    // Local +z is west. Stroke the cardinal letters in wire.
    const glyphs = [
      [
        [-3, 5],
        [-1.6, 0],
        [0, 3],
        [1.6, 0],
        [3, 5],
      ],
      [
        [-2, 0],
        [-2, 5],
        [2, 0],
        [2, 5],
      ],
      [[2, 0], [-2, 0], [-2, 5], [2, 5], null, [-2, 2.5], [1, 2.5]],
      [
        [-2, 0],
        [1, 0],
        [2, 1],
        [2, 2],
        [1, 2.5],
        [-1, 2.5],
        [-2, 3],
        [-2, 4],
        [-1, 5],
        [2, 5],
      ],
    ];
    group(x, top - 0.25, z, a, () => {
      const g = glyphs[k];
      for (let j = 1; j < g.length; j++)
        if (g[j - 1] && g[j])
          line(g[j - 1][0] * 0.014, g[j - 1][1] * 0.014, 0.218, g[j][0] * 0.014, g[j][1] * 0.014, 0.218, 0.004, iron);
      line(-0.043, 0, 0.218, 0.043, 0, 0.218, 0.0035, iron);
    });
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
    () =>
      group(x, top, z, 0, () => {
        // The sloop: hull, mast, mainsail and jib, flat in the plane of the
        // spindle, the bow into the wind (local +z, the street, is west).
        const plate = (id, edge) =>
          add(cutout('sloop' + id, edge, 0.007), 0.0035, 0, 0, 1, 1, 1, copper, 'white', 0, 0, pi / 2, 'alloy');
        plate('Hull', [
          [0.086, -0.198],
          [0.09, 0.13],
          [0.105, 0.274],
          [0.053, 0.212],
          [0.023, 0.124],
          [0.024, -0.126],
        ]);
        plate('Main', [
          [0.112, 0.048],
          [0.383, 0.048],
          [0.299, -0.085],
          [0.118, -0.187],
        ]);
        plate('Jib', [
          [0.12, 0.071],
          [0.362, 0.071],
          [0.108, 0.248],
        ]);
        line(0, 0.116, -0.203, 0, 0.11, 0.062, 0.004, iron);
        line(0, 0.078, 0.061, 0, 0.419, 0.061, 0.007, copper);
        line(0, 0.396, 0.061, 0, 0.094, 0.264, 0.0024, copper);
        line(0, 0.398, 0.061, 0, 0.109, -0.19, 0.0024, copper);
        pole(0, 0.023, 0, 0.019, 0.066, copper);
        ball(0, 0, 0, 0.067, 0.067, 0.067, 0xc99a4f);
        line(0, 0.048, -0.12, 0, 0.048, -0.301, 0.006, copper);
        plate('Tail', [
          [0.048, -0.19],
          [0.116, -0.318],
          [0.048, -0.293],
          [-0.018, -0.318],
        ]);
      }),
    16,
  );
  touch(x, top + 0.15, z, 0.3, 1.5, 'Spin the weathervane', (audio) => {
    since = performance.now();
    audio.egg?.('vane');
    egg(
      'weathervane',
      'Back to the west',
      'Spun the weathervane on 45 and watched it come round to the west wind again.',
    );
  });
}
