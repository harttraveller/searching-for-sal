// What is written on things at the Night Owl, on the club's one sheet of
// small print (sheet.js). Vic owns the room and keeps the book;
// Frankie Ortega plays the house kit; Eddie Marsh plays bass; W.
// Brannigan is the super for all eight buildings; O. Pell keeps the
// minutes of the short lease.
import { cell } from './sheet.js';
import { write } from '../handwriting.js';

function set(c, rows, x, y, font, px, lead = 1.25, align = 'left') {
  c.font = font.replace('#', px);
  c.textAlign = align;
  rows.forEach((r, k) => c.fillText(r, x, y + k * px * lead));
  c.textAlign = 'left';
}
const by = (who, tool = '') => (c, text, x, y, px, width, extra = {}) =>
  write(c, text, x, y, { who, px, width, leading: px * 1.22, tool, ...extra });
const vic = by('vic at the night owl', 'pen'),
  vicFelt = by('vic at the night owl', 'felt'),
  frankie = by('frankie ortega drummer', 'felt'),
  super_ = by('w. brannigan superintendent', 'pencil'),
  pell = by('o. pell secretary short lease', 'pen');

// ---- The reservation book, open at tonight -------------------------------
cell('owlBookL', 0.72, (c, w) => {
  set(c, ['THURSDAY  29'], 14, 30, 'bold #px Georgia', 19);
  c.fillRect(12, 38, w - 24, 1.5);
  vic(c, '9:00|Ruiz  2|Ellison  4  window|Dr. Byrne  3|Kowalski  2  (pd. deposit)|Bea + 1|Gita  2  bar|Mrs. Lee  tbl 1  NO CHECK', 14, 64, 17, w - 22);
});
cell('owlBookR', 0.72, (c, w) => {
  set(c, ['LATE SET  11'], 14, 30, 'bold #px Georgia', 19);
  c.fillRect(12, 38, w - 24, 1.5);
  vic(c, 'Pellegrino  6|Hector  2|Ed V.  1  after shift|Ortiz  2|film people?  4  -|  told them 10:45 latest|Eddie: strings $38 from|  the tin, owes 2', 14, 64, 17, w - 22);
});
// ---- Coat-check tickets: the stub left on the counter --------------------
for (const n of [38, 41, 44])
  cell('owlTicket' + n, 0.62, (c, w, h) => {
    set(c, ['THE', 'NIGHT OWL'], w / 2, 40, 'bold #px Georgia', 22, 1.1, 'center');
    set(c, ['Nº ' + n], w / 2, 150, 'bold #px Georgia', 58, 1, 'center');
    set(c, ['NOT RESPONSIBLE', 'AFTER 3 A.M.'], w / 2, 230, '#px Georgia', 15, 1.2, 'center');
    c.setLineDash([5, 6]);
    c.strokeRect(6, 6, w - 12, h - 12);
  });
// ---- Tape on the light board ---------------------------------------------
['STAGE', 'HOUSE', 'BAR'].forEach((word, i) =>
  cell('owlBoard' + i, 3.4, (c, w, h) => vicFelt(c, word, 16, h * 0.8, 92, w - 20)),
);
cell('owlBoardNote', 1.5, (c, w) =>
  frankie(c, 'stage OFF for the ballad|in the 2nd set — June|wants it on the candles|only. 1 min. Then on.', 10, 40, 30, w - 16),
);
// ---- The cigarette machine's column cards (printed) ---------------------
['PIERHEAD','GOTHAM','CAPSTAN','NORTH RIVER','TRUMP','REEDS'].forEach((name,i)=>
  cell('owlPacket'+i,1.7,(c,w,h)=>{
    c.textAlign='center';
    c.font='bold 52px Georgia';
    c.fillText(name,w/2,76,w-18);
    c.font='italic 29px Georgia';
    c.fillText(i===5?'2½  ·  Tenor':'Twenty  ·  Filter',w/2,126,w-24);
    c.strokeRect(6,6,w-12,h-12);
  })
);
cell('owlBrands', 6, (c, w, h) => {
  const names = ['PIERHEAD', 'GOTHAM', 'CAPSTAN', 'NORTH RIVER', 'TRUMP', 'reeds 2½'];
  names.forEach((n, i) => {
    const x = (w / 6) * (i + 0.5);
    set(c, [n], x, h * 0.48, (i === 5 ? 'italic ' : 'bold ') + '#px Georgia', i === 3 ? 13 : 16, 1, 'center');
    set(c, [i === 5 ? 'ask Vic' : '$1.00'], x, h * 0.82, '#px Georgia', 13, 1, 'center');
  });
});
cell('owlMachine', 1.6, (c, w) => {
  set(c, ['ROWE', 'Crown'], w / 2, 70, 'bold italic #px Georgia', 54, 1, 'center');
  set(c, ['PULL KNOB  UNDER BRAND'], w / 2, 190, 'bold #px Georgia', 20, 1, 'center');
});
// ---- Matchbooks on the tables (printed) ----------------------------------
cell('owlMatch', 1.5, (c, w, h) => {
  c.textAlign='center';
  c.font='bold 34px Georgia';
  c.fillText('THE NIGHT OWL',w/2,65,w-24);
  c.fillRect(18,77,w-36,2);
  c.font='24px Georgia';
  c.fillText('49 HUDSON ST.',w/2,117,w-28);
  c.fillText('CHelsea 2-0158',w/2,151,w-28);
});
// ---- Bills on the back wall, letterpress in one ink ----------------------
const bill = (key, rows) =>
  cell(key, 0.7, (c, w, h) => {
    c.strokeRect(8, 8, w - 16, h - 16);
    let y = 36;
    for (const [text, px, style = 'bold'] of rows) {
      set(c, [text], w / 2, y + px * 0.8, style + ' #px Georgia', px, 1, 'center');
      y += px * 1.25;
    }
  });
bill('owlBill61', [
  ['THE NIGHT OWL', 18],
  ['49 Hudson Street', 11, ''],
  ['FRI. SAT. SUN.', 13],
  ['MARCH 3 · 4 · 5', 13],
  ['TOMMY', 30],
  ['REYES', 30],
  ['SEXTET', 22],
  ['with Clara Boyd', 13, 'italic'],
  ['Sets 9 · 11 · 1  —  $1.50', 11, ''],
  ['1961', 15],
]);
bill('owlBill74', [
  ['NIGHT OWL', 22],
  ['MONDAYS IN MAY', 13],
  ['the', 12, 'italic'],
  ['DUKE', 32],
  ['PERRY', 32],
  ['FOUR', 26],
  ['no minimum at bar', 11, 'italic'],
  ['1974', 15],
]);
bill('owlBill88', [
  ['THE NIGHT OWL', 16],
  ['presents', 11, 'italic'],
  ['HILDA', 28],
  ['VOSS', 28],
  ['solo piano', 15, 'italic'],
  ['Thursdays  ·  Oct · Nov', 12],
  ['Local 802', 10, ''],
  ['1988', 15],
]);
// ---- The super's tag on the old wire behind the drape ---------------------
cell('owlWire', 1.8, (c, w) =>
  super_(c, 'LIVE. 1933 bell|wire from front door.|Leave it. — W. Brannigan|4/88', 10, 34, 27, w - 14),
);
// ---- The bartender's tab on the spike ------------------------------------
cell('owlTab', 0.62, (c, w) => {
  set(c, ['TABLE 4'], 12, 28, 'bold #px Georgia', 18);
  vic(c, '2 rye|1 club soda|1 Owl (Bea)|2 rye|-----|46.00|+ min.', 12, 58, 17, w - 18);
});
// ---- Under the PA: the short lease's hearing log -------------------------
cell('owlHearing', 2.6, (c, w) =>
  pell(c, 'Hearing log, 29 Oct.|1st set 9:04  hum in PA again|tell W.B. (3rd time)|seats by rota  — O. Pell, Sec.', 10, 30, 25, w - 14),
);
cell('owlLease', 0.75, (c, w) => {
  set(c, ['S.L.T.A.'], w / 2, 36, 'bold #px Georgia', 28, 1, 'center');
  set(c, ['LISTENING ROOM', 'UNDER THE P.A.'], w / 2, 70, 'bold #px Georgia', 17, 1.2, 'center');
  set(c, ['Thursdays, both sets.', 'One pick a set,', 'payable to the', 'drummer\'s jar.', 'Plugs to be', 'returned.', '', 'Renewed 1971'], w / 2, 130, '#px Georgia', 15, 1.25, 'center');
});
// ---- Behind the skirting under the drape: the paper the bottles were in --
cell('owlRepeal', 1.4, (c, w) => {
  set(c, ['NEW YORK EVENING PILOT'], w / 2, 34, 'bold #px Georgia', 19, 1, 'center');
  c.fillRect(10, 44, w - 20, 2);
  set(c, ['TUESDAY, DECEMBER 5, 1933  ·  THREE CENTS'], w / 2, 62, '#px Georgia', 11, 1, 'center');
  set(c, ['UTAH VOTES', 'REPEAL AT 5:32'], w / 2, 112, 'bold #px Georgia', 34, 1.05, 'center');
  set(c, ['Thirty-sixth State Ratifies; Dry Law Ends', 'Tonight. Lines Form at Licensed Stores.'], w / 2, 196, '#px Georgia', 12, 1.3, 'center');
});
