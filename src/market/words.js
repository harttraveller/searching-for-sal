// What is written on the things a hand goes to at Hudson Market, on the
// shop's one sheet of small print (sheet.js). Benny writes the order pad,
// the charge book and the shorts on the delivery sheet; the wholesaler's
// form is printed; the scale prints its own ticket; the short lease's
// secretary and pressman wrote the papers in the bay under the deli case.
import { cell } from './sheet.js';
import { typed, write } from '../handwriting.js';

function set(c, rows, x, y, font, px, lead = 1.25, align = 'left') {
  c.font = font.replace('#', px);
  c.textAlign = align;
  rows.forEach((r, k) => c.fillText(r, x, y + k * px * lead));
  c.textAlign = 'left';
}
const benny = (c, text, x, y, px, width, extra = {}) =>
  write(c, text, x, y, { who: 'benny at the deli counter', px, width, leading: px * 1.2, ...extra });

// ---- The phone order, taken at 4:52 and not yet rung up -----------------
cell('mkPad', 0.72, (c, w, h) => {
  set(c, ['HUDSON MARKET  ·  46 HUDSON  ·  CH 3-0460'], w / 2, 16, 'bold #px Arial', 8.5, 1, 'center');
  for (let y = 40; y < h; y += 19) c.fillRect(8, y, w - 16, 0.8);
  benny(c, '4:52  Dalton 46-4F|1 qt buttermilk|½ lb Swiss (if in)|2 lemons|rye, sliced|up with Moss\'s bag|chg', 14, 36, 17, w - 24);
});
// ---- The wholesaler's sheet, with what came short ------------------------
cell('mkDelivery', 0.74, (c, w, h) => {
  set(c, ['GRECO & SONS PROVISIONS'], w / 2, 18, 'bold #px Georgia', 13, 1, 'center');
  set(c, ['Hunts Point Co-op Market · Bronx NY 10474'], w / 2, 31, '#px Arial', 7.5, 1, 'center');
  set(c, ['Route 6   Stop 14   46 Hudson St', 'Thu 10/29/26   6:10 AM   Inv. 88172'], 10, 48, '#px Courier', 8, 1.3);
  const rows = [
    ['2', 'Boiled ham 10 lb', '2'],
    ['1', 'Swiss, Lacey 9 lb', '0'],
    ['1', 'Genoa 6 lb', '1'],
    ['24', 'Milk 2% qt', '18'],
    ['15', 'Eggs lg doz', '15'],
    ['2', 'Seltzer 12/1 L', '2'],
    ['1', 'Kaiser rolls 4 doz', '1'],
  ];
  set(c, ['ORD  ITEM                    SHP'], 10, 76, 'bold #px Courier', 8, 1);
  rows.forEach(([o, item, s], k) => set(c, [o.padStart(3) + '  ' + item.padEnd(22) + s.padStart(4)], 10, 90 + k * 12, '#px Courier', 8, 1));
  benny(c, 'Swiss short 2nd wk.|6 milk short. Credit|next drop - Sal G. 11:40|Rec\'d Benny', 18, 186, 14, w - 30);
});
// ---- The house charge book, October -------------------------------------
cell('mkCharge', 1.45, (c, w, h) => {
  c.fillRect(56, 6, 0.8, h - 12);
  c.fillRect(w - 64, 6, 0.8, h - 12);
  for (let y = 30; y < h; y += 17) c.fillRect(6, y, w - 12, 0.6);
  benny(c, 'OCTOBER', 70, 22, 15, 120);
  const rows = [
    ['46-2', 'Mora', '14.20  9.85  22.40', '46.45'],
    ['46-3', 'Moss / Imani', '31.10  pd 10/23', '—'],
    ['46-4', 'Dalton', '6.75  11.30', '18.05'],
    ['50-2', 'North', 'pastrami x4  38.00', '58.10'],
    ['44-2', 'Ellison', '18.60', '18.60'],
    ['51-4', 'Rao', 'cat food 4.50', '4.50'],
  ];
  rows.forEach(([flat, name, items, owed], k) => {
    const y = 45 + k * 17;
    benny(c, flat, 10, y, 13, 50);
    benny(c, name + '  ' + items, 62, y, 13, w - 130);
    benny(c, owed, w - 58, y, 13, 54);
  });
});
// ---- The scale's ticket: what is on the pan ------------------------------
cell('mkTicket', 2.2, (c, w, h) => {
  set(c, ['HUDSON MKT  10/29  16:58', 'BOILED HAM', '0.54 lb  @ 11.49', '$  6.20'], 10, 22, 'bold #px Courier', 15, 1.25);
});
// ---- The short lease: the bay offered to the mice ------------------------
// The secretary's tag on the bay itself, a survey stake of a matchstick.
cell('mkBayTag', 1.6, (c, w, h) => {
  write(c, 'BAY D (deli)|offered 14 Oct 26|61 x 29 cm, clear|O. Pell, Sec.', 12, 30, { who: 'o. pell, secretary', px: 21, width: w - 20, leading: 24 });
});
// The pressman's damp readings, pinned inside the grille.
cell('mkDamp', 0.8, (c, w, h) => {
  write(c, 'Bay D  wet card|17 Oct  6 a.m.  damp|19 Oct  6 a.m.  damp|21 Oct  noon   wet|23 Oct  6 a.m.  damp|26 Oct  6 a.m.  wet|- drip off the case|coil, both ends|T. Dunne', 10, 26, { who: 't. dunne, pressman', px: 17, width: w - 14, leading: 20, tool: 'pencil' });
});
// The notice to quit, as served on 21 Oct: typed, and come back.
cell('mkNotice', 0.75, (c, w, h) => {
  write(c, 'S.L.T.A.|To the occupiers of the joist bay|behind the pantry, No. 46.|By resolution of 14 Oct (14-6)|the bay is to be cleared by|1 Nov. Bay D under the deli|case is offered in its place,|dry rent-free to 1 Mar.|Served 21 Oct.|O. Pell, Sec.', 12, 24, { typed: true, px: 13, width: w - 16, leading: 15 });
});
// ---- Masking tape on the foil tray in the freezer ------------------------
cell('mkTray', 3.2, (c, w, h) => {
  benny(c, 'LUPO - Sat after 10 Mass|3 doz pasticciotti  NOT FOR SALE', 10, 30, 19, w - 16);
});
