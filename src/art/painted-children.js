// School pictures, in the flats where children live. A six-year-old puts
// the sky in a band across the top and the ground in a band across the
// bottom, stands everything on the bottom edge, gives people round heads
// and stick arms out sideways, shows the inside of a house through its
// wall and writes the name big with one letter backward. By ten the sky
// comes down to meet the ground, things overlap and get smaller farther
// off, a box has a side, shading is tried with the side of the pencil,
// and the name is small in the corner with the class.
import { piece } from './registry.js';
import { tooth } from './painter.js';
import { hand } from '../handwriting.js';
import { rng, css, mix, noise, tau, sin, cos, min, max, PI, paper } from './kit.js';

// A line drawn by a hand that is still learning: it wobbles, overshoots
// a corner and does not quite close.
function wobbly(g, pts, r, shake = 4, close = false) {
  shake *= g.shakeK ?? 1;
  g.beginPath();
  const n = pts.length / 2;
  for (let i = 0; i < n; i++) {
    const x = pts[2 * i] + (r() - 0.5) * shake,
      y = pts[2 * i + 1] + (r() - 0.5) * shake;
    if (i) {
      const px = pts[2 * i - 2],
        py = pts[2 * i - 1];
      g.quadraticCurveTo((px + x) / 2 + (r() - 0.5) * shake * 2, (py + y) / 2 + (r() - 0.5) * shake * 2, x, y);
    } else g.moveTo(x, y);
  }
  if (close) g.lineTo(pts[0] + (r() - 0.5) * shake * 1.5, pts[1] + (r() - 0.5) * shake * 1.5);
}
// Colouring in with a crayon: back-and-forth strokes inside a shape, going
// over the line here and there and leaving paper showing.
function crayon(g, pts, colour, r, { angle = -0.5, gap = 7, width = 6, alpha = 0.8, over = 4 } = {}) {
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (let i = 0; i < pts.length; i += 2) {
    x0 = min(x0, pts[i]);
    x1 = max(x1, pts[i]);
    y0 = min(y0, pts[i + 1]);
    y1 = max(y1, pts[i + 1]);
  }
  g.save();
  g.beginPath();
  for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i] + (r() - 0.5) * over, pts[i + 1] + (r() - 0.5) * over);
  g.closePath();
  g.clip();
  g.strokeStyle = css(colour);
  g.lineWidth = width;
  g.lineCap = 'round';
  g.globalAlpha = alpha;
  const c = cos(angle),
    s = sin(angle),
    cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2,
    R = Math.hypot(x1 - x0, y1 - y0) / 2 + 10;
  // Each pass of the crayon on its own: the hand tires, presses harder,
  // the angle drifts, a stroke stops short.
  let flip = 1;
  for (let v = -R; v < R; v += gap * (0.6 + r() * 0.9)) {
    const a = -R * (0.85 + r() * 0.3),
      b = R * (0.7 + r() * 0.45),
      tilt = (r() - 0.5) * 0.25,
      cc = Math.cos(angle + tilt),
      ss = Math.sin(angle + tilt),
      bow = (r() - 0.5) * gap * 3;
    g.globalAlpha = alpha * (0.55 + r() * 0.45);
    g.lineWidth = width * (0.7 + r() * 0.6);
    g.beginPath();
    g.moveTo(cx + cc * a * flip - ss * v, cy + ss * a * flip + cc * v);
    g.quadraticCurveTo(cx - ss * (v + bow), cy + cc * (v + bow), cx + cc * b * flip - ss * (v + gap * 0.4), cy + ss * b * flip + cc * (v + gap * 0.4));
    g.stroke();
    flip = -flip;
  }
  g.restore();
}
// Poster paint: thick, flat, a brush too big for the job, wet edges.
function poster(g, pts, colour, r, shake = 6) {
  g.fillStyle = css(colour);
  g.globalAlpha = 0.93;
  wobbly(g, pts, r, shake, true);
  g.fill();
  // The brush going round the edge again, and a lighter streak inside.
  g.strokeStyle = css(mix(colour, '#000000', 0.12));
  g.lineWidth = 5;
  g.globalAlpha = 0.5;
  g.stroke();
  g.globalAlpha = 1;
}
function child(name, spec) {
  return piece(name, {
    family: 'child',
    ...spec,
    paint(g, w, h, r) {
      paper(g, w, h, spec.paper ?? '#e9d9a8', r, 0.8);
      spec.draw(g, w, h, r);
      delete g.shakeK;
      tooth(g, w, h, 0.22, w / 240);
      // Four corners of tape, yellowed, and a fold where it went home in a bag.
      g.fillStyle = 'rgba(120,100,60,0.08)';
      g.fillRect(0, h * 0.5 - 3, w, 6);
    },
  });
}

// Robin, first grade, P.S. 3, 2024: the house in Sunset Park, the one they
// lived in as babies, with two red roofs so it can be found from the F train.
child('robin-house', {
  w: 1000,
  h: 760,
  px: 150000,
  paper: '#e8d6a2',
  draw(g, w, h, r) {
    g.shakeK = 3;
    // The sky: a blue band across the top, painted in long swipes.
    for (let i = 0; i < 6; i++) poster(g, [0, i * 18, w, i * 16 + 4, w, i * 18 + 40, 0, i * 16 + 44], '#3d6fc4', r, 10);
    // The sun in the corner, rays all round, and a face.
    poster(g, [880, 60, 940, 80, 950, 140, 900, 170, 850, 140, 840, 90], '#f2c12e', r, 8);
    g.strokeStyle = '#f2c12e';
    g.lineWidth = 9;
    g.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * tau;
      wobbly(g, [895 + cos(a) * 70, 115 + sin(a) * 70, 895 + cos(a) * 120, 115 + sin(a) * 120], r, 6);
      g.stroke();
    }
    g.fillStyle = '#2a2420';
    g.fillRect(878, 100, 9, 9);
    g.fillRect(906, 100, 9, 9);
    g.strokeStyle = '#2a2420';
    g.lineWidth = 5;
    wobbly(g, [875, 130, 895, 145, 918, 128], r, 2);
    g.stroke();
    // Grass along the bottom.
    poster(g, [0, 690, w, 680, w, h, 0, h], '#3e9a3a', r, 8);
    g.strokeStyle = '#2d7a2a';
    g.lineWidth = 5;
    for (let x = 10; x < w; x += 22) {
      wobbly(g, [x, 690, x + 6, 650 - r() * 20], r, 3);
      g.stroke();
    }
    // The house: brown, standing on the grass, with two red roofs.
    poster(g, [250, 690, 250, 360, 720, 360, 720, 690], '#8a5a34', r, 8);
    poster(g, [230, 370, 360, 210, 490, 370], '#d0302a', r, 8);
    poster(g, [480, 370, 610, 200, 740, 370], '#d0302a', r, 8);
    // Windows with crosses, and the people inside them.
    for (const [x, y] of [
      [300, 420],
      [560, 420],
    ]) {
      poster(g, [x, y, x + 110, y, x + 110, y + 100, x, y + 100], '#f6f0d0', r, 4);
      g.strokeStyle = '#2a2420';
      g.lineWidth = 5;
      wobbly(g, [x + 55, y, x + 55, y + 100], r, 3);
      g.stroke();
      wobbly(g, [x, y + 50, x + 110, y + 50], r, 3);
      g.stroke();
    }
    // The door, and the steps, and Dad with a baby on each arm.
    poster(g, [450, 690, 450, 560, 530, 560, 530, 690], '#3a2a1e', r, 4);
    const fig = (x, y, s, col) => {
      g.strokeStyle = '#2a2420';
      g.lineWidth = 6;
      g.beginPath();
      g.arc(x, y, 26 * s, 0, tau);
      g.fillStyle = '#f0c8a0';
      g.fill();
      g.stroke();
      g.fillStyle = '#2a2420';
      g.fillRect(x - 10 * s, y - 6 * s, 5, 5);
      g.fillRect(x + 6 * s, y - 6 * s, 5, 5);
      wobbly(g, [x - 10 * s, y + 10 * s, x, y + 16 * s, x + 10 * s, y + 10 * s], r, 2);
      g.stroke();
      poster(g, [x - 20 * s, y + 26 * s, x + 20 * s, y + 26 * s, x + 28 * s, y + 110 * s, x - 28 * s, y + 110 * s], col, r, 4);
      g.strokeStyle = '#2a2420';
      wobbly(g, [x - 10 * s, y + 110 * s, x - 14 * s, y + 160 * s], r, 3);
      g.stroke();
      wobbly(g, [x + 10 * s, y + 110 * s, x + 14 * s, y + 160 * s], r, 3);
      g.stroke();
      wobbly(g, [x - 24 * s, y + 50 * s, x - 90 * s, y + 40 * s], r, 3);
      g.stroke();
      wobbly(g, [x + 24 * s, y + 50 * s, x + 90 * s, y + 40 * s], r, 3);
      g.stroke();
    };
    fig(820, 470, 1.1, '#2e5fb0');
    fig(735, 500, 0.45, '#f2c12e');
    fig(905, 500, 0.45, '#e86aa0');
    // Her name, big, the R the wrong way round, running out of room.
    g.save();
    g.font = hand('robin', 80, 'crayon');
    g.fillStyle = '#c0282a';
    g.translate(118, 610);
    g.scale(-1, 1);
    g.fillText('R', 0, 0);
    g.restore();
    g.font = hand('robin', 80, 'crayon');
    g.fillStyle = '#c0282a';
    g.fillText('OBIN', 124, 618);
    g.font = hand('robin', 52, 'crayon');
    g.fillText('P.', 150, 676);
  },
});

// Lou Park, third grade, 2026: the F train on the high track over Brooklyn,
// all the roofs black but two, Coney Island at the end.
child('lou-ftrain', {
  w: 1000,
  h: 700,
  px: 140000,
  paper: '#f1ead2',
  draw(g, w, h, r) {
    g.shakeK = 2.2;
    // Sky down to the roofs now, coloured in sideways, a little left white.
    crayon(g, [0, 0, w, 0, w, 330, 0, 330], '#7fb3e6', r, { angle: 0.1, gap: 9, width: 7, alpha: 0.7 });
    // Two clouds outlined, not coloured.
    g.strokeStyle = '#6a8ab0';
    g.lineWidth = 4;
    for (const [x, y] of [
      [180, 90],
      [620, 70],
    ]) {
      wobbly(g, [x, y, x + 40, y - 30, x + 90, y - 26, x + 120, y, x + 90, y + 24, x + 20, y + 26], r, 5, true);
      g.stroke();
    }
    // Far off, the roller coaster, small because it is far.
    g.strokeStyle = '#c0282a';
    g.lineWidth = 4;
    wobbly(g, [760, 300, 790, 240, 820, 290, 850, 220, 880, 290, 920, 250, 960, 300], r, 3);
    g.stroke();
    for (let x = 770; x < 960; x += 18) {
      wobbly(g, [x, 300, x + 4, 260], r, 2);
      g.stroke();
    }
    // Rows of roofs, black, crayoned hard; two red ones.
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 9; i++) {
        const x = i * 115 + row * 40 - 30 + (r() - 0.5) * 20,
          y = 360 + row * 100 + (r() - 0.5) * 16,
          red = (row === 1 && i === 3) || (row === 1 && i === 4);
        crayon(g, [x, y, x + 105, y, x + 105, y + 26, x, y + 26], red ? '#d0302a' : '#2a2626', r, { angle: 0.05, gap: 5, width: 6, alpha: 0.85 });
        crayon(g, [x, y + 26, x + 105, y + 26, x + 105, y + 90, x, y + 90], row % 2 ? '#b9714a' : '#c9a37a', r, { angle: -0.9, gap: 8, alpha: 0.6 });
        for (let k = 0; k < 2; k++) crayon(g, [x + 18 + k * 45, y + 40, x + 46 + k * 45, y + 40, x + 46 + k * 45, y + 70, x + 18 + k * 45, y + 70], '#f2e9a0', r, { gap: 4, width: 4 });
      }
    // The track on its legs, and the train with the orange F.
    g.strokeStyle = '#3a3a3a';
    g.lineWidth = 9;
    wobbly(g, [0, 300, w, 285], r, 3);
    g.stroke();
    for (let x = 30; x < w; x += 110) {
      wobbly(g, [x, 300, x, 360], r, 2);
      g.stroke();
    }
    for (let c = 0; c < 3; c++) {
      const x = 120 + c * 190;
      crayon(g, [x, 230, x + 180, 228, x + 180, 292, x, 294], '#b8bcc0', r, { gap: 5, width: 6, alpha: 0.85 });
      g.strokeStyle = '#3a3a3a';
      g.lineWidth = 4;
      wobbly(g, [x, 230, x + 180, 228, x + 180, 292, x, 294], r, 2, true);
      g.stroke();
      for (let k = 0; k < 3; k++) crayon(g, [x + 15 + k * 55, 244, x + 55 + k * 55, 244, x + 55 + k * 55, 268, x + 15 + k * 55, 268], '#f2e9a0', r, { gap: 4, width: 4 });
    }
    g.fillStyle = '#ef7d22';
    g.beginPath();
    g.arc(140, 212, 24, 0, tau);
    g.fill();
    g.font = hand('littlelou', 34, 'crayon');
    g.fillStyle = '#fff4dc';
    g.fillText('F', 130, 224);
    g.font = hand('littlelou', 30, 'pencil');
    g.fillStyle = 'rgba(50,46,42,0.85)';
    g.fillText('Lou Park  3-214', 690, 670);
  },
});

// Bea, fifth grade: the tank she sent across Hudson Street by flag, drawn
// for an art class assignment to show water. Glass with a side to it,
// the plant waving, the two fish, bubbles getting bigger as they rise.
child('bea-fish', {
  w: 900,
  h: 1100,
  px: 140000,
  paper: '#f4efe0',
  draw(g, w, h, r) {
    g.shakeK = 1.6;
    // A table edge drawn in perspective, coloured with pencil shading.
    crayon(g, [0, 820, w, 800, w, h, 0, h], '#a7774a', r, { angle: 0.3, gap: 6, width: 4, alpha: 0.55 });
    // The tank: front, top and one side, ruled more or less.
    const front = [170, 360, 700, 360, 700, 860, 170, 860],
      side = [700, 360, 790, 300, 790, 790, 700, 860],
      top = [170, 360, 260, 300, 790, 300, 700, 360];
    crayon(g, [175, 420, 695, 420, 695, 855, 175, 855], '#5a9ad4', r, { angle: -0.2, gap: 5, width: 5, alpha: 0.6 });
    crayon(g, [705, 410, 785, 352, 785, 788, 705, 852], '#3f78b0', r, { angle: -0.2, gap: 5, width: 5, alpha: 0.55 });
    g.strokeStyle = '#4a4a4a';
    g.lineWidth = 4;
    for (const p of [front, side, top]) {
      wobbly(g, p, r, 2, true);
      g.stroke();
    }
    // The water line, and gravel.
    wobbly(g, [175, 420, 695, 420, 785, 352], r, 2);
    g.stroke();
    for (let i = 0; i < 60; i++) {
      g.fillStyle = css(mix('#c9a46a', '#7a5a3a', r()));
      g.beginPath();
      g.ellipse(190 + r() * 500, 830 + r() * 22, 9, 6, r(), 0, tau);
      g.fill();
    }
    // The plant, green, with darker shading on one side of each leaf.
    for (let k = 0; k < 5; k++) {
      const x = 260 + k * 22;
      crayon(g, [x, 840, x - 30, 700, x + 10, 560 - k * 20, x + 26, 700, x + 14, 840], k % 2 ? '#3e8a3a' : '#5aa84a', r, { angle: 1.2, gap: 4, width: 4, alpha: 0.8 });
    }
    // Two fish, orange, with scales drawn as little arcs and an eye each.
    for (const [x, y, s] of [
      [480, 560, 1],
      [580, 690, -0.85],
    ]) {
      const body = [x - 80 * s, y, x - 30 * s, y - 42, x + 50 * s, y - 30, x + 80 * s, y, x + 50 * s, y + 30, x - 30 * s, y + 40];
      crayon(g, body, '#ef7d22', r, { angle: 0.4, gap: 4, width: 5, alpha: 0.9, over: 1 });
      crayon(g, [x + 70 * s, y, x + 130 * s, y - 40, x + 125 * s, y + 40], '#f0a03a', r, { gap: 4, width: 4, over: 1 });
      g.strokeStyle = '#8a3a12';
      g.lineWidth = 3;
      wobbly(g, body, r, 1.5, true);
      g.stroke();
      for (let i = 0; i < 5; i++) {
        g.beginPath();
        g.arc(x + (-10 + i * 15) * s, y, 9, -1, 1);
        g.stroke();
      }
      g.fillStyle = '#1f1a17';
      g.beginPath();
      g.arc(x - 52 * s, y - 8, 6, 0, tau);
      g.fill();
    }
    // Bubbles, smaller at the bottom.
    g.strokeStyle = '#ffffff';
    g.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      g.beginPath();
      g.arc(380 - i * 6, 520 - i * 22, 4 + i * 1.6, 0, tau);
      g.stroke();
    }
    g.font = hand('bea', 30, 'pencil');
    g.fillStyle = 'rgba(50,46,42,0.85)';
    g.fillText('Bea   Gr. 5   Rm 301', 560, 1070);
  },
});
