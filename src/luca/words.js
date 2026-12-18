// What is written on the working things at Luca's, on the shop's one sheet
// of small print (sheet.js). Gio, at the counter, writes the order tickets
// and the note by his plate; Mara keeps the book of who owes and labels
// the fridge; the mill and the importers print theirs; the parish printed
// the card; the short lease keeps its tally in the woodbox.
import { cell } from './sheet.js';
import { write } from '../handwriting.js';

function set(c, rows, x, y, font, px, lead = 1.25, align = 'left') {
  c.font = font.replace('#', px);
  c.textAlign = align;
  rows.forEach((r, k) => c.fillText(r, x, y + k * px * lead));
  c.textAlign = 'left';
}
const gio = (c, text, x, y, px, width, extra = {}) =>
  write(c, text, x, y, { who: 'gio at luca’s counter', px, width, leading: px * 1.2, ...extra });
const mara = (c, text, x, y, px, width, extra = {}) =>
  write(c, text, x, y, { who: 'mara', px, width, leading: px * 1.22, ...extra });

// ---- The order tickets on the rail over the make line ------------------
// A carbon pad with the shop's name printed at the head and a number.
export const tickets = [
  ['4416', 'Vega  51 / 2F|1 sm plain|1 cola|deliver 7.30|pd'],
  ['4417', 'Kay + Rosie 49 / 3F|1 lg  ½ mush ½ plain|knots|6.45  on the book'],
  ['4418', 'Dalton  46 / 4F|Grandma tray|cut in 12|pick up 6'],
  ['4419', 'Vic — the Owl|3 lg plain for the band|8.15  back door'],
  ['4420', 'Pier 40 softball|6 lg  (4 plain 2 pepp)|ready 5.30|Hudson shirts ½'],
];
tickets.forEach(([n, text], i) =>
  cell('lcTicket' + i, 0.62, (c, w, h) => {
    set(c, ['LUCA’S PIZZA · 47 HUDSON'], w / 2, 22, 'bold #px Arial', 11, 1, 'center');
    set(c, ['CHelsea 2-0147'], w / 2, 36, '#px Arial', 10, 1, 'center');
    c.fillRect(8, 44, w - 16, 1.5);
    set(c, ['No. ' + n], w - 10, 60, 'bold #px Arial', 11, 1, 'right');
    gio(c, text, 12, 86, 21, w - 20);
  }),
);

// ---- Mara's book of who owes, open at October --------------------------
cell('lcLedgerL', 0.78, (c, w) => {
  mara(c, 'October', 14, 30, 24, w);
  const rows = [
    ['Brannigan  2 sl  10/22', '6.00', 'pd'],
    ['Kay (49)  lg plain  10/24', '18.00', ''],
    ['Vic, Owl  4 lg  band  10/25', '72.00', '½'],
    ['A. North  knots, soda', '6.00', ''],
    ['Otis + Bea  2 lg  10/27', '36.00', ''],
    ['Pratt Bros  movers  10/28', '42.00', 'pd'],
  ];
  rows.forEach(([who, sum, paid], k) => {
    const y = 58 + k * 36;
    c.fillRect(8, y + 23, w - 16, 0.8);
    mara(c, who, 10, y, 13, w);
    mara(c, sum, w - 44, y + 16, 13, 60);
    if (paid) mara(c, paid, w - 16, y + 6, 12, 30);
  });
});
cell('lcLedgerR', 0.78, (c, w) => {
  const rows = [
    ['Sol Bell  calzone  10/28', '9.00'],
    ['Lions Club  6 trays  10/29', '144.00'],
    ['Gio  staff  wk', '—'],
    ['Pier 40  Thurs  6 lg  ½', '58.00'],
  ];
  rows.forEach(([who, sum], k) => {
    const y = 36 + k * 36;
    c.fillRect(8, y + 23, w - 16, 0.8);
    mara(c, who, 10, y, 13, w);
    mara(c, sum, w - 50, y + 16, 13, 60);
  });
  mara(c, 'Vic says Friday.|Lions — ask Tony for the check.', 12, 186, 14, w - 16);
});

// ---- Gio's note by his plate ------------------------------------------
cell('lcGone', 1.25, (c, w) => {
  gio(c, 'Mara —|gone to the pork store for|the Thursday sausage. Oven|is at 600, I put two on.|Back by half past.|Gio', 14, 34, 20, w - 20);
});

// ---- Printed: the sack, the tins, the oil, the taps, the parish card ----
cell('lcSack', 0.8, (c, w) => {
  set(c, ['MOLINO'], w / 2, 40, 'bold #px Georgia', 30, 1, 'center');
  set(c, ['SAN FELICE'], w / 2, 70, 'bold #px Georgia', 24, 1, 'center');
  set(c, ['dal 1924  ·  Caserta'], w / 2, 92, 'italic #px Georgia', 13, 1, 'center');
  c.fillRect(20, 102, w - 40, 2);
  set(c, ['FARINA DI GRANO TENERO', 'TIPO “00”  ·  PER PIZZA'], w / 2, 124, 'bold #px Arial', 13, 1.3, 'center');
  set(c, ['25 kg'], w / 2, 186, 'bold #px Arial', 30, 1, 'center');
  set(c, ['Lotto 26/287  ·  best before 07/2027', 'Imported by Bari Imports, 219 Elizabeth St., N.Y.'], w / 2, 214, '#px Arial', 9, 1.35, 'center');
});
cell('lcTin', 2.2, (c, w) => {
  set(c, ['LA ROCCA'], 95, 70, 'bold italic #px Georgia', 30, 1, 'center');
  set(c, ['Sarno · Salerno'], 95, 96, '#px Georgia', 13, 1, 'center');
  set(c, ['POMODORI PELATI', 'San Marzano', '2,5 kg'], 265, 60, 'bold #px Arial', 16, 1.3, 'center');
});
cell('lcOil', 0.8, (c, w) => {
  set(c, ['SOLE', 'DI PUGLIA'], w / 2, 50, 'bold #px Georgia', 26, 1.1, 'center');
  set(c, ['OLIO DI OLIVA'], w / 2, 130, 'bold #px Arial', 15, 1, 'center');
  set(c, ['3 L'], w / 2, 196, 'bold #px Arial', 34, 1, 'center');
  set(c, ['Bitonto · Bari'], w / 2, 230, '#px Georgia', 12, 1, 'center');
});
['COLA', 'ORANGE', 'GINGER ALE', 'SELTZER'].forEach((name, i) =>
  cell('lcTap' + i, 2.6, (c, w, h) => set(c, [name], w / 2, h * 0.68, 'bold #px Arial', 34, 1, 'center')),
);
cell('lcMass', 0.62, (c, w) => {
  set(c, ['In Loving Memory'], w / 2, 40, 'italic #px Georgia', 17, 1, 'center');
  set(c, ['TERESA LUPO'], w / 2, 78, 'bold #px Georgia', 20, 1, 'center');
  set(c, ['née Ferrara', '1932 – 2026'], w / 2, 102, '#px Georgia', 14, 1.3, 'center');
  c.fillRect(w / 2 - 30, 138, 60, 1);
  set(c, ['Mass of Christian Burial', 'Our Lady of Pompeii', 'Carmine Street', 'Saturday, October 31', 'at ten o’clock'], w / 2, 166, '#px Georgia', 12, 1.35, 'center');
});
// The back of the frame turned to the wall: the framer's label.
cell('lcFramer', 1.4, (c, w) => {
  set(c, ['BLEECKER FRAMING', '277 Bleecker St.'], w / 2, 34, 'bold #px Arial', 14, 1.3, 'center');
  c.fillRect(24, 62, w - 48, 1);
  write(c, 'F. Ferrara, the shop, 1958|for Mara, from Teresa|3 / 67', 20, 100, { who: 'teresa lupo 1967', px: 19, width: w - 30, leading: 24 });
});
// The phone card: numbers Mara wanted by the phone.
cell('lcPhone', 0.72, (c, w) => {
  mara(c, 'Bari Imports  CAnal 6-2213|flour, tins — order Tues|Polar Ice  WAtkins 4-0870|Mercer boxes — Fri|Brannigan super|office 8 to 10|Dr Russo  ORegon 3-1150|Pompeii rectory|WOrth 2-6008', 12, 28, 15, w - 16);
});
// Mara's tape on the tubs in the fridge.
['MOZZ  THU', 'RICOTTA  10/27', 'SAUCE  THU AM', 'DOUGH  TUE  72 h', 'BASIL', 'SAUSAGE  ORDER'].forEach((t, i) =>
  cell('lcTape' + i, 3.2, (c, w, h) => mara(c, t, 10, h * 0.72, 24, w - 12)),
);
// The lost and found under the booth seat.
cell('lcGlove', 1.6, (c, w) => {
  mara(c, 'table 3, Sat 10/24|one glove, black, lady’s|she will be back', 12, 36, 18, w - 16);
});
// ---- The short lease: who drew embers at 47 for the east lamps ---------
cell('lcEmbers', 1.3, (c, w) => {
  set(c, ['S.L.T.A.  ·  EMBERS DRAWN AT 47'], w / 2, 22, 'bold #px Arial', 11, 1, 'center');
  set(c, ['east lamps  ·  Thurs. 29 Oct.'], w / 2, 38, '#px Arial', 10, 1, 'center');
  c.fillRect(10, 46, w - 20, 1);
  const rows = ['Okafor   4.10   two lamps', 'Hogan   4.12   wicks first', 'Liu   —   sick, Dunne for him', 'Dunne   4.16   and the boiler'];
  rows.forEach((r, k) => write(c, r, 14, 70 + k * 24, { who: 'okafor lampman', px: 16, width: w - 20 }));
  set(c, ['Close the damper behind you.  O. Pell, Sec.'], w / 2, 172, 'italic #px Georgia', 10, 1, 'center');
});
// Cast in the foot plate of the barber's chair, under the middle table.
cell('lcParagon', 1, (c, w, h) => {
  c.beginPath();
  c.arc(w / 2, h / 2, w * 0.44, 0, 6.283);
  c.lineWidth = 3;
  c.stroke();
  set(c, ['PARAGON'], w / 2, h / 2 - 10, 'bold #px Georgia', 30, 1, 'center');
  set(c, ['BARBER SUPPLY CO.', 'ST. LOUIS · PAT. 1894'], w / 2, h / 2 + 22, 'bold #px Arial', 13, 1.3, 'center');
});
