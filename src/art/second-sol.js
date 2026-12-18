// Sol Bell's walls at 47/2 (docs/people/sol.md). Two of his daughter
// Lucy's: the elevation she drew of their Sunday gear train, every wheel's
// teeth counted and her painted dot on one tooth of each; and a gouache
// she made at the Navy Yard shed for a drop, the street outside the shop at
// night with a cab going once around the block.
import { piece } from './registry.js';
import { painting, band, shape, orb, css, mix } from './painter.js';
import { rng, tau, sin, cos, PI, paper, fade, foxing } from './kit.js';
import { hand } from '../handwriting.js';

// Seven speeds from one motor. Wheels in ink with a grey wash, the motor
// pinion at the left, the dots in the red she uses for the cab.
piece('second-sol-train', {
  family: 'math',
  w: 760,
  h: 990,
  px: 140000,
  by: 'Lucy Bell',
  year: 2024,
  paint(g, w, h, r) {
    paper(g, w, h, '#f1ead8', r, 1);
    // Each wheel meshes with the pinion on the arbor before it: the centres
    // are their pitch radii apart, turned a little each stage.
    const mod = 4.4;
    const stages = [
      [12, 48, -0.35],
      [15, 45, 0.55],
      [10, 60, 1.25],
      [16, 40, 2.3],
      [12, 36, 1.7],
      [9, 54, 0.9],
    ];
    const wheels = [{ x: 150, y: 250, t: 12, front: true }];
    let px = 150,
      py = 250;
    for (const [tp, tw, a] of stages) {
      const d = ((tp + tw) * mod) / 2;
      px += cos(a) * d;
      py += sin(a) * d;
      wheels.push({ x: px, y: py, t: tw });
      wheels.push({ x: px, y: py, t: stages[wheels.length / 2]?.[0] ?? 0, front: true });
    }
    wheels.splice(-1, 1);
    const ink = '#2a2624';
    for (const wh of wheels) {
      const R = (wh.t * mod) / 2;
      // Wash under the rim.
      g.fillStyle = css(wh.front ? '#b79a62' : '#c9b68a', wh.front ? 0.55 : 0.35);
      g.beginPath();
      g.arc(wh.x, wh.y, R, 0, tau);
      g.fill();
      // Teeth, drawn as a pen draws them: up, across, down.
      g.strokeStyle = ink;
      g.lineWidth = 1.3;
      g.beginPath();
      for (let k = 0; k <= wh.t; k++) {
        const a0 = (k / wh.t) * tau,
          a1 = ((k + 0.5) / wh.t) * tau,
          a2 = ((k + 0.62) / wh.t) * tau,
          a3 = ((k + 0.88) / wh.t) * tau;
        const p = (a, rr) => [wh.x + cos(a) * rr, wh.y + sin(a) * rr];
        const q = [p(a0, R - 3), p(a1 - 0.02, R - 3), p(a2, R + 3), p(a3, R + 3)];
        if (k === 0) g.moveTo(...q[0]);
        for (const pt of q) g.lineTo(...pt);
      }
      g.stroke();
      if (!wh.front) {
        // Crossings: four spokes cut out of the wheel.
        g.lineWidth = 1;
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * tau + 0.3;
          g.beginPath();
          g.arc(wh.x, wh.y, R * 0.72, a + 0.18, a + tau / 4 - 0.18);
          g.arc(wh.x, wh.y, R * 0.28, a + tau / 4 - 0.4, a + 0.4, true);
          g.closePath();
          g.stroke();
        }
      }
      g.beginPath();
      g.arc(wh.x, wh.y, 5, 0, tau);
      g.fillStyle = ink;
      g.fill();
      // Lucy's dot on one tooth.
      const da = r() * tau;
      g.fillStyle = '#c23a28';
      g.beginPath();
      g.arc(wh.x + cos(da) * (R + 1), wh.y + sin(da) * (R + 1), 3.2, 0, tau);
      g.fill();
      // The count, in her small capitals by the rim.
      g.fillStyle = '#4b4640';
      g.font = hand('Lucy Bell, scene painter', 15, 'pen');
      g.fillText(String(wh.t), wh.x + cos(-0.8) * (R + 12), wh.y + sin(-0.8) * (R + 12));
    }
    // The motor, a box with its pinion.
    g.strokeStyle = ink;
    g.lineWidth = 1.5;
    g.strokeRect(95, 300, 110, 70);
    g.font = hand('Lucy Bell, scene painter', 15, 'pen');
    g.fillStyle = '#4b4640';
    g.fillText('motor 1725 rpm via 40:1', 95, 390);
    // The bet, worked out down the side.
    g.font = hand('Lucy Bell, scene painter', 20, 'pen');
    const sums = ['12/48 = 1/4', '15/45 = 1/3', '10/60 = 1/6', '16/40 = 2/5', '12/36 = 1/3', '9/54 = 1/6', 'seven speeds — I win', 'dots line up: 2 h 51 m'];
    sums.forEach((t, i) => g.fillText(t, 515, 70 + i * 26));
    g.font = hand('Lucy Bell, scene painter', 26, 'pen');
    g.fillText('L. Bell for S.B. — Sunday', 60, h - 60);
    fade(g, w, h, 0.15, 0.02);
    foxing(g, w, h, r, 10, 0.5);
  },
});

// The gouache: Hudson Street at night from the shop's door, the clock over
// Brass & Bell lit, a yellow cab coming round, done as a model for a drop
// and given to her father because the director wanted it blue.
painting('second-sol-street', {
  manner: 'gouache',
  w: 760,
  h: 990,
  px: 150000,
  by: 'Lucy Bell',
  year: 2019,
  ground: '#e9dfc8',
  palette: ['#1d2a44', '#3d4f6e', '#7c5a3a', '#e9b44a', '#f3e2b0', '#a8382a', '#2b2622', '#8d97a5'],
  focus: [380, 560, 260],
  scene(s, w, h, r) {
    band(s, 0, 0, w, h * 0.55, ['#1d2a44', '#34466a', '#58617c']);
    // Facades left and right in perspective toward the far corner.
    shape(s, [0, 0, 250, 240, 250, 760, 0, h], '#3a2c28');
    shape(s, [w, 0, 520, 260, 520, 760, w, h], '#2f2a2c');
    for (let j = 0; j < 5; j++) {
      const y = 280 + j * 80;
      shape(s, [40, y - 120 + j * 10, 120, y - 80 + j * 8, 120, y - 20 + j * 6, 40, y - 50 + j * 8], j % 2 ? '#e9b44a' : '#1a1820');
      shape(s, [w - 40, y - 120 + j * 10, w - 120, y - 80 + j * 8, w - 120, y - 20 + j * 6, w - 40, y - 50 + j * 8], j === 2 ? '#f3d27a' : '#1a1820');
    }
    // The street and the far end, a lamp.
    shape(s, [0, h, 250, 760, 520, 760, w, h], '#2d2c30');
    band(s, 250, 600, 270, 160, ['#4a4a5a', '#2a2a30']);
    orb(s, 380, 560, 60, 60, '#f3e2b0', { glow: 0.95, dark: 0.1 });
    // The shop clock over the door on the left, its face lit.
    s.strokeStyle = css('#2b2622');
    s.lineWidth = 6;
    s.beginPath();
    s.moveTo(250, 420);
    s.lineTo(310, 420);
    s.stroke();
    orb(s, 330, 430, 34, 34, '#f6ecd0', { glow: 0.8, dark: 0.3 });
    s.strokeStyle = css('#2b2622');
    s.lineWidth = 3;
    s.beginPath();
    s.moveTo(330, 430);
    s.lineTo(330, 406);
    s.moveTo(330, 430);
    s.lineTo(346, 438);
    s.stroke();
    // The cab, coming round the corner, its light on.
    shape(s, [300, 820, 320, 780, 460, 776, 486, 816, 486, 846, 300, 850], '#e9b44a');
    shape(s, [330, 784, 360, 760, 430, 760, 452, 782], '#e2a93a');
    shape(s, [372, 752, 402, 752, 402, 762, 372, 762], '#f8efc8');
    orb(s, 330, 850, 18, 18, '#1a1820');
    orb(s, 456, 848, 18, 18, '#1a1820');
    // Its lights on the wet street.
    for (let i = 0; i < 6; i++) shape(s, [470 + i * 6, 850 + i * 18, 490 + i * 6, 850 + i * 18, 496 + i * 7, 862 + i * 18, 476 + i * 7, 862 + i * 18], '#e9b44a');
  },
  sign: { text: 'L. Bell 19', x: 560, y: 960, size: 30, colour: '#f3e2b0', who: 'lucy bell, scene painter' },
});
void rng;
void mix;
void PI;
