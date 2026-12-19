import { waterBoxes } from '../../street-furniture.js';
import { vents } from '../../curb.js';
import * as T from 'three';
import { add, box, plane, ring, pole, pi, rand, canvas, point } from '../../render.js';
import { iron, steam } from '../../block.js';

export function manhole() {
  for (const [index, agency] of ['C O N  E D', 'N Y C   S E W E R', 'E C S'].entries())
    canvas('ironwork' + index, 512, 512, (c, w, h) => {
      c.translate(w / 2, h / 2);
      c.beginPath();
      c.arc(0, 0, 255, 0, pi * 2);
      c.clip();
      c.fillStyle = '#423935';
      c.fillRect(-256, -256, 512, 512);
      for (let i = -11; i < 12; i++)
        for (let j = -11; j < 12; j++) {
          c.save();
          c.translate(i * 23, j * 23);
          c.rotate((i + j) % 2 ? pi * 0.25 : -pi * 0.25);
          c.fillStyle = '#211e1b';
          c.fillRect(-4, -12, 11, 28);
          c.fillStyle = '#a3896a';
          c.fillRect(-6, -14, 10, 27);
          c.fillStyle = '#594e45';
          c.fillRect(-5, -12, 9, 25);
          c.restore();
        }
      for (let r of [103, 164, 224, 241, 249]) {
        c.lineWidth = r === 164 ? 64 : 6;
        c.strokeStyle = '#352d29';
        c.beginPath();
        c.arc(0, 0, r, 0, pi * 2);
        c.stroke();
        c.lineWidth = 2;
        c.strokeStyle = '#897663';
        c.beginPath();
        c.arc(0, 0, r - 2, 0, pi * 2);
        c.stroke();
      }
      c.textAlign = 'center';
      c.font = 'bold 38px Georgia';
      const stamps = [agency, ['N E W   Y O R K', 'MADE IN INDIA', 'E M P I R E   C I T Y'][index]];
      for (let i = 0; i < 2; i++)
        [...stamps[i]].forEach((ch, j, letters) => {
          c.save();
          c.rotate(i * pi + (j - 0.5 * (letters.length - 1)) * Math.min(0.227, 2.72 / letters.length));
          c.fillStyle = '#17120c';
          c.fillText(ch, 2, -144);
          c.fillStyle = '#98836d';
          c.fillText(ch, 0, -147);
          c.restore();
        });
      for (let k = 0; k < [10667, 10667, 10666][index]; k++) {
        c.fillStyle = k % 2 ? '#19120e80' : '#bca89332';
        c.fillRect(rand(-256, 256), rand(-256, 256), rand(1, 3), rand(1, 3));
      }
    });
  waterBoxes();
  for (const [index, [x, z]] of vents.entries()) {
    pole(x, -0.119, z, 0.424, 0.017, iron);
    plane(x, -0.108, z, 0.851, 0.851, 0xffffff, 'ironwork' + index, rand(0, pi), -pi / 2);
    ring(x, -0.111, z, 0.416, 0.007, 0x876951, pi / 2);
    for (let k = -2; k <= 2; k++)
      box(x + k * 0.046, -0.105, z, 0.021, 0.006, 0.242 - Math.abs(k) * 0.048, 0x181513);
    for (let j = 0; j < 6; j++) {
      const a = (j * pi) / 3;
      add('nut', x + 0.348 * Math.sin(a), -0.108, z + 0.348 * Math.cos(a), 0.019, 0.012, 0.019, 0x876856);
    }
    steam.push([point(x, -0.092, z), 1.1]);
  }
}
