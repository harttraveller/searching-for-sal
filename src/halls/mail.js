// The letter boxes in each house's ground-floor hall: a brass column of
// drop-front boxes, one to a flat, each with a card in its slot in the
// tenant's own hand and the brass worn bright where thumbs go. Every box
// opens on what came for that household by Thursday's second delivery;
// yesterday's handbills lie on the floor under the column.
//
// Called by mail() in landings.js in the column's own frame: its back is on
// the wall at z = +0.071, its face looks along -z, y is up from the floor.
import { loft } from '../assets/profiles.js';
import { add, box, line, plane, pi } from '../render.js';
import { swing } from '../works.js';
import { entrances } from '../geography.js';
import { egg } from '../eggs/kit.js';
import { post, tags, draw, nameCard } from './sheets.js';

const brass = 0x7f6538,
  worn = 0xb59a62,
  dark = 0x1c1713,
  cards = [0xf3ead4, 0xe6d6ae, 0xeee4ca, 0xdccb9e, 0xf0e9dc];
// Who lives behind each door, as the boxes are lettered, and in whose hand.
const tenants = [
  [['Ruth Ellison', 'ruth'], ['Clara Lin', 'architect'], ['Theo', 'theo'], ['Zoe', 'zoe'], ['K. Sato', 'ken']],
  [['L. Byrne', 'lou'], ['J. & S. Park', 'sun'], ['Mrs. Park', 'park']],
  [['I. Mora', 'iris'], ['Jules Moss', 'jules'], ['Imani', 'imani'], ['Fern Dalton', 'fern']],
  [['S. Bell', 'sol'], ['O. & B. West', 'bea'], ['V. Low', 'vera']],
  [['M. Adler', 'mina'], ['Ari & Luis', 'ari'], ['C. Lewis', 'celeste']],
  [['June Lee', 'june'], ['Kay', 'kay'], ['Rosie', 'rosie'], ['Hal', 'hal'], ['Mel', 'mel']],
  [['A. North', 'artie'], ['Gia & Gita', 'gia'], ['D. Ruiz', 'dee']],
  [['E. Vega', 'ed'], ['N. Evans · D. Cole', 'nina'], ['A. Rao', 'asha']],
];
// The boxes of a house, top to bottom: floor 2 first.
function boxesOf(id) {
  const out = [];
  let k = 0;
  for (let j = 1; j < 4; j++) {
    const doors = entrances[id][j - 1];
    doors.forEach((_, n) => out.push({ label: String(j + 1) + (doors.length > 1 ? 'AB'[n] : ''), tenant: tenants[id][k++] }));
  }
  return out;
}
const at = (id, label, name) => name + '|' + (44 + id) + ' Hudson St  Apt ' + label + '|New York, NY 10014';

// What is in each box: the piece at the back first, the front one last.
const W = 0xf1ece0, // white wove
  M = 0xd8bd88, // manila
  C = 0xeee2c4, // postcard board
  P = 0xe6cfc8, // pink
  Y = 0xe8d98a, // canary
  B = 0xc9d3da, // blue-grey stock
  G = 0xcfd8c0; // green stock
const mail = {
  '0:2': [
    { kind: 'window', paper: W, from: 'LOCAL 306  I.A.T.S.E.', small: 'Moving Picture Machine Operators · 1650 Broadway', to: at(0, '2', 'Ruth Ellison'), banner: 'DUES RECEIPT · CARD 4471' },
    { kind: 'card', paper: C, who: 'marge in rochester', msg: 'Ruth, the Dryden runs nitrate in May, the 1931 two-reelers. I have a room for both of us. Bring the gloves. Marge', to: 'Ruth Ellison|44 Hudson St, Apt 2|New York NY 10014' },
  ],
  '0:3A': [
    { kind: 'window', paper: W, from: 'CARMODY ESTATES', small: '31 Chambers Street, New York NY 10007', to: at(0, '3A', 'Clara Lin'), banner: 'LEASE RENEWAL · RETURN BY NOV 15' },
    { kind: 'cover', paper: B, title: 'OCULUS', px: 40, sub: 'Fall 2026 · Building on Landfill', to: 'CLARA LIN|44 HUDSON ST APT 3A|NEW YORK NY 10014' },
  ],
  '0:3B': [
    { kind: 'letter', paper: M, from: 'Gowanus Lacquer & Plating|310 Third Ave, Brooklyn', to: at(0, '3B', 'Theo'), typedTo: true, mark: 'TEST PRESSINGS · DO NOT BEND' },
    { kind: 'card', paper: C, who: 'nell, theo\u2019s sister', msg: 'T. Train gets in Sat 11:40. If you\u2019re out I\u2019ll use the mat. Bring the good mic to Canal St. Nell', to: 'Theo|44 Hudson St 3B|New York NY 10014' },
  ],
  '0:4A': [
    { kind: 'letter', paper: W, from: 'Strings Department|130 Claremont Avenue', to: at(0, '4A', 'Zoe'), typedTo: true, mark: 'JURY SCHEDULE ENCLOSED' },
    { kind: 'cover', paper: Y, title: 'GENNARO STRINGS', px: 26, sub: 'Strings, bows, rosin · 5 West 54th St', lines: 'Fall list. Gut D, Eudoxa, $38.|Bow rehair this month $85.', to: 'ZOE|44 HUDSON 4A|NEW YORK NY 10014' },
  ],
  '0:4B': [
    { kind: 'window', paper: P, from: 'CARMODY ESTATES', small: '31 Chambers Street, New York NY 10007', to: at(0, '4B', 'Ken Sato'), banner: 'ARREARS $1,450.00 · DUE OCT 15' },
    { kind: 'letter', paper: W, hand: true, who: 'danny glass', from: 'D. Glass|118-40 Queens Blvd|Forest Hills', to: 'Mr. Ken Sato|44 Hudson Street, 4B|New York, N.Y. 10014', value: '73' },
  ],
  '1:2': [
    { kind: 'window', paper: W, from: 'HUDSON RIVER PARK TRUST', small: 'Pier 40 · 353 West Street, New York NY 10014', to: at(1, '2', 'Lou Byrne'), banner: 'SLIP PERMIT 2027' },
    { kind: 'card', paper: C, who: 'kahn, ship chandler', msg: 'Held for you to Nov 7: 2 bronze cleats, 150 ft manila. Bal. $44.50. Kahn\u2019s, 22 South St.', to: 'L. Byrne|45 Hudson St|City' },
  ],
  '1:3': [
    { kind: 'window', paper: W, from: 'Con Edison', face: 'Georgia', small: 'Account ending 7741 · Bill date Oct 24', to: at(1, '3', 'Joe & Sun Park'), banner: 'AMOUNT DUE $88.12 BY NOV 19' },
    { kind: 'letter', paper: B, hand: true, who: 'kim ok-ja, daegu', from: 'Kim Ok-ja|Seomun-ro 14, Jung-gu|Daegu, KOREA', to: 'Mr. & Mrs. Joe Park|45 Hudson Street, 3rd Fl.|New York NY 10014  U.S.A.', value: '\u20a92,800', mark: 'PAR AVION' },
  ],
  '1:4': [
    { kind: 'cover', paper: G, title: 'PIECEWORK', px: 30, sub: 'Quilters of Lower Manhattan · November', lines: 'Block of the month: Flying Geese.|Bring 40 squares, 3 1/2 in., Nov 12.', to: 'MRS. PARK|45 HUDSON ST 4TH FL|NEW YORK NY 10014' },
    { kind: 'card', paper: C, who: 'p.s. 3 office', msg: 'Thank you for the madder silk for the auction table. Lot 9 went for $120. P.S. 3 Parents\u2019 Assn.', to: 'Mrs. Park|45 Hudson St|New York NY 10014' },
  ],
  '2:2': [
    { kind: 'letter', paper: W, from: 'VARICK STREET BOOKS|181 Varick St · Art Department', to: at(2, '2', 'Iris Mora'), typedTo: true, mark: 'CHECK ENCLOSED · JACKET, BAL. $500.00' },
    { kind: 'card', paper: C, who: 'eva mora', msg: 'Iris. I owe you $11.40 and I will pay you in cards. Sunday at 4, bring Kessler\u2019s check. Mamma', to: 'Iris Mora|46 Hudson|N.Y.C.' },
  ],
  '2:3A': [
    { kind: 'card', paper: C, printedTo: true, who: 'clerk', msg: 'REMINDER. Juror 0473, group 19. Report Mon Nov 2, 8:30 a.m., Room 452, 60 Centre St.', to: 'JULES A MOSS|46 HUDSON ST 3A|NEW YORK NY 10014' },
    { kind: 'cover', paper: B, title: 'NYSNA', px: 40, sub: 'New York State Nurses Association', lines: 'St. Clare\u2019s: contract vote Nov 9.|Night differential, staffing grid.', to: 'J. MOSS RN|46 HUDSON ST 3A|NEW YORK NY 10014' },
  ],
  '2:3B': [
    { kind: 'card', paper: C, who: 'catskill apiaries', msg: 'Buckwheat, 5 lb pail, sent Mon by parcel post. The dark one you asked for. $34 paid. R. Hollis', to: 'Imani|46 Hudson St 3B|New York NY 10014' },
    { kind: 'card', paper: Y, printedTo: true, who: 'lenox desk', msg: 'Held for you to Nov 5: The Settlement Cook Book, 1931. Lenox Books, 50 Hudson.', to: 'IMANI|46 HUDSON 3B|BY HAND' },
  ],
  '2:4': [
    { kind: 'cover', paper: G, title: 'PINE BUSH SEED HOUSE', px: 22, sub: 'Catalogue for 2027 · Est. 1908', lines: 'Pole beans, 28 kinds. Scarlet runner,|Cherokee Trail of Tears, Kentucky Wonder.', to: 'F DALTON|46 HUDSON ST 4|NEW YORK NY 10014' },
    { kind: 'window', paper: W, from: 'NYC PARKS', small: 'Street Tree Stewardship · The Arsenal, Central Park', to: at(2, '4', 'Fern Dalton'), banner: 'TREE PIT PERMIT 26-3381' },
  ],
  '3:2': [
    { kind: 'window', paper: W, from: 'MERCANTILE MUTUAL', small: 'Inland Marine Dept. · 80 John Street · J. Farkas', to: at(3, '2', 'Sol Bell'), banner: 'CLAIM 26-0331' },
    { kind: 'letter', paper: M, from: 'FELDMAN WATCH MATERIAL CO.|36 W 47th St, Room 1104', to: at(3, '2', 'S. Bell'), typedTo: true, mark: 'INVOICE · NET 30' },
  ],
  '3:3': [
    { kind: 'cover', paper: Y, title: 'VERMONT MILL', px: 32, sub: 'Holiday Baking 2026', lines: 'Unsulphured molasses, quart $11.|Ground ginger, 4 oz $6.', to: 'B WEST|47 HUDSON ST 3|NEW YORK NY 10014' },
    { kind: 'window', paper: W, from: 'MTA', small: 'Reduced-Fare Program · 3 Stone Street', to: at(3, '3', 'Otis West'), banner: 'YOUR NEW CARD IS ENCLOSED' },
  ],
  '3:4': [
    { kind: 'cover', paper: B, title: 'THE SLIP', px: 36, sub: 'Ferry retirees\u2019 newsletter · Fall', lines: 'The 5:10 out of Whitehall, as told by|the people who worked her. Dues $15.', to: 'V. LOW|47 HUDSON ST 4|NEW YORK NY 10014' },
    { kind: 'window', paper: W, from: 'NYCERS', small: 'Retirement System · 335 Adams St, Brooklyn', to: at(3, '4', 'Vera Low'), banner: 'PENSION STATEMENT' },
  ],
  '4:2': [
    { kind: 'cover', paper: W, title: 'B & J SILK', px: 34, sub: '525 Seventh Avenue · Remnants', lines: 'Navy China silk, 45 in., $9 a yd.|Silk thread No. 4, white, $3.', to: 'M ADLER ALTERATIONS|48 HUDSON ST 2|NEW YORK NY 10014' },
    { kind: 'letter', paper: W, from: 'LEHRMAN TRIMMING CO.|1008 Sixth Avenue', to: at(4, '2', 'Mina Adler'), typedTo: true, mark: 'INVOICE 50417 · $73.60' },
  ],
  '4:3': [
    { kind: 'card', paper: C, who: 'kowal, luthier', msg: 'The cello is ready Wed. Seam closed, new post. Balance $420. A. Kowal, 211 W 57th.', to: 'Luis|48 Hudson St 3|New York NY 10014' },
    { kind: 'letter', paper: W, hand: true, who: 'ana mendez, ponce', from: 'A. M\u00e9ndez|Calle Isabel 42|Ponce PR 00730', to: 'Ari y Luis|48 Hudson Street, Apt. 3|New York, NY 10014', value: '73' },
  ],
  '4:4': [
    { kind: 'window', paper: W, from: 'LOCAL 764  I.A.T.S.E.', small: 'Theatrical Wardrobe Union · 545 W 45th St', to: at(4, '4', 'Celeste Lewis'), banner: 'MEETING SUN NOV 8, 11 A.M.' },
    { kind: 'cover', paper: P, title: 'KALMUS TRIMMINGS', px: 24, sub: 'Swatch card No. 7 · 38th Street', lines: 'Soutache, gimp, horsehair braid.|Bugle beads by the hank.', to: 'C LEWIS|48 HUDSON ST 4|NEW YORK NY 10014' },
  ],
  '5:2': [
    { kind: 'cover', paper: W, title: 'ALLEGRO', px: 40, sub: 'Local 802 · American Federation of Musicians', lines: 'Club date scale for 2027.|Work dues due Dec 31.', to: 'JUNE LEE|49 HUDSON ST 2|NEW YORK NY 10014' },
    { kind: 'card', paper: C, who: 'joe ferraro', msg: 'Miss Lee, I will call Tues Nov 3 for the Hamburg. Leave the fall open. Joe Ferraro, 212 Bleecker', to: 'June Lee|49 Hudson St|New York 10014' },
  ],
  '5:3A': [
    { kind: 'window', paper: Y, from: 'HANOVER PAPER CO.', small: '140 Varick Street · since 1911', to: at(5, '3A', 'Kay'), banner: '2 REAMS CANARY 20 LB · $31.80' },
    { kind: 'cover', paper: W, title: 'LOCAL 1-L', px: 34, sub: 'Graphic Communications Conference', lines: 'Pressmen and bookbinders. Meeting|Tue Nov 10 at the hall, 113 University Pl.', to: 'KAY|49 HUDSON ST 3A|NEW YORK NY 10014' },
  ],
  '5:3B': [
    { kind: 'card', paper: C, who: 'tony, rosie\u2019s brother', msg: 'Ro, still out, day 19. NJ Transit has buses on but the yard is ours. Ma says call her Sunday. Tony', to: 'Rosie|49 Hudson St 3B|New York NY 10014' },
    { kind: 'window', paper: W, from: 'Con Edison', face: 'Georgia', small: 'Account ending 2209 · Bill date Oct 24', to: at(5, '3B', 'Rosie'), banner: 'AMOUNT DUE $41.07 BY NOV 19' },
  ],
  '5:4A': [
    { kind: 'cover', paper: B, title: 'THE CLIPSHEET', px: 30, sub: 'Weekly papers of New York State', lines: 'Postal rates for periodicals rise Jan 1.|Our convention, Saratoga, May.', to: 'EDITOR|THE VILLAGE GAZETTE|49 HUDSON ST NY 10014' },
    { kind: 'letter', paper: W, from: 'SIXTH PRECINCT COMMUNITY COUNCIL|233 West Tenth Street', to: at(5, '4A', 'Hal, The Village Gazette'), typedTo: true, mark: 'MEETING TUE NOV 24, 7 P.M.' },
  ],
  '5:4B': [
    { kind: 'letter', paper: G, hand: true, who: 'mel\u2019s mother in sunnyside', from: '43-12 46th St|Sunnyside', to: 'Mel|49 Hudson Street, 4B|New York 10014', mark: 'No. 212. NO PEEKING' },
    { kind: 'cover', paper: Y, title: 'GRID & CLUE', px: 32, sub: 'Monthly · November 2026', lines: 'Ninety cryptics, ten diagramless,|a Sunday-size acrostic.', to: 'MEL|49 HUDSON ST 4B|NEW YORK NY 10014' },
  ],
  '6:2': [
    { kind: 'window', paper: W, from: 'MOUNT HOPE CEMETERY ASSN.', small: 'Maspeth · Section 9, Range 7, Lot 41', to: at(6, '2', 'A. North'), banner: 'ANNUAL CARE 2027 · $140.00' },
    { kind: 'letter', paper: M, from: 'FRONT STREET BOOKS|22 Front St, Brooklyn · R. Clay', to: at(6, '2', 'A. North'), typedTo: true, mark: 'MANUSCRIPT · DO NOT BEND' },
  ],
  '6:3': [
    { kind: 'cover', paper: W, title: 'CHESS LIFE', px: 38, sub: 'November 2026', lines: 'Correspondence: the Opera Game|at 169 years. Ratings list inside.', to: 'GIA BOSE|50 HUDSON ST 3|NEW YORK NY 10014' },
    { kind: 'card', paper: C, who: 'manny ortiz', msg: 'Game 7. Yours of the 24th: 16. Qb8+ rec\u2019d. 16 ... Nxb8, forced, I see it. Your move. M. Ortiz', to: 'Gia Bose|50 Hudson St 3|New York NY 10014' },
  ],
  '6:4': [
    { kind: 'window', paper: W, from: 'Con Edison', face: 'Georgia', small: 'Account ending 0388 · ESTIMATED READING', to: at(6, '4', 'D. Ruiz'), banner: 'AMOUNT DUE $132.66 BY NOV 19' },
    { kind: 'card', paper: C, who: 'lexington camera', msg: 'Tri-X 100 ft is back in. Holding two rolls for you to Sat. Lexington Camera Exch.', to: 'D. Ruiz|50 Hudson St 4|New York NY 10014' },
  ],
  '7:2': [
    { kind: 'window', paper: W, from: 'NEW YORK METS', small: 'Ticket Office · 41 Seaver Way, Queens', to: at(7, '2', 'E. Vega'), banner: '2027 SUNDAY PLAN · SEC 128' },
    { kind: 'cover', paper: B, title: 'THE DISPATCHER', px: 30, sub: 'American Train Dispatchers Assn.', lines: 'Hudson Line desk: rest rules after|the 12-hour trick. Ballots by Dec 1.', to: 'E VEGA|51 HUDSON ST 2|NEW YORK NY 10014' },
  ],
  '7:3': [
    { kind: 'card', paper: C, printedTo: true, who: 'film lab counter', msg: 'Order 7705 ready. Super 8, 50 ft, one copy. $42 due. West Eighth Street Film Lab, 34 W 8th.', to: 'N EVANS|51 HUDSON ST 3|NEW YORK NY 10014' },
    { kind: 'cover', paper: Y, title: 'STAGECRAFT SUPPLY', px: 22, sub: '340 West 42nd Street · Gel price list', lines: 'Bastard amber, surprise pink, steel|blue: $9.50 a sheet, $85 the dozen.', to: 'D COLE|51 HUDSON ST 3|NEW YORK NY 10014' },
  ],
  '7:4': [
    { kind: 'cover', paper: B, title: 'EYEPIECE', px: 36, sub: 'Amateur Astronomers Assn. of New York', lines: 'Leonids peak the night of Nov 17.|Roof of 51, by invitation, 1 a.m.', to: 'ASHA RAO|51 HUDSON ST 4|NEW YORK NY 10014' },
    { kind: 'card', paper: C, who: 'p.s. 3 office', msg: 'Thank you for lot 16, one hour at the telescope. The Liu family won it, $210. P.S. 3 Parents\u2019 Assn.', to: 'A. Rao|51 Hudson St|New York NY 10014' },
  ],
};
// Yesterday's handbills, the same few in every house.
const handbills = [
  { kind: 'flyer', paper: Y, title: 'VOTE|TUESDAY|NOV 3', px: 34, lines: 'Polls open 6 a.m. to 9 p.m.|Your poll site: P.S. 3,|490 Hudson Street' },
  { kind: 'flyer', paper: W, title: 'GOLDEN WOK', px: 30, lines: '590 Hudson St · WAtkins 4-8812|Free delivery, $15 minimum|Open till 11, Fri & Sat 12' },
  { kind: 'flyer', paper: G, title: 'Con Edison', face: 'Georgia', px: 32, lines: 'We will read the meters|in this building on|Tuesday, November 10.|Please leave the cupboard|unlocked.' },
  { kind: 'flyer', paper: P, title: 'HUDSON|MARKET', px: 32, lines: 'This week: sugar pumpkins|3 for $10. Felino $21.99 lb.|Boiled ham $11.49 lb.' },
];
const sizes = { letter: [0.241, 2.3], window: [0.241, 2.3], card: [0.152, 1.45], cover: [0.2, 1.5], flyer: [0.216, 0.77] };
for (const [where, list] of Object.entries(mail)) list.forEach((piece, k) => post.cell('m' + where + k, sizes[piece.kind][1], draw(piece)));
handbills.forEach((piece, k) => post.cell('bill' + k, sizes.flyer[1], draw(piece)));
for (let id = 0; id < 8; id++) for (const b of boxesOf(id)) nameCard('card' + id + b.label, b.label, b.tenant[0], b.tenant[1]);

const opened = new Map();
// The column, its back to the wall at z = +0.071. 'floor' is the height of
// the floor the handbills lie on.
export function letterBoxes(id, floor = 0) {
  const boxes = boxesOf(id),
    n = boxes.length,
    pitch = 0.18,
    Wd = 0.36,
    top = 1.8,
    bottom = top - n * pitch - 0.02;
  const yc = (top + bottom) / 2,
    H = top - bottom;
  // The carcass: back, sides, rails between the boxes. The inside is dark.
  box(0, yc, 0.064, Wd - 0.02, H, 0.012, dark);
  for (const s of [-1, 1]) box((s * (Wd - 0.03)) / 2, yc, 0, 0.03, H, 0.142, brass, 'white', 0, 0, 0, 'metal');
  for (let k = 0; k <= n; k++) box(0, top - 0.01 - k * pitch, 0, Wd, 0.02, 0.142, brass, 'white', 0, 0, 0, 'metal');
  // A moulded cap and a plinth.
  box(0, top + 0.012, 0.004, Wd + 0.03, 0.025, 0.155, 0x7a5a2e, 'wood');
  box(0, bottom - 0.012, 0.004, Wd + 0.02, 0.025, 0.15, 0x7a5a2e, 'wood');
  const r = (k) => (Math.sin(id * 12.9898 + k * 78.233) * 43758.5453) % 1;
  const seen = (opened.get(id) ?? opened.set(id, new Set()).get(id));
  boxes.forEach((b, k) => {
    const cy = top - 0.01 - k * pitch - pitch / 2,
      y0 = cy - 0.079;
    // The inside: two or three pieces leaning on the back, staggered.
    const list = mail[id + ':' + b.label] ?? [];
    list.forEach((piece, i) => {
      const [w, a] = sizes[piece.kind],
        h = w / a,
        last = i === list.length - 1;
      const x = last ? -0.115 + w / 2 + 0.004 : 0.135 - w / 2 - 0.004 * i,
        z = last ? 0.012 : 0.05 - 0.016 * i,
        lift = last ? 0.002 : 0.022 + 0.004 * i;
      post.slip('m' + id + ':' + b.label + i, x, y0 + lift + h / 2, z, w, piece.paper, pi, last ? -0.06 : -0.14, 0.012 * (i - 0.5));
    });
    // The drop front, hinged on its left edge; its card, its lock, and the
    // brass rubbed bright round the lock where the thumb goes.
    const name = (44 + id) + ' Hudson, ' + b.label;
    swing(
      -0.15,
      cy,
      -0.0745,
      1.75,
      {
        title: ['Open the box', 'Close the box'],
        sound: 'metal',
        kind: 'mailbox',
        time: 0.42,
        reach: 1.5,
        then(open) {
          if (!open) return;
          seen.add(b.label);
          if (seen.size === n)
            egg('every-box-' + id, 'Second delivery', 'Opened every letter box in the hall of ' + (44 + id) + ' Hudson.');
        },
      },
      () => {
        box(0, cy, -0.0745, 0.298, 0.158, 0.006, brass, 'white', 0, 0, 0, 'metal');
        // Rolled hinge knuckles share the moving drop-front axis.
        for (const s of [-1, 1])
          line(-0.15, cy + s * 0.031, -0.0745, -0.15, cy + s * 0.064, -0.0745, 0.005, worn, 'pole', 'white', 'metal');
        // Two raised fillets, top and bottom.
        for (const s of [-1, 1]) box(0, cy + s * 0.066, -0.0785, 0.27, 0.006, 0.003, 0x8d7142, 'white', 0, 0, 0, 'metal');
        // The card slot: a brass frame and the card behind its lips.
        box(-0.055, cy + 0.022, -0.0784, 0.096, 0.032, 0.002, 0x5f4824, 'white', 0, 0, 0, 'metal');
        // Cards put in by different hands over the years: none quite square,
        // none quite the same white.
        const tilt = 0.05 * r(k + 11),
          shift = 0.004 * r(k + 17),
          stock = cards[(id + k) % cards.length];
        plane(-0.055 + shift, cy + 0.022, -0.0796, 0.084, 0.0247, stock, 'white', pi, 0, tilt);
        tags.tag('card' + id + b.label, -0.055 + shift, cy + 0.022, -0.0801, 0.084, pi, 0, tilt);
        for (const s of [-1, 1]) box(-0.055, cy + 0.022 + s * 0.0145, -0.0805, 0.092, 0.003, 0.002, 0x86693a, 'white', 0, 0, 0, 'metal');
        // The lock and the worn patch round it.
        box(0.105, cy - 0.004, -0.0782, 0.05, 0.07, 0.0015, worn, 'white', 0, 0, 0, 'metal');
        add0(0.105, cy, -0.0795, 0.016, 0.003, brass);
        box(0.105, cy - 0.0005, -0.0812, 0.0028, 0.009, 0.0016, dark);
        box(0.123, cy - 0.03, -0.0812, 0.018, 0.011, 0.004, worn, 'white', 0, 0, 0, 'metal');
      },
    ).label = name;
  });
  // On the floor under the column, what came yesterday and was left.
  for (let k = 0; k < 3; k++) {
    const which = (id + k * 3) % handbills.length,
      [w, a] = sizes.flyer;
    post.slip('bill' + which, 0.12 + 0.12 * k + 0.04 * r(k), floor + 0.0012 + 0.0004 * k, -0.2 - 0.12 * k - 0.05 * Math.abs(r(k + 3)), w, handbills[which].paper, 0.5 * r(k + 7), -pi / 2, 0);
  }
}
function add0(x, y, z, r, h, c) {
  add(loft('mailCylinder', [
    [-0.5, 0], [-0.5, 1], [0.42, 1], [0.64, 0.91], [0.64, 0.76],
    [0.32, 0.70], [0.32, 0.65], [0.5, 0.61], [0.5, 0],
  ]), x, y, z, r, h, r, c, 'white', -pi / 2, 0, 0, 'metal');
}
