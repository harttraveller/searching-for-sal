// June Lee's waltz (docs/people/june.md): the tune she wrote at fifteen for
// her father's half hour on the AM station, so that he could drop the needle
// anywhere and come within a few seconds to a decent place to say good
// night. The lead sheet in her teenage pen, the good-night places ringed,
// framed over the bed she wrote it beside.
import { piece } from './registry.js';
import { paper, fade, foxing } from './kit.js';
import { hand } from '../handwriting.js';
import { stave } from '../homes/staves.js';

piece('second-june-waltz', {
  family: 'poster',
  w: 740,
  h: 1000,
  px: 115000,
  by: 'June Lee',
  year: 1989,
  paint(g, w, h, r) {
    paper(g, w, h, '#f2ecd8', r, 1);
    g.fillStyle = '#1f1d22';
    g.font = hand('June Lee at fifteen', 38, 'pen');
    g.textAlign = 'center';
    g.fillText('Everybody Home', w / 2, 90);
    g.font = hand('June Lee at fifteen', 22, 'pen');
    g.fillText('waltz — for Ba, 1 a.m.', w / 2, 128);
    g.textAlign = 'left';
    const rows = [
      ['[F] A4h.', 'C5q B4q A4q', '[Dm] F4h.', 'rq D4q F4q', '[Gm] B4h G4q'],
      ['[C7] E4h C4q', 'G4q A4q B4q', '[F] A4h._', 'A4h.', '[F7] C5q A4q F4q'],
      ['[Bb] D5h.', 'D5q C5q B4q', '[Gm] G4h.', 'rq G4q A4q', '[C7] B4h E4q'],
      ['[F] F4h.', 'A4q C5q F5q', '[Dm] F5h D5q', '[Gm7] C5q B4q G4q', '[F] F4h.'],
    ];
    rows.forEach((bars, i) => stave(g, 50, 200 + i * 170, w - 100, 12, { key: -1, time: i ? null : [3, 4], last: i === 3, font: '18px Georgia' }, bars));
    // The good-night places, ringed in red pencil with the seconds.
    g.strokeStyle = 'rgba(178,42,32,0.75)';
    g.lineWidth = 2.5;
    for (const [x, y, t] of [[310, 248, '0:41'], [590, 418, '1:28'], [250, 588, '2:10'], [650, 758, 'end']]) {
      g.beginPath();
      g.ellipse(x, y, 46, 40, 0, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = 'rgba(178,42,32,0.85)';
      g.font = hand('June Lee at fifteen', 20, 'pencil');
      g.fillText(t, x + 40, y - 40);
    }
    g.fillStyle = '#4b4640';
    g.font = hand('June Lee at fifteen', 24, 'pencil');
    g.fillText('drop the needle anywhere — 8 bars to a good night', 50, h - 60);
    fade(g, w, h, 0.3, 0.02);
    foxing(g, w, h, r, 26, 0.8);
  },
});
