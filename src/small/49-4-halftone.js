import { cutout } from '../assets/miniatures.js';
// 49 Hudson, fourth floor, Mel's studio: a corner torn off the evening
// paper lies under her desk, part of a photograph and the end of a column.
// At eight millimetres the photograph is not a picture any more but what
// it is printed as: a field of black dots, large in the shadows, small in
// the lights, on grey paper whose fibres stand out of the torn edge like
// a hedge. A booklouse, a millimetre long and the colour of the paper,
// grazes the mould in the size.
import { add, ball, group, line, pi, plane } from '../render.js';
import { cell, found, tag } from './kit-49-51.js';

// The screen: 85 lines to the inch is 3.3 dots a millimetre; drawn here
// a cell of 30 by 24 dots over 9 by 7 mm, a shoulder and the edge of a
// face in the dark of a doorway.
cell('p49screen', 1.28, (c, w, h) => {
  const nx = 30,
    ny = 24;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const u = i / nx,
        v = j / ny;
      const face = Math.exp(-((u - 0.62) ** 2 / 0.02 + (v - 0.36) ** 2 / 0.03));
      const shoulder = v > 0.55 && u > 0.3 && u < 0.95 ? 0.35 : 0;
      const dark = Math.min(0.95, Math.max(0.06, 0.82 - 0.7 * face - shoulder + 0.25 * (u < 0.25)));
      const r = (Math.sqrt(dark) * (w / nx)) / 1.75;
      c.beginPath();
      c.arc(((i + 0.5 + (j % 2) * 0.5) * w) / nx, ((j + 0.5) * h) / ny, r, 0, 7);
      c.fill();
    }
});
cell('p49column', 0.9, (c, w, h) => {
  c.font = '17px Times New Roman';
  ['said the work would', 'east side of the st', 'ore the end of Nove', 'The Department of', 'tion said that crews', 'the main at Perry', 'in 1897, and that the', 'last opened in 1981.'].forEach((t, i) => c.fillText(t, 10, 26 + i * 25));
});
export const scrapAt = [1.62, -1.62];

export function halftone() {
  const [x, z] = scrapAt;
  group(x, 0.0004, z, 0.5, () => {
    // The scrap, a triangle and a half, newsprint grey going yellow.
    const edge = (t) => 0.014 + 0.0011 * Math.sin(t * 9) + 0.00053 * Math.sin(t * 65);
    const outline = [
      [-0.016, -0.013],
      [0.016, -0.013],
      ...Array.from({ length: 41 }, (_, i) => [0.016 - 0.0008 * i, edge(1 - i / 40)]),
    ];
    add(cutout('newsTear', outline, 0.00012), 0, 0, 0, 1, 1, 1, 0xd6d0c0, 'white', 0, 0, 0, 'petal');
    plane(0.022, 0, -0.004, 0.014, 0.018, 0xd2ccbc, 'white', 0.5, -pi / 2, 0, 'petal');
    tag('p49screen', -0.002, 0.0002, 0.001, 0.024, 0, -pi / 2);
    tag('p49column', 0.022, 0.0002, -0.004, 0.012, 0.5, -pi / 2);
    // Fibres standing out of the torn edge.
    for (let k = 0; k < 26; k++) {
      const t = k / 25,
        ex = -0.016 + t * 0.03,
        ez = edge(t * 0.9375) - 0.00013;
      const a = 1.3 + Math.sin(k * 2.7) * 0.7,
        l = 0.0012 + 0.0016 * ((k * 7) % 5) * 0.25;
      line(
        ex,
        0.0001,
        ez,
        ex + Math.cos(a) * l * 0.4,
        0.0001 + l * 0.25,
        ez + Math.sin(a) * l,
        0.00005,
        0xe6e0d0,
        'pole',
        'white',
        'petal',
      );
    }
  });
  // The booklouse, on the paper near the torn edge.
  group(x + 0.004, 0.0006, z + 0.009, 1.1, () => {
    ball(0, 0.00025, 0.0002, 0.00055, 0.0004, 0.0007, 0xd8ccb0, 'white', 'porcelain');
    ball(0, 0.0002, -0.0005, 0.0004, 0.00035, 0.0004, 0xcbbd9c, 'white', 'porcelain');
    for (const s of [-1, 1])
      line(0, 0.0003, -0.0007, s * 0.0005, 0.0004, -0.0016, 0.00002, 0xa89a7c, 'pole', 'white', 'porcelain');
  });
  found(
    x,
    0,
    z,
    0.04,
    0.009,
    'small-49-4-halftone',
    'The torn corner',
    'Stood on a torn corner of the evening paper under Mel’s desk at eight millimetres, where its photograph came apart into dots.',
  );
}
