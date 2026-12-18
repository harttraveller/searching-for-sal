// Outside 44: the coal-hole cover the dry-goods shop took its coal through,
// cast by J. B. & J. M. Cornell of Centre Street. The frame has worn and the
// lid sits a few millimetres proud on one side, so a full-size foot rocks
// it and it clanks. Built in the shop frame of 44, from facade().
import { add, animateParts, canvas, plane, pi, ring } from '../render.js';
import { at, egg, every, play } from './kit.js';

const X = -2.62,
  Z = 1.04,
  R = 0.205;
function face() {
  canvas('eggCoalHole', 256, 256, (c, w) => {
    const m = w / 2;
    c.fillStyle = '#2b2724';
    c.fillRect(0, 0, w, w);
    // Raised work: a rim, a ring of lettering, a sixteen-point star of
    // ribs, worn bright on top where shoes go.
    c.strokeStyle = '#6d655c';
    c.lineWidth = 7;
    c.beginPath();
    c.arc(m, m, m - 6, 0, 2 * pi);
    c.stroke();
    c.lineWidth = 3;
    c.beginPath();
    c.arc(m, m, m - 42, 0, 2 * pi);
    c.stroke();
    for (let k = 0; k < 16; k++) {
      const a = (k * pi) / 8;
      c.beginPath();
      c.moveTo(m + 14 * Math.cos(a), m + 14 * Math.sin(a));
      c.lineTo(m + (m - 46) * Math.cos(a + pi / 16), m + (m - 46) * Math.sin(a + pi / 16));
      c.lineTo(m + (m - 46) * Math.cos(a - pi / 16), m + (m - 46) * Math.sin(a - pi / 16));
      c.closePath();
      c.fillStyle = k % 2 ? '#4a443e' : '#5b544c';
      c.fill();
    }
    c.fillStyle = '#7c746a';
    c.beginPath();
    c.arc(m, m, 14, 0, 2 * pi);
    c.fill();
    const words = 'J. B. & J. M. CORNELL  •  141 CENTRE ST. N. Y.  •  1888  •  ';
    c.font = 'bold 17px Georgia';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (let k = 0; k < words.length; k++) {
      const a = (k / words.length) * 2 * pi - pi / 2;
      c.save();
      c.translate(m + (m - 24) * Math.cos(a), m + (m - 24) * Math.sin(a));
      c.rotate(a + pi / 2);
      c.fillText(words[k], 0, 0);
      c.restore();
    }
    // Wear: a bright crescent toward the shop door.
    const g = c.createRadialGradient(m * 0.8, m * 1.2, 4, m, m, m);
    g.addColorStop(0, '#ffffff22');
    g.addColorStop(1, '#ffffff00');
    c.fillStyle = g;
    c.fillRect(0, 0, w, w);
  });
}
export function coalHole(id) {
  if (id !== 0) return;
  face();
  // The frame, set flush in the flag, and a rust ring where water stands.
  ring(X, 0.0015, Z, R + 0.018, 0.012, 0x3a2e26, pi / 2, 0, 'alloy');
  plane(X, 0.0012, Z, 2 * R + 0.07, 2 * R + 0.07, 0x6a4a34, 'white', 0, -pi / 2, 0, 'alloy');
  let since = -1;
  const lid = animateParts(
    X,
    0,
    Z,
    (m) => {
      const t = since < 0 ? 9 : (performance.now() - since) / 1000;
      const tilt = t < 0.35 ? 0.03 * Math.sin((t / 0.35) * pi) : 0;
      m.makeRotationX(tilt);
      return t > 0.4;
    },
    () => {
      add('pole', 0, 0.004, 0, 2 * R, 0.008, 2 * R, 0x3a3530, 'white', 0, 0, 0, 'alloy');
      plane(0, 0.0085, 0, 2 * R, 2 * R, 0xffffff, 'eggCoalHole', pi / 2, -pi / 2, 0, 'alloy');
    },
    12,
  );
  const where = at(X, 0, Z);
  let on = false;
  every((s) => {
    const here = s.size === 0 && Math.abs(s.feet) < 0.05 && Math.hypot(s.x - where[0], s.z - where[2]) < R + 0.12;
    if (here && !on) {
      since = performance.now();
      lid.asleep = false;
      play('clank');
      egg('coal-hole', 'Cornell, 1888', 'Stepped on the coal-hole cover outside 44 and felt it rock in its frame.');
    }
    on = here;
  });
}
