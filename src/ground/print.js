// One sheet for every word printed, pressed or written on the street's
// ground and the small things on it: a 10 by 10 atlas read in 'edition'
// mode, the cell riding in the colour's blue channel, one ink. Each print
// is its ink only, laid a hair above the thing it is printed on.
import { add, lettering, textures } from '../render.js';
import { hand } from '../handwriting.js';

const cells = new Map(),
  S = 100,
  N = 10;
const name = 'groundPrint';
export function cell(key, aspect, paint) {
  if (cells.has(key)) return;
  if (cells.size >= N * N) throw Error('The ground sheet is full: ' + key);
  if (textures[name]) throw Error('The ground sheet is drawn already: ' + key);
  cells.set(key, [cells.size, aspect, paint]);
}
// Centred lines of type; '|' breaks a line. Sizes are in a cell 240 units
// on its geometric mean side.
export function printed(key, text, aspect, px, face = 'Helvetica, Arial, sans-serif', weight = 'bold') {
  cell(key, aspect, (c, w, h) => {
    const lines = text.split('|');
    c.font = `${weight} ${px}px ${face}`;
    c.textAlign = 'center';
    lines.forEach((t, i) => c.fillText(t, w / 2, h / 2 + (i - (lines.length - 1) / 2) * px * 1.15 + px * 0.35, w * 0.94));
  });
}
export function written(key, who, text, aspect, px) {
  cell(key, aspect, (c, w, h) => {
    const lines = text.split('|');
    c.font = hand(who, px);
    c.textAlign = 'center';
    lines.forEach((t, i) => c.fillText(t, w / 2, h / 2 + (i - (lines.length - 1) / 2) * px * 1.2 + px * 0.35, w * 0.94));
  });
}
function sheet() {
  if (textures[name]) return;
  lettering(
    name,
    N * S,
    N * S,
    null,
    0x2a2421,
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
        c.fillStyle = c.strokeStyle = '#ffffff';
        paint(c, w, h);
        c.restore();
      }
    },
    N * N * S * S,
  );
}
// The ink of a print, 'w' wide, its middle at (x, y, z), facing +z; lying
// face up with rx = -pi / 2.
export function tag(key, x, y, z, w, yaw = 0, rx = -Math.PI / 2, rz = 0) {
  const entry = cells.get(key);
  if (!entry) throw Error('No ground print called ' + key);
  sheet();
  add('plane', x, y, z, w, w / entry[1], 1, entry[0], name, rx, yaw, rz, 'edition');
}
