// The one sheet the floors of the flats share, 1024 square, cut in a ten
// by ten grid so the 'edition' shader can read a printed cell of it as a
// paper, and the floor decals (mode 'scar', drawn as they are, no light)
// can point their own corners into a soft shape of it. Everything a decal
// paints is black or near it, so a decal only darkens: it reads the same at
// five in the afternoon and at three in the morning.
import { canvas, textures } from '../render.js';
import { hand } from '../handwriting.js';

export const S = 1024 / 10;
// Cells, by number. 0-39 are soft shapes, 40 on are print.
export const cells = {
  nail: 0,
  nail2: 1,
  knot: 2,
  knot2: 3,
  grime: 4,
  grime2: 5,
  ring: 6,
  glassRing: 7,
  tide: 8,
  scuff: 9,
  scuff2: 10,
  blot: 11,
  spill: 12,
  felt: 13,
  heel: 14,
  stub: 40,
  receipt: 41,
  list: 42,
  // The open page of the Gazette: four cells wide, three high (50-53, 60-63, 70-73).
  page: 50,
};
function generator(seed) {
  let s = seed >>> 0 || 1;
  return (a = 0, b = 1) => a + (b - a) * ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}
// A soft dark blot: many faint discs, so the edge has no line in it.
function soft(c, x, y, rx, ry, alpha, r, n = 40, tone = '18,14,10') {
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const a = r(0, 6.283),
      d = r(0, 0.55) * (1 - t * 0.5);
    c.fillStyle = `rgba(${tone},${(alpha * (0.4 + 0.6 * t)) / n * 4})`;
    c.beginPath();
    c.ellipse(x + Math.cos(a) * d * rx, y + Math.sin(a) * d * ry, rx * (1 - 0.8 * t), ry * (1 - 0.8 * t), r(0, 3.14), 0, 6.283);
    c.fill();
  }
}
function paint(c) {
  const r = generator(80529);
  const at0 = (n) => [(n % 10) * S, Math.floor(n / 10) * S];
  // Every soft shape stays inside its own cell, with a margin for the mipmaps.
  let clipped = false;
  const at = (n) => {
    const [x, y] = at0(n);
    if (n < 40) {
      if (clipped) c.restore();
      c.save();
      c.beginPath();
      c.rect(x + 3, y + 3, S - 6, S - 6);
      c.clip();
      clipped = true;
    }
    return [x, y];
  };
  c.clearRect(0, 0, 1024, 1024);
  const m = S / 2;
  // A punched nail head: a dark dot, its rim filled and darker, with the
  // little half-moon of grime a broom leaves on the far side.
  for (const [n, k] of [
    [cells.nail, 0],
    [cells.nail2, 1],
  ]) {
    const [x, y] = at(n);
    const g = c.createRadialGradient(x + m, y + m, 0, x + m, y + m, m * 0.62);
    g.addColorStop(0, 'rgba(20,14,10,0.92)');
    g.addColorStop(0.42, k ? 'rgba(46,32,20,0.86)' : 'rgba(30,22,16,0.9)');
    g.addColorStop(0.55, 'rgba(24,16,10,0.55)');
    g.addColorStop(0.8, 'rgba(24,16,10,0.12)');
    g.addColorStop(1, 'rgba(24,16,10,0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x + m, y + m, m * 0.62, 0, 6.283);
    c.fill();
    c.fillStyle = 'rgba(10,8,6,0.35)';
    c.beginPath();
    c.ellipse(x + m + 6, y + m + 3, m * 0.42, m * 0.2, 0.3, 0, 6.283);
    c.fill();
  }
  // A knot: a dark eye, its rings pushed round it, the grain swept past.
  for (const [n, s] of [
    [cells.knot, 1],
    [cells.knot2, 0.7],
  ]) {
    const [x, y] = at(n);
    c.save();
    c.beginPath();
    c.rect(x + 2, y + 2, S - 4, S - 4);
    c.clip();
    for (let k = 9; k >= 0; k--) {
      const t = k / 9;
      c.strokeStyle = `rgba(40,22,10,${0.05 + 0.2 * (1 - t)})`;
      c.lineWidth = 1.6 + 2 * (1 - t);
      c.beginPath();
      c.ellipse(x + m + r(-1, 1), y + m, (6 + 38 * t) * s, (4 + 15 * t) * s, 0, 0, 6.283);
      c.stroke();
    }
    const g = c.createRadialGradient(x + m, y + m, 0, x + m, y + m, 9 * s);
    g.addColorStop(0, 'rgba(26,12,4,0.85)');
    g.addColorStop(1, 'rgba(46,24,10,0.3)');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(x + m, y + m, 9 * s, 6 * s, 0, 0, 6.283);
    c.fill();
    c.fillStyle = 'rgba(8,4,2,0.7)';
    c.beginPath();
    c.ellipse(x + m + 2 * s, y + m, 3 * s, 1.2 * s, 0.2, 0, 6.283);
    c.fill();
    c.restore();
  }
  // Grime of feet: mottled, darker in the grain, soft all round.
  for (const n of [cells.grime, cells.grime2]) {
    const [x, y] = at(n);
    soft(c, x + m, y + m, m * 0.56, m * 0.46, 0.5, r, 60, '30,24,18');
    for (let i = 0; i < 70; i++) {
      const yy = y + m + r(-0.45, 0.45) * m,
        xx = x + m + r(-0.55, 0.55) * m,
        fall = 1 - Math.hypot((xx - x - m) / (0.6 * m), (yy - y - m) / (0.5 * m));
      if (fall <= 0) continue;
      c.fillStyle = `rgba(20,16,12,${0.12 * fall})`;
      c.fillRect(xx - 6, yy, r(4, 12), r(0.6, 1.6));
    }
  }
  // Where a pot stood: a ring of lime and soil, broken where it drained.
  for (const [n, w, a] of [
    [cells.ring, 5, 0.55],
    [cells.glassRing, 1.6, 0.35],
  ]) {
    const [x, y] = at(n);
    for (let k = 0; k < 220; k++) {
      const t = k / 220,
        ang = t * 6.283,
        gap = 0.5 + 0.5 * Math.sin(ang * 3 + 1.1) * Math.sin(ang * 1.3);
      c.strokeStyle = `rgba(28,22,14,${a * (0.35 + 0.65 * gap)})`;
      c.lineWidth = w * (0.6 + 0.6 * gap);
      c.beginPath();
      c.arc(x + m, y + m, m * 0.74 + r(-1, 1), ang, ang + 0.04);
      c.stroke();
    }
    soft(c, x + m, y + m, m * 0.5, m * 0.5, n === cells.ring ? 0.18 : 0.05, r, 20, '30,24,16');
  }
  // A mop's tide line: the dried edge of grey water, sharp on its far
  // side, washed out toward the skirting (the bottom of the cell).
  {
    const [x, y] = at(cells.tide);
    for (let i = 0; i < S; i++) {
      const top = y + 18 + 7 * Math.sin(i * 0.11) + 4 * Math.sin(i * 0.37 + 1);
      const g = c.createLinearGradient(0, top, 0, y + S - 6);
      g.addColorStop(0, 'rgba(26,22,16,0.55)');
      g.addColorStop(0.05, 'rgba(26,22,16,0.2)');
      g.addColorStop(0.7, 'rgba(26,22,16,0.1)');
      g.addColorStop(1, 'rgba(26,22,16,0.32)');
      c.fillStyle = g;
      c.fillRect(x + i, top, 1, y + S - 6 - top);
    }
  }
  // Scuffs: black rubber from a heel or a chair foot dragged.
  for (const [n, k] of [
    [cells.scuff, 0],
    [cells.scuff2, 1],
  ]) {
    const [x, y] = at(n);
    for (let j = 0; j < (k ? 3 : 1); j++) {
      c.strokeStyle = `rgba(8,6,6,${k ? 0.4 : 0.6})`;
      c.lineWidth = k ? 2.4 : 4;
      c.lineCap = 'round';
      c.beginPath();
      const y0 = y + m + (j - 1) * 14;
      c.moveTo(x + 14, y0 + 6);
      c.quadraticCurveTo(x + m, y0 - 10 + r(-4, 4), x + S - 14, y0 + r(-3, 6));
      c.stroke();
    }
  }
  // A soft blot (what sits under a drift of dust), and a dried spill.
  {
    const [x, y] = at(cells.blot);
    soft(c, x + m, y + m, m * 0.58, m * 0.58, 0.55, r, 50, '16,13,10');
  }
  {
    const [x, y] = at(cells.spill);
    soft(c, x + m - 4, y + m, m * 0.42, m * 0.32, 0.3, r, 30, '50,28,10');
    c.strokeStyle = 'rgba(40,20,6,0.45)';
    c.lineWidth = 1.5;
    c.beginPath();
    for (let a = 0; a <= 6.3; a += 0.1) {
      const rr = m * (0.5 + 0.07 * Math.sin(a * 5) + 0.05 * Math.sin(a * 9 + 2));
      c.lineTo(x + m - 6 + Math.cos(a) * rr, y + m + Math.sin(a) * rr * 0.75);
    }
    c.stroke();
  }
  // An open joint: a dark gap with felt standing out of it.
  {
    const [x, y] = at(cells.felt);
    const g = c.createLinearGradient(0, y + m - 12, 0, y + m + 12);
    g.addColorStop(0, 'rgba(10,8,6,0)');
    g.addColorStop(0.4, 'rgba(10,8,6,0.75)');
    g.addColorStop(0.6, 'rgba(10,8,6,0.75)');
    g.addColorStop(1, 'rgba(10,8,6,0)');
    c.fillStyle = g;
    c.fillRect(x + 2, y + m - 12, S - 4, 24);
  }
  // A heel's crescent.
  {
    const [x, y] = at(cells.heel);
    c.strokeStyle = 'rgba(6,5,5,0.5)';
    c.lineWidth = 5;
    c.beginPath();
    c.arc(x + m, y + m + 10, 26, 3.6, 5.8);
    c.stroke();
  }
  if (clipped) c.restore();
  print(c, at0);
}
// Print, on opaque paper: a ticket stub, a receipt, a list, a page.
function print(c, at) {
  const sheetOf = (n, w, h, paper) => {
    const [x, y] = at(n);
    c.fillStyle = paper;
    c.fillRect(x, y, S * w, S * h);
    return [x, y];
  };
  {
    // Ed Vega's stub from the last home Sunday, kept for the score.
    const [x, y] = sheetOf(cells.stub, 1, 1, '#efe7d6');
    c.fillStyle = '#254d94';
    c.fillRect(x, y, S, 22);
    c.fillStyle = '#f08a24';
    c.fillRect(x, y + 22, S, 4);
    c.fillStyle = '#ffffff';
    c.font = 'bold 11px Arial';
    c.fillText('NEW YORK METS', x + 4, y + 15);
    c.fillStyle = '#1d1b1a';
    c.font = 'bold 9px Arial';
    c.fillText('vs MIAMI MARLINS', x + 4, y + 38);
    c.font = '9px Arial';
    c.fillText('SUN SEP 27 2026', x + 4, y + 52);
    c.fillText('1:40 PM  CITI FIELD', x + 4, y + 64);
    c.font = 'bold 8px Arial';
    c.fillText('SEC 128 ROW 14 SEAT 3', x + 4, y + 78);
    c.font = '8px Courier';
    c.fillText('$38.00 GAME 81', x + 4, y + 92);
  }
  {
    // A till roll from the hardware store on Greenwich Street.
    const [x, y] = sheetOf(cells.receipt, 1, 1, '#f4f1ea');
    c.fillStyle = '#3a3634';
    c.font = 'bold 7px Courier';
    c.fillText('GREENWICH HARDWARE', x + 4, y + 12);
    c.font = '6.5px Courier';
    const rows = ['10/29/26  16:12', 'FLOOR WAX 16OZ   8.49', 'STEEL WOOL #0000 3.29', 'PICTURE WIRE     2.99', 'SUBTOTAL        14.77', 'TAX              1.31', 'TOTAL           16.08', 'CASH            20.00', 'CHANGE           3.92'];
    rows.forEach((t, i) => c.fillText(t, x + 4, y + 24 + i * 8.5));
  }
  {
    // Zoe's list for the morning, on the back of an envelope.
    const [x, y] = sheetOf(cells.list, 1, 1, '#ece2c8');
    c.fillStyle = '#26324a';
    c.font = hand('zoe', 13);
    ['Fri 8:45 Juilliard', 'room 309 - Ms Chen', 'Fauré, Brahms op.39', 'oranges', 'black shoes!'].forEach((t, i) =>
      c.fillText(t, x + 5, y + 18 + i * 18),
    );
  }
  {
    // The Gazette's inside page, open on the floor at the crossword.
    const [x, y] = sheetOf(cells.page, 4, 3, '#e9e2cf');
    const w = S * 4,
      h = S * 3;
    c.fillStyle = '#1e1c1b';
    c.font = 'bold 9px Georgia';
    c.fillText('THE VILLAGE GAZETTE', x + 8, y + 12);
    c.fillText('THURSDAY, OCTOBER 29, 2026', x + w - 170, y + 12);
    c.fillRect(x + 6, y + 16, w - 12, 1.2);
    c.font = 'bold 22px Georgia';
    c.fillText('Perry St. main', x + 8, y + 42);
    c.fillText('to stay open', x + 8, y + 66);
    c.font = '7px Georgia';
    const story = [
      'The Department of Environmental Protection said',
      'Wednesday that the 1911 cast-iron main under Perry',
      'Street will not be closed before the parade. Crews',
      'found a second break eleven feet east of the first',
      'at about 2 a.m. and shored the trench with timber.',
      'Water to Nos. 40 through 60 Perry will be off from',
      '10 p.m. to 6 a.m. tonight. Hudson Street buildings',
      'are on the Charles Street side and are not affected,',
      'said W. Brannigan, superintendent for eight of them.',
      'Parking on the north side is suspended until Nov. 2.',
      'The Sixth Precinct will close Perry between Hudson',
      'and Greenwich from 4 p.m. Saturday for the parade.',
    ];
    story.forEach((t, i) => c.fillText(t, x + 8, y + 84 + i * 9));
    // The crossword: a real grid, three answers inked in a hand.
    const gx = x + 214,
      gy = y + 30,
      q = 11;
    c.strokeStyle = '#1e1c1b';
    c.lineWidth = 0.8;
    const r = generator(1029);
    for (let i = 0; i < 15; i++)
      for (let j = 0; j < 15; j++) {
        const answer = (j === 1 && i >= 1 && i <= 6) || (i === 3 && j >= 3 && j <= 12);
        const black = !answer && ((i * 7 + j * 3) % 11 === 0 || ((i + j) % 9 === 0 && r() < 0.6));
        if (black) {
          c.fillStyle = '#1e1c1b';
          c.fillRect(gx + i * q, gy + j * q, q, q);
        } else c.strokeRect(gx + i * q, gy + j * q, q, q);
      }
    c.fillStyle = '#28356a';
    c.font = hand('mel', 9);
    'PARADE'.split('').forEach((ch, i) => c.fillText(ch, gx + (i + 1) * q + 2.5, gy + 2 * q - 2));
    'ESCAPEMENT'.split('').forEach((ch, i) => c.fillText(ch, gx + 3 * q + 2.5, gy + (i + 4) * q - 2));
    c.fillStyle = '#1e1c1b';
    c.font = '6px Georgia';
    const clues = ['ACROSS', '1 Sixth Ave. event, Sat. (6)', '7 Tide table entry (4)', '11 BQE jam, often (7)', 'DOWN', '2 What a watch beats by (10)', '3 Local 802 member (8)'];
    clues.forEach((t, i) => c.fillText(t, x + 214, y + 205 + i * 8));
    c.font = 'bold 8px Georgia';
    c.fillText('CLASSIFIED', x + 8, y + 205);
    c.font = '6px Georgia';
    [
      'ROOM, W. 11th, quiet, no cooking, $1,450. CH 2-3318',
      'PIANO TUNING. Uprights $140, grands $185. Eves.',
      'LOST: grey cat, Bank St., answers to Nod. Reward.',
      'CELLO lessons, all ages. Local 802. Leave word, Owl.',
    ].forEach((t, i) => c.fillText(t, x + 8, y + 216 + i * 8));
    c.fillRect(x + 206, y + 24, 0.8, h - 40);
  }
}
export function floorsSheet() {
  if (!textures.floorsKit) canvas('floorsKit', 1024, 1024, paint, false, 1024 * 1024);
  return 'floorsKit';
}
// The UV corners of a cell, inset by 'pad' of a cell.
export function cellUV(n, pad = 0.03) {
  const col = n % 10,
    row = 9 - Math.floor(n / 10);
  return [(col + pad) / 10, (row + pad) / 10, (col + 1 - pad) / 10, (row + 1 - pad) / 10];
}
