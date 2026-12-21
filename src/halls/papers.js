// A sheet of small papers for the halls' working things: what is in the
// letter boxes, the cards in their name slots, the tags on the meters and
// on the extinguishers. One byte a texel and one ink, laid over a patch of
// paper drawn as its own plane, in 'edition' mode: a ten by ten atlas whose
// cell rides in the colour (the same as sheet.js, at a size of one's own).
import { add, group, lettering, plane, textures } from '../render.js';

const N = 10;
export function atlas(name, S, ink = 0x231c19) {
  const cells = new Map();
  // 'aspect' is width over height; 'paint' draws in white on a sheet whose
  // area is that of a 240 square.
  function cell(key, aspect, paint) {
    if (cells.has(key)) return;
    if (cells.size >= N * N) throw Error('The sheet ' + name + ' is full: ' + key);
    if (textures[name]) throw Error('The sheet ' + name + ' is drawn already: ' + key);
    cells.set(key, [cells.size, aspect, paint]);
  }
  function sheet() {
    if (textures[name]) return;
    lettering(
      name,
      N * S,
      N * S,
      null,
      ink,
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
      true,
    );
  }
  const aspect = (key) => {
    const entry = cells.get(key);
    if (!entry) throw Error('No paper called ' + key + ' on ' + name);
    return entry[1];
  };
  // The ink alone, w wide, facing +z in the current frame.
  function tag(key, x, y, z, w, yaw = 0, rx = 0, rz = 0) {
    const entry = cells.get(key);
    if (!entry) throw Error('No paper called ' + key + ' on ' + name);
    sheet();
    add('plane', x, y, z, w, w / entry[1], 1, entry[0], name, rx, yaw, rz, 'edition');
  }
  // The same on its patch of paper.
  function slip(key, x, y, z, w, paper = 0xf1e7cf, yaw = 0, rx = 0, rz = 0) {
    const a = aspect(key);
    group(
      x,
      y,
      z,
      yaw,
      () => {
        plane(0, 0, 0, w, w / a, paper);
        tag(key, 0, 0, 0.0005, w);
      },
      1,
      rx,
      rz,
    );
  }
  return { cell, tag, slip, aspect, has: (key) => cells.has(key) };
}
