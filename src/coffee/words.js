// What is written on things at Village Coffee, on the shop's one sheet of
// small print (sheet.js). Dana works the counter until close (six on
// Thursdays); Marco opens; Rui Ferreira roasts round the corner on Perry
// Street and writes his cupping notes on the sample bags. Under the
// banquette, T. Dunne of the short lease keeps the boiler's hourly log.
import { cell } from './sheet.js';
import { hand, write } from '../handwriting.js';

function set(c, rows, x, y, font, px, lead = 1.25, align = 'left') {
  c.font = font.replace('#', px);
  c.textAlign = align;
  rows.forEach((r, k) => c.fillText(r, x, y + k * px * lead));
  c.textAlign = 'left';
}
const by = (who, tool = '') => (c, text, x, y, px, width, extra = {}) =>
  write(c, text, x, y, { who, px, width, leading: px * 1.2, tool, ...extra });
const dana = by('dana at village coffee', 'felt'),
  danaPen = by('dana at village coffee', 'pen'),
  rui = by('rui ferreira roaster', 'pen'),
  dunne = by('t. dunne pressman', 'pencil'),
  plumber = by('kowalczyk plumber', 'pencil'),
  mel = by('mel', 'pen');

// ---- Paper cups on the pass, waiting to be collected ---------------------
['oat cort|Ruth', 'dbl|VIC', 'lg drip|room|Hector', 'cap xhot|Bea'].forEach((words, i) =>
  cell('cfCup' + i, 1.1, (c, w, h) => dana(c, words, 14, 70, 46, w - 20, { leading: 52 })),
);
// ---- Masking tape over the pegs of the regulars' mugs ------------------
export const mugs = ['RUTH', 'KEN', 'ARTIE', 'JUNE', 'SOL', 'GITA', 'MANNY', 'VIC', 'IRIS', 'ED V.', 'DEE', 'HAL', 'MINA', 'ASHA', 'THEO'];
mugs.forEach((name, i) => cell('cfMug' + i, 3.2, (c, w, h) => dana(c, name, 24, h * 0.78, 76, w - 30)));
// ---- The tab book by the till --------------------------------------------
cell('cfTabs', 0.75, (c, w, h) => {
  set(c, ['OCTOBER'], 12, 26, 'bold #px Georgia', 17);
  c.fillRect(10, 34, w - 20, 1.5);
  danaPen(
    c,
    'Vic (Owl) 3 drip 2 cort  19.75|Manny  2 esp  pd in lessons|Hector  6.50  ✓|Mina A.  4 tea  12.00|Celeste  oat cap ×5  26.25|P.S. 3 office  2 boxes  38.00|  invoice to Mrs. Diaz',
    10,
    56,
    15,
    w - 16,
    { leading: 21, strike: 'Hector  6.50' },
  );
});
// ---- Dana's list for the close, on the back of an order slip --------------
cell('cfClose', 1.15, (c, w, h) =>
  danaPen(
    c,
    'THU close 6|sugars|wand + gaskets|milk: whole 6, oat 4, skim 1|mop under the bench|float 150|Rui: no. 2 fine again',
    14,
    34,
    19,
    w - 20,
    { leading: 24, strike: 'sugars' },
  ),
);
// ---- The roaster's sample bags --------------------------------------------
[
  'GUJI natural|lot 14  rec. 10/9|roast 10/27 #3|blueberry, cocoa,|hay at the end|no for espresso|yes for drip',
  'OAXACA  Finca Sol|washed|roast 10/26 #2|brown sugar,|orange peel. clean|cupping Nov 3|this is the one',
  'HUILA decaf EA|roast 10/22|walnut. flat.|ask Esteban for|the cane lot',
  'SUMATRA wet-hulled|roast 10/20|cedar, earth|for the Owl only|order 2 kg not 5',
].forEach((words, i) =>
  cell('cfBag' + i, 0.78, (c, w, h) => rui(c, words, 12, 32, 21, w - 18, { leading: 27 })),
);
// ---- The bags for sale in the window, and the card -------------------------
cell('cfRetail', 0.75, (c, w, h) => {
  set(c, ['VILLAGE', 'COFFEE CO.'], w / 2, 50, 'italic bold #px Georgia', 30, 1.05, 'center');
  c.fillRect(30, 94, w - 60, 2);
  set(c, ['PERRY ST. No. 1'], w / 2, 130, 'bold #px Georgia', 22, 1, 'center');
  set(c, ['whole bean  ·  12 oz', 'roasted'], w / 2, 166, '#px Georgia', 15, 1.4, 'center');
  dana(c, '10/27', w / 2 - 34, 226, 26, 90);
});
cell('cfPrice', 1.6, (c, w, h) => dana(c, 'WHOLE BEAN|$19 the bag|ground for you|free', 16, 52, 40, w - 24, { leading: 44 }));
// ---- The lost-property box at the end of the bar --------------------------
cell('cfLost', 1.9, (c, w, h) =>
  dana(c, 'LOST  kept 30 days|then St. Veronica’s|clothing drive', 14, 50, 36, w - 20, { leading: 42 }),
);
// ---- In the fridge ---------------------------------------------------------
cell('cfMilk', 0.62, (c, w, h) => {
  set(c, ['ESOPUS', 'CREEK', 'DAIRY'], w / 2, 46, 'bold #px Georgia', 30, 1.05, 'center');
  set(c, ['WHOLE MILK', '½ GALLON'], w / 2, 170, 'bold #px Arial', 20, 1.2, 'center');
  set(c, ['Kingston, N.Y.', 'SELL BY NOV 04'], w / 2, 250, '#px Arial', 15, 1.4, 'center');
});
cell('cfOat', 0.62, (c, w, h) => {
  set(c, ['FIELD', 'OAT'], w / 2, 60, 'bold #px Arial', 40, 1, 'center');
  set(c, ['barista', '32 FL OZ'], w / 2, 170, '#px Georgia', 22, 1.3, 'center');
  set(c, ['BEST BY 03 27'], w / 2, 270, '#px Arial', 14, 1, 'center');
});
cell('cfBrew', 2.4, (c, w, h) => dana(c, 'COLD BREW 10/28|7 am  ·  D.', 16, 60, 40, w - 20, { leading: 46 }));
// ---- The biscuit tin for the dogs ------------------------------------------
cell('cfDogs', 0.8, (c, w, h) =>
  danaPen(
    c,
    'ONE each|Pepper  no wheat|  (the oat ones)|Mo|Biscuit|Duke  Hal says none|  he’s on a diet|Fig  two, she’s old',
    12,
    32,
    21,
    w - 16,
    { leading: 26 },
  ),
);
cell('cfTips', 2.2, (c, w, h) => dana(c, 'tips|split Fri', 18, 60, 48, w - 24, { leading: 52 }));
// ---- Under the till's tray --------------------------------------------------
cell('cfFloat', 1.4, (c, w, h) =>
  danaPen(c, 'FLOAT 150.00|counted 6:35 am  Marco|again 2:10 pm  Dana|short .25  ok', 14, 44, 24, w - 18, { leading: 32 }),
);
// ---- Under the back counter, where only a plumber looks ------------------
cell('cfPlumber', 2.6, (c, w, h) =>
  plumber(c, 'TRAP + TAILPIECE  3/2/19|Kowalczyk Plbg  Local 1|$185 pd   next time|clean the grease trap', 14, 40, 26, w - 20, {
    leading: 30,
  }),
);
// ---- Under the banquette: the pressman's book, on the inside of a matchbook --
cell('cfLog', 1.5, (c, w, h) =>
  dunne(c, '29.X   mm|6½  196|9  210|12  207|3  206|4  208|5  207  T.D.', 12, 30, 22, w - 16, { leading: 26 }),
);
cell('cfMatch', 1.7, (c, w, h) => {
  set(c, ['LUCA’S'], w / 2, 70, 'italic bold #px Georgia', 54, 1, 'center');
  set(c, ['PIZZA  ·  47 HUDSON', 'CHelsea 2-0147'], w / 2, 112, 'bold #px Arial', 17, 1.35, 'center');
});
// ---- The chess clock's two dials ---------------------------------------------
cell('cfClock', 2.0, (c, w, h) => {
  for (const cx of [w * 0.25, w * 0.75]) {
    const r = h * 0.36;
    c.lineWidth = 3;
    c.beginPath();
    c.arc(cx, h * 0.5, r, 0, 6.283);
    c.stroke();
    for (let k = 0; k < 60; k++) {
      const a = (k / 60) * 6.283,
        l = k % 5 ? 0.92 : 0.82;
      c.lineWidth = k % 5 ? 1 : 2.5;
      c.beginPath();
      c.moveTo(cx + r * l * Math.sin(a), h * 0.5 - r * l * Math.cos(a));
      c.lineTo(cx + r * 0.98 * Math.sin(a), h * 0.5 - r * 0.98 * Math.cos(a));
      c.stroke();
    }
    set(c, ['12', '3', '6', '9'].slice(0, 1), cx, h * 0.5 - r * 0.55, 'bold #px Arial', 14, 1, 'center');
  }
  set(c, ['RITTER  ·  W. GERMANY'], w / 2, h * 0.96, '#px Arial', 10, 1, 'center');
});
// ---- The Gazette's crossword, half done in pen ------------------------------
cell('cfCross', 1, (c, w, h) => {
  set(c, ['VILLAGE GAZETTE  ·  PUZZLE 44'], 8, 18, 'bold #px Georgia', 12);
  const n = 9,
    s = (w - 16) / n,
    x0 = 8,
    y0 = 26;
  const black = new Set([4, 13, 20, 24, 30, 36, 40, 44, 50, 56, 60, 67, 76]);
  c.lineWidth = 1;
  for (let k = 0; k < n * n; k++) {
    const x = x0 + (k % n) * s,
      y = y0 + Math.floor(k / n) * s;
    if (black.has(k)) c.fillRect(x, y, s, s);
    else c.strokeRect(x, y, s, s);
  }
  const words = [
    [0, 'HUDS'],
    [5, 'ORE'],
    [9, 'OPERA'],
    [18, 'PI'],
    [27, 'BATTERY'],
  ];
  c.font = hand('mel', s * 0.8, 'pen');
  c.textAlign = 'center';
  for (const [at, word] of words)
    for (let j = 0; j < word.length; j++) {
      const k = at + j;
      if (black.has(k)) continue;
      c.fillText(word[j], x0 + (k % n) * s + s / 2, y0 + Math.floor(k / n) * s + s * 0.8);
    }
});
// ---- Mel's knitting, left on the middle table --------------------------------
cell('cfKnit', 1.3, (c, w, h) =>
  mel(c, 'sock 2 of 2|cuff 64 st, k2 p2 ×15|heel flap at 7 in|for Hal, size 11', 12, 40, 24, w - 16, { leading: 30 }),
);
cell('cfSugar', 1.6, (c, w, h) => {
  set(c, ['VILLAGE COFFEE CO.'], w / 2, 70, 'italic bold #px Georgia', 24, 1, 'center');
  set(c, ['PURE CANE SUGAR', 'net wt 4 g  ·  48 Hudson St.'], w / 2, 112, '#px Arial', 15, 1.5, 'center');
});
