// What is written on the things a hand goes to at Side B, on the shop's
// one sheet of small print (sheet.js). Theo writes the slips and the
// tickets; June left the IOU; the short lease's secretary posted the
// notice on the amplifier; Nell wrote the slip in the paper fish.
import { cell } from './sheet.js';
import { hand, typed, write } from '../handwriting.js';

function set(c, rows, x, y, font, px, lead = 1.25, align = 'left') {
  c.font = font.replace('#', px);
  c.textAlign = align;
  rows.forEach((r, k) => c.fillText(r, x, y + k * px * lead));
  c.textAlign = 'left';
}
const theo = (c, text, x, y, px, width, extra = {}) =>
  write(c, text, x, y, { who: 'theo', px, width, leading: px * 1.18, ...extra });

// ---- Record labels, drawn round for a disc ------------------------------
// The Park Row Trio's one record, 2019: side B. 'Two Seats at the Back' is
// the tune the trio plays at the Night Owl.
cell('sbLabelA', 1, (c, w, h) => {
  const m = w / 2;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(m, m, m * 0.95, 0, 6.283);
  c.stroke();
  c.beginPath();
  c.arc(m, m, 7, 0, 6.283);
  c.fill();
  set(c, ['GANSEVOORT'], m, 52, 'bold #px Georgia', 22, 1, 'center');
  set(c, ['PARK ROW TRIO'], m, 86, 'bold #px Arial', 19, 1, 'center');
  set(c, ['1. Two Seats at the Back  4:51', '2. Blue Hour  6:12', '3. Three Down  5:30'], m, 148, '#px Georgia', 12.5, 1.3, 'center');
  set(c, ['SIDE B', 'GR-114  ·  33⅓'], 32, 112, 'bold #px Arial', 11, 1.2);
  set(c, ['℗ 2019 Gansevoort Records, New York'], m, 214, '#px Arial', 8.5, 1, 'center');
});
// A test pressing. The plant sends five; this one is for listening.
cell('sbLabelB', 1, (c, w, h) => {
  const m = w / 2;
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(m, m, m * 0.95, 0, 6.283);
  c.stroke();
  c.beginPath();
  c.arc(m, m, 7, 0, 6.283);
  c.fill();
  set(c, ['TEST PRESSING'], m, 46, 'bold #px Arial', 17, 1, 'center');
  set(c, ['Title', 'Artist', 'Side      Date'], 40, 84, '#px Arial', 11, 2.1);
  for (const y of [86, 109, 132]) c.fillRect(74, y, 130, 1);
  theo(c, 'Morton St.', 80, 82, 20, 130, { who: 'eddie marsh' });
  write(c, 'Marsh 4tet', 80, 106, { who: 'eddie marsh', px: 20, width: 130 });
  write(c, 'A     9/10', 80, 129, { who: 'eddie marsh', px: 18, width: 130 });
  write(c, 'Theo: ref 2. is the|bass too far back?|E.', 54, 166, { who: 'eddie marsh', px: 17, width: 140, leading: 18, tool: 'pencil' });
});
// ---- Held behind the counter ---------------------------------------------
export const holds = [
  'R. Ellison|pd $20|Fri',
  'Hector|Bleecker|owes $6',
  'E. Vega|51 · 2F|paid',
  'D. Ruiz|call|after 6',
  'Celeste|48 · 4F|both',
  'Vic|for the bar|on acct',
  'Manny O.|trade|2 lessons',
  'P.S. 3|P.O. 4471|tax ex.',
];
holds.forEach((words, i) =>
  cell('sbHold' + i, 0.55, (c, w, h) => theo(c, words, 10, 44, 27, w - 14, { leading: 34 })),
);
// The counter, where Theo was a minute ago.
cell('sbNote', 1.5, (c, w, h) =>
  theo(c, 'Back 5:40. Upstairs|for the splicing block.|Ring 3 if it can’t wait.|Theo', 14, 46, 27, w - 20, { leading: 32 }),
);
cell('sbClean', 1.3, (c, w, h) => {
  set(c, ['SIDE B  ·  CLEANING', 'No. 0412'], 12, 30, 'bold #px Arial', 15, 1.25);
  c.fillRect(10, 54, w - 20, 1.5);
  theo(c, 'Mrs. Auerbach, 51|4 LPs both sides  $16|Mahler 2 sticky, again|done 2½ of 4', 14, 84, 23, w - 22, { leading: 27 });
});
// In the till, under the twenties.
cell('sbIOU', 1.6, (c, w, h) =>
  write(c, 'IOU $40|strings, the D and G|June  10/22', 16, 54, { who: 'june', px: 30, width: w - 24, leading: 40 }),
);
cell('sbCount', 0.8, (c, w, h) => {
  theo(c, 'Thurs. float|20s  ×4|10s  ×6|5s  ×9|1s  ×31|qtrs $10|= $206', 14, 40, 22, w - 18, { leading: 26 });
});
// ---- Theo's reel ------------------------------------------------------------
cell('sbReelBox', 0.95, (c, w, h) => {
  set(c, ['ORCHARD MAGNETIC', '7″  ·  1800 ft  ·  ¼ in'], 12, 30, 'bold #px Arial', 13, 1.35);
  c.fillRect(10, 52, w - 20, 1.5);
  theo(c, 'PELHAM BAY HR. No. 31|The Battery, Sun. 25th|5:50 a.m., before light|wind SW, tide coming in|7½ ips  side 1|bell buoy at 0:05, ferry|keep for Nell', 14, 82, 21, w - 20, { leading: 25 });
});
cell('sbFlange', 3, (c, w, h) => theo(c, 'PBH 31 · Battery', 10, h * 0.7, 30, w - 14));
// ---- The short lease, on the warm amplifier ---------------------------------
cell('sbLease', 1.25, (c, w, h) => {
  set(c, ['SHORT LEASE TENANTS’ ASSN.', 'Notice No. 14 (1998, renewed)'], w / 2, 26, 'bold #px Georgia', 13, 1.3, 'center');
  c.fillRect(14, 48, w - 28, 1.2);
  write(
    c,
    'Drying on the left channel, Oct. to Apr.,|Thursdays after seven when Mr. Theo leaves|it on TEST 2. Nothing on the rectifier.|Nothing wet over the big valves. Lines|down by eleven, he comes back for it.',
    16,
    70,
    { who: 'o pell', px: 15.5, width: w - 26, leading: 19 },
  );
  write(c, 'O. Pell, Sec.', w - 104, h - 14, { who: 'o pell', px: 17, width: 96 });
});
// The repair tag on the amplifier's handle.
cell('sbAmpTag', 0.62, (c, w, h) => {
  set(c, ['REPAIR', 'No. 87'], 10, 28, 'bold #px Arial', 15, 1.2);
  theo(c, 'Vic, Night Owl|L ch. hums|new filter caps|rectifier ok|est. $90|Thurs.', 12, 82, 21, w - 16, { leading: 25 });
});
// ---- Paper fish ------------------------------------------------------------
cell('sbFishSlip', 2.4, (c, w, h) =>
  write(c, 'Sunday. Meet me upstairs.|I know which exit.', 12, 40, { who: 'nell aged 9', px: 30, width: w - 16, leading: 36 }),
);
// The tear-off tabs of June's notice: her number, turned to read upward.
cell('sbTab', 2.6, (c, w, h) => set(c, ['June  555 0124'], 12, h * 0.68, 'bold #px Arial', h * 0.48));
// ---- The front windows -------------------------------------------------------
cell('sbWindow', 1.4, (c, w, h) =>
  theo(c, 'Just in from an estate|on Bank St.: 140 jazz LPs,|mostly 1955 to 1966,|most never played. $8 up.|Ask at the desk.', 12, 42, 24, w - 18, { leading: 29 }),
);
cell('sbNowPlaying', 1.6, (c, w, h) => {
  set(c, ['NOW PLAYING'], w / 2, 34, 'bold #px Arial', 22, 1, 'center');
  c.fillRect(16, 46, w - 32, 2);
  theo(c, 'Park Row Trio, side B.|They’re at the Owl|tonight, 9 and 11.', 18, 86, 25, w - 30, { leading: 30 });
});
cell('sbTrees', 2.2, (c, w, h) => {
  set(c, ['VERDANT MODEL TREES', '2 DOZ.  ·  HO  ·  MIXED DECIDUOUS', 'THIS SIDE UP'], 12, 34, 'bold #px Arial', 17, 1.45);
});
// ---- Cards on the notice wall, each in its writer's own hand ----------------
export const cards = [
  ['ray, drummer', 'DRUMMER|brushes, reads charts|Weds + Sun free|no fusion please|Ray  555 0112'],
  ['bass seller tribeca', 'FOR SALE|3/4 upright, German,|new Spirocores|$2,200 or trade|for a 5-string|555 0138 eves'],
  ['mrs okafor', 'Piano & theory|all ages, at home|on Charles St.|P.S. 3 families ask|for the Tuesday rate|Mrs. Okafor 555 0154'],
  ['rosa, singer', 'ALTO wanted|Sunday brunch, Bank St.|standards, 11 to 2|$80 + the meal|Rosa  555 0181'],
  ['kenji aged 11', 'LOST  black capo|by the bins Sat. 10/24|it was my dads|please leave it with|Theo.  Kenji'],
];
cards.forEach(([who, words], i) =>
  cell('sbCard' + i, 0.78, (c, w, h) => write(c, words, 12, 40, { who, px: 22, width: w - 16, leading: 27 })),
);
export { typed, hand };
