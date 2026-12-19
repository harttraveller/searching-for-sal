import { box, add, plane, canvas, group, pi, textures } from '../../render.js';

// Clamps attach the short edge of each blade to an actual signal mast.
// The green faces read in both directions, along the street they name.
export function streetBlades(x, z, end) {
  const frame = 0xd1ccba;
  const blade = (name, y, angle, width) =>
    group(x, y, z, angle, () => {
      const key = 'blade-' + name;
      if (!textures[key])
        canvas(key, 576, Math.round((576 * 0.288) / width), (c, w, h) => {
          const g = c.createLinearGradient(0, 0, w * 0.1, h);
          g.addColorStop(0, '#15614f');
          g.addColorStop(1, '#065039');
          c.fillStyle = g;
          c.fillRect(0, 0, w, h);
          c.lineWidth = 2.4;
          c.strokeStyle = c.fillStyle = '#fcf8df';
          c.beginPath();
          c.roundRect(4, 4, w - 8, h - 8, 6);
          c.stroke();
          c.font = 'bold ' + Math.floor(h * 0.8) + 'px Arial';
          c.fillText(name, w * 0.09, h * 0.79, w * 0.645);
          c.font = 'bold ' + Math.floor(h * 0.61) + 'px Arial';
          c.fillText('St', w * 0.77, h * 0.66, w * 0.167);
        });
      const cx = width / 2 + 0.104;
      box(cx, 0, 0, width, 0.292, 0.024, frame);
      for (const s of [-1, 1]) {
        plane(cx, 0, s * 0.0135, width - 0.004, 0.288, 0xffffff, key, s > 0 ? 0 : pi, 0, 0, 'sign');
        box(0, s * 0.099, 0, 0.18, 0.039, 0.17, 0x898880);
        box(0.117, s * 0.099, 0, 0.106, 0.048, 0.038, frame);
        for (const side of [-1, 1])
          add('pole', 0.14, s * 0.099, side * 0.02, 0.023, 0.009, 0.023, 0x595b58, 'white', pi / 2);
      }
    });
  blade(end < 0 ? 'Perry' : 'Charles', 3.18, end < 0 ? 0 : pi, end < 0 ? 1.21 : 1.528);
  blade('Hudson', 3.51, (end * pi) / 2, 1.494);
}
