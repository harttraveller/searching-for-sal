// One shared sheet for the street's loose papers: the 1953 postcard in the
// mailbox, the newsstand keeper's card, the pay station's slips, the tabs
// on the missing-man flyer. Each paper is a plane whose corners are cut
// from its own rectangle of the sheet, so the whole street spends one
// canvas on them.
import * as T from 'three';
import { add, canvas, shapes } from '../render.js';
import { typed, write, hand } from '../handwriting.js';

const W = 1024,
  H = 1024;
// [x, y, w, h] in sheet pixels.
export const cells = {
  cardBack: [0, 0, 560, 352],
  cardFront: [560, 0, 464, 292],
  back5: [0, 360, 300, 200],
  slip: [310, 360, 150, 300],
  tab: [470, 360, 60, 190],
  tag: [540, 300, 200, 110],
  ticket: [750, 300, 270, 110],
};
// A plane of unit size showing one cell, facing +z like plane().
export function cell(name) {
  const kind = 'sfPaper_' + name;
  if (shapes[kind]) return kind;
  const [x, y, w, h] = cells[name],
    g = new T.PlaneGeometry(1, 1),
    uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i),
      v = uv.getY(i);
    uv.setXY(i, (x + u * w) / W, 1 - (y + (1 - v) * h) / H);
  }
  shapes[kind] = g;
  return kind;
}
// A paper from the sheet, placed like plane(): w by h, facing +z after
// the turn (ry, then rx, then rz).
export function paper(name, x, y, z, w, h, ry = 0, rx = 0, rz = 0, mode = 'lit') {
  papers();
  add(cell(name), x, y, z, w, h, 1, 0xffffff, 'sfPapers', rx, ry, rz, mode);
}
let painted = false;
export function papers() {
  if (painted) return 'sfPapers';
  painted = true;
  canvas(
    'sfPapers',
    W,
    H,
    (c) => {
      c.fillStyle = '#d9cfb8';
      c.fillRect(0, 0, W, H);
      // The postcard, message side. A government card of 1953, typed at
      // the Village station and never delivered.
      let [x, y, w, h] = cells.cardBack;
      c.fillStyle = '#e4d6b0';
      c.fillRect(x, y, w, h);
      c.fillStyle = '#5b4b36';
      c.font = 'bold 15px Georgia';
      c.textAlign = 'left';
      c.fillText('POST OFFICE DEPARTMENT', x + 16, y + 26);
      c.font = '11px Georgia';
      c.fillText('OFFICIAL BUSINESS · PENALTY FOR PRIVATE USE TO AVOID', x + 16, y + 42);
      c.fillText('PAYMENT OF POSTAGE, $300', x + 16, y + 55);
      c.fillRect(x + 300, y + 14, 2, h - 30);
      c.fillStyle = '#273049';
      write(
        c,
        'Pneumatic service to the street boxes of Hudson St. between Perry and Charles ceases at close of business Dec. 31, 1953. Tube fittings in the cellars of Nos. 44 to 51 remain the property of the owner and may be capped at owner\u2019s expense. Return keys of the Charles St. box access door to this station.',
        x + 16,
        y + 86,
        { typed: true, px: 13.5, width: 272, leading: 18 },
      );
      write(c, 'J. F. Hennessy, Supt. of Mails, Village Station', x + 16, y + 300, {
        typed: true,
        px: 11.5,
        width: 276,
      });
      c.fillStyle = '#20263d';
      write(c, 'Carmody Estates\n31 Chambers Street\nNew York 7, N. Y.', x + 322, y + 196, {
        typed: true,
        px: 16,
        width: 230,
        leading: 26,
      });
      // The postmark and the printed stamp.
      c.strokeStyle = 'rgba(40,36,48,0.8)';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(x + 400, y + 72, 38, 0, 6.283);
      c.stroke();
      c.font = 'bold 10px Arial';
      c.fillStyle = 'rgba(40,36,48,0.85)';
      c.textAlign = 'center';
      c.fillText('NEW YORK N.Y.', x + 400, y + 60);
      c.fillText('VILLAGE STA.', x + 400, y + 73);
      c.fillText('DEC 21  1953', x + 400, y + 86);
      for (let k = 0; k < 5; k++) c.fillRect(x + 444, y + 50 + 9 * k, 60, 2.4);
      c.fillStyle = '#7f3a2c';
      c.fillRect(x + 486, y + 18, 56, 66);
      c.fillStyle = '#e4d6b0';
      c.fillRect(x + 491, y + 23, 46, 56);
      c.fillStyle = '#7f3a2c';
      c.font = 'bold 22px Georgia';
      c.fillText('2\u00a2', x + 514, y + 60);
      c.font = 'bold 8px Arial';
      c.fillText('U.S. POSTAGE', x + 514, y + 34);
      // The face: printed "POST CARD", the department's form number.
      [x, y, w, h] = cells.cardFront;
      c.fillStyle = '#e6d9b4';
      c.fillRect(x, y, w, h);
      c.fillStyle = '#4d3f2c';
      c.font = 'bold 34px Georgia';
      c.fillText('POST CARD', x + w / 2, y + 62);
      c.font = '12px Georgia';
      c.fillText('Form 3547 · Ed. 1949', x + w / 2, y + 86);
      c.fillText('THIS SIDE OF CARD IS FOR ADDRESS', x + w / 2, y + 250);
      c.strokeStyle = '#6d5a42';
      c.lineWidth = 1.5;
      for (let k = 0; k < 4; k++) {
        c.beginPath();
        c.moveTo(x + 150, y + 140 + 26 * k);
        c.lineTo(x + w - 30, y + 140 + 26 * k);
        c.stroke();
      }
      // The newsstand keeper's card in the window, felt pen on shirt card.
      [x, y, w, h] = cells.back5;
      c.fillStyle = '#ece6d6';
      c.fillRect(x, y, w, h);
      c.fillStyle = '#1b1b26';
      c.textAlign = 'center';
      c.font = hand('Al, the newsstand keeper', 74, 'felt');
      c.fillText('BACK IN 5', x + w / 2, y + 92);
      c.font = hand('Al, the newsstand keeper', 30, 'felt');
      c.fillText('papers on the honor', x + w / 2, y + 140);
      c.fillText('tray. Al', x + w / 2, y + 176);
      // The pay station's slip: thermal paper, printed.
      [x, y, w, h] = cells.slip;
      c.fillStyle = '#f2f0ea';
      c.fillRect(x, y, w, h);
      c.fillStyle = '#2d2d33';
      c.textAlign = 'left';
      const rows = [
        'NYC DOT',
        'PAY BY PLATE',
        'METER 105192',
        'HUDSON ST W/S',
        'PERRY-CHARLES',
        '',
        'THU 29 OCT 26',
        '17:06',
        'NO PAYMENT',
        'TAKEN',
        '',
        'METERED TO 7 PM',
        'MON - SAT',
        'MAX 2 HOURS',
        '',
        'REPORT PROBLEMS',
        'DIAL 311',
        'TXN 0000 4417',
      ];
      rows.forEach((s, k) => {
        c.font = k < 2 || k === 8 || k === 9 ? 'bold 13px Courier' : '12px Courier';
        c.fillText(s, x + 10, y + 22 + 15.5 * k, w - 16);
      });
      // A tear-off tab from the flyer at the lamp post.
      [x, y, w, h] = cells.tab;
      c.fillStyle = '#efe9d4';
      c.fillRect(x, y, w, h);
      c.save();
      c.translate(x + w / 2 + 6, y + h / 2);
      c.rotate(-Math.PI / 2);
      c.fillStyle = '#20202a';
      c.textAlign = 'center';
      c.font = 'bold 17px Arial';
      c.fillText('SAL?  212 555 0107', 0, -6, h - 12);
      c.font = '12px Arial';
      c.fillText('call after six', 0, 12, h - 12);
      c.restore();
      // The winder's tag inside the clock post's door.
      [x, y, w, h] = cells.tag;
      c.fillStyle = '#d8c79c';
      c.fillRect(x, y, w, h);
      c.fillStyle = '#2b2218';
      c.textAlign = 'left';
      c.font = 'bold 13px Georgia';
      c.fillText('BRASS & BELL · No. 0764', x + 10, y + 20);
      write(c, 'wound 26/10  S. Bell\nwound 19/10  S. Bell\n+40s, regulated 12/10', x + 10, y + 46, {
        who: 'Sol Bell',
        px: 17,
        width: w - 16,
        leading: 21,
      });
      // The coin box receipt in the newsstand drawer.
      [x, y, w, h] = cells.ticket;
      c.fillStyle = '#efe3c9';
      c.fillRect(x, y, w, h);
      c.fillStyle = '#2b2620';
      c.font = 'bold 14px Courier';
      c.fillText('VILLAGE DISTRIBUTION', x + 10, y + 20);
      c.font = '12px Courier';
      c.fillText('HUDSON DROP 18   THU 29 OCT', x + 10, y + 38);
      c.fillText('COURIER 40  LA VOZ 15  LEDGER 20', x + 10, y + 54, w - 16);
      c.fillText('RETURNS FRI 04:30', x + 10, y + 70);
      c.fillStyle = '#28304a';
      write(c, 'Ledger short 2  — Al', x + 10, y + 96, {
        who: 'Al, the newsstand keeper',
        px: 16,
        width: w - 20,
      });
    },
    false,
    520000,
  );
  return 'sfPapers';
}
