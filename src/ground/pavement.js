// The pavement of Hudson Street, flag by flag. The flags were laid in
// different years by different contractors: most are old concrete gone
// warm and open-grained, one row in front of 44 was replaced pale and new
// last year after the gas work, the run in front of 50 is the old
// bluestone the city never got round to taking up, and one flag beside the
// pit at 44 has been cracked across and lifted by the plane tree's root.
// The colour of each flag is chosen here; the face (age, wear, joints,
// where it is dry in the low sun and where water stands) is painted by the
// shader block below, spliced into the street's 'ground' mode by asphalt.js.
import { add, box, plane } from '../render.js';
import { terrain } from '../perches.js';
import { point } from '../render.js';

const tone = (side, k, j) => {
  const h = Math.abs(Math.sin((k + 31) * 12.9898 + (j + 3 * side) * 78.233) * 43758.5453) % 1;
  if (!side && k === 4) return 0xe7e4dc; // the replaced row
  if (!side && k >= -11 && k <= -7) return 0x9ba3ad; // bluestone
  return [0xcfc6b6, 0xd6cdbd, 0xc4bcb0, 0xdad2c3, 0xbdb4a6, 0xd2cbc0][Math.floor(h * 6)];
};
// The flag the root lifted: west row, k = 6, j = 1 (x -2.15…-0.25, z
// 10.51…12.42). The crack runs along x = -1.0; the eastern piece, toward
// the pit, rises 13 mm at its far edge.
export const lifted = { x0: -1.0, x1: -0.25, z0: 10.51, z1: 12.42, rise: 0.013 };
export function flag(side, k, j, x, z, w, hue) {
  const c = tone(side, k, j) ?? hue;
  if (!side && k === 6 && j === 1) {
    const { x0, x1, rise } = lifted,
      a = rise / (x1 - x0);
    const left = x - w / 2;
    box((left + x0) / 2, -0.053, z, x0 - left - 0.002, 0.106, 1.9, c, 'stone', 0, 0, 0, 'ground');
    const half = (x1 - x0) / 2;
    add('box', (x0 + x1) / 2 + 0.001, -0.053 + half * a, z, x1 - x0 - 0.002, 0.106, 1.9, 0xc9c0b0, 'stone', 0, 0, a, 'ground');
    // Every size walks up the tilt, the smallest over the lip of the crack.
    terrain(point((x0 + x1) / 2, 0, z), point((x0 + x1) / 2 + 1, 0, z), x1 - x0 - 0.004, 1.88, (u) =>
      Math.max(0, (u + half) * a),
    );
    return;
  }
  box(x, -0.053, z, w, 0.106, 1.9, c, 'stone', 0, 0, 0, 'ground');
}
// Granite kerb stones, each cut from a different block.
export const kerbTone = (side, k) =>
  [0xb9b3ac, 0xa9a6a3, 0xc2b8ae, 0xb0aaa6, 0x9fa0a2, 0xbdb2a8][Math.abs(k * 7 + side * 3) % 6];

// The concrete contractor's stamp in a corner of the flag at the start of
// the walk (west, k = 5, j = 1), pressed into the wet concrete in 1987.
export function stamp(tag) {
  tag('stamp', -0.47, 0.0006, 10.22, 0.2, Math.PI, -Math.PI / 2, 0);
}
