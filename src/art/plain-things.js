// Iris Mora's plain things: one ordinary object a sheet, dead centre, flat
// colour on a flat ground, its name pencilled underneath. Green coat (a
// green coat, Mina's, in editions.js) was the first. Nobody in these is
// trying to be funny.
import { piece } from './registry.js';
import { print } from './sheet.js';
import { css, mix, tone, tau, PI, sin, cos } from './kit.js';
import { poly, disc, rect, small, serif, speckle } from './poster-press.js';

const by = 'Iris Mora';
// A plain thing: ground, a soft shadow, then the thing in its inks, each
// ink pulled slightly off the last.
function plain(name, title, ground, draw, { year = 2026, edition = '12/40', w = 500, h = 640, px = 150000, unfinished = false, floor = 0.38 } = {}) {
  piece(name, {
    family: 'stupid', w, h, px, by, title, edition: unfinished ? '' : edition, year,
    paint(g, W, H, r) {
      print(
        g, W, H, r, this,
        (x, y, iw, ih) => {
          g.fillStyle = css(ground);
          g.fillRect(x, y, iw, ih);
          speckle(g, W, H, r, 160, mix(ground, '#ffffff', 0.3));
          g.save();
          g.translate(x + iw / 2, y + ih / 2);
          const s = Math.min(iw, ih);
          // The shadow under it, one flat of a darker ground.
          g.fillStyle = css(tone(ground, 0.82));
          g.beginPath();
          g.ellipse(s * 0.04, s * floor, s * 0.34, s * 0.05, 0, 0, tau);
          g.fill();
          draw(g, s, r, unfinished);
          g.restore();
          if (unfinished) {
            // Registration crosses in the corners and a pencil outline
            // where the next colours go.
            g.strokeStyle = 'rgba(40,40,40,0.6)';
            g.lineWidth = W * 0.002;
            for (const [cx, cy] of [[x + 12, y + 12], [x + iw - 12, y + 12], [x + 12, y + ih - 12], [x + iw - 12, y + ih - 12]]) {
              g.beginPath();
              g.moveTo(cx - 8, cy);
              g.lineTo(cx + 8, cy);
              g.moveTo(cx, cy - 8);
              g.lineTo(cx, cy + 8);
              g.stroke();
              g.beginPath();
              g.arc(cx, cy, 4, 0, tau);
              g.stroke();
            }
          }
        },
        { colour: '#f3eee2', margin: 0.08, foot: 1.5 },
      );
    },
  });
}
const shade = (g, c) => (g.fillStyle = css(c));

plain('plain-radiator', 'Radiator', '#e9d7b8', (g, s) => {
  shade(g, '#c9c5bd');
  for (let i = 0; i < 9; i++) {
    g.beginPath();
    g.roundRect(-s * 0.36 + i * s * 0.08, -s * 0.26, s * 0.065, s * 0.6, s * 0.03);
    g.fill();
  }
  shade(g, '#a9a49b');
  for (let i = 0; i < 9; i++) rect(g, -s * 0.36 + i * s * 0.08 + s * 0.045, -s * 0.24, s * 0.012, s * 0.56);
  shade(g, '#8c877e');
  rect(g, -s * 0.37, s * 0.3, s * 0.74, s * 0.03);
  rect(g, s * 0.36, -s * 0.18, s * 0.06, s * 0.03);
  disc(g, s * 0.44, -s * 0.165, s * 0.03);
});
plain('plain-teaspoon', 'Teaspoon', '#bcd3d6', (g, s) => {
  g.save();
  g.rotate(-0.6);
  shade(g, '#d9dadb');
  g.beginPath();
  g.ellipse(0, -s * 0.22, s * 0.075, s * 0.11, 0, 0, tau);
  g.fill();
  poly(g, [[-s * 0.018, -s * 0.12], [s * 0.018, -s * 0.12], [s * 0.03, s * 0.3], [-s * 0.03, s * 0.3]]);
  shade(g, '#a8aaad');
  g.beginPath();
  g.ellipse(-s * 0.02, -s * 0.24, s * 0.03, s * 0.06, 0, 0, tau);
  g.fill();
  g.restore();
}, { edition: '7/40', floor: 0.3 });
plain('plain-shoe', 'Brown shoe', '#e6c9a8', (g, s) => {
  shade(g, '#6a3d22');
  g.beginPath();
  g.moveTo(-s * 0.38, s * 0.28);
  g.lineTo(-s * 0.4, s * 0.05);
  g.quadraticCurveTo(-s * 0.36, -s * 0.12, -s * 0.2, -s * 0.12);
  g.lineTo(-s * 0.08, -s * 0.1);
  g.quadraticCurveTo(s * 0.12, s * 0.02, s * 0.32, s * 0.08);
  g.quadraticCurveTo(s * 0.42, s * 0.13, s * 0.4, s * 0.28);
  g.closePath();
  g.fill();
  shade(g, '#2b1a10');
  rect(g, -s * 0.4, s * 0.26, s * 0.8, s * 0.035);
  shade(g, '#8a5634');
  g.beginPath();
  g.ellipse(-s * 0.16, -s * 0.05, s * 0.1, s * 0.03, 0.1, 0, tau);
  g.fill();
  shade(g, '#e8d8b0');
  for (let i = 0; i < 4; i++) disc(g, -s * 0.04 + i * s * 0.045, -s * 0.04 + i * s * 0.02, s * 0.008);
}, { edition: '3/40', floor: 0.3 });
plain('plain-lemon', 'Lemon', '#9fb6d4', (g, s) => {
  shade(g, '#f3d23a');
  g.beginPath();
  g.ellipse(0, s * 0.08, s * 0.26, s * 0.19, -0.15, 0, tau);
  g.fill();
  disc(g, -s * 0.26, s * 0.12, s * 0.035);
  disc(g, s * 0.26, s * 0.03, s * 0.03);
  shade(g, '#d9a91f');
  g.beginPath();
  g.ellipse(s * 0.06, s * 0.15, s * 0.15, s * 0.07, -0.15, 0, tau);
  g.fill();
  shade(g, '#fff2a0');
  g.beginPath();
  g.ellipse(-s * 0.1, -s * 0.02, s * 0.07, s * 0.025, -0.4, 0, tau);
  g.fill();
}, { edition: '22/40', floor: 0.27 });
plain('plain-chair', 'Folding chair', '#d8d3c6', (g, s) => {
  shade(g, '#4f6b58');
  g.lineWidth = s * 0.03;
  g.strokeStyle = css('#4f6b58');
  g.beginPath();
  g.moveTo(-s * 0.16, -s * 0.36);
  g.lineTo(-s * 0.14, s * 0.36);
  g.moveTo(s * 0.16, -s * 0.36);
  g.lineTo(s * 0.18, s * 0.36);
  g.moveTo(-s * 0.2, s * 0.36);
  g.lineTo(s * 0.12, -s * 0.02);
  g.moveTo(s * 0.22, s * 0.36);
  g.lineTo(-s * 0.1, -s * 0.02);
  g.stroke();
  rect(g, -s * 0.17, -s * 0.36, s * 0.34, s * 0.14);
  shade(g, '#3a5244');
  rect(g, -s * 0.2, -s * 0.04, s * 0.42, s * 0.05);
}, { edition: '15/40', floor: 0.36 });
plain('plain-key', 'Door key', '#c34d3a', (g, s) => {
  g.save();
  g.rotate(-0.2);
  shade(g, '#d6b45c');
  g.beginPath();
  g.arc(-s * 0.22, 0, s * 0.11, 0, tau);
  g.arc(-s * 0.22, 0, s * 0.045, 0, tau, true);
  g.fill('evenodd');
  rect(g, -s * 0.12, -s * 0.025, s * 0.42, s * 0.05);
  poly(g, [[s * 0.12, s * 0.025], [s * 0.3, s * 0.025], [s * 0.3, s * 0.1], [s * 0.26, s * 0.07], [s * 0.22, s * 0.1], [s * 0.18, s * 0.06], [s * 0.14, s * 0.09]]);
  shade(g, '#a8873a');
  rect(g, -s * 0.1, -s * 0.005, s * 0.4, s * 0.01);
  g.restore();
}, { edition: '31/40', floor: 0.16 });
plain('plain-bag', 'Paper bag', '#2f4f5e', (g, s) => {
  shade(g, '#c79d68');
  poly(g, [[-s * 0.2, -s * 0.3], [s * 0.2, -s * 0.3], [s * 0.22, s * 0.34], [-s * 0.22, s * 0.34]]);
  shade(g, '#a77e4d');
  poly(g, [[-s * 0.2, -s * 0.3], [-s * 0.1, -s * 0.3], [-s * 0.12, s * 0.34], [-s * 0.22, s * 0.34]]);
  poly(g, [[-s * 0.2, -s * 0.3], [s * 0.2, -s * 0.3], [s * 0.17, -s * 0.26], [-s * 0.17, -s * 0.26]]);
  shade(g, '#8a6438');
  for (let i = 0; i < 9; i++) {
    poly(g, [[-s * 0.2 + i * s * 0.044, -s * 0.3], [-s * 0.18 + i * s * 0.044, -s * 0.3], [-s * 0.19 + i * s * 0.044, -s * 0.33]]);
  }
}, { edition: '9/40' });
plain('plain-milk', 'Milk', '#e3a7a0', (g, s) => {
  shade(g, '#f6f3ec');
  poly(g, [[-s * 0.13, -s * 0.16], [s * 0.13, -s * 0.16], [s * 0.13, s * 0.36], [-s * 0.13, s * 0.36]]);
  poly(g, [[-s * 0.13, -s * 0.16], [0, -s * 0.3], [s * 0.13, -s * 0.16]]);
  rect(g, -s * 0.04, -s * 0.36, s * 0.08, s * 0.07);
  shade(g, '#2f63a8');
  rect(g, -s * 0.13, s * 0.02, s * 0.26, s * 0.12);
  shade(g, '#d9d4c8');
  poly(g, [[0, -s * 0.3], [s * 0.13, -s * 0.16], [s * 0.13, s * 0.36], [s * 0.07, s * 0.36], [s * 0.07, -s * 0.2]]);
}, { edition: '18/40' });
// The one on the easel: only the first two inks are down.
plain('plain-mop', 'Mop', '#d9cfae', (g, s, r, unfinished) => {
  shade(g, '#b9583c');
  rect(g, -s * 0.015, -s * 0.42, s * 0.03, s * 0.56);
  shade(g, '#ece7da');
  for (let i = 0; i < 22; i++) {
    g.save();
    g.translate(0, s * 0.14);
    g.rotate((i - 11) * 0.05);
    rect(g, -s * 0.008, 0, s * 0.016, s * (0.18 + 0.04 * sin(i * 1.7)));
    g.restore();
  }
  g.strokeStyle = 'rgba(70,70,70,0.45)';
  g.lineWidth = s * 0.003;
  g.strokeRect(-s * 0.06, s * 0.1, s * 0.12, s * 0.06);
  g.beginPath();
  g.ellipse(s * 0.05, s * 0.4, s * 0.22, s * 0.04, 0, 0, tau);
  g.stroke();
}, { unfinished: true });

// The café's label for the show, the gallery way.
piece('plain-label', {
  family: 'stupid', w: 300, h: 200, px: 30000,
  paint(g, w, h) {
    g.fillStyle = '#fbfaf6';
    g.fillRect(0, 0, w, h);
    serif(g, 'Iris Mora', 18, 36, 20, '#1b1b1b', 'left', 'bold');
    serif(g, '46 Hudson Street', 18, 58, 13, '#444');
    serif(g, 'Radiator, 2026', 18, 92, 17, '#1b1b1b', 'left', 'italic');
    small(g, 'Screenprint in four colours on Somerset', 18, 116, 12, '#333');
    small(g, 'Edition of 40, printed by the artist', 18, 134, 12, '#333');
    small(g, '$2,400 framed', 18, 172, 15, '#1b1b1b', 'left', 'bold');
  },
});
