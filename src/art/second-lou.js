// Lou Byrne's wall at 45/2 (docs/people/lou.md): his mother's lines over
// the yard on Sullivan Street, from her fourth-floor window, the pulleys he
// put up the summer he started rigging. A neighbour's print, given to
// Frances, and to him when she moved up by the boat pond.
import { photograph } from './painted-photo.js';
import { band, shape, css } from './painter.js';
import { hand } from '../handwriting.js';

photograph('second-lou-lines', {
  w: 760,
  h: 990,
  px: 115000,
  film: 'bw',
  border: 0.06,
  foot: 0.1,
  grain: 0.55,
  soft: 0.22,
  focus: [300, 300, 260, 220],
  scene(s, w, h, r) {
    // The backs of the houses across the yard, windows, a fire escape.
    band(s, 0, 0, w, h, ['#8c8a84', '#6a6862', '#4a4844']);
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 6; j++) {
        const x = 40 + i * 150 + (j % 2) * 6,
          y = 30 + j * 140;
        shape(s, [x, y, x + 70, y, x + 70, y + 100, x, y + 100], j === 2 && i === 3 ? '#d8d4c8' : '#2a2826');
        shape(s, [x - 6, y + 100, x + 76, y + 100, x + 76, y + 108, x - 6, y + 108], '#9a968c');
      }
    // Lines from this window (out of frame, lower left) to the pole.
    const pole = [w * 0.86, -20];
    s.strokeStyle = css('#d9d6ce');
    for (let k = 0; k < 4; k++) {
      const y0 = h * (0.3 + k * 0.17),
        y1 = y0 - 90 - k * 10,
        sag = 26;
      const at = (t) => [t * pole[0], y0 + (y1 - y0) * t + sag * Math.sin(t * Math.PI)];
      s.lineWidth = 1.6;
      s.beginPath();
      for (let i = 0; i <= 20; i++) s.lineTo(...at(i / 20));
      s.stroke();
      // What is pegged out on each: a sheet, shirts, a run of socks.
      let t = 0.06 + r() * 0.05;
      while (t < 0.9) {
        const [x, y] = at(t),
          kind = r(),
          ww = kind < 0.3 ? 110 : kind < 0.7 ? 46 : 18,
          hh = kind < 0.3 ? 120 : kind < 0.7 ? 58 : 34;
        s.fillStyle = css(kind < 0.3 ? '#f2f0ea' : r() < 0.5 ? '#c9c7c0' : r() < 0.5 ? '#77767a' : '#e4e2dc');
        s.beginPath();
        s.moveTo(x, y);
        s.lineTo(x + ww, y + 2);
        s.lineTo(x + ww - 3, y + hh);
        s.quadraticCurveTo(x + ww / 2, y + hh * 1.05, x + 2, y + hh - 2);
        s.closePath();
        s.fill();
        if (kind >= 0.3 && kind < 0.7) {
          // Sleeves.
          s.fillRect(x - 10, y + 2, 12, 26);
          s.fillRect(x + ww - 2, y + 2, 12, 26);
        }
        t += (ww + 14 + r() * 30) / pole[0];
      }
    }
    // The pulley at the pole, and the pole.
    s.fillStyle = css('#1a1918');
    s.fillRect(pole[0] - 6, 0, 12, h);
  },
  after(g, w, h, r, [ix, iy, iw, ih]) {
    g.fillStyle = '#4b4640';
    g.font = hand('Frances Byrne', w * 0.04, 'pen');
    g.fillText('From 4F, Sullivan St. — Lou’s pulleys, 1971', ix, iy + ih + w * 0.07);
  },
});
