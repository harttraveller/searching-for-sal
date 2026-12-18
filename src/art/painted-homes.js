// Pictures that belong to one household each: what a relation painted,
// what a tenant made in an evening class, what was bought from a painter in
// the park, what was commissioned and is not liked.
import { painting, band, shape, orb, ridge, css, mix } from './painter.js';
import { noise, rng, tau, sin, cos, min, max, PI, clamp, lerp } from './kit.js';
import { hand } from '../handwriting.js';

// A tiled roof of a Korean house, curving up at the eaves.
function hanok(s, x, y, w, roof, wall) {
  shape(s, [x + w * 0.12, y, x + w * 0.88, y, x + w * 0.86, y + w * 0.32, x + w * 0.14, y + w * 0.32], wall);
  for (let i = 0; i < 3; i++) {
    s.fillStyle = css('#5b4632');
    s.fillRect(x + w * (0.22 + i * 0.22), y + w * 0.06, w * 0.12, w * 0.2);
  }
  s.fillStyle = css(roof);
  s.beginPath();
  s.moveTo(x - w * 0.06, y - w * 0.02);
  s.quadraticCurveTo(x + w * 0.2, y + w * 0.04, x + w * 0.5, y + w * 0.03);
  s.quadraticCurveTo(x + w * 0.8, y + w * 0.04, x + w * 1.06, y - w * 0.02);
  s.lineTo(x + w * 0.86, y - w * 0.2);
  s.quadraticCurveTo(x + w * 0.5, y - w * 0.26, x + w * 0.14, y - w * 0.2);
  s.closePath();
  s.fill();
  s.strokeStyle = css(mix(roof, '#ffffff', 0.35));
  s.lineWidth = w * 0.015;
  s.beginPath();
  s.moveTo(x + w * 0.14, y - w * 0.2);
  s.quadraticCurveTo(x + w * 0.5, y - w * 0.26, x + w * 0.86, y - w * 0.2);
  s.stroke();
}
function tree(s, x, y, h, trunk, leaves, r, fruit) {
  s.strokeStyle = css(trunk);
  s.lineWidth = h * 0.06;
  s.lineCap = 'round';
  s.beginPath();
  s.moveTo(x, y);
  s.quadraticCurveTo(x + h * 0.05, y - h * 0.4, x - h * 0.04, y - h * 0.7);
  s.moveTo(x + h * 0.01, y - h * 0.4);
  s.lineTo(x + h * 0.25, y - h * 0.75);
  s.stroke();
  for (let i = 0; i < 9; i++) orb(s, x + (r() - 0.45) * h * 0.7, y - h * (0.6 + r() * 0.4), h * (0.14 + r() * 0.1), h * 0.12, leaves, { dark: 0.7 });
  if (fruit) for (let i = 0; i < 14; i++) orb(s, x + (r() - 0.45) * h * 0.65, y - h * (0.55 + r() * 0.42), h * 0.025, h * 0.025, fruit, { dark: 0.6, glow: 0.4 });
}

// Mrs Park's village outside Daegu, in gouache, by her husband's elder
// brother, who painted on Sundays and gave one to each of the family the
// year they left. Persimmons, a stone wall, the hills going blue.
painting('park-village', {
  manner: 'gouache',
  w: 1000,
  h: 800,
  px: 210000,
  by: 'Park Dong-su',
  year: 1979,
  ground: '#efe4cc',
  palette: ['#2f4a63', '#7d9ab0', '#5f7a4a', '#c46a2a', '#e8a33a', '#4b3a2c', '#efe4cc', '#8a8f86'],
  snap: 0.75,
  focus: [520, 470, 330],
  flow: (x, y) => (y < 260 ? 0.05 : undefined),
  scene(s, w, h, r) {
    band(s, 0, 0, w, 360, ['#a7bfd2', '#dfe2d6']);
    ridge(s, 230, 420, w, '#7d93ab', r, { rough: 0.02, waves: 2.5, seed: 3 });
    ridge(s, 290, 460, w, '#5f7a6a', r, { rough: 0.018, waves: 3.5, seed: 8 });
    ridge(s, 360, 520, w, '#7d8a4c', r, { rough: 0.012, waves: 5, seed: 11 });
    // Rice fields after harvest, gold and stubble.
    band(s, 0, 470, w, 120, ['#c9a75a', '#a7883e']);
    for (let i = 0; i < 8; i++) {
      s.strokeStyle = css('#7c6430', 0.6);
      s.lineWidth = 3;
      s.beginPath();
      s.moveTo(0, 480 + i * 14);
      s.lineTo(w, 470 + i * 16);
      s.stroke();
    }
    // The yard: packed earth, a stone wall.
    band(s, 0, 580, w, h - 580, ['#b89a74', '#8f7558']);
    for (let x = -20; x < w; x += 38) orb(s, x + r() * 10, 640 + r() * 8, 22 + r() * 6, 15, mix('#9a9a8e', '#6f6d64', r()), { dark: 0.6 });
    hanok(s, 120, 520, 330, '#4e4f52', '#e9dfc9');
    hanok(s, 560, 470, 230, '#55565a', '#e2d6bd');
    tree(s, 820, 690, 420, '#4b3a2c', '#a8733a', r, '#e0661f');
    // Earthenware jars by the wall.
    for (let i = 0; i < 4; i++) orb(s, 470 + i * 52, 680 - (i % 2) * 6, 26 - i * 2, 30 - i * 2, '#5a3a24', { glow: 0.45 });
    // A woman with a bundle on her head, walking out.
    shape(s, [300, 760, 330, 680, 352, 680, 368, 760], '#e9e3d4');
    orb(s, 340, 668, 13, 15, '#c49a72');
    shape(s, [318, 652, 364, 652, 360, 638, 322, 638], '#b2463a');
  },
  sign: { text: 'Dong-su 1979', x: 60, y: 770, size: 26, colour: '#4b3a2c', who: 'park dong-su' },
});

// Seomun Market, the silk stalls, by the same hand: the stall where lot 53,
// the madder red, was bought.
painting('park-market', {
  manner: 'gouache',
  w: 800,
  h: 1000,
  px: 170000,
  by: 'Park Dong-su',
  year: 1980,
  ground: '#efe4cc',
  palette: ['#3d3a3a', '#a62f2b', '#e1b54a', '#3e6a8c', '#5c8a5a', '#efe4cc', '#7a5b3f', '#d2c3a8'],
  snap: 0.75,
  focus: [400, 560, 300],
  scene(s, w, h, r) {
    band(s, 0, 0, w, h, ['#6d6258', '#3c3530']);
    // The roof of the arcade, and light coming in at the top.
    band(s, 0, 0, w, 200, ['#d9cfb6', '#8b7d68']);
    for (let x = 0; x < w; x += 80) shape(s, [x, 200, x + 40, 0, x + 50, 0, x + 10, 200], '#5a4e44');
    // Bolts of silk stacked in a stall, end on: circles of colour.
    const colours = ['#a62f2b', '#e1b54a', '#3e6a8c', '#5c8a5a', '#d8cfc0', '#8c3a6a', '#c9602a', '#2f4a6a'];
    for (let row = 0; row < 7; row++)
      for (let i = 0; i < 6; i++) {
        const x = 90 + i * 66 + (row % 2) * 30,
          y = 300 + row * 58;
        orb(s, x, y, 30, 28, colours[(row * 3 + i * 5) % colours.length], { dark: 0.55, glow: 0.3 });
      }
    // A length of red let down over the counter.
    shape(s, [420, 360, 520, 350, 560, 820, 440, 840], '#a62f2b');
    shape(s, [480, 360, 520, 350, 560, 820, 520, 826], '#7a1f1c');
    // The counter and the stallholder behind it.
    shape(s, [40, 720, 760, 700, 770, 860, 30, 880], '#7a5b3f');
    orb(s, 640, 600, 40, 46, '#c49a72');
    shape(s, [580, 640, 700, 640, 730, 720, 560, 720], '#2f4a6a');
    // Two customers' backs, one in white.
    shape(s, [120, 1000, 140, 800, 230, 790, 260, 1000], '#e7e1d2');
    orb(s, 186, 772, 34, 38, '#2a2522');
    shape(s, [290, 1000, 300, 830, 380, 820, 400, 1000], '#4a5a6a');
    orb(s, 342, 800, 30, 34, '#332b26');
  },
  sign: { text: 'Daegu 1980  Dong-su', x: 40, y: 975, size: 24, colour: '#efe4cc', who: 'park dong-su' },
});

// Fern's own plate of the broadleaf plantain, the one she could show her
// old drawing teacher: watercolour over pencil on hot-pressed paper, the
// light run down the ribs of one leaf, and in the corner, where a thumb
// would go, the little picture: the view from the shoe.
painting('fern-plantain', {
  manner: 'water',
  w: 1000,
  h: 1300,
  px: 220000,
  by: 'Fern Dalton',
  year: 2024,
  ground: '#f7f3e8',
  palette: ['#2f5a2e', '#6f9a4a', '#b8c98a', '#8a6a3c', '#c9b29a', '#4a4036'],
  snap: 0.4,
  focus: [480, 640, 380],
  brushes: [0.03, 0.016, 0.008, 0.004],
  limits: [0, 0.04, 0.05, 0.06],
  edge: 0.05,
  line: 0.009,
  blooms: 3,
  skip: (x, y, c) => c[0] > 0.9 && c[1] > 0.9 && c[2] > 0.86,
  scene(s, w, h, r) {
    s.fillStyle = '#f7f3e8';
    s.fillRect(0, 0, w, h);
    const cx = 480,
      cy = 820;
    // The flower spikes standing up out of the rosette.
    for (const [a, l] of [
      [-1.75, 560],
      [-1.45, 640],
      [-1.2, 500],
    ]) {
      const x1 = cx + cos(a) * l,
        y1 = cy + sin(a) * l;
      s.strokeStyle = '#7c8a4a';
      s.lineWidth = 9;
      s.beginPath();
      s.moveTo(cx, cy);
      s.quadraticCurveTo(cx + cos(a) * l * 0.5 + 20, cy + sin(a) * l * 0.5, x1, y1);
      s.stroke();
      for (let t = 0.45; t < 1; t += 0.025) {
        const x = lerp(cx, x1, t) + 6 * sin(t * 40),
          y = lerp(cy, y1, t);
        orb(s, x, y, 9, 7, t > 0.85 ? '#c9b29a' : '#8a7a4a', { dark: 0.6 });
      }
    }
    // Seven leaves: broad ovals on short stalks, each ribbed lengthwise.
    const leaves = [
      [-2.6, 330, 120],
      [-0.4, 360, 130],
      [2.7, 300, 110],
      [0.6, 330, 120],
      [1.9, 280, 105],
      [-1.0, 230, 90],
      [-2.0, 240, 95],
    ];
    for (const [a, l, wd] of leaves) {
      s.save();
      s.translate(cx, cy);
      s.rotate(a);
      const gr = s.createLinearGradient(0, -wd, 0, wd);
      gr.addColorStop(0, '#9dbb6a');
      gr.addColorStop(0.5, '#4f7a38');
      gr.addColorStop(1, '#2e5229');
      s.fillStyle = gr;
      s.beginPath();
      s.moveTo(20, 0);
      s.bezierCurveTo(l * 0.4, -wd * 1.1, l * 1.05, -wd * 0.7, l, 0);
      s.bezierCurveTo(l * 1.05, wd * 0.7, l * 0.4, wd * 1.1, 20, 0);
      s.fill();
      s.strokeStyle = '#d8e2b8';
      s.lineWidth = 4;
      for (const k of [-0.55, -0.25, 0, 0.25, 0.55]) {
        s.beginPath();
        s.moveTo(30, 0);
        s.quadraticCurveTo(l * 0.5, k * wd * 1.3, l * 0.97, k * wd * 0.15);
        s.stroke();
      }
      s.restore();
    }
    // A little soil and a crack of pavement at the root.
    orb(s, cx, cy + 20, 60, 22, '#8a6a3c', { dark: 0.6 });
    // The corner picture: two big sneakers and the plant between them.
    s.fillStyle = '#f7f3e8';
    s.fillRect(690, 1040, 250, 200);
    s.strokeStyle = '#6a6a6a';
    s.lineWidth = 3;
    s.strokeRect(690, 1040, 250, 200);
    orb(s, 760, 1150, 50, 26, '#e0ddd5', { dark: 0.7, rot: -0.3 });
    orb(s, 870, 1140, 50, 26, '#e0ddd5', { dark: 0.7, rot: 0.3 });
    orb(s, 815, 1190, 26, 14, '#4f7a38');
  },
  after(g, w, h) {
    g.save();
    g.font = hand('fern', 30, 'pencil');
    g.fillStyle = 'rgba(70,66,60,0.75)';
    g.fillText('Plantago major L.', 80, 1225);
    g.font = hand('fern', 22, 'pencil');
    g.fillText('broadleaf plantain · tree pit, Hudson & Grove · x 3/4', 80, 1262);
    g.fillText('pl. 17', 860, 70);
    g.restore();
  },
});

// Theo's study of the underside of a green crab, ink and wash on a page
// cut from the field notebook: the apron, the eight walking legs, the
// claws folded in, and his counts in the margin.
painting('theo-crab', {
  manner: 'ink',
  w: 1000,
  h: 1300,
  px: 190000,
  by: 'Theo',
  ground: '#f1ead8',
  focus: [500, 560, 360],
  brushes: [0.035, 0.018, 0.009, 0.0045],
  limits: [0, 0.03, 0.04, 0.05],
  edge: 0.05,
  line: 0.0085,
  wash: '#5d6a5a',
  scene(s, w, h, r) {
    s.fillStyle = '#f1ead8';
    s.fillRect(0, 0, w, h);
    const cx = 500,
      cy = 560;
    // Legs first, so the body overlaps them: three joints each, tapering.
    for (const side of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const a = side > 0 ? -0.5 + i * 0.36 : PI + 0.5 - i * 0.36;
        let x = cx + cos(a) * 170,
          y = cy + sin(a) * 120;
        let ang = a;
        for (let j = 0; j < 3; j++) {
          const L = 120 - j * 18,
            nx = x + cos(ang) * L,
            ny = y + sin(ang) * L;
          s.strokeStyle = j === 2 ? '#c9b98a' : '#e2dcc0';
          s.lineWidth = 34 - j * 9;
          s.lineCap = 'round';
          s.beginPath();
          s.moveTo(x, y);
          s.lineTo(nx, ny);
          s.stroke();
          s.strokeStyle = '#8a8a6a';
          s.lineWidth = 4;
          s.beginPath();
          s.moveTo(x + 6, y + 8);
          s.lineTo(nx + 6, ny + 8);
          s.stroke();
          orb(s, nx, ny, 9 - j * 2, 9 - j * 2, '#6a6a52');
          x = nx;
          y = ny;
          ang += side * 0.45;
        }
      }
    // Claws folded in against the front.
    for (const side of [-1, 1]) {
      orb(s, cx + side * 150, cy - 170, 70, 42, '#d8d2ae', { rot: side * 0.5, dark: 0.62 });
      orb(s, cx + side * 230, cy - 220, 80, 46, '#e0d8b6', { rot: side * 0.8, dark: 0.62 });
      shape(s, [cx + side * 270, cy - 250, cx + side * 330, cy - 262, cx + side * 300, cy - 230], '#5a5040');
    }
    // The shell from below: pale, the plates of the sternum, the apron.
    orb(s, cx, cy, 200, 150, '#ece6cc', { dark: 0.7, glow: 0.3 });
    shape(s, [cx - 60, cy - 60, cx + 60, cy - 60, cx + 46, cy + 130, cx - 46, cy + 130], '#c7c39f');
    s.strokeStyle = '#5c5f4a';
    s.lineWidth = 4;
    for (let i = 0; i < 5; i++) {
      s.beginPath();
      s.moveTo(cx - 58 + i * 3, cy - 30 + i * 32);
      s.lineTo(cx + 58 - i * 3, cy - 30 + i * 32);
      s.stroke();
    }
    for (const side of [-1, 1])
      for (let i = 0; i < 4; i++) {
        s.beginPath();
        s.moveTo(cx + side * 62, cy - 20 + i * 30);
        s.quadraticCurveTo(cx + side * 130, cy - 10 + i * 24, cx + side * 175, cy - 30 + i * 34);
        s.stroke();
      }
  },
  after(g, w, h) {
    g.save();
    g.font = hand('theo', 28, 'pen');
    g.fillStyle = 'rgba(40,36,32,0.82)';
    g.fillText('Carcinus maenas — female, carapace 52 mm', 70, 1060);
    g.fillText('Orchard Bch rocks, pool 3, Aug 14. 11 in pool.', 70, 1104);
    g.fillText('apron 7 segs (fused 3-5?) — ask at Aquarium', 70, 1148);
    g.font = hand('theo', 22, 'pen');
    g.fillText('x 1.5', 880, 980);
    g.restore();
  },
});

// The aunts' wedding present: Ari and Luis, painted from a photograph by a
// man in Bay Ridge who does weddings and first communions. Both of them
// look like somebody else. It hangs where it has to.
painting('aunts-portrait', {
  manner: 'oil',
  w: 900,
  h: 1150,
  px: 190000,
  by: 'C. Mancuso Studio',
  year: 2024,
  ground: '#3a3a44',
  palette: ['#2b2d3a', '#f0c6a6', '#c9846a', '#3a2a22', '#f4f0ea', '#6a7a9a', '#d9a03a'],
  snap: 0.75,
  brushes: [0.04, 0.02, 0.01, 0.005],
  focus: [450, 450, 260],
  calm: 0.004,
  scene(s, w, h, r) {
    // The studio backdrop every one of his portraits has: blue clouds.
    band(s, 0, 0, w, h, ['#5b6a8a', '#3e4a66', '#2b2d3a']);
    for (let i = 0; i < 6; i++) orb(s, r() * w, r() * 500, 160, 90, '#8a98b4', { dark: 0.8 });
    // Two figures, too even, shoulders touching.
    const heads = [
      [330, 420, '#f0c6a6', '#3a2a22'],
      [580, 380, '#e8b896', '#1f1a18'],
    ];
    shape(s, [130, h, 170, 640, 330, 560, 470, 620, 500, h], '#f4f0ea'); // her dress
    shape(s, [420, h, 450, 600, 580, 520, 740, 590, 790, h], '#23252e'); // his suit
    shape(s, [560, 540, 600, 540, 610, 700, 550, 700], '#f4f0ea'); // shirt
    shape(s, [572, 560, 590, 560, 600, 660, 562, 660], '#a62f2b'); // tie
    for (const [x, y, skin, hair] of heads) {
      orb(s, x, y - 60, 104, 120, hair, { dark: 0.6 });
      orb(s, x, y, 84, 104, skin, { light: [0, -0.3], dark: 0.8, glow: 0.3 });
      // The same pink cheek he gives everybody.
      orb(s, x - 40, y + 26, 24, 16, '#e08a7a', { dark: 1, glow: 0.2 });
      orb(s, x + 40, y + 26, 24, 16, '#e08a7a', { dark: 1, glow: 0.2 });
      for (const e of [-1, 1]) {
        orb(s, x + e * 32, y - 8, 15, 8, '#f8f4ee', { dark: 0.9 });
        orb(s, x + e * 32, y - 8, 7, 7, '#2a2a30', { glow: 0.5 });
        s.strokeStyle = '#2a2420';
        s.lineWidth = 5;
        s.beginPath();
        s.moveTo(x + e * 32 - 18, y - 28);
        s.quadraticCurveTo(x + e * 32, y - 36, x + e * 32 + 18, y - 28);
        s.stroke();
      }
      shape(s, [x - 6, y - 4, x + 6, y - 4, x + 12, y + 40, x - 12, y + 40], mix(skin, '#c9846a', 0.4));
      shape(s, [x - 30, y + 62, x + 30, y + 62, x + 22, y + 72, x - 22, y + 72], '#b4564a');
    }
    // Her bouquet, held exactly in the middle.
    for (let i = 0; i < 9; i++) orb(s, 430 + (i % 3) * 30 - 30, 820 + floorDiv(i, 3) * 26, 22, 20, i % 2 ? '#f4f0ea' : '#e8c8c0');
  },
  sign: { text: 'C. Mancuso', x: 680, y: 1120, size: 28, colour: '#d9a03a', who: 'mancuso' },
});
function floorDiv(a, b) {
  return Math.floor(a / b);
}

// The chess tables in Washington Square in October, bought for forty
// dollars from the man who paints there on weekends. Gita says one of the
// players is Al; Gia says it is anybody in a hat.
painting('square-chess', {
  manner: 'oil',
  w: 1000,
  h: 800,
  px: 200000,
  by: 'M. Ostrowski',
  year: 2016,
  ground: '#7a5a3a',
  palette: ['#2e3a2e', '#c98a3a', '#e9c46a', '#8a3a2a', '#e6e0d0', '#4a5a6a', '#6a7a4a', '#2a2420'],
  snap: 0.6,
  focus: [480, 520, 260],
  scene(s, w, h, r) {
    band(s, 0, 0, w, 420, ['#d6c9a8', '#b7a983']);
    // The arch, far off and pale.
    shape(s, [380, 420, 380, 150, 620, 150, 620, 420, 580, 420, 580, 230, 420, 230, 420, 420], '#e3dccb');
    // Trees in October.
    for (let i = 0; i < 14; i++) orb(s, r() * w, 80 + r() * 250, 70 + r() * 60, 60 + r() * 40, mix('#c98a3a', '#e9c46a', r()), { dark: 0.6 });
    for (let x = 60; x < w; x += 160 + r() * 80) {
      s.fillStyle = '#2a2420';
      s.fillRect(x, 200, 14, 260);
    }
    // Paving, leaves on it.
    band(s, 0, 420, w, h - 420, ['#a0978a', '#6c665e']);
    for (let i = 0; i < 70; i++) orb(s, r() * w, 450 + r() * 350, 7, 4, mix('#c98a3a', '#8a3a2a', r()), { dark: 0.7 });
    // The stone tables, the boards, two players hunched.
    for (const [x, y, k] of [
      [300, 560, 1],
      [700, 590, 1.1],
    ]) {
      shape(s, [x - 120 * k, y, x + 120 * k, y, x + 100 * k, y + 30 * k, x - 100 * k, y + 30 * k], '#d9d2c2');
      s.fillStyle = '#5a5248';
      s.fillRect(x - 20 * k, y + 30 * k, 40 * k, 120 * k);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) shape(s, [x - 50 * k + i * 25 * k, y + 4 * k, x - 25 * k + i * 25 * k, y + 4 * k, x - 25 * k + i * 25 * k, y + 10 * k, x - 50 * k + i * 25 * k, y + 10 * k], '#2a2420');
      for (const side of [-1, 1]) {
        const px = x + side * 150 * k;
        shape(s, [px - 50 * k, y + 160 * k, px - 60 * k, y - 40 * k, px + 50 * k, y - 50 * k, px + 40 * k, y + 160 * k], side < 0 ? '#4a5a6a' : '#8a3a2a');
        orb(s, px - side * 10 * k, y - 80 * k, 34 * k, 38 * k, '#c4906a', { light: [side * -0.4, -0.4] });
        shape(s, [px - 44 * k, y - 106 * k, px + 30 * k, y - 112 * k, px + 24 * k, y - 128 * k, px - 36 * k, y - 126 * k], '#2a2420');
      }
    }
  },
  sign: { text: 'Ostrowski 16', x: 790, y: 770, size: 28, colour: '#e6e0d0', who: 'ostrowski' },
});

// Dario's sketch from the back of the house on West 45th, the night he
// lit his first show: oil on a scrap of board, the stage a box of light,
// the rows of heads black against it, one aisle lamp.
painting('dario-stage', {
  manner: 'oil',
  w: 1000,
  h: 760,
  px: 190000,
  by: 'Dario',
  year: 2025,
  ground: '#2a2224',
  palette: ['#151216', '#2c3a78', '#d9a84a', '#f4e6c0', '#8a2a2a', '#4a3a4a', '#6aa0d0'],
  snap: 0.6,
  focus: [520, 300, 260],
  scene(s, w, h, r) {
    s.fillStyle = '#161216';
    s.fillRect(0, 0, w, h);
    // Proscenium and the red curtain half up.
    shape(s, [200, 120, 820, 120, 820, 470, 200, 470], '#1d2a5a');
    const pool = s.createRadialGradient(560, 380, 10, 560, 360, 300);
    pool.addColorStop(0, '#f6e7c4');
    pool.addColorStop(0.35, '#d0a04a');
    pool.addColorStop(1, 'rgba(40,50,110,0)');
    s.fillStyle = pool;
    s.fillRect(200, 120, 620, 350);
    shape(s, [200, 120, 820, 120, 820, 170, 200, 170], '#8a2a2a');
    shape(s, [200, 120, 250, 120, 240, 470, 200, 470], '#7a2424');
    shape(s, [820, 120, 770, 120, 780, 470, 820, 470], '#7a2424');
    // Two dancers in the light, one white, one pink, a blue shadow between.
    shape(s, [520, 440, 540, 330, 560, 330, 575, 440], '#f8f2e8');
    orb(s, 548, 318, 12, 14, '#e0b89a');
    shape(s, [600, 440, 612, 340, 630, 340, 650, 440], '#e8a0a8');
    orb(s, 622, 328, 12, 14, '#d6a88a');
    shape(s, [575, 440, 700, 452, 690, 460, 560, 450], '#3a4a8a');
    // The stage floor's edge.
    shape(s, [180, 470, 840, 470, 900, 500, 120, 500], '#3a2a24');
    // Rows of heads, black, catching a little light on the tops.
    for (let row = 0; row < 6; row++) {
      const y = 540 + row * 44,
        k = 1 + row * 0.18;
      for (let x = -20 + (row % 2) * 30; x < w + 40; x += 62 * k) orb(s, x, y, 26 * k, 30 * k, '#120f12', { light: [0, -1], glow: 0.08, dark: 1 });
    }
    // An aisle lamp low on the right.
    orb(s, 930, 690, 10, 10, '#f4c66a', { glow: 0.8 });
  },
  sign: { text: 'D. 25', x: 40, y: 735, size: 26, colour: '#d9a84a', who: 'lights' },
});

// What Imani brought home from ten Tuesdays of painting at the Y on West
// 63rd: an abstract in acrylic, the colours of buttercream and food dye,
// laid on with a palette knife the way she ices a cake.
painting('imani-abstract', {
  manner: 'oil',
  w: 900,
  h: 1100,
  px: 170000,
  by: 'Imani',
  year: 2023,
  ground: '#f3ead8',
  palette: ['#f3ead8', '#e8a0b0', '#3a6aa0', '#f2c84a', '#7a2a4a', '#5aa08a'],
  snap: 0.85,
  thin: false,
  brushes: [0.06, 0.03, 0.015, 0.008],
  limits: [0, 0.04, 0.06, 0.08],
  calm: 0.03,
  arm: 0,
  scene(s, w, h, r) {
    s.fillStyle = '#f3ead8';
    s.fillRect(0, 0, w, h);
    // Three tiers of colour, as a cake is built, and the knife dragged through.
    const rows = [
      [120, '#e8a0b0'],
      [420, '#f2c84a'],
      [720, '#3a6aa0'],
    ];
    for (const [y, c] of rows) {
      shape(s, [60 + r() * 40, y, w - 60 - r() * 40, y + r() * 30, w - 80, y + 240, 80, y + 250], c);
      for (let i = 0; i < 5; i++) shape(s, [100 + r() * 600, y + r() * 200, 260 + r() * 600, y + r() * 200, 240 + r() * 600, y + 30 + r() * 200], i % 2 ? '#f3ead8' : '#7a2a4a', 0.8);
    }
    // Nine red dots across the top, like the cherries.
    for (let i = 0; i < 9; i++) orb(s, 140 + i * 78, 90, 18, 18, '#b4283a', { glow: 0.5 });
  },
  sign: { text: 'Imani 23', x: 690, y: 1070, size: 30, colour: '#7a2a4a', who: 'imani' },
});
