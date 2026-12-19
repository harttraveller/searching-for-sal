// The papers of the stair halls on one sheet: the notes the households
// leave for each other, a parcel label, a crate stencil. One byte a texel,
// one ink, laid over a patch of paper drawn as its own plane. Drawn in
// 'edition' mode, a ten by ten atlas whose cell rides in the colour.
import { add, group, lettering, plane, textures } from '../render.js';
import { write } from '../handwriting.js';

const cells = new Map(),
  S = 100,
  N = 10;
// 'aspect' is width over height; 'paint' draws in white on a sheet whose
// area is that of a 240 square.
export function cell(key, aspect, paint) {
  if (cells.has(key)) return;
  if (cells.size >= N * N) throw Error('The hall sheet is full: ' + key);
  if (textures.hallsSheet) throw Error('The hall sheet is drawn already: ' + key);
  cells.set(key, [cells.size, aspect, paint]);
}
// A note in someone's own hand, wrapped to the cell.
export function note(key, who, text, aspect = 0.75, px = 30, tool = '') {
  cell(key, aspect, (c, w, h) => {
    const draw = (size, color) =>
      write(c, text, w * 0.08, size * 1.25, { who, px: size, width: w * 0.84, color, tool });
    let size = px;
    while (size > 10 && draw(size, 'transparent').bottom + size * 0.5 > h) size--;
    draw(size, '#ffffff');
  });
}
function sheet() {
  if (textures.hallsSheet) return;
  lettering(
    'hallsSheet',
    N * S,
    N * S,
    null,
    0x231c19,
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
        c.fillStyle = '#ffffff';
        paint(c, w, h);
        c.restore();
      }
    },
    N * N * S * S,
  );
}
export function tag(key, x, y, z, w, yaw = 0, rx = 0, rz = 0) {
  const entry = cells.get(key);
  if (!entry) throw Error('No hall paper called ' + key);
  sheet();
  add('plane', x, y, z, w, w / entry[1], 1, entry[0], 'hallsSheet', rx, yaw, rz, 'edition');
}
// The same on its patch of paper, pinned flat to whatever is behind.
export function slip(key, x, y, z, w, paper = 0xf1e7cf, yaw = 0, rx = 0, rz = 0) {
  const [, aspect] = cells.get(key);
  group(
    x,
    y,
    z,
    yaw,
    () => {
      plane(0, 0, 0, w * 1.06, (w / aspect) * 1.06, paper);
      tag(key, 0, 0, 0.0006, w);
    },
    1,
    rx,
    rz,
  );
}
