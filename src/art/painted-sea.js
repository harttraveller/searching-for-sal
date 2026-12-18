// Boats and water, for the people at 47 and 45 who work on them.
import { painting, band, shape, orb, css, mix } from './painter.js';
import { noise, rng, tau, sin, cos, min, max, PI, clamp } from './kit.js';
import { hand } from '../handwriting.js';

// Waves: rows of dark troughs and lit crests, smaller toward the horizon.
function sea(s, w, y0, y1, deep, light, foam, r, { rows = 26, chop = 1 } = {}) {
  band(s, 0, y0, w, y1 - y0, [mix(deep, light, 0.55), deep, mix(deep, '#000', 0.25)]);
  for (let i = 0; i < rows; i++) {
    const t = i / rows,
      y = y0 + (y1 - y0) * t * t,
      len = 18 + 140 * t * t,
      th = 1.5 + 12 * t * t * chop;
    for (let x = -len; x < w + len; x += len * (0.8 + r() * 0.9)) {
      s.fillStyle = css(mix(deep, '#000', 0.3), 0.55);
      s.beginPath();
      s.ellipse(x, y + th, len * 0.5, th * 0.7, 0, 0, tau);
      s.fill();
      s.fillStyle = css(r() < 0.25 ? foam : light, 0.6);
      s.beginPath();
      s.ellipse(x + len * 0.1, y, len * 0.32, th * 0.35, -0.04, 0, tau);
      s.fill();
    }
  }
}
function clouds(s, w, y0, y1, colour, shadow, r, n = 9) {
  for (let i = 0; i < n; i++) {
    const x = r() * w,
      y = y0 + r() * (y1 - y0),
      R = 40 + r() * 90;
    for (let k = 0; k < 5; k++) orb(s, x + (k - 2) * R * 0.55, y + sin(k * 1.7) * R * 0.18, R * (0.6 + r() * 0.4), R * 0.42, colour, { light: [-0.2, -0.8], dark: 0.82, glow: 0.3 });
    s.fillStyle = css(shadow, 0.35);
    s.beginPath();
    s.ellipse(x, y + R * 0.28, R * 1.6, R * 0.16, 0, 0, tau);
    s.fill();
  }
}

// A seascape from a church sale, oil on canvas board, painted over an
// older picture: a lighthouse on rocks, a sloop beating out, weather
// coming. Under the sky, where the paint has thinned, the earlier picture's
// steeple shows; in the bottom corner a flake has come away and the old
// signature is under it.
painting('otis-seascape', {
  manner: 'oil',
  w: 1000,
  h: 720,
  px: 200000,
  by: 'R. Tully',
  year: 1974,
  ground: '#6f6553',
  palette: ['#2c3d4a', '#5c7a80', '#d9d6c6', '#9aa7a0', '#6b5a48', '#c9b48a', '#1d2428'],
  snap: 0.65,
  focus: [700, 380, 260],
  flow: (x, y) => (y > 410 ? 0.04 : undefined),
  scene(s, w, h, r) {
    band(s, 0, 0, w, 420, ['#7b8c93', '#a9b2ad', '#d2cdb9']);
    clouds(s, w, 40, 260, '#d9d6cb', '#56636a', r, 8);
    sea(s, w, 400, h, '#3b5560', '#8aa4a3', '#eeeade', r, { rows: 22, chop: 1.2 });
    // The rocks and the lighthouse on the right.
    shape(s, [600, 470, 650, 420, 720, 400, 800, 395, 880, 420, 960, 450, 1000, 470, 1000, 560, 560, 560], '#3e3a33');
    shape(s, [640, 470, 700, 430, 760, 440, 700, 480], '#7a6c58');
    s.fillStyle = '#e8e3d4';
    shape(s, [770, 400, 812, 400, 806, 250, 776, 250], '#e8e3d4');
    shape(s, [789, 250, 812, 250, 806, 400, 795, 400], '#a9a596');
    s.fillStyle = '#2b2a28';
    s.fillRect(770, 226, 42, 26);
    shape(s, [766, 228, 816, 228, 791, 204], '#8c2f25');
    s.fillStyle = '#f2df9c';
    s.fillRect(776, 232, 30, 14);
    // Spray where the sea meets the rocks.
    for (let i = 0; i < 14; i++) orb(s, 600 + r() * 380, 455 + r() * 30, 18 + r() * 26, 10 + r() * 12, '#eeece2', { dark: 0.85 });
    // A sloop heeled over, going out.
    shape(s, [250, 452, 330, 452, 318, 466, 262, 466], '#2a2724');
    shape(s, [288, 450, 290, 330, 340, 448], '#efe9d8');
    shape(s, [284, 450, 282, 352, 246, 446], '#d8d0bc');
    s.strokeStyle = '#2a2724';
    s.lineWidth = 3;
    s.beginPath();
    s.moveTo(289, 452);
    s.lineTo(290, 326);
    s.stroke();
  },
  sign: { text: 'R. Tully 74', x: 60, y: 680, size: 26, colour: '#e3dccb', who: 'tully' },
  after(g, w, h) {
    // The steeple of the picture underneath, through the thinned sky.
    g.save();
    g.globalAlpha = 0.045;
    g.fillStyle = '#5a4630';
    g.beginPath();
    g.moveTo(430, 330);
    g.lineTo(452, 120);
    g.lineTo(474, 330);
    g.closePath();
    g.fill();
    g.fillRect(420, 330, 64, 90);
    g.restore();
    // A flake gone from the corner: the older paint, and its signature.
    g.save();
    g.beginPath();
    const n = noise(77);
    for (let i = 0; i <= 30; i++) {
      const a = (i / 30) * tau,
        R = 34 * (0.75 + 0.5 * n(cos(a) * 2 + 3, sin(a) * 2 + 3));
      g.lineTo(905 + cos(a) * R * 1.6, 670 + sin(a) * R * 0.8);
    }
    g.closePath();
    g.fillStyle = '#9a8a62';
    g.fill();
    g.clip();
    g.fillStyle = '#4a6a3a';
    g.fillRect(850, 640, 120, 14);
    g.font = hand('anders whitcomb', 15, 'pen');
    g.fillStyle = 'rgba(40,30,22,0.85)';
    g.fillText('A. Whitcomb 1951', 852, 684);
    g.restore();
    g.strokeStyle = 'rgba(50,40,30,0.5)';
    g.lineWidth = 1.2;
    g.stroke();
  },
});

// Otis's father's boat, painted by Otis from the snapshot his sister found:
// a small wooden cabin cruiser on a mooring, round ports, the name in gold
// left off because he could not get the letters small enough.
painting('otis-boat', {
  manner: 'oil',
  w: 1000,
  h: 760,
  px: 160000,
  by: 'Otis',
  year: 2025,
  ground: '#b8a07a',
  palette: ['#20445a', '#f1ead6', '#7c2e22', '#a77b44', '#5e8a8d', '#2a2622', '#d9c49a'],
  snap: 0.7,
  thin: true,
  focus: [480, 430, 300],
  flow: (x, y) => (y > 560 || y < 300 ? 0 : undefined),
  scene(s, w, h, r) {
    band(s, 0, 0, w, 360, ['#9fc0cc', '#d8e2da']);
    // Staten Island shore, low.
    shape(s, [0, 340, 160, 320, 320, 330, 520, 316, 760, 330, 1000, 322, 1000, 372, 0, 372], '#6f8466');
    for (let x = 30; x < w; x += 60 + r() * 50) orb(s, x, 330, 22 + r() * 16, 14, '#4f6a4e');
    band(s, 0, 360, w, h - 360, ['#7fa4ab', '#3f6b78', '#2a4c59']);
    for (let i = 0; i < 60; i++) {
      const y = 380 + r() * 360,
        x = r() * w;
      s.fillStyle = css('#cfe0de', 0.5);
      s.fillRect(x, y, 30 + r() * 60, 3);
    }
    // The hull: white topsides, red bottom paint at the waterline.
    shape(s, [200, 470, 780, 450, 840, 452, 800, 540, 260, 548], '#efe8d6');
    shape(s, [262, 540, 800, 532, 790, 556, 272, 566], '#7c2e22');
    shape(s, [200, 470, 840, 452, 836, 464, 206, 482], '#a77b44');
    // The cabin, mahogany, with round ports.
    shape(s, [330, 462, 640, 452, 628, 388, 360, 392], '#8a4d2a');
    shape(s, [350, 394, 636, 386, 640, 376, 344, 384], '#efe8d6');
    for (let i = 0; i < 4; i++) {
      orb(s, 400 + i * 62, 425, 15, 15, '#2b3436', { glow: 0.5 });
      s.strokeStyle = '#d1a650';
      s.lineWidth = 4;
      s.beginPath();
      s.arc(400 + i * 62, 425, 16, 0, tau);
      s.stroke();
    }
    // Windshield and a little mast.
    shape(s, [640, 452, 700, 450, 690, 412, 632, 418], '#9fb7bd');
    s.strokeStyle = '#2a2622';
    s.lineWidth = 5;
    s.beginPath();
    s.moveTo(520, 386);
    s.lineTo(522, 250);
    s.stroke();
    // Its reflection, broken up.
    for (let i = 0; i < 20; i++) {
      s.fillStyle = css(i % 3 ? '#e6e0cf' : '#7c2e22', 0.45);
      s.fillRect(270 + r() * 520, 570 + i * 8, 40 + r() * 120, 4);
    }
    // The mooring buoy.
    orb(s, 140, 520, 16, 14, '#d65a2a');
  },
  sign: { text: 'Otis 2025', x: 820, y: 720, size: 30, colour: '#f1ead6', who: 'otis' },
});

// The schooner Lou rigs for: a pierhead portrait from a painter on the
// Hoboken side, broadside on, every sail set, a flag at each masthead,
// flat water, the city low behind.
painting('lou-margaret', {
  manner: 'gouache',
  w: 1200,
  h: 760,
  px: 200000,
  by: 'H. Okonjo',
  year: 2009,
  ground: '#efe4cb',
  palette: ['#1f3550', '#f4ecd7', '#3d2d22', '#a3392c', '#6f8ea3', '#c9a35e', '#56704f'],
  snap: 0.75,
  flow: (x, y) => (y > 480 || y < 300 ? 0 : undefined),
  scene(s, w, h, r) {
    band(s, 0, 0, w, 470, ['#9bb7c9', '#cbd8d6', '#ece5cf']);
    // Lower Manhattan, flat and blue-grey, as these painters always do it.
    let x = 0;
    while (x < w) {
      const bw = 30 + r() * 60,
        bh = 30 + r() * (x > 700 && x < 900 ? 160 : 70);
      shape(s, [x, 470, x, 470 - bh, x + bw, 470 - bh, x + bw, 470], mix('#8797a6', '#5d6c7c', r()));
      x += bw + 2;
    }
    band(s, 0, 468, w, h - 468, ['#7c97a3', '#47677a', '#2f4a5d']);
    for (let i = 0; i < 90; i++) {
      s.fillStyle = css('#c9d8da', 0.55);
      s.fillRect(r() * w, 480 + r() * 280, 20 + r() * 50, 2.5);
    }
    // Hull: black topsides, a white sheer stripe, copper below.
    shape(s, [180, 520, 1010, 508, 1080, 500, 1030, 572, 260, 580], '#1e1c1b');
    shape(s, [190, 524, 1060, 506, 1058, 514, 196, 532], '#f2ead6');
    shape(s, [262, 576, 1028, 568, 1018, 590, 280, 596], '#a35a35');
    // Bowsprit.
    s.strokeStyle = '#3d2d22';
    s.lineWidth = 5;
    s.beginPath();
    s.moveTo(1060, 506);
    s.lineTo(1180, 478);
    s.stroke();
    // Two masts and their sails.
    const masts = [470, 760];
    for (const m of masts) {
      s.lineWidth = 7;
      s.beginPath();
      s.moveTo(m, 515);
      s.lineTo(m + 6, 90);
      s.stroke();
    }
    shape(s, [480, 500, 486, 140, 740, 470, 744, 500], '#f1e9d4');
    shape(s, [770, 500, 776, 110, 1000, 470, 1004, 500], '#ece2c9');
    shape(s, [486, 140, 600, 120, 740, 470], '#e4d8bd');
    shape(s, [776, 110, 880, 100, 1000, 470], '#dfd2b5');
    shape(s, [1052, 504, 1180, 482, 790, 130], '#efe6cf');
    shape(s, [470, 500, 260, 498, 466, 160], '#e9dfc6');
    // Pennants and the ensign.
    shape(s, [476, 90, 540, 100, 476, 108], '#a3392c');
    shape(s, [782, 86, 850, 92, 782, 104], '#a3392c');
    shape(s, [190, 470, 150, 462, 150, 498, 190, 504], '#1f3550');
    // Rigging lines.
    s.strokeStyle = '#3d2d22';
    s.lineWidth = 2.6;
    s.beginPath();
    for (const [a, b, c, d] of [
      [476, 92, 1180, 480],
      [782, 88, 1180, 480],
      [476, 92, 200, 520],
      [782, 88, 476, 96],
      [476, 120, 330, 520],
      [782, 120, 640, 512],
    ]) {
      s.moveTo(a, b);
      s.lineTo(c, d);
    }
    s.stroke();
  },
  sign: { text: 'H. Okonjo · Hoboken · 2009', x: 40, y: 735, size: 22, colour: '#f4ecd7', who: 'okonjo' },
  after(g, w, h) {
    // Pierhead painters letter the vessel's name under her, on the water.
    g.save();
    g.font = '600 30px Georgia, serif';
    g.fillStyle = 'rgba(244,236,215,0.88)';
    g.textAlign = 'center';
    g.fillText('MARGARET D.  ·  PIER 46, NORTH RIVER', w * 0.55, h - 66);
    g.restore();
  },
});
