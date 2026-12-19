// Dial glass, key legends and engraved plates for the Hudson register.
import { canvas, textures } from '../render.js';

export const keyPitch = 0.0395;
export const keys = [
  ['FEED', 'VOID', 'TAX', 'QTY', '%', 'C / E'],
  ['PLU', '7', '8', '9', '×', 'DEPT'],
  ['REF', '4', '5', '6', '−', 'CARD'],
  ['OPEN', '1', '2', '3', '+', 'SUB'],
  ['NO SALE', '0', '00', '•', '=', 'CASH'],
];
const ink = '#142525',
  ivory = '#fff1ce',
  gold = '#e3b579';

function type(c, words, x, y, font, color, width) {
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = color;
  c.font = font;
  c.fillText(words, x, y, width);
}

// Draw the faces on a single sheet so the entire keypad shares a draw.
function keySheet(c) {
  const face = 0.029 / keyPitch;
  for (const [row, labels] of keys.entries()) {
    for (const col of labels.keys()) {
      c.save();
      c.translate(240 * (col + (1 - face) / 2), 240 * (row + (1 - face) / 2));
      c.scale(face, face);
      key(c, row, col);
      c.restore();
    }
  }
}

function key(c, row, col) {
  const i = row * 6 + col;
  const label = keys[row][col];
  const number = row && col >= 1 && col <= 3;
  const fill = number
    ? ivory
    : i === 5
      ? '#b43826'
      : i === 29
        ? '#a3261b'
        : i === 23 || i === 17
          ? gold
          : '#183e3e';
  c.beginPath();
  c.arc(120, 120, 119, 0, 2 * Math.PI);
  const g = c.createLinearGradient(0, 0, 0, 240);
  g.addColorStop(0, '#78614a');
  g.addColorStop(0.18, fill);
  g.addColorStop(0.84, fill);
  g.addColorStop(1, '#ffdfa4');
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = '#100f0d69';
  c.lineWidth = 5;
  c.stroke();
  const color = number || fill === gold ? ink : ivory;
  type(c, label, 120, 125, 'bold ' + (label.length <= 2 ? 129 : 61) + 'px Arial', color, 189);
}

function dial(c, sale) {
  const glass = c.createLinearGradient(0, 0, 0, 200);
  glass.addColorStop(0, '#030d0e');
  glass.addColorStop(0.46, '#142927');
  glass.addColorStop(0.48, '#071b18');
  glass.addColorStop(1, '#010f0c');
  c.fillStyle = glass;
  c.fillRect(0, 0, 800, 200);
  type(c, 'T O T A L', 102, 65, 'bold 33px Arial', '#b7d5ac', 154);
  type(c, '$', 106, 134, 'bold 74px Georgia', '#78fba1', 72);
  c.transform(1, 0, -0.085, 1, 16, 0);
  let x = 751;
  for (const ch of sale.split('').reverse().concat([' ', ' '])) {
    if (ch === '.') {
      x -= 30;
      c.fillStyle = '#94ffb7';
      c.fillRect(x, 150, 18, 18);
      continue;
    }
    x -= 92;
    const bars =
      ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'][ch] ?? '';
    for (const [letter, dx, dy, rot] of [
      ['a', 39, 35, 0],
      ['b', 73, 67, 1],
      ['c', 73, 133, 1],
      ['d', 39, 165, 0],
      ['e', 5, 133, 1],
      ['f', 5, 67, 1],
      ['g', 39, 100, 0],
    ]) {
      c.save();
      c.translate(x + dx, dy);
      c.rotate((rot * Math.PI) / 2);
      const lit = bars.includes(letter);
      c.fillStyle = lit ? '#9affaf' : '#204037';
      if (lit) {
        c.shadowColor = '#07fa70';
        c.shadowBlur = 13;
      }
      c.fill(new Path2D('M-31 0L-24 -7H24L31 0L24 7H-24Z'));
      c.restore();
    }
  }
}

function receipt(c, sale, shop) {
  c.fillStyle = '#fff8e2';
  c.fillRect(0, 0, 340, 480);
  type(c, shop, 170, 52, 'bold 34px Georgia', ink, 300);
  type(c, 'H U D S O N   S T R E E T', 170, 90, 'bold 17px Arial', ink, 285);
  c.fillStyle = ink;
  c.fillRect(22, 115, 296, 3);
  c.font = 'bold 22px monospace';
  c.textAlign = 'left';
  const lines =
    shop === 'VILLAGE COFFEE'
      ? ['1  CAPPUCCINO   4.25', '1  CROISSANT    2.50']
      : ['1  PURCHASE    ' + sale.padStart(5)];
  lines.forEach((line, i) => c.fillText(line, 28, 155 + 34 * i, 285));
  c.fillRect(22, 218, 296, 2);
  type(c, 'TOTAL     $' + sale, 170, 255, 'bold 30px monospace', ink, 284);
  type(c, 'THANK YOU!', 170, 311, 'bold 22px monospace', ink, 274);
  for (let k = 0; k < 48; k++) c.fillRect(46 + 5 * k, 345, 1 + ((k * 7) % 4), 48);
  type(c, 'TILL 02    •    00418', 170, 419, '19px monospace', ink, 280);
}

// A winged sun in the enamel beneath the paper feed.
function badge(c) {
  c.fillStyle = '#113432';
  c.fillRect(0, 0, 420, 340);
  c.strokeStyle = gold;
  c.lineWidth = 4;
  c.strokeRect(13, 13, 394, 314);
  c.strokeRect(21, 21, 378, 298);
  c.beginPath();
  c.arc(210, 130, 34, Math.PI, Math.PI * 2);
  c.fillStyle = gold;
  c.fill();
  for (let i = 0; i <= 16; i++) {
    const a = (i * Math.PI) / 16;
    c.beginPath();
    c.moveTo(210 + 42 * Math.cos(a), 130 - 42 * Math.sin(a));
    const r = i % 2 ? 59 : 79;
    c.lineTo(210 + r * Math.cos(a), 130 - r * Math.sin(a));
    c.stroke();
  }
  for (const side of [-1, 1]) {
    c.save();
    c.translate(210, 130);
    c.scale(side, 1);
    for (let i = 0; i < 4; i++) c.fillRect(85, -i * 10, 77 - i * 11, 4);
    c.restore();
  }
  type(c, 'Hudson', 210, 193, 'bold italic 88px Georgia', ivory, 333);
  type(c, 'S E R I E S    6 8', 210, 270, 'bold 23px Arial', gold, 300);
}

// The stacks have different heights, so each has a separate printed face.
export function banknote(i) {
  const name = 'hudsonNote' + i;
  if (!textures[name]) canvas(name, 240, 100, (c) => note(c, i));
  return name;
}

function note(c, i) {
  const amount = [1, 5, 10, 20, 50][i],
    color = ['#53624a', '#514e66', '#7f593a', '#466351', '#784739'][i];
  c.fillStyle = '#e0ddbc';
  c.fillRect(0, 0, 240, 100);
  c.strokeStyle = color;
  c.lineWidth = 1.5;
  for (const m of [5, 8, 11]) c.strokeRect(m, m, 240 - 2 * m, 100 - 2 * m);
  for (let x = 17; x < 230; x += 5) {
    c.beginPath();
    c.ellipse(x, 50, 9, 24, 0, 0, Math.PI * 2);
    c.stroke();
  }
  for (const x of [33, 120, 207]) {
    const r = x === 120 ? 37 : 25;
    c.beginPath();
    c.ellipse(x, 50, r * 0.94, r, 0, 0, Math.PI * 2);
    c.fillStyle = '#eee6ca';
    c.fill();
    c.stroke();
    type(c, String(amount), x, 53, 'bold ' + r + 'px Georgia', color, r * 1.6);
  }
}

export function registerPrint(sale, shop) {
  if (!textures.registerKeys)
    canvas('registerKeys', 240 * keys[0].length, 240 * keys.length, keySheet, false, 490000);
  if (!textures.hudsonBadge) canvas('hudsonBadge', 420, 340, badge, false, 105000);
  const display = 'tillTotal' + sale,
    paper = 'tillSlip' + shop + sale;
  if (!textures[display]) canvas(display, 800, 200, (c) => dial(c, sale), false, 114000);
  if (!textures[paper]) canvas(paper, 340, 480, (c) => receipt(c, sale, shop), false, 114000);
  return { display, paper };
}
