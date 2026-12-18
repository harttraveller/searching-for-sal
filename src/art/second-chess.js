// Gia and Gita's walls at 50/3 (docs/people/gia.md, gita.md). The puzzle
// the two of them spent three evenings on, drawn as a problem is printed,
// and the scoresheet of the game Manny Ortiz won on West Street, kept by
// Gia, who had been teaching him since he was seven.
import { piece } from './registry.js';
import { paper, fade, foxing } from './kit.js';
import { type } from './type.js';
import { hand } from '../handwriting.js';

// Figurine letters for a diagram, drawn as the chess fonts draw them.
const glyph = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙', k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };

// White to play: a pawn on the seventh that must not become a queen.
piece('second-chess-problem', {
  family: 'math',
  w: 740,
  h: 1000,
  px: 110000,
  by: 'Gia and Gita',
  year: 2026,
  paint(g, w, h, r) {
    paper(g, w, h, '#f3eedf', r, 0.8);
    const ink = '#1f1d1b';
    type(g, 'No. 3', w / 2, 110, 34, 'slab', { align: 'center', colour: ink });
    g.fillStyle = '#4b4640';
    g.font = hand('Gita, who plays chess', 26, 'pen');
    g.textAlign = 'center';
    g.fillText('Gia and Gita — three evenings', w / 2, 150);
    const x0 = 110,
      y0 = 200,
      s = 65;
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        g.fillStyle = (i + j) % 2 ? '#8f8a7e' : '#efe9d8';
        g.fillRect(x0 + i * s, y0 + j * s, s, s);
        if ((i + j) % 2) {
          // Hatched dark squares, as a newspaper prints them.
          g.strokeStyle = 'rgba(31,29,27,0.5)';
          g.lineWidth = 1.5;
          for (let k = -s; k < s; k += 7) {
            g.beginPath();
            g.moveTo(x0 + i * s + Math.max(0, k), y0 + j * s + Math.max(0, -k));
            g.lineTo(x0 + i * s + Math.min(s, s + k), y0 + j * s + Math.min(s, s - k));
            g.stroke();
          }
        }
      }
    g.strokeStyle = ink;
    g.lineWidth = 3;
    g.strokeRect(x0, y0, 8 * s, 8 * s);
    const pos = { a8: 'k', c7: 'P', c6: 'K', g2: 'r', h1: 'b' };
    g.font = s * 0.86 + 'px "DejaVu Sans", "Segoe UI Symbol", serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const [sq, p] of Object.entries(pos)) {
      const i = sq.charCodeAt(0) - 97,
        j = 8 - Number(sq[1]);
      g.fillStyle = ink;
      g.fillText(glyph[p], x0 + (i + 0.5) * s, y0 + (j + 0.55) * s);
    }
    g.textBaseline = 'alphabetic';
    type(g, 'WHITE TO PLAY AND WIN', w / 2, y0 + 8 * s + 60, 26, 'grot', { align: 'center', colour: ink });
    g.fillStyle = '#4b4640';
    g.font = hand('Gia, who plays chess', 26, 'pencil');
    g.textAlign = 'left';
    g.fillText('1. c8=R!  — not the queen', x0, y0 + 8 * s + 120);
    g.fillText('Manny got it on the 2nd try', x0, y0 + 8 * s + 160);
    fade(g, w, h, 0.2, 0.02);
  },
});

// The scoresheet from West Street: Gia's hand for her moves and his,
// smudged where the rain got it, the result circled.
piece('second-chess-score', {
  family: 'poster',
  w: 740,
  h: 1000,
  px: 110000,
  by: 'Gia',
  year: 2026,
  paint(g, w, h, r) {
    paper(g, w, h, '#f1ecdb', r, 1);
    const ink = '#2a2622';
    g.fillStyle = ink;
    type(g, 'MARSHALL CHESS CLUB  ·  SCORE', w / 2, 80, 22, 'grot', { align: 'center', colour: ink });
    g.font = '18px Georgia';
    g.textAlign = 'left';
    g.fillText('White', 70, 130);
    g.fillText('Black', 400, 130);
    g.font = hand('Gia, who plays chess', 26, 'pen');
    g.fillText('Gia', 140, 130);
    g.fillText('Manny Ortiz', 470, 130);
    const moves = [
      ['e4', 'c5'], ['Nf3', 'd6'], ['d4', 'cxd4'], ['Nxd4', 'Nf6'], ['Nc3', 'a6'], ['Be3', 'e5'], ['Nb3', 'Be6'], ['f3', 'Be7'],
      ['Qd2', 'O-O'], ['O-O-O', 'Nbd7'], ['g4', 'b5'], ['g5', 'b4'], ['Ne2', 'Ne8'], ['f4', 'a5'], ['f5', 'a4'], ['Nbd4', 'exd4'],
      ['Nxd4', 'b3'], ['Kb1', 'bxc2+'], ['Nxc2', 'Bb3'], ['axb3', 'axb3'], ['Na3', 'Rxa3'], ['bxa3', 'Qa5'],
    ];
    g.strokeStyle = 'rgba(42,38,34,0.5)';
    g.lineWidth = 1;
    moves.forEach(([a, b], i) => {
      const y = 180 + i * 32;
      g.beginPath();
      g.moveTo(60, y + 8);
      g.lineTo(w - 60, y + 8);
      g.stroke();
      g.fillStyle = ink;
      g.font = '16px Georgia';
      g.fillText(String(i + 1), 64, y);
      g.font = hand('Gia, who plays chess', 24, 'pen');
      g.fillText(a, 140, y);
      g.fillText(b, 470, y);
    });
    // The rain: a run of the ink down the lower half.
    for (let i = 0; i < 40; i++) {
      g.fillStyle = 'rgba(70,80,120,0.06)';
      g.beginPath();
      g.ellipse(400 + r() * 260, 620 + r() * 200, 14 + r() * 30, 30 + r() * 60, 0, 0, 6.3);
      g.fill();
    }
    g.font = hand('Gia, who plays chess', 30, 'pen');
    g.fillStyle = ink;
    g.fillText('0 – 1', 470, 920);
    g.strokeStyle = ink;
    g.beginPath();
    g.ellipse(505, 910, 70, 30, 0, 0, 6.3);
    g.stroke();
    g.font = hand('Gia, who plays chess', 22, 'pencil');
    g.fillText('West St., under the hot dog cart. Both rooks!', 70, 970);
    foxing(g, w, h, r, 14, 0.5);
  },
});
