// The small print of the Night Owl on one sheet: the reservation book,
// the coat-check tickets, the tape on the light board, the bar's tab,
// the papers in the green-room crate and under the bandstand.
// One byte a texel, one ink; a label is the ink alone, laid over paper.
import { add, group, lettering, plane, textures } from '../render.js';

const cells = new Map(),
  S = 112,
  N = 10; // the 'edition' shader reads a 10 by 10 atlas
// 'aspect' is the label's width over its height; 'paint' draws it in white
// on a sheet 'w' by 'h' whose area is that of a 240 square.
export function cell(key, aspect, paint) {
  if (cells.has(key)) return;
  if (cells.size >= N * N) throw Error('The Night Owl sheet is full: ' + key);
  cells.set(key, [cells.size, aspect, paint]);
}
function sheet() {
  if (textures.owlSheet) return;
  lettering(
    'owlSheet',
    N * S,
    N * S,
    null,
    0x2a1c18,
    (c) => {
      for (const [i, aspect, paint] of cells.values()) {
        const w = 240 * Math.sqrt(aspect),
          h = 240 / Math.sqrt(aspect);
        c.save();
        c.translate((i % N) * S, Math.floor(i / N) * S);
        c.scale(S / w, S / h);
        c.beginPath();
        c.rect(0, 0, w, h);
        c.clip();
        c.textAlign = 'left';
        c.textBaseline = 'alphabetic';
        paint(c, w, h);
        c.restore();
      }
    },
    N * N * S * S,
  );
}
// A label 'w' wide with its middle at (x, y, z), facing +z before the turns.
export function tag(key, x, y, z, w, yaw = 0, rx = 0, rz = 0) {
  const entry = cells.get(key);
  if (!entry) throw Error('No Night Owl label called ' + key);
  sheet();
  add('plane', x, y, z, w, w / entry[1], 1, entry[0], 'owlSheet', rx, yaw, rz, 'edition');
}
// The same on a patch of paper.
export function slip(key, x, y, z, w, paper = 0xf3e6c8, yaw = 0, rx = 0, rz = 0, margin = 1.08) {
  const [, aspect] = cells.get(key);
  group(
    x,
    y,
    z,
    yaw,
    () => {
      plane(0, 0, 0, w * margin, (w / aspect) * margin, paper);
      tag(key, 0, 0, 0.0006, w);
    },
    1,
    rx,
    rz,
  );
}
// Lying flat on a top, face up, its top edge toward -z before the turn.
export const flatSlip = (key, x, y, z, w, paper, yaw = 0) => slip(key, x, y, z, w, paper, yaw, -Math.PI / 2);
