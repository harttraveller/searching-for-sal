// On the flags outside 44, a step north of where the search begins: a
// potsy court in yellow chalk, drawn after school by the Park twins from
// across the street, one to eight, with the fours and fives and sevens and
// eights side by side and a lumpy semicircle at the top. The rows are
// tuned: walked in order, each sounds a step higher than the last, and the
// semicircle at the top finishes the scale. World frame, from street().
import { lettering, plane, pi } from '../render.js';
import { hand } from '../handwriting.js';
import { egg, every, play } from './kit.js';

// The court lies along the street, square 1 to the south (+z).
const X = -1.02,
  Z = 8.78,
  S = 0.42,
  // [row, column] of each square: column 0 is a single square across the
  // court, -1 and 1 the two halves of a pair.
  cells = [
    [0, 0],
    [1, 0],
    [2, 0],
    [3, -1],
    [3, 1],
    [4, 0],
    [5, -1],
    [5, 1],
  ];
function court() {
  // 2 courts wide, 6.6 squares long; one texel is about 4.4 mm.
  const W = 192,
    H = 704,
    u = W / 2;
  lettering('eggPotsy', W, H, null, '#efe0a2', (c) => {
    const wob = (k) => 2.2 * Math.sin(k * 2.71) + 1.4 * Math.sin(k * 7.3);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    // Two passes of a fat stick of chalk, a little apart.
    for (const pass of [0, 1]) {
      c.lineWidth = pass ? 3.2 : 4.6;
      c.globalAlpha = pass ? 0.75 : 1;
      const o = pass * 1.6;
      const seg = (x0, y0, x1, y1, k) => {
        c.beginPath();
        c.moveTo(x0 + o + wob(k), y0 + wob(k + 1));
        c.quadraticCurveTo((x0 + x1) / 2 + wob(k + 2), (y0 + y1) / 2 + wob(k + 3), x1 + wob(k + 4) - o, y1 + wob(k + 5));
        c.stroke();
      };
      for (let r = 0; r < 6; r++) {
        const y1 = H - 8 - r * u,
          y0 = y1 - u,
          pair = r === 3 || r === 5;
        seg(u / 2, y1, (3 * u) / 2, y1, r * 6);
        seg(u / 2, y0, (3 * u) / 2, y0, r * 6 + 1);
        seg(u / 2, y1, u / 2, y0, r * 6 + 2);
        seg((3 * u) / 2, y1, (3 * u) / 2, y0, r * 6 + 3);
        if (pair) seg(u, y1, u, y0, r * 6 + 4);
      }
      // The top, drawn round in one go, a little wide on the left.
      c.beginPath();
      const top = H - 8 - 6 * u;
      c.moveTo(u / 2 + o, top);
      c.bezierCurveTo(u / 2 - 6, top - u * 0.62, (3 * u) / 2 + 2, top - u * 0.58, (3 * u) / 2 - o, top + 1);
      c.stroke();
    }
    c.globalAlpha = 1;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    cells.forEach(([r, col], i) => {
      const x = u + (col * u) / 2,
        y = H - 8 - (r + 0.5) * u;
      c.font = hand('littlelou', col ? 34 : 44, 'chalk');
      c.save();
      c.translate(x, y);
      // Written facing whoever stands at square 1.
      c.rotate(0.12 * Math.sin(i * 1.9));
      c.fillText(String(i + 1), 0, 0);
      c.restore();
    });
    // A pebble's scuff where the potsy landed most often.
    c.globalAlpha = 0.4;
    c.beginPath();
    c.arc(u + 6, H - 8 - 2.4 * u, 7, 0, 2 * pi);
    c.fill();
  });
}
export function potsy() {
  court();
  // 2 squares wide on the canvas, so the plane is twice the court's width;
  // its middle half carries the court.
  const w = 2 * S,
    h = (704 / 192) * w;
  plane(X, 0.0014, Z - h / 2 + (8 / 704) * h, w, h, 0xffffff, 'eggPotsy', 0, -pi / 2, 0, 'sign');
  let next = 0,
    inside = -1;
  const which = (x, z) => {
    const r = Math.floor((Z - z) / S),
      v = (x - X) / S;
    if (r === 6) return Math.hypot(v, ((Z - z) / S - 6) / 1.2) < 0.5 ? 8 : -1;
    if (Math.abs(v) > 0.5 || r < 0 || r > 5) return -1;
    return cells.findIndex(([row, col]) => row === r && (col === 0 || (col < 0) === (v < 0)));
  };
  every((s) => {
    if (s.size !== 0 || Math.abs(s.feet) > 0.05) return void (inside = -1);
    const k = which(s.x, s.z);
    if (k === inside) return;
    inside = k;
    if (k < 0) return;
    // The two halves of a pair count as the same step.
    const step = [0, 1, 2, 3, 3, 4, 5, 5, 6][k];
    if (step === next) {
      play('chalk', next);
      next++;
      if (next === 7) {
        next = 0;
        egg('potsy', 'Potsy', 'Walked the chalk potsy court outside 44 square by square and heard it climb the scale.');
      }
    } else if (step === 0) {
      play('chalk', 0);
      next = 1;
    } else if (step !== next - 1) next = 0;
  });
}
