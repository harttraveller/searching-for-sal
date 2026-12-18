// Vera's signal flags, run across the room "high enough for a tall fellow to
// walk under in a hat" (docs/people/vera.md). Eight flags of the
// International Code, bunting cloth, toggled one under the next on a
// halyard that sags between two cup hooks. They spell her terminal:
// S T G E O R G E, read from the window end. Built of thin boxes, so the
// cloth shows its pattern from both sides and costs no canvas.
import * as T from 'three';
import { add, box, line, ball, shapes } from '../render.js';
import { rng } from './kit.js';

const red = 0xc0222e,
  yellow = 0xf0c21c,
  blue = 0x1d3f8f,
  white = 0xf1ede2,
  hook = 0x8a7a5a,
  rope = 0xd9ceb0;

// A right-angled triangle of cloth, legs along +x and +y from the origin.
function wedgeShape() {
  if (shapes.secondWedge) return;
  const s = new T.Shape();
  s.moveTo(0, 0);
  s.lineTo(1, 0);
  s.lineTo(0, 1);
  s.closePath();
  shapes.secondWedge = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5);
}

// Each flag is drawn in a W × H rectangle centred on (0, 0), hoist at -x.
// p(x0, y0, x1, y1, colour): a block of cloth in flag units (0…1 from the
// hoist and from the top).
const designs = {
  S: (p) => {
    p(0, 0, 1, 1, white);
    p(0.33, 0.25, 0.67, 0.75, blue);
  },
  T: (p) => {
    p(0, 0, 1 / 3, 1, red);
    p(1 / 3, 0, 2 / 3, 1, white);
    p(2 / 3, 0, 1, 1, blue);
  },
  G: (p) => {
    for (let i = 0; i < 6; i++) p(i / 6, 0, (i + 1) / 6, 1, i % 2 ? blue : yellow);
  },
  E: (p) => {
    p(0, 0, 1, 0.5, blue);
    p(0, 0.5, 1, 1, red);
  },
  R: (p) => {
    p(0, 0, 1, 1, red);
    p(0.42, 0, 0.58, 1, yellow);
    p(0, 0.4, 1, 0.6, yellow);
  },
  // O is halved on the diagonal: red in the upper fly, yellow at the lower hoist.
  O: (p, tri) => {
    tri(1, 0, red);
    tri(0, 1, yellow);
  },
};

export function veraFlags() {
  wedgeShape();
  const r = rng('vera-flags');
  const word = 'STGEORGE';
  const W = 0.62,
    H = 0.52,
    z = -3.064;
  // The halyard: from a cup hook at each end wall, sagging 9 cm.
  const x0 = -4.86,
    x1 = 4.86,
    top = 2.995,
    sag = 0.09;
  const yAt = (x) => top - sag * (1 - ((2 * (x - x0)) / (x1 - x0) - 1) ** 2);
  let px = x0,
    py = top;
  for (let i = 1; i <= 24; i++) {
    const x = x0 + ((x1 - x0) * i) / 24,
      y = yAt(x);
    line(px, py, z, x, y, z, 0.0045, rope);
    px = x;
    py = y;
  }
  for (const x of [x0 + 0.01, x1 - 0.01]) ball(x, top + 0.008, z, 0.022, 0.022, 0.022, hook, 'white', 'metal');
  for (let i = 0; i < word.length; i++) {
    const cx = -3.88 + i * 1.063,
      yTop = yAt(cx) - 0.03,
      sway = (r() - 0.5) * 0.06,
      lean = 0.04 + r() * 0.05;
    const hx = cx - W / 2;
    // Toggle and becket at the hoist: a wooden peg and a loop of line.
    line(hx, yAt(hx), z, hx, yTop, z, 0.003, rope);
    box(hx - 0.012, yTop + 0.012, z, 0.05, 0.011, 0.011, 0x7b5a36, 'wood', 0, 0, 0.3);
    line(hx, yTop - H, z, hx, yTop - H - 0.06, z, 0.003, rope);
    // The cloth sways about the hoist's top corner; blocks are placed from
    // it so the pattern stays together.
    designs[word[i]](
      (a, b, c, d, colour) => {
        const mx = (a + c) / 2,
          my = (b + d) / 2;
        const dx = mx * W,
          dy = -my * H;
        const cs = Math.cos(sway),
          sn = Math.sin(sway);
        add(
          'box',
          hx + dx * cs - dy * sn,
          yTop + dx * sn + dy * cs,
          z + Math.sin(lean) * dy,
          (c - a) * W,
          (d - b) * H,
          0.004 + (colour === white ? 0 : 0.0006),
          colour,
          'white',
          lean,
          0,
          sway,
        );
      },
      (u, v, colour) => {
        const dx = u * W,
          dy = -v * H;
        const cs = Math.cos(sway),
          sn = Math.sin(sway);
        add('secondWedge', hx + dx * cs - dy * sn, yTop + dx * sn + dy * cs, z + Math.sin(lean) * dy, W, H, 0.0046, colour, 'white', lean, 0, sway + (u ? Math.PI : 0));
      },
    );
  }
}
