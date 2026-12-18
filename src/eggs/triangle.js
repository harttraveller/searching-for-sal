// Outside 50, at the Perry Street corner of its front wall: a triangle of
// mosaic tile 62 cm on its two short sides, laid in 1914 when the city
// took the front of the lots for the sidewalk and the Riordan estate kept
// the last few square feet. Built in the shop frame of 50.
import { canvas, plane, pi } from '../render.js';
import { at, egg, every } from './kit.js';

const S = 0.62;
function tiles() {
  canvas('eggTriangle', 256, 256, (c, w) => {
    // The sidewalk round it, so the square plane can lie on the flag.
    c.fillStyle = '#d6d2cb';
    c.fillRect(0, 0, w, w);
    // Mirrored: the right angle is at the top right, the street corner.
    c.save();
    c.translate(w, 0);
    c.scale(-1, 1);
    c.save();
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(w, 0);
    c.lineTo(0, w);
    c.closePath();
    c.clip();
    // White tesserae on a grey bed, a black border, black letters.
    for (let y = 0; y < w; y += 8)
      for (let x = 0; x < w; x += 8) {
        const k = (x * 7 + y * 13) % 5;
        c.fillStyle = ['#ece8dc', '#e4dfd2', '#f2eee4', '#dcd6c8', '#e8e2d6'][k];
        c.fillRect(x + 1, y + 1, 6, 6);
      }
    c.restore();
    c.strokeStyle = '#1d1c1b';
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(5, 5);
    c.lineTo(w - 14, 5);
    c.lineTo(5, w - 14);
    c.closePath();
    c.stroke();
    c.restore();
    c.fillStyle = '#1d1c1b';
    c.textAlign = 'right';
    c.font = 'bold 12px Arial';
    const lines = ['PROPERTY OF THE RIORDAN', 'ESTATE WHICH HAS NEVER', 'BEEN DEDICATED FOR', 'PUBLIC PURPOSES'];
    lines.forEach((t, i) => c.fillText(t, w - 18, 34 + 17 * i, 150 - 26 * i));
  });
}
export function triangle(id) {
  if (id !== 6) return;
  tiles();
  // The corner: local x 4.95 is the end of the row at Perry, z 0 the
  // building line.
  const x0 = 4.95;
  plane(x0 - S / 2, 0.0016, S / 2, S, S, 0xffffff, 'eggTriangle', 0, -pi / 2, 0, 'alloy');
  const a = at(x0, 0, 0),
    b = at(x0 - 1, 0, 0),
    c = at(x0, 0, 1);
  // Local axes in world metres, to test the triangle with u + v < S.
  const ux = [b[0] - a[0], b[2] - a[2]],
    vz = [c[0] - a[0], c[2] - a[2]];
  every((s) => {
    if (s.size !== 0 || Math.abs(s.feet) > 0.05) return;
    const dx = s.x - a[0],
      dz = s.z - a[2];
    const u = dx * ux[0] + dz * ux[1],
      v = dx * vz[0] + dz * vz[1];
    if (u > 0 && v > 0 && u + v < S)
      egg('riordan-triangle', 'Never dedicated', 'Stood on the tiled triangle at the corner of 50 that was never given to the city.');
  });
}
