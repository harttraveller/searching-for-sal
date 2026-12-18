// On the flags a few steps on from the potsy court: a skully board
// in white chalk, the other twin's, a square of twelve boxes round a
// thirteenth in the middle, and a red bottle cap left on the line, filled
// with candle wax for weight the way it has to be. Flicked, the cap skids
// over the flags into the next box; thirteen flicks and it sits in the
// middle. World frame, from street().
import { animateParts, lettering, plane, pole, ring, pi } from '../render.js';
import { touch } from '../touch.js';
import { hand } from '../handwriting.js';
import { egg, play } from './kit.js';

// The board's middle; the line it is played from is on its south side,
// toward where the search begins.
const X = -0.95,
  Z = 4.9,
  L = 1.5,
  ground = 0.0016;
// The boxes, as [u, v] in metres from the middle: u across the pavement
// (+x toward the kerb), v along it (+z south, away from the line).
const boxes = [
  [-0.5, 0.5],
  [0.5, -0.5],
  [0.5, 0.5],
  [-0.5, -0.5],
  [0, 0.5],
  [0.5, 0],
  [0, -0.5],
  [-0.5, 0],
  [-0.24, 0.24],
  [0.24, -0.24],
  [0.24, 0.24],
  [-0.24, -0.24],
  [0, 0],
];
const line = [0.08, 0.66];
function board() {
  const N = 256,
    m = N / L,
    px = (u) => N / 2 + u * m;
  lettering('eggSkully', N, N, null, '#f4f1e6', (c) => {
    const wob = (k) => 0.9 * Math.sin(k * 3.17) + 0.6 * Math.sin(k * 8.1);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.lineWidth = 5;
    const side = 0.17 * m;
    boxes.forEach(([u, v], i) => {
      const x = px(u),
        y = px(v);
      c.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = (k % 4) * (pi / 2) + pi / 4;
        const r = (side / 2) * Math.SQRT2;
        const fx = x + r * Math.cos(a) + wob(i * 7 + k),
          fy = y + r * Math.sin(a) + wob(i * 7 + k + 3);
        k ? c.lineTo(fx, fy) : c.moveTo(fx, fy);
      }
      c.stroke();
      c.save();
      c.translate(x, y);
      c.rotate(0.1 * Math.sin(i * 2.3));
      c.font = hand('robin', i === 12 ? 34 : 28, 'chalk');
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(String(i + 1), 0, 1);
      c.restore();
    });
    // The skull round the thirteenth: four little spikes off its corners.
    for (let k = 0; k < 4; k++) {
      const a = k * (pi / 2) + pi / 4,
        x = px(0),
        y = px(0);
      c.beginPath();
      c.moveTo(x + 0.13 * m * Math.cos(a), y + 0.13 * m * Math.sin(a));
      c.lineTo(x + 0.2 * m * Math.cos(a), y + 0.2 * m * Math.sin(a));
      c.stroke();
    }
    // The line to shoot from, scrubbed over twice.
    for (const o of [0, 2]) {
      c.beginPath();
      c.moveTo(px(-0.42), px(line[1]) + o + wob(90 + o));
      c.lineTo(px(0.42), px(line[1]) - o + wob(91 + o));
      c.stroke();
    }
  });
}
export function skully() {
  board();
  plane(X, ground, Z, L, L, 0xffffff, 'eggSkully', 0, -pi / 2, 0, 'sign');
  // Where the cap is now, as [u, v], and where it was before this flick.
  const S = [X + line[0], Z + line[1]];
  let from = line,
    to = line,
    since = -99,
    next = 0;
  const now = () => performance.now() / 1000;
  const cap = animateParts(
    S[0],
    ground,
    S[1],
    (m) => {
      const t = Math.min(1, (now() - since) / 0.55),
        e = 1 - (1 - t) ** 3,
        u = from[0] + (to[0] - from[0]) * e - line[0],
        v = from[1] + (to[1] - from[1]) * e - line[1];
      m.makeRotationY(5 * e * (next % 2 ? 1 : -1)).setPosition(u, 0, v);
      return t >= 1;
    },
    () => {
      // A crown cap, tin, with the red of the candle wax showing inside.
      pole(S[0], ground + 0.0032, S[1], 0.0135, 0.0064, 0x9a958c, 'white', 'alloy');
      ring(S[0], ground + 0.0062, S[1], 0.0132, 0.0012, 0xb4ada2, pi / 2, 0, 'alloy');
      pole(S[0], ground + 0.0058, S[1], 0.0118, 0.0012, 0x9b2a22, 'white', 'lit');
    },
    3,
  );
  cap.asleep = true;
  const target = touch(S[0], ground + 0.005, S[1], 0.04, 2.3, () => (next === 13 ? 'Pick up the bottle cap' : 'Flick the bottle cap'), () => {
    if (now() - since < 0.6) return;
    from = to;
    if (next === 13) {
      // Back to the line to start again.
      to = line;
      next = 0;
      play('skully', 0);
    } else {
      to = boxes[next];
      next++;
      play('skully', next);
      if (next === 13) egg('skully', 'Skully', 'Flicked the bottle cap round the skully board on Hudson Street, one to twelve and into the skull.');
    }
    since = now();
    cap.asleep = false;
    target.at.set(X + to[0], ground + 0.005, Z + to[1]);
  });
}
