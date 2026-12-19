// The two sheets the halls' works draw on: 'post', what the letter boxes
// hold and what lies on the floor under them, in cells big enough to read
// an address at arm's length; 'tags', the name cards, the meter tags and
// the extinguishers' inspection tags, which are small.
import { atlas } from './papers.js';
import { write, hand, typed } from '../handwriting.js';

export const post = atlas('hallPostSheet', 240);
export const tags = atlas('hallTagSheet', 128);

// ---- How printed and written things are drawn ------------------------------
export function print(c, text, x, y, px, { bold = false, face = 'Georgia', align = 'left', italic = false } = {}) {
  c.font = (italic ? 'italic ' : '') + (bold ? 'bold ' : '') + px + 'px ' + face;
  c.textAlign = align;
  String(text)
    .split('|')
    .forEach((line, k) => c.fillText(line, x, y + k * px * 1.18));
  c.textAlign = 'left';
}
// A stamp's frame and a cancellation, or a meter mark.
function stamp(c, w, value = '73') {
  c.lineWidth = 2.4;
  c.strokeRect(w - 62, 10, 48, 56);
  c.lineWidth = 1.2;
  c.strokeRect(w - 58, 14, 40, 48);
  print(c, 'USA', w - 38, 34, 11, { bold: true, face: 'Arial', align: 'center' });
  print(c, value, w - 38, 52, 15, { bold: true, face: 'Arial', align: 'center' });
  c.lineWidth = 1.6;
  for (let k = 0; k < 4; k++) {
    c.beginPath();
    c.moveTo(w - 140, 26 + k * 9);
    c.bezierCurveTo(w - 115, 18 + k * 9, w - 95, 34 + k * 9, w - 60, 26 + k * 9);
    c.stroke();
  }
  c.beginPath();
  c.arc(w - 156, 40, 20, 0, Math.PI * 2);
  c.stroke();
}
function permit(c, w, lines = 'PRESORTED|FIRST-CLASS MAIL|U.S. POSTAGE PAID') {
  c.lineWidth = 1.6;
  c.strokeRect(w - 116, 10, 104, 50);
  print(c, lines, w - 64, 25, 10, { bold: true, face: 'Arial', align: 'center' });
}
// The kinds of thing that come through a slot.
//   letter  hand or typed address, a stamp, a return address
//   window  a printed business envelope with its window
//   card    the written side of a postcard
//   cover   the front of a magazine, a catalogue or a newsletter, with its label
//   flyer   a printed handbill
export function draw(piece) {
  return (c, w, h) => {
    const { kind } = piece;
    if (kind === 'letter') {
      if (piece.from)
        piece.hand
          ? write(c, piece.from, 12, 26, { who: piece.who, px: 17, width: w * 0.55 })
          : print(c, piece.from, 12, 22, 13, { face: piece.face ?? 'Georgia' });
      stamp(c, w, piece.value);
      if (piece.mark) print(c, piece.mark, 14, h - 10, 12, { bold: true, face: 'Arial' });
      if (piece.typedTo) write(c, piece.to, w * 0.3, h * 0.55, { typed: true, px: 20, leading: 23 });
      else write(c, piece.to, w * 0.26, h * 0.52, { who: piece.who, px: 25, leading: 27, width: w * 0.7 });
    } else if (kind === 'window') {
      print(c, piece.from, 14, 26, 18, { bold: true, face: piece.face ?? 'Arial' });
      if (piece.small) print(c, piece.small, 14, 46, 11, { face: 'Arial' });
      permit(c, w);
      if (piece.banner) print(c, piece.banner, 14, 70, 15, { bold: true, face: 'Arial' });
      c.lineWidth = 1.5;
      c.strokeRect(w * 0.12, h * 0.52, w * 0.56, h * 0.4);
      write(c, piece.to, w * 0.15, h * 0.64, { typed: true, px: 16, leading: 18 });
    } else if (kind === 'card') {
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(w * 0.56, 14);
      c.lineTo(w * 0.56, h - 12);
      c.stroke();
      write(c, piece.msg, 10, 30, { who: piece.who, px: piece.px ?? 17, leading: (piece.px ?? 17) * 1.16, width: w * 0.52 });
      c.lineWidth = 2;
      c.strokeRect(w - 54, 10, 42, 48);
      for (let k = 0; k < 3; k++) {
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(w * 0.6, h * 0.55 + k * 26);
        c.lineTo(w - 10, h * 0.55 + k * 26);
        c.stroke();
      }
      if (piece.printedTo) write(c, piece.to, w * 0.6, h * 0.55 - 4, { typed: true, px: 12, leading: 26 });
      else write(c, piece.to, w * 0.6, h * 0.55 - 5, { who: piece.who, px: 15, leading: 26 });
      if (piece.caption) print(c, piece.caption, 10, h - 8, 9, { face: 'Arial' });
    } else if (kind === 'cover') {
      print(c, piece.title, w / 2, 40, piece.px ?? 36, { bold: true, face: piece.face ?? 'Georgia', align: 'center' });
      if (piece.sub) print(c, piece.sub, w / 2, 62 + ((piece.px ?? 36) - 36) * 0.6, 13, { face: 'Georgia', align: 'center', italic: true });
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(14, 76);
      c.lineTo(w - 14, 76);
      c.stroke();
      if (piece.lines) print(c, piece.lines, 16, 96, 13, { face: 'Georgia' });
      c.lineWidth = 1.2;
      c.strokeRect(w * 0.4, h - 70, w * 0.56, 58);
      write(c, piece.to, w * 0.42, h - 52, { typed: true, px: 13, leading: 15 });
    } else if (kind === 'flyer') {
      const px = piece.px ?? 30,
        rows = piece.title.split('|').length;
      print(c, piece.title, w / 2, 14 + px, px, { bold: true, face: piece.face ?? 'Arial', align: 'center' });
      if (piece.lines) print(c, piece.lines, w / 2, 30 + px * (1 + 1.18 * (rows - 1)) + 22, 14, { face: 'Arial', align: 'center' });
    }
  };
}
// A name card in the tenant's own hand, with the box's number in front.
export function nameCard(key, number, name, who) {
  tags.cell(key, 3.4, (c, w, h) => {
    // The flat small in the corner; the name as large as the card allows,
    // so it reads from the hall at arm's length.
    c.font = typed(30);
    c.fillText(number, 6, 28);
    let px = 84;
    for (; px > 40; px -= 4) {
      c.font = hand(who, px);
      if (Math.max(c.measureText(name).width, c.measureText(name.toUpperCase()).width) <= w - 76) break;
    }
    c.fillText(name, 58, h * 0.5 + px * 0.33);
  });
}
export { hand, typed, write };
