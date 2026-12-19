// 50 Hudson, third floor, Gia and Gita's: under the bottom shelf of the
// bookcase, which stands on its end boards eight and a half centimetres
// off the floor, the Treasurer of the short lease keeps her office. Mrs
// R. Szabo takes the dues on Tuesdays and Saturdays in the sorting room
// under No. 50; here she makes up the book. A domino on two cotton reels
// for a desk, a cork for a stool, the month's account propped against the
// back board, the stamps in a pastille tin, the receipts on a pin. The
// light of her lamp lies in a line along the front of the shelf after
// dark, a hand's breadth from where the lost pawn is.
import { add, ball, box, group, line, pi, plane, pole } from '../render.js';
import { swing } from '../works.js';
import { touch } from '../touch.js';
import { lens } from '../lens.js';
import { cell, found, hoop, note, pool, seam, slip, tag, thimble, worn } from './kit-48-50.js';

note(
  'p50dues',
  'r szabo treasurer',
  'DUES · OCTOBER 2026|52 on the roll|Paid in full ........ 38|Part paid ............ 5|Owing ................ 9|Stamps in hand: 3¢ × 140|Rec’d Tue & Sat 7–9 a.m.,|sorting room under No. 50|R. Szabo (Mrs), Treas.',
  0.7,
  21,
);
note('p50receipt', 'r szabo treasurer', 'Rec’d of A. Marsh|for 2 bays, Oct.|eight 3¢|R. Sz.', 1.3, 26);
// A three-cent stamp as it was engraved: the frame, the head in its oval,
// the value in the corners, the perforations.
cell('p50stamp', 0.86, (c, w, h) => {
  c.lineWidth = 3;
  c.strokeRect(w * 0.12, h * 0.1, w * 0.76, h * 0.8);
  c.beginPath();
  c.ellipse(w / 2, h * 0.47, w * 0.23, h * 0.25, 0, 0, 2 * Math.PI);
  c.stroke();
  // The head, in profile, a few strokes.
  c.beginPath();
  c.moveTo(w * 0.44, h * 0.62);
  c.quadraticCurveTo(w * 0.4, h * 0.42, w * 0.5, h * 0.33);
  c.quadraticCurveTo(w * 0.62, h * 0.32, w * 0.6, h * 0.45);
  c.lineTo(w * 0.64, h * 0.5);
  c.lineTo(w * 0.59, h * 0.53);
  c.quadraticCurveTo(w * 0.6, h * 0.62, w * 0.52, h * 0.66);
  c.fill();
  c.font = 'bold 22px Georgia';
  c.textAlign = 'center';
  c.fillText('UNITED STATES POSTAGE', w / 2, h * 0.2, w*.8);
  c.font = 'bold 30px Georgia';
  c.fillText('THREE CENTS', w / 2, h * 0.86, w*.68);
  c.font = 'bold 40px Georgia';
  c.fillText('3', w * 0.2, h * 0.8);
  c.fillText('3', w * 0.8, h * 0.8);
  for (let k = 0; k < 9; k++) {
    for (const y of [h * 0.03, h * 0.97]) {
      c.beginPath();
      c.arc(w * (0.06 + k * 0.11), y, 6, 0, 2 * Math.PI);
      c.fill();
    }
  }
});
const violet = 0x7a5f9a;
// A stamp, flat, 2 by 2.3 cm... to the visitor of seven centimetres a
// sheet of paper the size of a door.
function stamp(x, y, z, yaw = 0, rx = -pi / 2, w = 0.019) {
  group(x, y, z, yaw, () => {
    plane(0, 0, 0, w, w / 0.86, violet, 'white', 0, rx, 0, 'petal');
    tag('p50stamp', 0, -Math.sin(rx) * .0003, Math.cos(rx) * .0003, w * 0.96, 0, rx);
  });
}

export function treasurer() {
  // The bookcase's end boards run along u -1.15 to -0.85, its back to the
  // partition; under the shelf the floor is clear from z -0.85 to -2.45.
  const ox = -1.02,
    oz = -1.3;
  // The desk: a domino on two cotton reels.
  for (const s of [-1, 1]) {
    pole(ox - 0.06, 0.0115, oz + s * 0.018, 0.0085, 0.023, 0xe8d6a8, 'white', 'lit');
    pole(ox - 0.06, 0.0115, oz + s * 0.018, 0.0062, 0.0185, s > 0 ? 0x2a4a7a : 0x8a2a2a, 'white', 'porcelain');
  }
  box(ox - 0.06, 0.0275, oz, 0.024, 0.009, 0.05, 0x141210, 'white', 0, 0, 0, 'lit');
  box(ox - 0.06, 0.0321, oz, 0.0006, 0.0004, 0.046, 0xe8e2d4, 'white', 0, 0, 0, 'porcelain');
  for (const [a, b] of [[-0.016, 0], [-0.006, 0.006], [0.012, -0.006], [0.018, 0.006], [0.012, 0.006], [0.018, -0.006]])
    ball(ox - 0.06 + b, 0.0322, oz + a, 0.0028, 0.0008, 0.0028, 0xe8e2d4, 'white', 'porcelain');
  // On it the book, open, and a stub of pencil.
  plane(ox - 0.06, 0.0326, oz + 0.004, 0.018, 0.026, 0xeee6d0, 'white', pi / 2, -pi / 2, 0, 'petal');
  line(ox - 0.065, 0.033, oz - 0.016, ox - 0.055, 0.033, oz - 0.003, 0.0012, 0xd9a441, 'pole', 'white', 'petal');
  // The stool, a wine cork on end.
  pole(ox - 0.02, 0.012, oz + 0.002, 0.011, 0.024, 0xb8905a, 'white', 'lit');
  // The account, propped on the back board of the case.
  slip('p50dues', -1.148, 0.04, oz - 0.005, 0.042, 0xeee6d2, pi / 2, -0.08);
  touch(-1.145, 0.04, oz - 0.005, 0.022, 0.2, 'Read the account', (audio, notify) => {
    notify('DUES · OCTOBER 2026. 52 on the roll. Paid in full 38, part paid 5, owing 9. Stamps in hand: 3¢ × 140. Received Tue & Sat 7–9 a.m., sorting room under No. 50. R. Szabo (Mrs), Treas.', 9000);
  }, () => lens.height < 0.1);
  // Stamps pinned up to dry on the back board, steamed off envelopes.
  for (let k = 0; k < 4; k++) stamp(-1.149, 0.022 + (k % 2) * 0.024, oz + 0.04 + Math.floor(k / 2) * 0.023, pi / 2, 0, 0.018);
  // The receipts, on a pin through a cork.
  const sx = ox + 0.02,
    sz = oz - 0.05;
  pole(sx, 0.006, sz, 0.008, 0.012, 0xb8905a, 'white', 'porcelain');
  pole(sx, 0.025, sz, 0.0005, 0.03, 0xc7c9c9, 'white', 'alloy');
  ball(sx, 0.041, sz, 0.0035, 0.0035, 0.0035, 0xd8d0c0, 'white', 'porcelain');
  for (let k = 0; k < 6; k++) plane(sx, 0.013 + k * 0.0012, sz, 0.028, 0.02, k % 2 ? 0xf0e8d6 : 0xe8dec8, 'white', k * 0.4, -pi / 2, 0, 'petal');
  slip('p50receipt', sx, 0.0205, sz, 0.026, 0xf4ecda, 0.3, -pi / 2);
  // The cash tin: a pastille tin, its lid hinged along the back. Inside,
  // the stamps in a block, and the coins of a part payment.
  const tx = ox + 0.03,
    tz = oz + 0.06;
  box(tx, 0.0075, tz, 0.042, 0.015, 0.058, 0x8a8f94, 'white', 0, 0, 0, 'metal');
  box(tx, 0.0152, tz, 0.039, 0.0004, 0.055, 0x2a2520, 'white', 0, 0, 0, 'porcelain');
  for (let k = 0; k < 3; k++) stamp(tx - 0.008, 0.0156 + k * 0.0004, tz - 0.01 + k * 0.001, 0.05 * k, -pi / 2, 0.017);
  pole(tx + 0.011, 0.0158, tz + 0.016, 0.0095, 0.0013, 0xb07a4a, 'white', 'alloy');
  swing(tx - 0.021, 0.0152, tz, 1.95, { axis: 'z', title: ['Open the cash tin', 'Shut the cash tin'], sound: 'lid', time: 0.5, reach: 0.6, kind: 'lid' }, () => {
    box(tx, 0.0162, tz, 0.0425, 0.002, 0.0585, 0x6a7078, 'white', 0, 0, 0, 'alloy');
    plane(tx, 0.0173, tz, 0.034, 0.05, 0xa8322a, 'white', 0, -pi / 2, 0, 'porcelain');
    hoop(tx, 0.0174, tz, 0.011, 0xe8c860, 0, 0, 'porcelain');
  });
  // The lamp, on a button for a saucer, by the desk.
  pole(ox - 0.03, 0.0012, oz - 0.03, 0.012, 0.0024, 0x3a2a22, 'white', 'porcelain');
  thimble(ox - 0.03, 0.0024, oz - 0.03, 0.9);
  pool(ox - 0.03, oz - 0.01, 0.1);
  // The line of it under the front of the shelf, and the path in.
  seam(-0.852, oz + 0.02, 0.28, pi / 2, 0.07);
  worn(-0.6, oz + 0.22, -0.9, oz + 0.04, 0.03);
  found(ox, 0, oz, 0.12, 0.071, 'small-50-3-treasurer', 'The Treasurer’s office', 'Went in under the chess players’ bookcase at seven centimetres, to where Mrs Szabo makes up the dues book of the short lease.');
}
