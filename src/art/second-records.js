// Ma's three records on the striped panel at 48/3 (docs/people/ari.md: "by
// dessert Ma had hung all three records on it"). Three seven-inch singles
// made with the man who sold pool tables on West 18th Street, the sisters
// singing behind him, each in a plain black record frame on a square of the
// same grey felt Frankie brought from the radio booth on Varick. The label
// is the one thing that is not black: a little Manhattan label's two
// colours, its address, the catalogue number and, on the B side that faces
// out, "Vocal Refrain by The Cassini Sisters".
import { piece, art } from './registry.js';
import { box, line, ball, plane } from '../render.js';
import { rng, css, tau, sin, cos, PI } from './kit.js';
import { hand } from '../handwriting.js';

const singles = [
  { cat: 'TS-108', side: 'B', title: 'Anyone Going To Bay Ridge?', year: 1979, label: '#c8312b', ink: '#f3e6c4', note: 'our first, Mar. 1979' },
  { cat: 'TS-115', side: 'B', title: 'Corner Pocket (Hustle)', year: 1980, label: '#e3b23c', ink: '#2a2118', note: 'Corner Pocket, Nov. 1980' },
  { cat: 'TS-121', side: 'A', title: 'Wednesday Swim', year: 1981, label: '#2f5d8a', ink: '#f1ead6', note: 'last one — Rosa married in June' },
];

function paintSingle(g, w, h, r, s) {
  // Felt: grey, a little brown, and its fibres.
  g.fillStyle = '#5f5c58';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2400; i++) {
    const x = r() * w,
      y = r() * h,
      a = r() * tau,
      l = 1 + r() * 4;
    g.strokeStyle = css(r() < 0.5 ? '#76716a' : '#4c4945', 0.5);
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + cos(a) * l, y + sin(a) * l);
    g.stroke();
  }
  const cx = w / 2,
    cy = h * 0.44,
    R = w * 0.41;
  // The shadow the disc casts on the felt (it stands off on two pins).
  g.fillStyle = 'rgba(20,18,16,0.45)';
  g.beginPath();
  g.arc(cx + 3, cy + 4, R + 1, 0, tau);
  g.fill();
  // The vinyl: black, with a lead-in, the grooves and the run-out.
  g.fillStyle = '#0d0d0e';
  g.beginPath();
  g.arc(cx, cy, R, 0, tau);
  g.fill();
  for (let k = 0; k < 70; k++) {
    const rr = R * (0.39 + 0.58 * (k / 70));
    g.strokeStyle = css(k % 9 === 0 ? '#050505' : '#1d1d1f', 0.9);
    g.lineWidth = k % 9 === 0 ? 1.2 : 0.5;
    g.beginPath();
    g.arc(cx, cy, rr, 0, tau);
    g.stroke();
  }
  // Two soft bands of sheen across the grooves, from the window.
  for (const a0 of [-2.35, 0.79]) {
    const grad = g.createRadialGradient(cx, cy, R * 0.38, cx, cy, R);
    grad.addColorStop(0, 'rgba(160,160,170,0)');
    grad.addColorStop(0.5, 'rgba(170,172,180,0.32)');
    grad.addColorStop(1, 'rgba(160,160,170,0.08)');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(cx, cy);
    g.arc(cx, cy, R * 0.99, a0 - 0.22, a0 + 0.22);
    g.closePath();
    g.fill();
  }
  // The label, the big centre hole, the label's print.
  const L = R * 0.36;
  g.fillStyle = s.label;
  g.beginPath();
  g.arc(cx, cy, L, 0, tau);
  g.fill();
  g.strokeStyle = css(s.ink, 0.8);
  g.lineWidth = 1;
  g.beginPath();
  g.arc(cx, cy, L * 0.93, 0, tau);
  g.stroke();
  g.fillStyle = s.ink;
  g.textAlign = 'center';
  // Label name around the top.
  const name = 'TOPSPIN';
  g.font = 'bold ' + Math.round(L * 0.2) + 'px Georgia';
  for (let i = 0; i < name.length; i++) {
    const a = -PI / 2 + (i - (name.length - 1) / 2) * 0.27;
    g.save();
    g.translate(cx + cos(a) * L * 0.74, cy + sin(a) * L * 0.74);
    g.rotate(a + PI / 2);
    g.fillText(name[i], 0, 0);
    g.restore();
  }
  g.font = Math.round(L * 0.085) + 'px Arial';
  g.fillText('248 W. 18th St.  New York', cx, cy - L * 0.42);
  g.fillText('45 RPM', cx - L * 0.62, cy + 3);
  g.fillText(s.cat + s.side, cx + L * 0.62, cy + 3);
  g.font = 'bold ' + Math.round(L * 0.12) + 'px Georgia';
  g.fillText(s.title.toUpperCase(), cx, cy + L * 0.42, L * 1.6);
  g.font = Math.round(L * 0.085) + 'px Arial';
  g.fillText('NICKY FALCO and his Orchestra', cx, cy + L * 0.56, L * 1.5);
  g.fillText('Vocal Refrain by The Cassini Sisters', cx, cy + L * 0.68, L * 1.4);
  // The big hole: the felt shows through it.
  g.fillStyle = '#5a5753';
  g.beginPath();
  g.arc(cx, cy, L * 0.42, 0, tau);
  g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.5)';
  g.beginPath();
  g.arc(cx, cy, L * 0.42, 0, tau);
  g.stroke();
  // Ma's card under it, tucked into the frame: her hand, ballpoint.
  const cw = w * 0.62,
    ch = h * 0.11,
    y0 = h * 0.86;
  g.save();
  g.translate(cx, y0 + ch / 2);
  g.rotate((r() - 0.5) * 0.05);
  g.fillStyle = '#efe6cf';
  g.fillRect(-cw / 2, -ch / 2, cw, ch);
  g.fillStyle = '#1f2b5c';
  g.font = hand('Ari’s mother, a dental receptionist', Math.round(ch * 0.42), 'pen');
  g.textAlign = 'center';
  g.fillText(s.note, 0, ch * 0.14, cw * 0.92);
  g.restore();
}

// One long frame, the three in a row on one strip of felt, the way a
// framer on Bleecker Street sells them.
piece('second-45s', {
  family: 'photo',
  w: 1200,
  h: 440,
  px: 110000,
  by: 'Topspin Records',
  year: 1981,
  paint(g, w, h) {
    singles.forEach((s, i) => {
      g.save();
      g.translate(i * 400, 0);
      g.beginPath();
      g.rect(0, 0, 400, h);
      g.clip();
      paintSingle(g, 400, h, rng('second-45-' + i), s);
      g.restore();
    });
  },
});

// In the frame of the room at 48/3 (suites.js, feature 8): on the slats over
// the piano, where three black squares were.
export function records78() {
  const X = 3.693,
    Y = 1.68,
    z = -5.296,
    W = 1.26,
    H = 0.462;
  const map = art('second-45s');
  const rim = 0.024,
    d = 0.036,
    black = 0x151413;
  box(X, Y + H / 2 + rim / 2, z + d / 2, W + 2 * rim, rim, d, black, 'wood');
  box(X, Y - H / 2 - rim / 2, z + d / 2, W + 2 * rim, rim, d, black, 'wood');
  box(X - W / 2 - rim / 2, Y, z + d / 2, rim, H, d, black, 'wood');
  box(X + W / 2 + rim / 2, Y, z + d / 2, rim, H, d, black, 'wood');
  plane(X, Y, z + 0.006, W, H, 0xffffff, map, 0, 0, 0, 'sign');
  plane(X, Y, z + d - 0.003, W, H, 0xdfe8ea, 'white', 0, 0, 0, 'vitrine');
  // Two hooks in the slat above and the wire between them.
  for (const s of [-1, 1]) {
    ball(X + s * 0.32, Y + H / 2 + rim + 0.05, z + 0.004, 0.008, 0.008, 0.016, 0x8a6a3a, 'white', 'metal');
    line(X + s * 0.32, Y + H / 2 + rim + 0.048, z + 0.004, X + s * W * 0.4, Y + H / 2 + rim - 0.01, z + 0.002, 0.0011, 0x8b8a83);
  }
}
