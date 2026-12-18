// Where the old sign hung on Side B's back wall: the paint it kept clean,
// the letters of SIDE B RENTALS standing a shade paler where the sun never
// reached them, the sign hanger's pencil marks, and what Jack Ferro wrote
// on the wall in marker the day it came down, with the sign maker's label off the
// sign's back stuck beside it. Theo painted round it. Painted onto the
// 'oldScrews' canvas of landings.js (596 by 354 over 0.847 by 0.504 m).
import { write } from '../handwriting.js';

export function oldSign(c, w, h) {
  // The cleaner rectangle.
  c.fillStyle = '#c9b89a26';
  c.fillRect(6, 7, w - 16, h - 11);
  c.strokeStyle = '#1a181660';
  c.lineWidth = 2;
  c.strokeRect(6, 7, w - 16, h - 11);
  // The letters, as the sign shaded them.
  c.fillStyle = '#e8dcc20f';
  c.font = 'bold 74px Georgia';
  c.textAlign = 'center';
  c.fillText('SIDE B', w / 2, 112);
  c.font = 'bold 50px Georgia';
  c.fillText('R E N T A L S', w / 2, 178);
  c.textAlign = 'left';
  // The hanger's pencil: the centre line and the height.
  c.strokeStyle = '#d8cdb466';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(w / 2, 14);
  c.lineTo(w / 2, 44);
  c.stroke();
  write(c, 'C/L   62″ to top', w / 2 + 8, 32, { who: 'sign hanger 1971', px: 17, width: 200, tool: 'pencil' });
  // The label off the back of the sign.
  c.save();
  c.translate(26, 214);
  c.rotate(-0.04);
  c.fillStyle = '#f3ead0d8';
  c.fillRect(0, 0, 196, 70);
  c.fillStyle = '#2a2420';
  c.font = 'bold 15px Courier';
  c.fillText('KESSLER SIGN CO.', 10, 22);
  c.font = '13px Courier';
  c.fillText('212 W. 14th St.', 10, 40);
  c.fillText('Job 7114  ·  Apr. 1971', 10, 58);
  c.restore();
  // Jack's marker, on the paint.
  c.fillStyle = '#efe4c8e6';
  write(c, 'Down 27 May 94.|23 years on this wall.|Jack & Rena Ferro', 250, 232, { who: 'jack ferro', px: 25, width: 320, leading: 31, tool: 'felt' });
}
