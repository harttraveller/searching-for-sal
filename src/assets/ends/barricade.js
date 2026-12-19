import { box, wall, plane, pole, group, pi, ball } from '../../render.js';
import { iron, cream, label, glow } from '../../block.js';

// Two ends of an on-location shoot. The concrete water-main enclosure
// predates the production. Steel cases, cables and work lights at base camp.
export function barricade(a, b, y, z, colour, n, film) {
  const width = (b - a) / n;
  for (let k = 0; k < n; k++) {
    if (film && a < 0 && k === 1) continue;
    const x = a + (k + 0.5) * width;
    group(x, y, z, film ? pi : 0, () => {
      const paint = film ? 0x213b46 : k % 2 ? 0xd5cdc1 : colour;
      wall(0, 0.127, 0, width, 0.264, 0.522, paint, 'stone');
      wall(0, 0.517, 0, width - 0.01, 0.526, 0.256, paint, 'stone');
      for (const s of [-1, 1]) {
        box(s * width * 0.31, 0.042, 0, width * 0.22, 0.084, 0.585, paint, 'stone');
        box(0, 0.299, s * 0.161, width - 0.011, 0.273, 0.123, paint, 'stone', 0, -s * 0.48);
        box(s * (width / 2 - 0.128), 0.613, 0.135, 0.114, 0.113, 0.012, cream);
        box(s * (width / 2 - 0.128), 0.606, 0.145, 0.076, 0.061, 0.004, film ? 0xabcbea : 0xf1841a);
        box(s * 0.273, 0.749, 0, 0.119, 0.07, 0.293, iron);
      }
      if (!film) {
        if (k % 2 === 0) {
          box(0, 0.794, 0, 0.219, 0.032, 0.162, iron);
          for (const u of [-0.083, 0.083]) pole(u, 0.816, 0, 0.014, 0.012, cream);
          pole(0, 0.883, 0, 0.083, 0.022, iron);
          pole(0, 0.828, 0, 0.052, 0.122, iron);
          ball(0, 0.937, 0, 0.142, 0.131, 0.142, 0xffa724, 'white', 'glow');
          glow(0, 0.922, 0.07, 0.314);
        }
        for (let j = -2; j < 3; j++) box(j * 0.201, 0.556, 0.134, 0.117, 0.259, 0.009, cream, 'white', 0, 0, -0.451);
      } else if (k % 2 === 1) {
        plane(
          0,
          0.554,
          0.134,
          1.17,
          0.139,
          cream,
          label('unit', 'HUDSON    •    LOCATION UNIT', null, cream, 'Arial', 8),
          0,
          0,
          0,
          'sign',
        );
      }
    });
  }
}
