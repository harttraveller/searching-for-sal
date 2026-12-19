import { plane, canvas, textures, pi } from '../../render.js';

// The woven runner's small diamonds and knots are visible near floor level.
export function rug(x, z, w, d, angle, tint) {
  if (!textures.runner)
    canvas('runner', 768, 1152, (c, w, h) => {
      const inks = ['#b5442c', '#273344', '#e8c993', '#57766c', '#7a2c21'];
      c.fillStyle = '#f9e3ac';
      c.fillRect(0, 0, w, h);
      function tile(x, y, r, j) {
        c.save();
        c.translate(x, y);
        c.rotate(pi / 4);
        c.fillStyle = inks[j];
        c.fillRect(-r, -r, 2 * r, 2 * r);
        c.restore();
      }
      for (let i = 0; i < 8; i++) {
        const s = [1, 4, 7, 12, 24, 28, 59, 66][i];
        c.fillStyle = inks[[4, 2, 1, 4, 2, 1, 2, 0][i]];
        c.fillRect(s, s, w - s * 2, h - s * 2);
      }
      for (let i = 0; i < 35; i++)
        for (let j = 0; j < 23; j++) {
          let a = 32 * j + 32,
            b = 32 * i + 32;
          if (i === 0 || i === 34 || j === 0 || j === 22) {
            tile(a, b, 9, 2);
            tile(a, b, 6, 4);
          } else if (i % 2 && j % 2) {
            tile(a, b, 12, 2);
            tile(a, b, 8, 1);
            tile(a, b, 5, 3);
          } else if (!(i % 2 || j % 2)) {
            tile(a, b, 24, 4);
            tile(a, b, 16, 0);
            tile(a, b, 7, 2);
            c.fillStyle = inks[3];
            c.fillRect(a - 3, b - 3, 6, 6);
          }
        }
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 10; i++)
          tile(w / 2, 266 + j * 310, 109 - i * 11, [1, 2, 4, 2, 1, 3, 2, 4, 0, 2][i]);
      c.fillStyle = '#31120830';
      for (let i = 0; i < w; i += 3) c.fillRect(i, 0, 1, h);
      for (let i = 0; i < h; i += 4) c.fillRect(0, i, w, 1.5);
    });
  plane(x, 0.0018, z, w, d, tint, 'runner', angle, -pi / 2);
}
