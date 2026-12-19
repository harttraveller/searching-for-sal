import { loft, pipe } from './assets/profiles.js';
// A through train, seen for six seconds each minute. All bodies, coats,
// parcels and interiors are instanced. The heads reuse the block's sculpted
// geometry and portrait shader, with their own proportions and gestures.
import * as T from 'three';
import {
  point,
  canvas,
  scene,
  eye,
  group,
  add,
  box,
  line,
  ball,
  pole,
  ring,
  shapes,
  pi,
  animateParts,
  capture,
} from './render.js';
import { paperOnWall as label, print, editions, plate } from './printshop.js';
import { express } from './survey.js';
import { variation } from './street-trees.js';
const { sin, cos } = Math;
const half = pi / 2,
  gold = 0xd8ab4c,
  silver = 0xaaa9a8,
  ink = 0x24232a,
  black = 0x15161e,
  navy = 0x1d3043,
  cream = 0xf4e3c4,
  terra = 0xa14a21;
const faces = [];
const seats = [];
const skins = [0xdca681, 0x995937, 0xd2997b, 0xbb8669, 0xd69872, 0xe3ae87, 0xc88661, 0xbd8560];
// Portrait, overcoat, lining, scale, motion and the item in their hands.
// Eight groups per car. The Kleins share a single two-seat window.
const profiles = [
  [0, 0x735142, 0xb79232, 1, 'read', 'Power Broker'],
  [1, 0x363743, 0x358178, 0.933, 'rest', 'ID'],
  [3, 0x7b442c, 0x5e7049, 1.013, 'hang', 'Horn'],
  [5, 0x762e3b, 0xb07758, 0.886, 'rest', 'Flowers'],
  [0, 0x435a74, 0x71849a, 1.027, 'stand', 'Plans'],
  [3, 0xc1824f, 0x25442e, 0.949, 'read', 'Austerlitz'],
  [2, 0xbd743e, 0x614638, 1.044, 'rest', 'Thermos'],
  [5, 0xf2ba19, 0xbc202c, 0.704, 'window', 'Rabbit'],
  [5, 0x58213c, 0x343340, 0.943, 'read', 'Nocturnes'],
  [1, 0x162025, 0xc6c3a7, 1.003, 'stand', 'Courier'],
  [2, navy, 0x71423d, 0.877, 'read', 'Crossword'],
  [0, 0x2f4866, 0x242627, 0.981, 'rest', 'Side B'],
  [3, 0xb57128, 0x809b7b, 0.932, 'stand', 'Fern'],
  [1, 0x333440, 0x979798, 1.02, 'asleep', 'Towel'],
  [5, cream, 0x142a3a, 0.982, 'read', '35 mm'],
  [7, 0x273855, 0xae4e3c, 0.984, 'hang', 'Oggi'],
  [5, 0x194831, 0x814537, 0.913, 'rest', 'Violin'],
  [1, 0x772a3b, 0xebe9d0, 1.031, 'stand', 'Headset'],
  [2, 0xd3b491, 0x817268, 0.919, 'read', 'Here Is New York'],
  [0, 0x39393c, 0x413a36, 1.014, 'read', 'Brass & Bell'],
  [3, 0xa3482e, 0xe7b974, 0.953, 'read', 'Night Fare'],
  [2, 0xb38c60, 0x74664d, 0.976, 'asleep', 'Walter'],
  [0, 0x556441, cream, 1.014, 'hang', 'Notes'],
  [5, 0x2c3b66, 0x66887d, 0.945, 'rest', 'Pottery'],
  [1, black, 0x772d32, 1.053, 'stand', 'Bass'],
  [5, 0x465b76, 0xaab7b9, 0.98, 'read', 'The Lonely City'],
  [2, black, cream, 0.987, 'read', 'Breviary'],
  [3, 0xc6941a, 0x38377b, 0.966, 'rest', 'Swatches'],
  [7, 0x6f523e, 0xb24c34, 1.046, 'stand', 'Produce'],
  [5, 0x1c344e, 0xe5dcbc, 0.951, 'read', 'Metamorphosis'],
  [0, 0x29252b, 0xbf2930, 1.019, 'read', 'Playbill'],
  [1, 0x21323c, 0x209b97, 0.953, 'stand', 'Phone'],
  [7, 0x142a3d, 0x596877, 1.006, 'rest', 'Map'],
  [0, 0x34323b, black, 0.91, 'read', 'Cornice'],
  [2, 0x494638, 0x9b493b, 1.02, 'hang', 'Lunch Poems'],
  [5, 0x656831, 0x522531, 0.949, 'read', 'The Mezzanine'],
  [1, 0x263030, 0x924129, 1.04, 'rest', 'Helmet'],
  [3, 0x8a5e46, cream, 0.95, 'rest', 'Barnaby'],
  [4, 0x1c1e23, 0x52443a, 1.015, 'stand', 'Twin Lens'],
  [2, 0x332c29, 0xe3ac32, 0.996, 'window', 'Last Fare'],
  [5, 0x29575c, gold, 0.919, 'read', 'Age of Innocence'],
];
const covers = [
  'Power Broker',
  'Austerlitz',
  'Nocturnes',
  'Crossword',
  'Oggi',
  'Here Is New York',
  'Night Fare',
  'Notes',
  'The Lonely City',
  'Breviary',
  'Metamorphosis',
  'Playbill',
  'Map',
  'Cornice',
  'Lunch Poems',
  'The Mezzanine',
  'Age of Innocence',
  'Produce',
  'Brass & Bell',
  'Side B',
];
function printRun() {
  editions(
    'edition-rush',
    (c, i, r) => {
      const t = covers[i];
      const a = [
        '#a23b24',
        '#13394e',
        '#f5dfbd',
        '#cebda7',
        '#f3e5b7',
        '#393a39',
        '#e3cec0',
        '#deb244',
        '#f59c34',
        '#351918',
        '#9a3819',
        '#feda3e',
        '#e5d4b2',
        '#ede8d9',
        '#194d82',
        '#558174',
        '#8a2734',
        '#efdec6',
        '#786848',
        '#c49a5f',
      ][i];
      c.fillStyle = a;
      c.fillRect(0, 0, 240, 240);
      c.fillStyle = [2, 3, 4, 6, 7, 8, 11, 12, 13, 17, 19].includes(i) ? '#281811' : '#fce5c3';
      c.textAlign = 'center';
      // Each cover as printed: the head, the lines under it, the foot.
      const [head, under = [], foot = ''] = {
        'Power Broker': ['THE POWER|BROKER', ['Robert Moses and the', 'Fall of New York'], 'ROBERT A. CARO'],
        Austerlitz: ['AUSTERLITZ', ['Uncorrected proof', 'Not for sale'], 'W. G. SEBALD'],
        Nocturnes: ['CHOPIN', ['NOCTURNES', 'Urtext'], 'G. HENLE VERLAG'],
        Crossword: ['THURSDAY', [], 'Ledger  •  C8'],
        Oggi: ['OGGI', ['settimanale', 'n. 43  •  € 2,50'], 'Speciale Halloween'],
        'Here Is New York': ['HERE IS|NEW YORK', ['Introduction by', 'Roger Angell'], 'E. B. WHITE'],
        'Night Fare': ['NIGHT FARE', ['Shooting script', 'Blue rev. 10/27/26', 'Do not remove from set'], 'Perry Street Films'],
        Notes: ['COMPOSITION', ['100 sheets', 'wide ruled'], 'Choir, Thurs. 8 pm'],
        'The Lonely City': ['THE LONELY|CITY', ['Adventures in the Art', 'of Being Alone'], 'OLIVIA LAING'],
        Breviary: ['LITURGY OF|THE HOURS', ['Volume IV', 'Ordinary Time, Weeks 18–34'], 'Catholic Book Publishing'],
        Metamorphosis: ['THE META-|MORPHOSIS', ['Franz Kafka', 'translated by', 'Susan Bernofsky'], 'Norton'],
        Playbill: ['PLAYBILL', ['Booth Theatre', 'Wednesday Matinee'], 'October 2026'],
        Map: ['HAGSTROM', ['New York City, Five Boroughs'], '1961 edition'],
        Cornice: ['A-7', ['Cornice detail, 12 Perry St.', 'Scale 1 1/2" = 1\'-0"'], 'For Landmarks review'],
        'Lunch Poems': ['LUNCH|POEMS', ['Frank O’Hara'], 'Pocket Poets Number 19'],
        'The Mezzanine': ['THE|MEZZANINE', ['a novel'], 'NICHOLSON BAKER'],
        'Age of Innocence': ['THE AGE OF|INNOCENCE', ['a novel'], 'EDITH WHARTON'],
        Produce: ['HUNTS POINT', ['Thu Oct 29  •  sheet 2', 'Macoun 40 lb  38.00', 'Bosc 45 lb  41.50', 'Sugar pumpkin bin  210'], 'Row C, stall 14'],
        'Brass & Bell': ['BRASS & BELL', ['51 Hudson Street', 'Repair ticket inside', 'Keep this envelope'], 'Watches  •  Clocks'],
        'Side B': ['SIDE B', [], 'RECORDS'],
      }[t];
      const heads = head.split('|');
      c.font = 'bold ' + (heads.length > 1 ? 31 : 33) + 'px Georgia';
      heads.forEach((line, k) => c.fillText(line, 120, 46 + k * 31, 215));
      if (t === 'Crossword') {
        const grid = ['....#...#....', '....#...#....', '.........#...', '...#...#.....', '###...#...###', '.....#.......', '..#.......#..', '.......#.....', '###...#...###', '.....#...#...', '...#.........', '....#...#....', '....#...#....'];
        grid.forEach((row, j) =>
          [...row].forEach((ch, k) => {
            c.fillRect(30 + k * 14, 64 + j * 11.5, 14.5, 12);
            c.fillStyle = a;
            if (ch === '.') c.fillRect(31 + k * 14, 65 + j * 11.5, 12.5, 10);
            c.fillStyle = '#281811';
          }),
        );
      }
      else if (i === 19) {
        c.fillStyle = '#7d2116';
        c.beginPath();
        c.arc(119, 134, 66, 0, pi * 2);
        c.fill();
        c.fillStyle = a;
        c.font = 'bold italic 99px Georgia';
        c.fillText('B', 119, 164);
      } else if (t === 'Map' || t === 'Cornice')
        for (let k = 0; k < 9; k++) {
          c.strokeStyle = t === 'Map' ? ['#944633', '#154991', '#4f7325'][k % 3] : '#244555';
          c.lineWidth = t === 'Map' ? 5 : 1;
          c.strokeRect(21 + k * 13, 140 + r() * 14, 56, 54);
        }
      if (i !== 19 && t !== 'Crossword') {
        c.font = (t === 'Produce' ? '' : 'italic ') + '20px Georgia';
        const top = 46 + heads.length * 31 + 14;
        under.forEach((line, k) => c.fillText(line, 120, top + k * 24, 214));
      }
      c.font = 'italic 22px Georgia';
      c.fillText(foot, 120, 222, 214);
    },
    88,
    covers.length,
  );
}
// Share one set of tailored shapes across all five cars. Long folds
// follow the sleeve, while the shorter folds bunch up at the elbow.
function sleeve(name, rows, elbow) {
  const n = 18;
  const g = shapes[loft(name, rows, n)];
  const { position, uv } = g.attributes;
  for (let i = 0; i < position.count; i++) {
    const a = (i % n) * 2 * pi / n;
    const y = position.getY(i);
    const pull = Math.exp(-(((elbow - y) / .32) ** 2));
    const ridge = sin(3 * a - 4 * y) + .56 * sin(5 * a + y * 7);
    const fold = .012 * ridge + .023 * pull * cos(4 * a + 17 * y);
    position.setXYZ(i, position.getX(i) + fold * sin(a),
      y + .063 * pull * sin(2 * a + y * 3) + .012 * ridge, position.getZ(i) + fold * cos(a));
    uv.setXY(i, 2 * (i % n) / n, 1.35 * y);
  }
  g.computeVertexNormals();
}

function tailoring() {
  // Heathered wool, the vertical ribs of the sweater and long fibres on
  // the earflaps. These swatches repeat independently of the service seed.
  for (const map of ['riderWool', 'riderRib', 'riderFur']) {
    canvas(map, 192, 192, (c, w, h) => {
      const rand = variation(4465);
      const swatch = c.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = 4 * (y * w + x);
        const value = map === 'riderRib'
          ? 139 + 26 * sin(x * pi / 3 + .22 * cos(y * pi / 3)) + rand(-18, 18)
          : 156 + 7 * sin((x + y) * pi / 2) + rand(-21, 21);
        swatch.data[i] = swatch.data[i + 1] = swatch.data[i + 2] = value;
        swatch.data[i + 3] = 255;
      }
      c.putImageData(swatch, 0, 0);
      if (map === 'riderFur') {
        c.lineWidth = .76;
        for (let i = 0; i < 4100; i++) {
          const x = rand(0, w), y = rand(-21, h);
          const dx = rand(-4, 4) + 6 * sin(x * pi / 24 + .8 * sin(y * pi / 48));
          const light = Math.floor(rand(55, 248));
          c.strokeStyle = 'rgba(' + [light, light, light, .64] + ')';
          c.beginPath();
          c.moveTo(x, y);
          c.quadraticCurveTo(x + dx, y + 7, x + 1.5 * dx, y + rand(8, 22));
          c.stroke();
        }
      }
    }, true);
  }
  loft('riderCollar', [
    [.268, 0, 0, .109], [.377, .047, .017, .1], [.455, .079, .022, .098],
    [.53, .079, .024, .079], [.567, .078, .049, .04], [.573, .074, .073],
    [.578, .079, .079], [.588, .077, .075], [.607, .073, .074], [.614, .067, .069],
    [.614, .056, .056],
  ]);
  const knit = shapes.riderCollar.attributes;
  for (let i = 0; i < knit.position.count; i++) {
    knit.uv.setX(i, 5.5 * knit.position.getX(i));
  }
  // The base seats inside the knit. Taper below the jaw and slope
  // forward into the skull behind the ears, leaving the chin free.
  loft('riderNeck', [
    [.573, .059, .057, .012], [.612, .055, .054, .013],
    [.623, .052, .053, .017], [.632, .051, .055, .021],
    [.64, .05, .06, .028], [.648, .05, .066, .034],
    [.66, .05, .068, .038], [.685, .049, .059, .038], [.712, .042, .047, .041],
    [.731, 0, 0, .043],
  ], 18);
  const lapel = [
    [.26, .001, .002, .119, .009], [.368, .031, .009, .128, .053],
    [.475, .064, .012, .132, .096], [.487, .065, .013, .129, .097],
    [.521, .025, .013, .119, .068], [.532, .06, .013, .115, .101],
    [.538, .057, .013, .113, .104], [.565, .043, .014, .088, .089],
    [.594, .017, .013, .054, .081], [.615, .009, .01, .018, .08],
    [.617, .004, .004, .007, .072],
  ];
  for (const s of [-1, 1]) {
    const g = shapes[loft('riderLapel' + s, lapel.map(([y, w, d, z, x]) => [y, w, d, z, s * x]), 16)];
    const { position, uv } = g.attributes;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      position.setZ(i, position.getZ(i) - 1.24 * x * x);
      uv.setXY(i, x * 6, position.getY(i) * 6);
    }
    g.computeVertexNormals();
  }
  loft('riderFinger', [
    [-.6, 0], [-.47, .5], [-.08, .53, .5, .075], [.23, .46], [.42, .43],
    [.54, .32], [.58, 0],
  ], 8);
  loft('riderPalm', [
    [-.68, 0], [-.64, .27, .33], [-.43, .33, .39], [-.2, .388, .413], [.06, .446, .459],
    [.29, .423, .406], [.47, .338, .37], [.55, 0],
  ], 12);
  loft('riderWrist', [
    [.26, .33], [.318, .345], [.334, .318], [.412, .318], [.426, .286], [.421, .19], [.295, .18],
  ], 12);
  sleeve('riderSleeve', [
    [-.745, 0], [-.7, .278], [-.63, .383], [-.54, .445],
    [-.36, .472], [-.08, .464], [.024, .437], [.11, .471], [.15, .441],
    [.2, .458], [.28, .42], [.35, .455], [.43, .431], [.54, .397],
  ], .23);
  sleeve('riderForearm', [
    [-.68, 0], [-.56, .39], [-.44, .52], [-.36, .49], [-.29, .56],
    [-.21, .458], [-.16, .52], [-.09, .461], [.012, .497], [.132, .448],
    [.22, .45], [.24, .423], [.251, .443], [.336, .445], [.349, .421],
    [.346, .379], [.23, .342], [.21, 0],
  ], -.24);
  loft('trapperCrown', [
    [.036, .089, .11], [.064, .109, .124], [.094, .106, .122], [.117, .094, .108],
    [.133, .076, .089], [.142, .047, .058], [.148, 0, 0],
  ]);
  loft('trapperBand', [
    [.028, .089, .115], [.034, .108, .132], [.046, .116, .139],
    [.069, .116, .139], [.088, .108, .129], [.102, .09, .119], [.108, .064, .101],
  ], 32);
  loft('earFlap', [
    [-.145, 0, 0], [-.136, .015, .04], [-.11, .022, .06], [-.069, .027, .075],
    [-.032, .025, .081], [.032, .028, .084], [.076, .018, .059], [.086, 0, 0],
  ], 20);
  const rand = variation(4391);
  for (const key of ['trapperBand', 'earFlap', 'trapperCrown']) {
    const { position, uv } = shapes[key].attributes;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      position.setY(i, position.getY(i) + rand(-.0025, .0025) - (key === 'trapperBand' ? 1.45 * x * x : 0));
      uv.setX(i, ((uv.getX(i) + .5) % 1) * (key === 'earFlap' ? 2 : 5));
    }
    shapes[key].computeVertexNormals();
  }
  const contour = [
    [0, 0.151, 0.085],
    [0.018, 0.174, 0.11],
    [0.139, 0.181, 0.12],
    [0.224, 0.167, 0.117],
    [0.337, 0.164, 0.114],
    [0.428, 0.184, 0.119],
    [.502, .209, .104],
    [.541, .199, .098],
    [.559, .159, .085],
    [0.586, 0.091, 0.076],
    [0.603, 0.069, 0.064],
  ];
  const pos = [],
    uv = [],
    indices = [],
    N = 30;
  for (let j = 0; j < contour.length; j++) {
    const [y, w, d] = contour[j];
    for (let k = 0; k <= N; k++) {
      const a = (2 * pi * k) / N;
      const wrinkle = .004 * sin(a * 7 + y * 11) + .003 * cos(a * 11 - y * 14);
      pos.push(sin(a) * (w + wrinkle), y + .006 * sin(4 * a + y * 10), cos(a) * (d + wrinkle) - .011);
      uv.push(2 * k / N, 2 * y);
      const i = j * (N + 1) + k;
      if (j && k) indices.push(i - N - 2, i - N - 1, i, i - N - 2, i, i - 1);
    }
  }
  const g = (shapes.overcoat = new T.BufferGeometry());
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
}
function reading(title, x, y, z, angle = -0.513) {
  group(
    x,
    y,
    z,
    0,
    () => {
      for (const s of [-1, 1]) {
        group(s * 0.071, 0, 0, -s * 0.206, () => {
          box(0, 0, 0, 0.142, 0.201, 0.027, cream);
          box(0, 0, 0.014, 0.149, 0.212, 0.007, 0x774534);
          if (s < 0) {
            box(0, 0, 0.018, 0.135, 0.196, 0.001, 0x502c28);
            for (let j = 0; j < 7; j++) box(0, 0.061 - j * 0.009, 0.019, j === 6 ? 0.048 : 0.104, 0.002, 0.001, cream);
            box(0.037, -0.077, 0.019, 0.046, 0.021, 0.001, cream);
            for (let j = 0; j < 9; j++) box(0.019 + 0.004 * j, -0.077, 0.0197, 0.001, 0.016, 0.001, ink);
          } else plate('edition-rush', covers.indexOf(title), 0, 0, 0.018, 0.145, 0.209);
        });
      }
    },
    1,
    angle,
  );
}
function strap(x, y, z) {
  const handle = pipe(
    'satchelStrap',
    [
      [-0.067, 0.06, 0],
      [-0.057, 0.128, 0],
      [-0.045, 0.146, 0],
      [0, 0.148, 0],
      [0.045, 0.146, 0],
      [0.057, 0.128, 0],
      [0.067, 0.06, 0],
    ],
    0.011,
    22,
  );
  add(handle, x, y, z, 1, 1, 1, 0x704625);
  for (const s of [-1, 1]) pole(x + 0.067 * s, y + 0.069, z, 0.013, 0.016, brass);
}
function openBook(title) {
  return covers.includes(title) && title !== 'Side B' && title !== 'Brass & Bell';
}
function parcel(title, y, c, i) {
  if (openBook(title)) {
    reading(title, 0, y, 0.321);
    if (['Notes', 'Night Fare', 'Cornice', 'Austerlitz'].includes(title))
      line(0.146, y + 0.118, 0.291, 0.037, y - 0.014, 0.372, 0.006, i === 5 ? 0xb52119 : gold);
    if (title === 'Breviary') box(-0.021, y - 0.136, 0.391, 0.013, 0.154, 0.008, 0xad1b12);
    if (title === 'Crossword') line(0.15, 0.299, 0.34, 0.136, -0.481, 0.359, 0.012, 0x603d26);
    return;
  }
  if (title === 'ID') {
    for (let s of [-1, 1]) line(s * 0.059, 0.584, 0.091, 0.03, 0.347, 0.128, 0.006, 0x507f70);
    box(0.03, 0.321, 0.128, 0.087, 0.056, 0.009, cream);
    box(0.013, 0.324, 0.134, 0.024, 0.029, 0.004, navy);
  } else if (title === 'Horn' || title === 'Bass' || title === 'Violin') {
    const f = title === 'Bass' ? 1.932 : title === 'Horn' ? 0.832 : 1.067;
    const h = title === 'Violin' ? -0.481 : -0.834;
    const x = title === 'Violin' ? 0 : 0.245,
      z = title === 'Violin' ? 0.467 : 0.246;
    if (title === 'Horn') {
      box(x, -0.194, z, 0.168, 0.57, 0.242, 0x563820);
      for (let j of [-1, 1]) box(x, -0.194 + 0.2 * j, z, 0.183, 0.031, 0.251, gold);
      strap(x, 0.091, z);
    } else {
      ball(x, h + 0.216 * f, z, 0.341 * f, 0.434 * f, 0.167 * f, black);
      ball(x, h + 0.443 * f, z, 0.272 * f, 0.254 * f, 0.151 * f, 0x202127);
      box(x, h + 0.71 * f, z, 0.082 * f, 0.509 * f, 0.112 * f, ink);
      ball(x, h + 0.943 * f, z, 0.128 * f, 0.138 * f, 0.142 * f, black);
      for (let j = 0; j < 6; j++)
        box(x - 0.134 * f, h + 0.114 * f + 0.053 * f * j, z + 0.043, 0.026, 0.052, 0.014, brass);
      line(x, h + 0.192 * f, z + 0.087 * f, x, h + 0.471 * f, z + 0.081 * f, 0.008, c);
    }
  } else if (title === 'Flowers' || title === 'Fern') {
    const wrap = loft(
      'riderFlowers',
      [
        [-0.18, 0.036],
        [-0.159, 0.037],
        [0.096, 0.111],
        [0.092, 0.107],
        [-0.146, 0.035],
      ],
      10,
    );
    add(wrap, 0, y, 0.351, 1, 1, 1, title === 'Fern' ? terra : 0xc8a476);
    ring(0, y - 0.062, 0.351, 0.063, 0.003, 0x875838, half);
    for (let j = 0; j < 21; j++) {
      const a = 2.39 * j;
      const x = 0.137 * sin(a),
        Y = y + 0.199 + 0.064 * cos(j),
        z = 0.354 + 0.101 * cos(a);
      line(0, y - 0.12, 0.353, x, Y, z, 0.0049, 0x628348, 'twig');
      if (title === 'Fern')
        for (let m = 0; m < 3; m++)
          add(
            'ball',
            x * (0.64 + 0.181 * m),
            Y - 0.046 * m,
            z,
            0.058,
            0.101,
            0.022,
            j % 2 ? 0x45783d : 0x768f4b,
            'white',
            -a,
            a,
            0.213 * j,
          );
      else {
        ball(x, Y, z, 0.026, 0.024, 0.028, 0x89401d);
        for (let k = 0; k < 9; k++) {
          const a = (k * 2 * pi) / 9;
          add(
            'ball',
            x + 0.021 * cos(a),
            Y + 0.021 * sin(a),
            z + 0.006,
            0.033,
            0.014,
            0.009,
            j % 3 ? 0xeeb239 : cream,
            'white',
            0,
            0.32,
            a,
          );
        }
      }
    }
  } else if (title === 'Side B' || title === 'Brass & Bell' || title === 'Courier' || title === 'Pottery') {
    const a = title === 'Side B',
      b = title === 'Brass & Bell',
      w = a ? 0.33 : b ? 0.437 : 0.332;
    box(
      0,
      y,
      0.302,
      w,
      a ? 0.345 : 0.223,
      b ? 0.126 : 0.202,
      b ? silver : a ? 0xc29558 : title === 'Pottery' ? 0xdbad76 : 0x52623c,
    );
    if (!b) for (let s of [-1, 1]) box(s * 0.129, y, 0.302, 0.026, a ? 0.356 : 0.233, 0.219, a ? 0x834927 : 0x624a2a);
    if (a || b) plate('edition-rush', covers.indexOf(title), 0, y, b ? 0.366 : 0.406, w * 0.854, b ? 0.144 : 0.322);
    if (b) for (let s of [-1, 1]) box(s * 0.144, y + 0.091, 0.374, 0.031, 0.046, 0.017, gold);
    strap(0, y + (a ? 0.106 : 0.039), 0.301);
  } else if (title === 'Headset') {
    box(0.041, y, 0.326, 0.176, 0.219, 0.041, cream);
    box(0.041, y, 0.351, 0.181, 0.228, 0.008, 0x253245);
    label('godel', 'GÖDEL|ESCHER|BACH', 0.043, y, 0.357, 0.161, 0.203, '#252f31', '#efc173');
  } else if (title === '35 mm' || title === 'Twin Lens') {
    const twin = title === 'Twin Lens';
    for (let s of [-1, 1]) line(0.092 * s, 0.578, 0.057, 0.063 * s, y + 0.021, 0.231, 0.009, 0x533020);
    box(0, y, 0.262, 0.174, twin ? 0.192 : 0.091, 0.088, ink);
    for (let j = 0; j < (twin ? 2 : 1); j++) {
      const high = y + (twin ? -0.043 + j * 0.086 : 0);
      add('pole', 0, high, 0.336, 0.079, 0.11, 0.079, 0x32333c, 'white', half);
      ring(0, high, 0.39, 0.032, 0.006, silver);
      ball(0, high, 0.383, 0.054, 0.054, 0.031, 0x213f4d, 'white', 'metal');
    }
  } else if (title === 'Barnaby' || title === 'Rabbit') {
    const dog = title === 'Barnaby',
      Y = y + 0.122;
    if (dog) {
      box(0, y - 0.113, 0.287, 0.33, 0.279, 0.242, cream);
      for (let s of [-1, 1]) box(0.114 * s, y - 0.113, 0.292, 0.028, 0.283, 0.247, 0x396957);
    } else ball(0, y - 0.03, 0.33, 0.244, 0.332, 0.224, 0x888482);
    ball(0, Y, 0.32, 0.176, 0.157, 0.153, dog ? 0xd3a77f : 0xc7c3b4);
    for (let s of [-1, 1]) {
      if (dog || s === -1)
        add(
          'ball',
          s * 0.072,
          Y + 0.054,
          0.314,
          0.062,
          dog ? 0.126 : 0.223,
          0.054,
          dog ? 0x673c21 : 0xaba8a4,
          'white',
          0,
          0,
          -s * 0.366,
        );
      ball(s * 0.038, Y + 0.012, 0.391, 0.015, 0.018, 0.015, black);
    }
    ball(0, Y - 0.027, 0.39, 0.09, 0.061, 0.061, cream);
    ball(0, Y - 0.023, 0.42, 0.026, 0.026, 0.018, ink);
  } else if (title === 'Swatches') {
    for (let j = 0; j < 7; j++)
      box(
        0.031 * (j - 3),
        y,
        0.317,
        0.086,
        0.238,
        0.135 + j * 0.007,
        [rust, gold, blue, cream, terra, jade, navy][j],
        'white',
        0,
        0,
        -0.121 * (j - 3),
      );
  } else if (title === 'Thermos') {
    pole(0, y, 0.297, 0.056, 0.261, silver, 'white', 'metal');
    pole(0, y + 0.125, 0.297, 0.06, 0.061, 0x783630);
  } else if (title === 'Plans') {
    line(-0.231, -0.314, 0.183, -0.15, 0.726, 0.133, 0.047, ink);
    line(-0.226, -0.184, 0.182, -0.221, -0.139, 0.184, 0.05, 0xbeae85);
  } else if (title === 'Towel') {
    box(0.151, 0.087, 0.149, 0.153, 0.312, 0.026, cream, 'white', 0, 0, 0.046);
    box(0.146, -0.04, 0.163, 0.164, 0.013, 0.01, red);
  } else if (title === 'Phone') {
    box(0.075, 0.328, 0.332, 0.08, 0.159, 0.021, ink, 'white', -0.296);
  } else if (title === 'Helmet') {
    ball(0.039, y, 0.332, 0.265, 0.172, 0.257, 0xf0932b);
    for (let k = -2; k < 3; k++) ball(0.037 + k * 0.04, y + 0.063, 0.386, 0.018, 0.036, 0.101, ink);
  }
}
const blue = 0x42496b,
  red = 0xc63123,
  rust = 0x844720,
  brass = 0xb18346,
  jade = 0x266856;

function basis() {
  const o = point(0, 0, 0);
  return new T.Matrix4()
    .makeBasis(point(1, 0, 0).sub(o), point(0, 1, 0).sub(o), point(0, 0, 1).sub(o))
    .setPosition(o);
}
function person(i, d) {
  const [id, coat, tint, k, mode, item] = profiles[i],
    standing = mode === 'stand' || mode === 'hang';
  const skin = new T.Color(skins[id]).multiply(new T.Color(.19, .213, .235)),
    pitch = mode === 'asleep' ? -0.139 : mode === 'read' ? 0.139 : i === 1 ? 0.169 : 0.047;
  const angle = mode === 'hang' ? 0.1 * cos(i) : i === 7 ? -0.093 : i === 39 ? 0.444 : 0.221 * sin(5 * i);
  const pants = [0x2e3039, 0x1a344e, 0x5d584d, 0x394466, 0x30302b][i % 5];
  const hip = standing ? 0.875 * k : 0.445 + 0.064 * k;
  // Reading tips the chin toward the chest, sleep tips it away.
  // Keep head placement local to the torso so the hat and jaw travel together.
  const headZ = mode === 'read' ? .076 : mode === 'asleep' ? .05 : .069;
  // Head matrices follow the same pivot as the coat and carried objects.
  const wave = (m, t) =>
    m.makeRotationZ((standing ? 0.026 : 0.014) * sin(t * 3.74 + 2.131 * i) + 0.009 * cos(7 * t + i));
  group(
    standing ? 0.411 : 1.061,
    hip,
    -d,
    -half + angle,
    () => {
      // Long trousers break slightly over the laces. The seated knee is
      // brought forward, with the calf turned back under the seat.
      for (let s of [-1, 1]) {
        const spread = i === 6 ? 0.232 : i === 3 ? 0.068 : 0.116;
        const knee = [s * spread, standing ? -0.369 : 0.005, standing ? 0.054 : 0.383];
        const foot = [s * (spread + 0.026), -hip / k + 0.096, standing ? 0.101 * s : 0.344 + 0.047 * s];
        const thigh = loft(
          'riderThigh',
          [
            [0, 0.52],
            [0.25, 0.51],
            [.55, .455],
            [.66, .47],
            [.78, .423],
            [.83, .445],
            [0.95, 0.4],
            [1, 0.36],
          ].map(([y, r]) => [y - 0.5, r]),
          12,
        );
        const calf = loft(
          'riderCalf',
          [
            [0, 0.51],
            [0.21, 0.54],
            [0.67, 0.44],
            [.79, .411],
            [.83, .47],
            [.91, .427],
            [0.94, 0.46],
            [1, 0.43],
            [1, 0],
          ].map(([y, r]) => [y - 0.5, r]),
          12,
        );
        line(0.089 * s, 0.051, 0, ...knee, 0.094, pants, thigh, 'riderWool');
        ball(...knee, 0.155, 0.16, 0.156, pants, 'riderWool');
        line(...knee, ...foot, 0.077, pants, calf, 'riderWool');
        const c = i === 31 ? 0xf38235 : i === 1 ? cream : i === 7 ? red : 0x362727;
        ball(foot[0], -hip / k + 0.063, foot[2] + 0.047, 0.119, 0.129, 0.251, c);
        const sole = loft(
          'commuterSole',
          [
            [0, 0],
            [0, 0.056, 0.117],
            [0.005, 0.061, 0.122],
            [0.021, 0.061, 0.123],
            [0.026, 0.057, 0.12],
            [0.026, 0],
          ],
          16,
        );
        add(sole, foot[0], -hip / k, foot[2] + 0.051, 1, 1, 1, ink);
      }
      ball(0, 0.038, 0, 0.359, 0.163, 0.225, pants);
      const spine = basis();
      animateParts(
        0,
        0,
        0,
        wave,
        () =>
          group(
            0,
            0,
            0,
            0,
            () => {
              const width = 1 + .081 * cos(i);
              add('overcoat', 0, 0, 0, width, 1, 1, coat, 'riderWool');
              add('riderCollar', 0, 0, .012, 1, 1, 1, item === 'Flowers' ? 0xae7132 : tint, 'riderRib');
              add('riderNeck', 0, 0, 0, 1, 1, 1, skin);
              const book = openBook(item);
              const y = standing ? .282 : mode === 'read' ? .261 : i === 7 ? .331 : .195;
              for (let s of [-1, 1]) {
                const flap = coat === black ? 0x24222a : coat;
                add('riderLapel' + s, 0, 0, 0, 1, 1, 1, flap, 'riderWool');
                line(.075 * s * width, .19, .097, .144 * s * width, .16, .059, .008, flap, 'pole', 'riderWool');
                // Elbow and wrist angles depend on what is being carried.
                const reach = mode === 'hang' && s === 1;
                const chinRest = i === 1 && s === 1;
                const elbow = reach ? [0.216, 0.703, 0.13] : [s * 0.226, 0.242, 0.069];
                const Y = standing ? 0.319 : i === 1 ? 0.171 : mode === 'read' ? 0.272 : i === 7 ? 0.338 : 0.216;
                const hand = reach
                  ? [0.126, 1.782 / k - 0.875, -0.159]
                  : mode === 'asleep'
                    ? [-s * 0.113, 0.352, 0.138]
                    : chinRest
                      ? [.066, .642, headZ + .059]
                      : [s * 0.137, Y - 0.034, 0.303];
                // Follow the outer edges of the tilted covers. Standing
                // passengers also use this grip when holding the rail.
                if (!reach && book) {
                  hand[0] = .162 * s;
                  hand[1] = y - .027;
                  hand[2] = .364;
                }
                const shoulder = [s * .175, .5, -.007];
                line(...shoulder, ...elbow, .085, coat, 'riderSleeve', 'riderWool');
                ball(...elbow, 0.125, 0.13, 0.134, coat, 'riderWool');
                const cuff = mode === 'asleep' || book ? .067 : .074;
                line(...elbow, ...hand, cuff, coat, 'riderForearm', 'riderWool');
                line(...elbow, ...hand, cuff * .87, tint, 'riderWrist', 'riderRib');
                const [hx, hy, hz] = hand;
                const wrist = chinRest ? [hx + .021, hy - .062, hz - .007] : [hx + s * .023, hy + .012, hz - .049];
                line(...wrist, hx - s * .027, hy, hz + .039, .043, skin, 'riderPalm');
                line(hx - s * .01, hy + .019, hz + .007, hx - s * .049, hy + .025, hz + .047, .013, skin, 'riderFinger');
                ball(hx - s * .049, hy + .025, hz + .047, .022, .02, .021, skin);
                for (let finger = -1; finger <= 2; finger++) {
                  line(
                    hx - .023 * s,
                    hy + finger * .014 - .008,
                    hz + .036,
                    hx - (.063 - .006 * Math.abs(finger)) * s,
                    hy + finger * .015 - .015 + .002 * finger,
                    hz + .047 - .004 * Math.abs(finger),
                    .0092, skin, 'riderFinger',
                  );
                }
                if (reach) {
                  // Leather keeper from hand to the nearest strap rail.
                  line(...hand, 0.104, 1.942 / k - 0.875, -0.151, 0.016, 0xb3884a);
                }
                if (i === 9) line(s * 0.181, 0.484, 0.055, s * 0.228, 0.296, 0.11, 0.034, 0xe0dd94);
                if (i === 19 && s < 0) ring(hand[0], hand[1], hand[2], 0.035, 0.009, gold, half);
              }
              for (let j = 0; j < 4; j++)
                ball(.017, .107 + j * .075, .112 - j * .002, .018, .018, .015, i % 4 ? ink : gold);
              if ([8, 11, 16, 26, 30, 34, 39, 40].includes(i)) {
                ring(0, 0.583, 0.023, 0.099, 0.029, tint, half);
                box(0.076, 0.443, 0.152, 0.081, 0.31, 0.051, tint, 'white', 0.162, 0, 0.219);
                for (let j = -3; j < 4; j++)
                  line(0.106 + j * 0.009, 0.296, 0.151, 0.108 + j * 0.009, 0.248, 0.16, 0.0026, tint);
              }
              if (i === 26) box(0, 0.599, 0.126, 0.037, 0.031, 0.012, cream);
              if (i === 14) for (let j = 0; j < 6; j++) box(0, 0.154 + j * 0.059, 0.148, 0.212, 0.021, 0.009, navy);
              parcel(item, y, tint, i);
              group(
                0,
                .755,
                headZ,
                i === 39 ? 0.21 : 0.18 * sin(i * 2.631),
                () => {
                  const head = basis();
                  head.multiply(
                    new T.Matrix4().makeScale(
                      0.001 * (1 + 0.047 * sin(i * 3.216)),
                      0.001 * (1 + 0.049 * cos(i)),
                      0.001,
                    ),
                  );
                  faces.push({ i, id, spine, wave, head: spine.clone().invert().multiply(head) });
                  if (i === 17) {
                    ring(0, 0.037, 0.013, 0.106, 0.012, ink);
                    for (let s of [-1, 1]) ball(s * 0.092, 0, 0.001, 0.048, 0.107, 0.074, black);
                  }
                  if ([0, 2, 6, 10, 14, 21, 22, 25, 34, 35, 39].includes(i)) {
                    const hat = [ink, navy, 0x666249, 0x893928, 0x383831][i % 5];
                    ball(0, 0.091, -0.012, 0.224, 0.115, 0.244, hat);
                    ball(0, 0.073, 0.089, 0.206, 0.021, 0.163, hat);
                    ring(0, 0.079, 0.003, 0.102, 0.012, hat, half);
                  }
                  if (item === 'Fern' || item === 'Flowers') {
                    const fur = item === 'Flowers' ? 0xb88e69 : tint;
                    add('trapperCrown', 0, 0, -.018, 1, 1, 1, fur, 'riderFur');
                    add('trapperBand', 0, 0, -.018, 1.08, 1.07, 1.02, fur, 'riderFur', -.12);
                    for (const s of [-1, 1]) add('earFlap', .096 * s, 0, .006, 1.06, 1, 1.17, fur, 'riderFur', 0, 0, s * .09);
                  }
                  if (i === 39)
                    for (const s of [-1, 1])
                      add('ball', s * .019, -.055, .077, .045, .013, .013, 0x837567, 'white', 0, 0, -s * .236);
                  if ([3, 5, 8, 11, 16, 27, 37].includes(i))
                    for (let s of [-1, 1]) ring(s * .079, -.055, -.001, .012, .0025, gold);
                },
                1,
                mode === 'asleep' ? -0.21 : mode === 'read' ? 0.197 : 0.037,
                i === 1 ? 0.162 : i === 21 ? -0.189 : 0.064 * cos(i),
              );
            },
            1,
            pitch,
            i === 40 ? 0.092 : i === 21 ? -0.12 : 0,
          ),
        125,
      );
    },
    k,
  );
}
export function riders(car) {
  if (!car) {
    printRun();
    tailoring();
  }
  const distances = [2.891, 3.591, 4.922, 7.971, 8.641, 10.147, 13.157, 15.092];
  for (let j = 0; j < 8; j++) {
    const index = 8 * car + j;
    seats.push(capture(() => {
      person(index, distances[j]);
      if (index === 21) person(40, 10.643);
    }));
  }
}
// Make one draw per service, stable through the pass and when revisiting
// a recorded time. Keep the two Kleins together. A negative red channel
// marks an absent passenger, since even black is a valid book-cover index.
function manifest(service) {
  const rand = variation(Math.imul(0x9e3779b1, service + 1));
  const aboard = new Set();
  for (let base = 0; base < seats.length; base += 8) {
    const choices = Array.from({ length: 8 }, (_, i) => base + i);
    const count = Math.floor(rand(4, 8));
    for (let j = 0; j < count; j++)
      aboard.add(choices.splice(Math.floor(rand(0, choices.length)), 1)[0]);
  }
  for (const [seat, parts] of seats.entries()) {
    const occupied = aboard.has(seat);
    for (const { mesh, i, rgb } of parts) {
      mesh.instanceColor.setX(i, occupied ? rgb[0] : -1);
      mesh.instanceColor.needsUpdate = true;
    }
  }
  return aboard;
}
// Studio has no pedestrians or service visibility culling. Reuse the
// portrait geometry and the very same pivot matrices for its seated riders.
export function previewFaces(create) {
  const portraits = new Map(),
    rotation = new T.Matrix4();
  const meshes = faces.map(({ id }) => {
    if (!portraits.has(id)) portraits.set(id, create(id, new T.Group()));
    const mesh = portraits.get(id).clone();
    mesh.matrixAutoUpdate = false;
    scene.add(mesh);
    return mesh;
  });
  return (t, offset) =>
    faces.forEach(({ spine, wave, head }, index) => {
      const mesh = meshes[index];
      mesh.matrix.copy(spine).multiply(wave(rotation, t)).multiply(head);
      mesh.matrix.elements[14] += offset;
      mesh.matrixWorldNeedsUpdate = true;
    });
}
export function riderFaces(neighbors) {
  const objects = faces.map(({ id, i }) => {
    const original = neighbors.find((n) => n.id === id).head.children[0];
    const head = new T.Mesh(original.geometry, original.material);
    head.name = 'Express · ' + profiles[i][5];
    head.visible = false;
    head.matrixAutoUpdate = false;
    scene.add(head);
    return head;
  });
  const rotation = new T.Matrix4();
  let lastService, aboard;
  return (t) => {
    const service = Math.floor((t + 15) / 60);
    if (service !== lastService) {
      aboard = manifest(service);
      lastService = service;
    }
    const nose = express(t),
      p = eye.position,
      active = p.y < -0.25 && nose > -38 && nose < 124;
    for (let j = 0; j < faces.length; j++) {
      const { i, spine, wave, head } = faces[j],
        o = objects[j];
      const z = spine.elements[14] + nose;
      o.visible = active && aboard.has(i === 40 ? 21 : i) && Math.abs(p.z - z) < 12.97;
      if (!o.visible) continue;
      const m = o.matrix;
      m.copy(spine).multiply(wave(rotation, t)).multiply(head);
      if (i === 7) m.multiply(rotation.makeScale(1.175, 1.123, 1.145));
      if (i === 39) m.multiply(rotation.makeRotationY(-0.611 * Math.exp(-0.111 * z * z)));
      m.elements[14] += nose;
      o.matrixWorldNeedsUpdate = true;
    }
  };
}
