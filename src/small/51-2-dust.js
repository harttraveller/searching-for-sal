// 51 Hudson, second floor, Ed Vega's: under the chair at the score table,
// where nobody sweeps, a dust ball has rolled up against a chair foot: red
// wool from the armchair's cover, grey fibres from the carpet, one long
// dark hair, flakes of skin, a cat's guard hair from the yard (Asha feeds
// Dutch). A house dust mite, a third of a millimetre, works at the
// flakes. Beside it lie the cap of a blue pen and one of the chads from
// Ed's punch: every conductor's punch cuts its own registered shape, and
// his is a star. At eight millimetres the dust ball is a thicket taller
// than the visitor, and the chad a fallen sign.
import { add, ball, group, line, pi, plane, pole } from '../render.js';
import { found } from './kit-49-51.js';

const h = (k) => {
  const s = Math.sin(k * 91.7 + 47.3) * 24634.6345;
  return s - Math.floor(s);
};
export const dustAt = [-2.38, -1.76];

function mite(x, z, yaw) {
  group(x, 0.00012, z, yaw, () => {
    ball(0, 0.0001, 0, 0.00022, 0.00016, 0.0003, 0xe2d6bc, 'white', 'porcelain');
    ball(0, 0.000082, -0.000142, 0.000117, 0.000107, 0.000115, 0x977458, 'white', 'petal');
    for (let k = 0; k < 4; k++)
      for (const s of [-1, 1]) {
        const t = k - 1.5,
          b = s * (0.00022 - 0.00005 * Math.abs(t));
        const knee = [b, 0.000126, t * 0.000108];
        line(s * 0.000064, 0.000094, t * 0.000056, ...knee, 0.000017, 0xcdbf9e, 'pole', 'white', 'porcelain');
        line(...knee, b * 1.28, 0.00001, t * 0.000158, 0.000012, 0xbda97e, 'pole', 'white', 'petal');
        line(
          b * 1.28,
          0.00001,
          t * 0.000158,
          b * 1.35,
          0.00001,
          t * 0.000184,
          0.000009,
          0x9e8559,
          'pole',
          'white',
          'petal',
        );
      }
  });
}

export function dustBall() {
  const [x, z] = dustAt;
  // The thicket: fibres wound round a loose core, every one a straight
  // segment, the colours of what the room is made of.
  const cols = [0x8a2e24, 0x9b9488, 0x7d776e, 0xa8a196, 0x8a2e24, 0xb3aca0];
  ball(x, 0.0028, z, 0.0085, 0.0055, 0.0075, 0x9c968c, 'white', 'petal');
  for (let k = 0; k < 70; k++) {
    const a = h(k) * 2 * pi,
      b = (h(k + 99) - 0.5) * 1.6,
      r = 0.003 + h(k + 7) * 0.004,
      l = 0.004 + h(k + 13) * 0.007;
    const px = x + Math.cos(a) * r,
      pz = z + Math.sin(a) * r * 0.9,
      py = 0.0028 + Math.sin(b) * 0.0028;
    const da = a + pi / 2 + (h(k + 3) - 0.5);
    line(px - Math.cos(da) * l * 0.5, Math.max(0.0002, py - b * 0.001), pz - Math.sin(da) * l * 0.5, px + Math.cos(da) * l * 0.5, Math.max(0.0002, py + b * 0.001), pz + Math.sin(da) * l * 0.5, 0.00006, cols[k % 6], 'pole', 'white', 'petal');
  }
  // One long hair, out across the boards.
  line(x + 0.003, 0.003, z, x + 0.06, 0.0002, z + 0.03, 0.00004, 0x2a221e, 'pole', 'white', 'petal');
  line(x + 0.06, 0.0002, z + 0.03, x + 0.1, 0.0002, z + 0.026, 0.00004, 0x2a221e, 'pole', 'white', 'petal');
  // A cat's guard hair, pale with a dark tip.
  line(x - 0.004, 0.004, z + 0.002, x - 0.03, 0.0003, z - 0.012, 0.00005, 0xd8c8a8, 'pole', 'white', 'petal');
  // Skin flakes on the boards round it.
  for (let k = 0; k < 9; k++) plane(x - 0.012 + h(k + 40) * 0.03, 0.0003, z + 0.008 + h(k + 60) * 0.012, 0.0009, 0.0007, 0xe6dccb, 'white', h(k) * 3, -pi / 2, 0, 'petal');
  mite(x - 0.006, z + 0.012, 0.6);
  // The chad: a star of card a little over two millimetres.
  group(x + 0.016, 0.0002, z + 0.012, 0.4, () => {
    for (let k = 0; k < 5; k++) plane(0, 0, 0, 0.0007, 0.0024, 0xe0c88e, 'white', 0, -pi / 2, (k / 5) * 2 * pi, 'petal');
  });
  // The pen cap, blue, with its clip.
  group(x - 0.02, 0, z - 0.01, 1.2, () => {
    add('pole', 0, 0.0042, 0, 0.0084, 0.032, 0.0084, 0x1f3f8a, 'white', 0, 0, pi / 2, 'alloy');
    add('cap', -0.0172, 0.0042, 0, 0.0084, 0.003, 0.0084, 0x1f3f8a, 'white', 0, 0, pi / 2, 'alloy');
    pole(0.004, 0.0088, 0, 0.0009, 0.0004, 0x1a357a, 'white', 'alloy');
    add('box', -0.002, 0.0089, 0, 0.022, 0.0007, 0.0018, 0x1a357a, 'white', 0, 0, 0, 'alloy');
  });
  found(x, 0, z, 0.05, 0.009, 'small-51-2-dust', 'Under Ed’s chair', 'Walked into the dust ball under Ed Vega’s chair at eight millimetres and found a house dust mite at work and one of his star-shaped punch chads.');
}
