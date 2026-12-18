// Ruth Ellison's walls at 44/2 (docs/people/ruth.md). Her poster for her
// own cut-paper film, two inks pulled by hand and lined up "even at the
// little white ring around the eye", with room at the bottom "for a whole
// orchestra's worth of names. She'd put her own." And over the bed three
// frame enlargements from the film's workprint, printed at the Bijou's lab
// rate, each with its scene and frame number in her pencil.
import { piece } from './registry.js';
import { type } from './type.js';
import { rng, css, mix, tau, sin, cos, PI, paper, fade, foxing, salt } from './kit.js';
import { hand } from '../handwriting.js';

const yellow = '#f1c21b',
  navy = '#18233a',
  cream = '#f0e6cc';

// The canary, flying left, wings up, in the two inks. (x, y) the body's
// centre, s its length. `under` paints the second ink's misregistration.
function canary(g, x, y, s, ink, body, eyeRing = true) {
  g.save();
  g.translate(x, y);
  g.scale(s / 400, s / 400);
  // Tail, in three feathers.
  g.fillStyle = body;
  for (let i = -1; i <= 1; i++) {
    g.beginPath();
    g.moveTo(150, 10);
    g.quadraticCurveTo(250, 30 + i * 30, 300, 40 + i * 46);
    g.lineTo(268, 64 + i * 40);
    g.quadraticCurveTo(220, 46 + i * 20, 140, 40);
    g.fill();
  }
  // Body and head.
  g.beginPath();
  g.ellipse(0, 20, 170, 92, -0.12, 0, tau);
  g.fill();
  g.beginPath();
  g.arc(-150, -40, 74, 0, tau);
  g.fill();
  // Beak.
  g.fillStyle = ink;
  g.beginPath();
  g.moveTo(-214, -54);
  g.lineTo(-262, -30);
  g.lineTo(-212, -18);
  g.fill();
  // The far wing, up, behind; the near wing up and back, feathered.
  for (const [ox, oy, k] of [[40, -40, 0.8], [0, -10, 1]]) {
    g.fillStyle = k < 1 ? ink : body;
    g.beginPath();
    g.moveTo(-60 + ox, -20 + oy);
    g.quadraticCurveTo(-10 + ox, -260 * k + oy, 210 * k + ox, -330 * k + oy);
    for (let f = 0; f < 6; f++) {
      const t = f / 5;
      g.quadraticCurveTo(200 * k + ox - t * 120, -250 * k + oy + t * 150, 190 * k + ox - t * 150 - 20, -220 * k + oy + t * 210);
    }
    g.lineTo(60 + ox, 0 + oy);
    g.fill();
  }
  // The near wing's feather lines, in the dark ink.
  g.strokeStyle = ink;
  g.lineWidth = 7;
  for (let f = 0; f < 5; f++) {
    g.beginPath();
    g.moveTo(-20 + f * 20, -30);
    g.quadraticCurveTo(40 + f * 20, -200 + f * 30, 160 - f * 18, -260 + f * 52);
    g.stroke();
  }
  // Eye, with the white ring she was proud of.
  if (eyeRing) {
    g.fillStyle = cream;
    g.beginPath();
    g.arc(-170, -52, 19, 0, tau);
    g.fill();
  }
  g.fillStyle = ink;
  g.beginPath();
  g.arc(-170, -52, 12, 0, tau);
  g.fill();
  // Feet, hooked through the cab's roof light.
  g.strokeStyle = ink;
  g.lineWidth = 9;
  g.beginPath();
  g.moveTo(-30, 100);
  g.lineTo(-50, 170);
  g.moveTo(20, 104);
  g.lineTo(10, 170);
  g.stroke();
  g.restore();
}
// A Checker cab, side on, facing left, in the two inks.
function cab(g, x, y, s, ink, body) {
  g.save();
  g.translate(x, y);
  g.scale(s / 400, s / 400);
  g.fillStyle = body;
  g.beginPath();
  g.moveTo(-200, 40);
  g.lineTo(-190, -10);
  g.lineTo(-110, -20);
  g.lineTo(-70, -80);
  g.lineTo(90, -80);
  g.lineTo(130, -20);
  g.lineTo(200, -12);
  g.lineTo(205, 40);
  g.closePath();
  g.fill();
  g.fillStyle = ink;
  // Windows, the checker band, the roof light, the wheels.
  g.fillRect(-58, -70, 66, 46);
  g.fillRect(18, -70, 62, 46);
  for (let i = 0; i < 18; i++) g.fillRect(-190 + i * 22, i % 2 ? 0 : 8, 11, 8);
  g.fillRect(-20, -100, 40, 20);
  for (const wx of [-120, 120]) {
    g.beginPath();
    g.arc(wx, 40, 34, 0, tau);
    g.fill();
    g.fillStyle = body;
    g.beginPath();
    g.arc(wx, 40, 12, 0, tau);
    g.fill();
    g.fillStyle = ink;
  }
  g.restore();
}
function skyline(g, x0, y0, w, h, r, ink, holes) {
  g.fillStyle = ink;
  let x = x0;
  while (x < x0 + w) {
    const bw = 40 + r() * 70,
      bh = h * (0.35 + r() * 0.65);
    g.fillRect(x, y0 + h - bh, bw + 1, bh);
    if (r() < 0.35) {
      // A water tower on legs.
      const tx = x + bw * 0.5;
      g.fillRect(tx - 14, y0 + h - bh - 44, 28, 32);
      g.beginPath();
      g.moveTo(tx - 18, y0 + h - bh - 44);
      g.lineTo(tx, y0 + h - bh - 62);
      g.lineTo(tx + 18, y0 + h - bh - 44);
      g.fill();
      g.fillRect(tx - 12, y0 + h - bh - 12, 3, 12);
      g.fillRect(tx + 9, y0 + h - bh - 12, 3, 12);
    }
    // The windows, punched with a ticket punch: round holes.
    g.fillStyle = holes;
    for (let yy = y0 + h - bh + 14; yy < y0 + h - 10; yy += 22)
      for (let xx = x + 10; xx < x + bw - 6; xx += 16)
        if (r() < 0.55) {
          g.beginPath();
          g.arc(xx, yy, 4, 0, tau);
          g.fill();
        }
    g.fillStyle = ink;
    x += bw;
  }
}

piece('second-ruth-canary', {
  family: 'poster',
  w: 1000,
  h: 1450,
  px: 230000,
  by: 'Ruth Ellison',
  year: 1987,
  paint(g, w, h, r) {
    paper(g, w, h, cream, r, 1);
    // First ink: yellow. Second: navy, laid half a millimetre off.
    const off = 3;
    g.fillStyle = navy;
    g.fillRect(40, 40, w - 80, 1000);
    // The night: a moon, the roofs, the river at the foot of the street.
    g.fillStyle = cream;
    g.beginPath();
    g.arc(760, 190, 96, 0, tau);
    g.fill();
    skyline(g, 40, 690, w - 80, 350, rng('ruth-roofs'), cream, navy);
    g.fillStyle = navy;
    // The bird, big enough to carry the cab, and the cab under it.
    canary(g, 480 + off, 430 + off, 520, navy, yellow);
    cab(g, 420, 700, 250, navy, yellow);
    // String from the feet to the cab's roof light.
    g.strokeStyle = yellow;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(450, 560);
    g.lineTo(420, 670);
    g.moveTo(485, 562);
    g.lineTo(430, 670);
    g.stroke();
    // The title in yellow on the paper, then the names in navy.
    type(g, 'CANARY,', w / 2, 1150, 118, 'fat', { align: 'center', colour: '#d9a913' });
    type(g, 'UPTOWN', w / 2, 1240, 74, 'fat', { align: 'center', colour: '#d9a913' });
    const credits = [
      ['PHOTOGRAPHED BY', 'RUTH ELLISON'],
      ['CUT AND PUNCHED BY', 'RUTH ELLISON'],
      ['THE BIRD', 'RUTH ELLISON'],
      ['MUSIC', 'RUTH ELLISON'],
      ['PROJECTED BY', 'RUTH ELLISON'],
    ];
    g.fillStyle = navy;
    credits.forEach(([a, b], i) => {
      const y = 1290 + i * 28;
      type(g, a, w / 2 - 14, y, 17, 'grot', { align: 'right', colour: navy });
      type(g, b, w / 2 + 14, y, 17, 'gothic', { align: 'left', colour: navy });
    });
    type(g, 'THE BIJOU · MIDNIGHT · OCTOBER 12', w / 2, 1440, 16, 'grot', { align: 'center', colour: navy });
    // Ink: a little salt where the screen was thin, a hair of yellow
    // showing at the edge of the navy where the registration crept.
    salt(g, 40, 40, w - 80, 1000, r, cream, 900, 1.2);
    g.fillStyle = css(yellow, 0.55);
    g.fillRect(40, 1038, w - 80, 4);
    fade(g, w, h, 0.28, 0.03);
    foxing(g, w, h, r, 22, 0.7);
  },
});

// The workprint frames. A 35 mm frame on the left of a sheet of 8 × 10
// paper, the edge of the film printed through: sprockets and edge code,
// and under it the scene and frame in pencil.
const frames = [
  { scene: 'sc. 4  cab at the light', fr: 'fr. 212', kind: 'light' },
  { scene: 'sc. 5  bird cage, close', fr: 'fr. 388', kind: 'cage' },
  { scene: 'sc. 8  the window — HOLD', fr: 'fr. 1004', kind: 'window' },
];
function frameScene(g, x, y, w, h, r, kind) {
  // Black paper on the light table: the blacks are deep, the light
  // through the punched holes is warm, the cab's yellow is the only colour.
  g.fillStyle = '#0c0b0d';
  g.fillRect(x, y, w, h);
  const sky = g.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#2b3d63');
  sky.addColorStop(1, '#a06a3e');
  g.fillStyle = sky;
  g.fillRect(x, y, w, h * 0.62);
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  skyline(g, x, y + h * 0.2, w, h * 0.66, r, '#0c0b0d', '#ffd98a');
  g.fillStyle = '#16151a';
  g.fillRect(x, y + h * 0.86, w, h * 0.14);
  if (kind === 'light') {
    g.fillStyle = '#16151a';
    g.fillRect(x + w * 0.72, y + h * 0.18, 12, h * 0.7);
    g.fillRect(x + w * 0.7, y + h * 0.18, 34, 86);
    for (let i = 0; i < 3; i++) {
      g.fillStyle = i === 0 ? '#e43a2c' : '#3a2a28';
      g.beginPath();
      g.arc(x + w * 0.7 + 17, y + h * 0.18 + 16 + i * 27, 10, 0, tau);
      g.fill();
    }
    cab(g, x + w * 0.4, y + h * 0.8, w * 0.4, '#0c0b0d', '#f1c21b');
  } else if (kind === 'cage') {
    g.fillStyle = 'rgba(12,11,13,0.85)';
    g.fillRect(x, y, w, h);
    g.strokeStyle = '#c9a45a';
    g.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      g.beginPath();
      g.moveTo(x + w * 0.2 + i * w * 0.045, y + h * 0.9);
      g.quadraticCurveTo(x + w * 0.5, y - h * 0.05, x + w * 0.2 + i * w * 0.045, y + h * 0.9);
      g.stroke();
    }
    g.beginPath();
    g.ellipse(x + w * 0.49, y + h * 0.9, w * 0.32, h * 0.05, 0, 0, tau);
    g.stroke();
    canary(g, x + w * 0.5, y + h * 0.58, w * 0.3, '#0c0b0d', '#f1c21b', true);
  } else {
    // The driver's window, the bird on the sill, a sandwich on a plate.
    g.fillStyle = '#0c0b0d';
    g.fillRect(x, y, w, h);
    g.fillStyle = '#e0a454';
    g.fillRect(x + w * 0.22, y + h * 0.16, w * 0.56, h * 0.6);
    g.fillStyle = '#0c0b0d';
    g.fillRect(x + w * 0.49, y + h * 0.16, w * 0.02, h * 0.6);
    g.fillRect(x + w * 0.22, y + h * 0.44, w * 0.56, h * 0.02);
    canary(g, x + w * 0.42, y + h * 0.66, w * 0.22, '#0c0b0d', '#f1c21b', true);
    g.fillStyle = '#efe4c8';
    g.beginPath();
    g.ellipse(x + w * 0.64, y + h * 0.75, w * 0.09, h * 0.025, 0, 0, tau);
    g.fill();
  }
  g.restore();
  // Grain.
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = css(r() < 0.5 ? '#ffffff' : '#000000', 0.06);
    g.fillRect(x + r() * w, y + r() * h, 1.5, 1.5);
  }
}
frames.forEach((f, i) =>
  piece('second-ruth-frame' + i, {
    family: 'photo',
    w: 760,
    h: 990,
    px: 120000,
    by: 'Ruth Ellison',
    year: 1987,
    paint(g, w, h, r) {
      g.fillStyle = '#f3efe6';
      g.fillRect(0, 0, w, h);
      // The strip, printed through, black edges and the frame line.
      const fx = 70,
        fy = 120,
        fw = w - 140,
        fh = fw * 0.75;
      g.fillStyle = '#111013';
      g.fillRect(fx - 60, fy - 40, fw + 120, fh + 80);
      g.fillStyle = '#f3efe6';
      for (let k = 0; k < 9; k++) {
        const yy = fy - 30 + k * ((fh + 60) / 8);
        g.fillRect(fx - 46, yy, 22, 14);
        g.fillRect(fx + fw + 24, yy, 22, 14);
      }
      frameScene(g, fx, fy, fw, fh, rng('ruth-frame' + i), f.kind);
      g.fillStyle = 'rgba(243,239,230,0.6)';
      g.font = '600 13px Arial';
      g.save();
      g.translate(fx + fw + 52, fy + 20);
      g.rotate(PI / 2);
      g.fillText('KODAK  5247   ▪  ' + (17 + i) + 'Z ' + (40 + 7 * i), 0, 0);
      g.restore();
      // Her pencil under the print.
      g.fillStyle = '#4b4640';
      g.font = hand('Ruth Ellison', 30, 'pencil');
      g.fillText(f.scene, fx - 50, fy + fh + 110);
      g.fillText(f.fr + '   CANARY, UPTOWN  r.1', fx - 50, fy + fh + 150);
      fade(g, w, h, 0.18, 0.02);
    },
  }),
);
void sin;
void cos;
void mix;
