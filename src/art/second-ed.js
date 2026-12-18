// Ed Vega's walls at 51/2 (docs/people/ed.md). Three things he was given or
// kept: the painter's small oil of his father's window on Broadway, seen
// from the uptown 1 as it comes out at 125th; his father's scorecard from a
// Sunday at Shea; and the dispatcher's track diagram of Croton-Harmon,
// drawn for the new panel and thrown out with the old one.
import { piece } from './registry.js';
import { painting, band, shape, orb, css, mix } from './painter.js';
import { rng, tau, sin, cos, PI } from './kit.js';
import { paper, fade, foxing } from './kit.js';
import { hand, typed } from '../handwriting.js';

// The painter rode up Broadway with Sal one August night and came down to
// Hudson Street in the spring with this under his arm: the kitchen window,
// the two desk calendars giving the runs, visitors on the left, the arm in
// the white undershirt reaching out with the home club's run. The car's
// window post is the dark edge on the left.
painting('second-ed-window', {
  manner: 'oil',
  w: 1000,
  h: 1000,
  px: 190000,
  by: 'Wendell Ames',
  year: 2025,
  ground: '#6a4a36',
  palette: ['#2b2a33', '#8c3b2a', '#c9744a', '#e9c27a', '#f3ead2', '#5b6f86', '#3c4a3a', '#a69b88'],
  focus: [560, 470, 300],
  scene(s, w, h, r) {
    // Dusk over Manhattanville: the sky between the viaduct and the roofs.
    band(s, 0, 0, w, 260, ['#5d6f8c', '#c98f6a', '#e9b98a']);
    // The tenement front, brick in the last light, cornice above.
    band(s, 120, 120, w - 120, h - 120, ['#93452f', '#7a3524', '#5a2a20']);
    shape(s, [120, 150, w, 140, w, 210, 120, 220], '#4a3a32');
    for (let i = 0; i < 14; i++) shape(s, [140 + i * 62, 210, 170 + i * 62, 210, 168 + i * 62, 232, 142 + i * 62, 232], '#3a2c26');
    // Brick courses, a hand's width apart, lost in the shadow.
    for (let y = 250; y < h; y += 26) {
      s.strokeStyle = css('#4b2219', 0.35);
      s.lineWidth = 2;
      s.beginPath();
      s.moveTo(120, y);
      s.lineTo(w, y + 4);
      s.stroke();
    }
    // A dark window to either side, one with a blind half down.
    for (const [x, blind] of [[200, 0.4], [820, 0]]) {
      shape(s, [x, 330, x + 120, 330, x + 120, 560, x, 560], '#1f1e24');
      if (blind) shape(s, [x, 330, x + 120, 330, x + 120, 330 + 230 * blind, x, 330 + 230 * blind], '#c9b48a');
      shape(s, [x - 10, 560, x + 130, 560, x + 130, 578, x - 10, 578], '#bfae94');
    }
    // The kitchen window, lit: yellow wall, a calendar on it, the bulb.
    const X = 420,
      Y = 300,
      W = 300,
      H = 330;
    shape(s, [X - 18, Y - 22, X + W + 18, Y - 22, X + W + 18, Y, X - 18, Y], '#b9a88c');
    band(s, X, Y, W, H, ['#f3d48a', '#e2ad5c', '#b97a3c']);
    orb(s, X + 190, Y + 40, 16, 16, '#fff6d8', { glow: 0.9, dark: 0.2 });
    shape(s, [X + 30, Y + 70, X + 90, Y + 70, X + 90, Y + 150, X + 30, Y + 150], '#f4ecd8');
    // The sash up, its bottom rail across the top of the opening.
    shape(s, [X, Y + 120, X + W, Y + 120, X + W, Y + 136, X, Y + 136], '#efe6d4');
    // Sill, and on it the two desk calendars: 2 and 3.
    shape(s, [X - 24, Y + H, X + W + 24, Y + H, X + W + 30, Y + H + 22, X - 30, Y + H + 22], '#d9ccb4');
    for (const [cx, n] of [[X + 62, '2'], [X + 150, '3']]) {
      shape(s, [cx - 34, Y + H - 92, cx + 34, Y + H - 92, cx + 38, Y + H, cx - 38, Y + H], '#f7f1e2');
      shape(s, [cx - 34, Y + H - 92, cx + 34, Y + H - 92, cx + 34, Y + H - 78, cx - 34, Y + H - 78], '#b8382c');
      s.fillStyle = css('#22201e');
      s.font = 'bold 64px Georgia';
      s.textAlign = 'center';
      s.fillText(n, cx, Y + H - 14);
    }
    // The arm in the white undershirt, reaching for the right-hand page.
    shape(s, [X + W - 10, Y + 150, X + W - 70, Y + 170, X + W - 30, Y + 260, X + W + 10, Y + 250], '#f2efe6');
    shape(s, [X + W - 40, Y + 180, X + 222, Y + H - 96, X + 206, Y + H - 84, X + W - 58, Y + 205], '#7a4a32');
    orb(s, X + 214, Y + H - 92, 16, 13, '#80503a', { dark: 0.4 });
    // A dish towel over the sill: no rain delay tonight, so it hangs inside.
    shape(s, [X + W - 60, Y + H, X + W - 10, Y + H, X + W - 14, Y + H + 70, X + W - 56, Y + H + 74], '#e9e4d8');
    for (let i = 0; i < 3; i++) shape(s, [X + W - 60, Y + H + 14 + i * 16, X + W - 10, Y + H + 14 + i * 16, X + W - 10, Y + H + 20 + i * 16, X + W - 60, Y + H + 20 + i * 16], '#b8402e');
    // The fire escape below, black, in raking light.
    s.strokeStyle = css('#1c1a1a');
    s.lineWidth = 7;
    s.beginPath();
    s.moveTo(380, 720);
    s.lineTo(w, 720);
    s.moveTo(380, 760);
    s.lineTo(w, 760);
    for (let x = 390; x < w; x += 26) {
      s.moveTo(x, 720);
      s.lineTo(x, 760);
    }
    s.moveTo(560, 760);
    s.lineTo(760, h);
    s.stroke();
    // The window post of the subway car and a strip of its glass, in the
    // foreground, out of focus: the painter's seat.
    band(s, 0, 0, 130, h, ['#2d2b30', '#3a3840', '#25242a']);
    shape(s, [118, 0, 140, 0, 140, h, 118, h], '#8a8d92');
    s.fillStyle = css('#cfd6dc', 0.12);
    s.fillRect(140, 0, w - 140, h);
  },
  sign: { text: 'W. Ames 25', x: 790, y: 962, size: 30, colour: '#2a1e18', who: 'wendell ames, a house painter' },
  after(g) {
    // Under the signature, scratched into the wet paint with the brush's
    // end: seen only from a hand's breadth away.
    g.save();
    g.translate(560, 990);
    g.rotate(-0.03);
    g.font = hand('wendell ames, a house painter', 15, 'pencil');
    g.fillStyle = 'rgba(214,190,150,0.8)';
    g.fillText('for H. Vega, who leaves the zero up', 0, 0);
    g.restore();
  },
});

// Pop's scorecard: Mets and Pirates, a Sunday at Shea, kept in his own
// pencil, every out, the K's backward where the batter looked at strike
// three. Framed by Ed; the program's cover folded behind.
piece('second-ed-scorecard', {
  family: 'poster',
  w: 800,
  h: 1040,
  px: 150000,
  by: 'Hector Vega',
  year: 1988,
  paint(g, w, h, r) {
    paper(g, w, h, '#efe6cc', r, 1);
    const ink = '#1f3e7a';
    g.fillStyle = ink;
    g.fillRect(40, 40, w - 80, 70);
    g.fillStyle = '#f2ead2';
    g.font = 'bold 40px Georgia';
    g.textAlign = 'center';
    g.fillText('METS  OFFICIAL SCORECARD', w / 2, 90);
    g.fillStyle = '#d0581f';
    g.fillRect(40, 112, w - 80, 8);
    g.fillStyle = ink;
    g.font = '18px Georgia';
    g.fillText('SHEA STADIUM  ·  1988  ·  FIFTY CENTS', w / 2, 145);
    // The grid: nine batters by nine innings, R H E at the end.
    const x0 = 60,
      y0 = 220,
      nameW = 170,
      cell = (w - 120 - nameW - 120) / 9,
      rowH = 72;
    g.font = 'bold 18px Georgia';
    g.textAlign = 'left';
    g.fillText('PITTSBURGH  at  NEW YORK', x0, 200);
    g.textAlign = 'center';
    for (let i = 0; i < 9; i++) g.fillText(String(i + 1), x0 + nameW + cell * (i + 0.5), y0 - 6);
    ['R', 'H', 'E'].forEach((t, i) => g.fillText(t, x0 + nameW + cell * 9 + 40 * (i + 0.5), y0 - 6));
    g.strokeStyle = ink;
    g.lineWidth = 1.4;
    for (let j = 0; j <= 9; j++) {
      g.beginPath();
      g.moveTo(x0, y0 + j * rowH);
      g.lineTo(w - 60, y0 + j * rowH);
      g.stroke();
    }
    for (let i = 0; i <= 12; i++) {
      const x = i <= 9 ? x0 + nameW + cell * i : x0 + nameW + cell * 9 + 40 * (i - 9);
      g.beginPath();
      g.moveTo(i === 0 ? x0 : x, y0);
      g.lineTo(i === 0 ? x0 : x, y0 + 9 * rowH);
      g.stroke();
    }
    // In each box the little printed diamond.
    g.strokeStyle = 'rgba(31,62,122,0.45)';
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 9; i++) {
        const cx = x0 + nameW + cell * (i + 0.5),
          cy = y0 + rowH * (j + 0.5);
        g.beginPath();
        g.moveTo(cx, cy - 14);
        g.lineTo(cx + 14, cy);
        g.lineTo(cx, cy + 14);
        g.lineTo(cx - 14, cy);
        g.closePath();
        g.stroke();
      }
    // Pop's pencil: the lineup, and the game as it went.
    const lineup = ['Wilson cf', 'Jefferies 3b', 'Hernandez 1b', 'Strawberry rf', 'McReynolds lf', 'Carter c', 'Elster ss', 'Backman 2b', 'Gooden p'];
    g.fillStyle = '#3b3a38';
    g.textAlign = 'left';
    g.font = hand('Ed Vega’s father, who scored every game', 24, 'pencil');
    lineup.forEach((n, j) => g.fillText(n, x0 + 6, y0 + rowH * (j + 0.62), nameW - 10));
    const marks = ['K', '6-3', '1B', 'F8', '4-3', 'BB', '2B', 'K', 'F7', 'L6', '5-3', 'HR', '1B', '6-4-3', 'F9'];
    g.font = hand('Ed Vega’s father, who scored every game', 22, 'pencil');
    g.textAlign = 'center';
    let k = 0;
    for (let i = 0; i < 9; i++)
      for (let j = (i * 3) % 9, n = 0; n < 3 + (i === 3 ? 1 : 0); n++, j = (j + 1) % 9) {
        const m = marks[(k++ * 7 + i) % marks.length];
        const cx = x0 + nameW + cell * (i + 0.5),
          cy = y0 + rowH * (j + 0.5);
        g.save();
        g.translate(cx, cy + 8);
        if (m === 'K' && (i + j) % 2) g.scale(-1, 1);
        g.fillText(m, 0, 0);
        g.restore();
        if (m === 'HR' || m === '2B' || m === '1B') {
          g.fillStyle = 'rgba(59,58,56,0.55)';
          g.beginPath();
          g.moveTo(cx, cy - 14);
          g.lineTo(cx + 14, cy);
          g.lineTo(cx, cy + 14);
          g.lineTo(cx - 14, cy);
          g.closePath();
          if (m === 'HR') g.fill();
          g.fillStyle = '#3b3a38';
        }
      }
    // Runs at the foot of each inning: the 2 and the 3 on the calendars.
    const runs = ['0', '0', '1', '0', '0', '1', '0', '1', 'x'];
    g.font = hand('Ed Vega’s father, who scored every game', 26, 'pencil');
    runs.forEach((v, i) => g.fillText(v, x0 + nameW + cell * (i + 0.5), y0 + 9 * rowH + 34));
    g.fillText('3', x0 + nameW + cell * 9 + 20, y0 + 9 * rowH + 34);
    g.textAlign = 'left';
    g.font = hand('Ed Vega’s father, who scored every game', 26, 'pencil');
    g.fillText('Sun. Aug. 14 — Eddie’s first. Pirates 2', x0, h - 70);
    fade(g, w, h, 0.25, 0.02);
    foxing(g, w, h, r, 18, 0.6);
  },
});

// The Croton-Harmon panel, as the signal engineers drew it for the new
// machine in 1993: the four main tracks, the yard leads, every switch
// numbered, the home signals as little flags. Ed asked for the old sheet
// when they changed the panel and had it framed for the bedroom.
piece('second-ed-diagram', {
  family: 'math',
  w: 760,
  h: 1000,
  px: 140000,
  by: 'Metro-North C&S',
  year: 1993,
  paint(g, w, h, r) {
    paper(g, w, h, '#e9ecef', r, 0.6);
    g.fillStyle = '#20242a';
    g.fillRect(30, 30, w - 60, h - 60);
    // The track plan runs up the sheet, north at the top.
    const lane = (i) => 230 + i * 80;
    g.lineCap = 'round';
    const track = (x0, y0, x1, y1, lit) => {
      g.strokeStyle = lit ? '#f4f1e6' : '#7f8a95';
      g.lineWidth = lit ? 7 : 5;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
    };
    for (let i = 0; i < 4; i++) track(lane(i), 70, lane(i), h - 70, i === 1);
    // Crossovers between the mains, and the yard ladder off track 4.
    const xo = [
      [0, 1, 220],
      [1, 2, 300],
      [2, 3, 380],
      [1, 0, 640],
      [2, 1, 720],
      [3, 2, 800],
    ];
    for (const [a, b, y] of xo) track(lane(a), y, lane(b), y + 70, a === 1 || b === 1);
    for (let k = 0; k < 6; k++) {
      const y = 420 + k * 34;
      track(lane(3), y, lane(3) + 120, y + 60);
      track(lane(3) + 120, y + 60, w - 60, y + 60);
    }
    // Switch numbers and signal heads, in the panel's own white.
    g.fillStyle = '#f4f1e6';
    g.font = 'bold 18px Arial';
    g.textAlign = 'left';
    xo.forEach(([a, b, y], i) => g.fillText(String(21 + 2 * i) + (i % 2 ? 'B' : 'A'), (lane(a) + lane(b)) / 2 + 10, y + 30));
    for (let i = 0; i < 4; i++)
      for (const y of [150, 560, 880]) {
        g.fillStyle = i === 1 && y === 560 ? '#3fbf6a' : '#c8382c';
        g.beginPath();
        g.arc(lane(i) + 18, y, 7, 0, tau);
        g.fill();
        g.fillStyle = '#f4f1e6';
        g.fillRect(lane(i) + 4, y - 1.5, 8, 3);
      }
    g.font = 'bold 22px Arial';
    g.textAlign = 'center';
    g.fillText('CP 19  HARMON', w / 2, 62);
    g.font = '16px Arial';
    for (let i = 0; i < 4; i++) g.fillText('TRK ' + (i + 1), lane(i), h - 44);
    g.textAlign = 'left';
    g.fillText('TO YARD', w - 150, 400);
    // A pencilled note at the foot, in Ed's own hand, on the white margin.
    g.fillStyle = '#4b4640';
    g.font = hand('Ed Vega', 20, 'pencil');
    g.fillText('off the old panel, Feb. 2009. 22 yrs on this one.', 40, h - 8);
    fade(g, w, h, 0.12, 0.02);
  },
});
void sin;
void cos;
void PI;
void rng;
void mix;
void typed;
