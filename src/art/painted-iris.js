// Iris Mora (46, second floor) painted women in the windows of brownstones
// for paperback covers for seventeen years, with her mother Eva as the
// model in all of them; and she draws Eva still. Oil on board for the
// covers, charcoal for the sittings.
import { painting, band, shape, orb, css, mix } from './painter.js';
import { noise, tau, sin, cos, min, max, PI } from './kit.js';

// A cover painting: dusk, a brownstone, one window lit, a woman in it.
// Iris's covers keep the light in one place and let the rest go dark.
painting('iris-window', {
  manner: 'oil',
  w: 1000,
  h: 1360,
  px: 230000,
  by: 'Iris Mora',
  year: 1998,
  ground: '#5a3a2c',
  palette: ['#1d2238', '#3b3f63', '#6e3b2c', '#c98a3c', '#f4d58a', '#2a1a16', '#8c6d63', '#e9e2cf'],
  snap: 0.5,
  focus: [560, 600, 330],
  brushes: [0.075, 0.036, 0.017, 0.0085],
  scene(s, w, h) {
    // Sky over the cornice, the last blue going violet.
    band(s, 0, 0, w, 260, ['#2b3160', '#4b4a78', '#7b5f7e']);
    // The facade: brownstone, darker toward the street.
    band(s, 0, 200, w, h - 200, ['#6b4436', '#553428', '#2c1c17']);
    // The cornice and its shadow.
    s.fillStyle = css('#3d2620');
    s.fillRect(0, 200, w, 46);
    s.fillStyle = css('#82604f');
    s.fillRect(0, 196, w, 12);
    for (let x = 30; x < w; x += 70) {
      s.fillStyle = css('#2e1c17');
      s.fillRect(x, 208, 26, 30);
    }
    // The dark window to the left, glass reflecting the sky.
    s.fillStyle = css('#3a2a26');
    s.fillRect(52, 380, 250, 520);
    band(s, 66, 394, 222, 492, ['#40496e', '#262a40', '#191a26']);
    s.fillStyle = css('#3a2a26');
    s.fillRect(66, 628, 222, 16);
    // The lit window: frame, warm room, a lamp, a woman against it.
    const X = 410,
      Y = 360,
      W = 330,
      H = 580;
    s.fillStyle = css('#8a6a54');
    s.fillRect(X - 28, Y - 40, W + 56, 40); // lintel
    s.fillRect(X - 34, Y + H, W + 68, 30); // sill
    s.fillStyle = css('#2a1a15');
    s.fillRect(X - 10, Y - 8, W + 20, H + 16);
    const room = s.createRadialGradient(X + W * 0.72, Y + H * 0.42, 10, X + W * 0.6, Y + H * 0.5, W * 0.95);
    room.addColorStop(0, css('#fff1c0'));
    room.addColorStop(0.25, css('#f3c46c'));
    room.addColorStop(0.7, css('#b5682d'));
    room.addColorStop(1, css('#5c2c1a'));
    s.fillStyle = room;
    s.fillRect(X, Y, W, H);
    // The lamp's shade, half seen.
    shape(s, [X + W * 0.66, Y + H * 0.36, X + W * 0.88, Y + H * 0.36, X + W * 0.94, Y + H * 0.48, X + W * 0.6, Y + H * 0.48], '#fff5d6');
    // A curtain caught at the right.
    shape(s, [X + W * 0.9, Y, X + W, Y, X + W, Y + H, X + W * 0.84, Y + H, X + W * 0.95, Y + H * 0.55], '#7d2f22');
    // Eva, in a hat, turned to the street, one hand at the glass.
    s.fillStyle = css('#24140f');
    s.beginPath();
    const cx = X + W * 0.38;
    s.moveTo(cx - 120, Y + H);
    s.bezierCurveTo(cx - 118, Y + H * 0.66, cx - 70, Y + H * 0.52, cx - 30, Y + H * 0.48);
    s.lineTo(cx - 22, Y + H * 0.4);
    s.bezierCurveTo(cx - 56, Y + H * 0.38, cx - 60, Y + H * 0.26, cx - 30, Y + H * 0.22);
    s.bezierCurveTo(cx - 10, Y + H * 0.19, cx + 30, Y + H * 0.2, cx + 36, Y + H * 0.3);
    s.lineTo(cx + 42, Y + H * 0.33);
    s.lineTo(cx + 34, Y + H * 0.35);
    s.bezierCurveTo(cx + 34, Y + H * 0.4, cx + 24, Y + H * 0.42, cx + 18, Y + H * 0.44);
    s.lineTo(cx + 30, Y + H * 0.5);
    s.bezierCurveTo(cx + 80, Y + H * 0.56, cx + 100, Y + H * 0.7, cx + 96, Y + H);
    s.closePath();
    s.fill();
    // Hat brim, wide and tipped.
    s.beginPath();
    s.ellipse(cx - 4, Y + H * 0.215, 92, 20, -0.12, 0, tau);
    s.fill();
    // Rim light where the lamp catches her cheek and shoulder.
    s.strokeStyle = css('#e8a457');
    s.lineWidth = 6;
    s.beginPath();
    s.moveTo(cx + 36, Y + H * 0.31);
    s.quadraticCurveTo(cx + 40, Y + H * 0.38, cx + 20, Y + H * 0.44);
    s.moveTo(cx + 34, Y + H * 0.5);
    s.quadraticCurveTo(cx + 80, Y + H * 0.56, cx + 92, Y + H * 0.8);
    s.stroke();
    // Her hand flat on the lower sash.
    orb(s, cx + 70, Y + H * 0.64, 22, 30, '#c98a5c', { light: [0.6, -0.3] });
    // The sash bars, black against the light.
    s.fillStyle = css('#1e1410');
    s.fillRect(X, Y + H * 0.5 - 7, W, 14);
    s.fillRect(X + W / 2 - 4, Y, 8, H * 0.5);
    // Light thrown down onto the sill and the stone below.
    const spill = s.createLinearGradient(0, Y + H, 0, Y + H + 260);
    spill.addColorStop(0, css('#b87a44', 0.85));
    spill.addColorStop(1, css('#b87a44', 0));
    s.fillStyle = spill;
    s.fillRect(X - 30, Y + H + 30, W + 60, 260);
    // The stoop railing in silhouette, close to the eye.
    s.strokeStyle = css('#0d0a0a');
    s.lineWidth = 16;
    s.beginPath();
    s.moveTo(-20, 1120);
    s.lineTo(w + 20, 1020);
    s.stroke();
    s.lineWidth = 9;
    for (let x = 20; x < w; x += 74) {
      const y = 1120 - (x / w) * 100;
      s.beginPath();
      s.moveTo(x, y);
      s.lineTo(x, h);
      s.stroke();
    }
    s.fillStyle = css('#120d0c');
    s.fillRect(0, 1240, w, 120);
  },
  sign: { text: 'Iris Mora ’98', x: 40, y: 1320, size: 30, colour: '#c58a4e', who: 'iris' },
});

// Eva in a hat, charcoal on grey-cream paper, drawn at the kitchen table.
painting('iris-eva', {
  manner: 'charcoal',
  w: 1000,
  h: 1280,
  px: 200000,
  by: 'Iris Mora',
  year: 2019,
  ground: '#ddd6c6',
  focus: [470, 520, 260],
  brushes: [0.06, 0.03, 0.015, 0.0075],
  limits: [0, 0.05, 0.06, 0.08],
  edge: 0.07,
  line: 0.011,
  scene(s, w, h) {
    s.fillStyle = '#e4dccb';
    s.fillRect(0, 0, w, h);
    // A dark behind the lit side of the face, rubbed in.
    const back = s.createRadialGradient(760, 420, 40, 760, 500, 520);
    back.addColorStop(0, '#6c665f');
    back.addColorStop(1, '#e4dccb');
    s.fillStyle = back;
    s.fillRect(420, 80, 580, 900);
    // Coat and shoulders.
    s.fillStyle = '#4a4540';
    s.beginPath();
    s.moveTo(130, h);
    s.bezierCurveTo(150, 980, 300, 900, 400, 860);
    s.lineTo(560, 850);
    s.bezierCurveTo(700, 880, 840, 960, 880, h);
    s.closePath();
    s.fill();
    // The collar, lighter, turned up.
    shape(s, [380, 850, 470, 920, 520, 1010, 600, 900, 580, 840, 470, 860], '#8f877c');
    // Neck in shadow.
    shape(s, [415, 720, 545, 720, 560, 860, 420, 870], '#9c9286');
    // Head, three-quarters to the left, lit from the left.
    orb(s, 470, 560, 150, 190, '#c9c0b2', { light: [-0.55, -0.2], dark: 0.55, glow: 0.4, rot: 0.08 });
    // The shadow side of the face, and the eye sockets.
    shape(s, [560, 430, 610, 520, 600, 640, 560, 720, 520, 740, 540, 620], '#7a736a', 0.85);
    for (const [x, y] of [
      [425, 545],
      [530, 548],
    ]) {
      s.fillStyle = css('#5d5852');
      s.beginPath();
      s.ellipse(x, y, 34, 15, 0.05, 0, tau);
      s.fill();
    }
    // Nose: the shadow it throws to the right, the light on its ridge.
    shape(s, [478, 560, 500, 640, 470, 660, 452, 650], '#d9d1c4');
    shape(s, [498, 590, 520, 650, 488, 664], '#625c55');
    // Mouth.
    s.fillStyle = css('#55504a');
    s.beginPath();
    s.ellipse(480, 700, 40, 9, 0.04, 0, tau);
    s.fill();
    // The hat: a small felt cloche with the brim down over one eye.
    s.fillStyle = '#2c2926';
    s.beginPath();
    s.moveTo(300, 470);
    s.bezierCurveTo(300, 300, 420, 250, 520, 260);
    s.bezierCurveTo(640, 270, 680, 380, 650, 470);
    s.closePath();
    s.fill();
    s.beginPath();
    s.ellipse(480, 470, 210, 46, -0.07, 0, tau);
    s.fill();
    // Band, catching the light.
    s.fillStyle = '#7a746d';
    s.fillRect(318, 420, 320, 22);
    // An earring.
    orb(s, 600, 680, 14, 14, '#efe9dc');
  },
  sign: { text: 'Ma. Iris 6/19', x: 640, y: 1220, size: 34, colour: '#2a2725', who: 'iris', angle: -0.02, alpha: 0.75 },
});
