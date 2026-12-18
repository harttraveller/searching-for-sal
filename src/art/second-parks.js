// The Parks' kitchen wall at 45/3 (docs/people/sun.md, joe.md): three of
// Sun's snapshots from the drawer of the old block on Forty-sixth Street in
// Sunset Park, printed at the drugstore and framed by Joe. The last picture
// of the house (Joe with a twin in each arm while the downstairs tenant does
// up his fly), the first graders at the gate in September, and Joe's
// favourite: the lady from the laundromat with the cart with the funny wheel.
import { photograph } from './painted-photo.js';
import { band, shape, orb, css, mix } from './painter.js';
import { hand } from '../handwriting.js';

// A standing figure: legs and arms as round-ended strokes, a torso with
// shoulders, a head on a neck. (x, y) the feet; soft focus does the rest.
function person(s, x, y, ht, coat, { legs = '#2e2e34', skin = '#c99a7a', hair = '#2a2420', lean = 0 } = {}) {
  const w = ht * 0.25,
    hip = y - ht * 0.47,
    sh = y - ht * 0.8;
  const limb = (pts, width, colour) => {
    s.strokeStyle = css(colour);
    s.lineWidth = width;
    s.lineCap = 'round';
    s.lineJoin = 'round';
    s.beginPath();
    pts.forEach(([px, py], i) => (i ? s.lineTo(px, py) : s.moveTo(px, py)));
    s.stroke();
  };
  limb([[x - w * 0.16, hip], [x - w * 0.18, y - ht * 0.22], [x - w * 0.2, y - ht * 0.03]], w * 0.26, legs);
  limb([[x + w * 0.16, hip], [x + w * 0.17, y - ht * 0.22], [x + w * 0.2, y - ht * 0.03]], w * 0.26, legs);
  limb([[x - w * 0.24, y - ht * 0.02], [x - w * 0.02, y - ht * 0.015]], w * 0.14, '#1c1a18');
  limb([[x + w * 0.24, y - ht * 0.02], [x + w * 0.42, y - ht * 0.015]], w * 0.14, '#1c1a18');
  s.fillStyle = css(coat);
  s.beginPath();
  s.moveTo(x - w * 0.36, hip + ht * 0.04);
  s.lineTo(x - w * 0.42 + lean * 0.5, sh + ht * 0.06);
  s.quadraticCurveTo(x - w * 0.44 + lean, sh, x - w * 0.14 + lean, sh - ht * 0.01);
  s.lineTo(x + w * 0.14 + lean, sh - ht * 0.01);
  s.quadraticCurveTo(x + w * 0.44 + lean, sh, x + w * 0.42 + lean * 0.5, sh + ht * 0.06);
  s.lineTo(x + w * 0.36, hip + ht * 0.04);
  s.closePath();
  s.fill();
  limb([[x - w * 0.4 + lean, sh + ht * 0.03], [x - w * 0.48 + lean * 0.6, y - ht * 0.6], [x - w * 0.44, y - ht * 0.46]], w * 0.2, coat);
  limb([[x + w * 0.4 + lean, sh + ht * 0.03], [x + w * 0.48 + lean * 0.6, y - ht * 0.6], [x + w * 0.44, y - ht * 0.46]], w * 0.2, coat);
  orb(s, x - w * 0.44, y - ht * 0.45, w * 0.09, w * 0.1, skin);
  orb(s, x + w * 0.44, y - ht * 0.45, w * 0.09, w * 0.1, skin);
  limb([[x + lean, sh], [x + lean, sh - ht * 0.04]], w * 0.16, skin);
  orb(s, x + lean, y - ht * 0.89, w * 0.25, w * 0.31, skin, { dark: 0.5 });
  orb(s, x + lean, y - ht * 0.94, w * 0.27, w * 0.19, hair, { dark: 0.6 });
}
function stoop(s, w, h) {
  // Brick row house front, a stoop of brownstone, a gate.
  band(s, 0, 0, w, h * 0.72, ['#8a4a36', '#7a3f2e']);
  for (let y = 10; y < h * 0.72; y += 14) {
    s.fillStyle = css('#5e2c20', 0.35);
    s.fillRect(0, y, w, 2);
  }
  shape(s, [w * 0.1, h * 0.06, w * 0.38, h * 0.06, w * 0.38, h * 0.4, w * 0.1, h * 0.4], '#2c3036');
  shape(s, [w * 0.12, h * 0.08, w * 0.36, h * 0.08, w * 0.36, h * 0.38, w * 0.12, h * 0.38], '#5d6a74');
  band(s, 0, h * 0.72, w, h * 0.28, ['#a39a8c', '#7d766c']);
}

const common = { film: 'faded', border: 0.05, foot: 0.12, grain: 0.5, soft: 0.25, mottle: 1 };
const caption = (who, text) => (g, w, h, r, [ix, iy, iw, ih]) => {
  g.fillStyle = '#4b4640';
  g.font = hand(who, w * 0.042, 'pen');
  g.fillText(text, ix + 4, iy + ih + w * 0.075);
};

photograph('second-park-fly', {
  ...common,
  w: 740,
  h: 1000,
  px: 105000,
  focus: [300, 420, 260, 300],
  scene(s, w, h, r) {
    stoop(s, w, h);
    // Joe on the bottom step, a twin in each arm, laughing.
    person(s, w * 0.42, h * 0.95, h * 0.62, '#d8d2c0', { legs: '#3a4256' });
    orb(s, w * 0.29, h * 0.5, 44, 40, '#f0e6d8', { dark: 0.4 });
    orb(s, w * 0.56, h * 0.49, 44, 40, '#e9d0d8', { dark: 0.4 });
    orb(s, w * 0.29, h * 0.45, 22, 24, '#e0b496');
    orb(s, w * 0.56, h * 0.44, 22, 24, '#e0b496');
    // The downstairs tenant, bent at his middle, housecoat and slippers.
    person(s, w * 0.7, h * 0.95, h * 0.5, '#8f6aa0', { legs: '#c9b8a8', skin: '#b98a6a', hair: '#cfcac0', lean: -30 });
  },
  after: caption('Sun Park', 'last one at 46th St. — Mr. Ochoa helping'),
});

photograph('second-park-gate', {
  ...common,
  w: 740,
  h: 1000,
  px: 105000,
  focus: [360, 560, 320, 200],
  scene(s, w, h, r) {
    stoop(s, w, h);
    // The iron gate, and the first graders lined up along it.
    s.strokeStyle = css('#1e1e22');
    s.lineWidth = 5;
    s.beginPath();
    s.moveTo(0, h * 0.62);
    s.lineTo(w, h * 0.62);
    for (let x = 10; x < w; x += 24) {
      s.moveTo(x, h * 0.62);
      s.lineTo(x, h * 0.8);
    }
    s.stroke();
    const coats = ['#c23a2e', '#2f5d8a', '#e2b23c', '#3f7a4a', '#d86a8a', '#6a4a8a', '#e07a2e', '#2a2a30'];
    for (let i = 0; i < 8; i++) {
      const x = w * (0.08 + i * 0.12) + (r() - 0.5) * 12;
      person(s, x, h * (0.93 + (i % 2) * 0.02), h * (0.34 + r() * 0.06), coats[i], { legs: i % 3 ? '#4a4a6a' : '#b9a9a0', hair: r() < 0.5 ? '#1a1612' : '#6a4a2a', skin: mix('#8a5a3a', '#e9c2a0', r()) });
    }
  },
  after: caption('Sun Park', 'first grade, Sept. — Lou & Robin 3rd & 4th'),
});

photograph('second-park-cart', {
  ...common,
  w: 740,
  h: 1000,
  px: 105000,
  focus: [400, 620, 240, 240],
  scene(s, w, h, r) {
    // The avenue: the laundromat's window, the hydrant, the cart.
    band(s, 0, 0, w, h * 0.62, ['#bfc6c8', '#9aa4a6']);
    shape(s, [0, h * 0.12, w, h * 0.12, w, h * 0.6, 0, h * 0.6], '#d8d4c6');
    for (let i = 0; i < 6; i++) orb(s, 60 + i * 120, h * 0.38, 46, 46, '#6a7072', { dark: 0.7, glow: 0.2 });
    shape(s, [0, h * 0.12, w, h * 0.12, w, h * 0.2, 0, h * 0.2], '#2f6f8a');
    s.fillStyle = css('#f2efe4');
    s.font = 'bold 44px Arial';
    s.fillText('SUDS-O-MAT', w * 0.22, h * 0.18);
    band(s, 0, h * 0.62, w, h * 0.38, ['#8c867c', '#6e695f']);
    // Hydrant, red.
    shape(s, [w * 0.82, h * 0.92, w * 0.8, h * 0.72, w * 0.9, h * 0.72, w * 0.88, h * 0.92], '#b8302a');
    orb(s, w * 0.85, h * 0.71, 26, 18, '#b8302a');
    // The lady, and the cart with the funny wheel.
    person(s, w * 0.42, h * 0.94, h * 0.5, '#5e7a6a', { legs: '#2a2a2a', hair: '#d8d4cc', skin: '#d0a888', lean: 10 });
    s.strokeStyle = css('#c8c8c4');
    s.lineWidth = 4;
    s.strokeRect(w * 0.52, h * 0.7, w * 0.2, h * 0.16);
    for (let i = 1; i < 5; i++) {
      s.beginPath();
      s.moveTo(w * 0.52 + (i * w * 0.2) / 5, h * 0.7);
      s.lineTo(w * 0.52 + (i * w * 0.2) / 5, h * 0.86);
      s.stroke();
    }
    orb(s, w * 0.62, h * 0.66, 60, 34, '#efe9dc', { dark: 0.5 });
    orb(s, w * 0.54, h * 0.9, 18, 18, '#222');
    orb(s, w * 0.71, h * 0.905, 14, 22, '#222');
  },
  after: caption('Joe Park', 'the lady from the laundromat leads off'),
});

export const parkTrio = ['second-park-fly', 'second-park-gate', 'second-park-cart'];
