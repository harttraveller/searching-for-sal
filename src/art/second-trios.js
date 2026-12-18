// The three frames on the kitchen wall of each shared flat (homes/supper.js,
// pantry()), where three of Iris Mora's generic screenprints hung. What
// these households would really frame: working drawings, a map, a chart.
import { piece } from './registry.js';
import { rng, noise, css, mix, tau, sin, cos, PI, paper, fade, foxing, clamp } from './kit.js';
import { type } from './type.js';
import { hand } from '../handwriting.js';
import { kayTrio } from './second-print.js';
import { parkTrio } from './second-parks.js';

const W = 740,
  H = 1000;
const pencil = (g, who, text, x, y, size, align = 'left') => {
  g.save();
  g.fillStyle = '#4b4640';
  g.font = hand(who, size, 'pencil');
  g.textAlign = align;
  g.fillText(text, x, y);
  g.restore();
};

// ---- 44/3, Clara (an architect) and Theo (who records the river).

// Sanborn's insurance map of the block, 1904: the eight lots, brick in
// pink, frame in yellow, stone in blue, storeys and skylights marked.
piece('second-sanborn', {
  family: 'poster',
  w: W,
  h: H,
  px: 115000,
  by: 'Sanborn Map Co.',
  year: 1904,
  paint(g, w, h, r) {
    paper(g, w, h, '#efe6cf', r, 1);
    const ink = '#3b3430';
    // Hudson Street up the middle, Perry at the top, Charles at the foot.
    g.fillStyle = '#e8dcc0';
    g.fillRect(320, 60, 100, 860);
    g.strokeStyle = ink;
    g.lineWidth = 1.5;
    g.strokeRect(60, 60, 620, 860);
    const lots = [
      [0, 0, '44', 'B', 4],
      [1, 0, '45', 'B', 4],
      [0, 1, '46', 'B', 4],
      [1, 1, '47', 'F', 3],
      [0, 2, '48', 'B', 4],
      [1, 2, '49', 'B', 4],
      [0, 3, '50', 'S', 4],
      [1, 3, '51', 'B', 4],
    ];
    const fill = { B: '#e7a9a0', F: '#ecd27e', S: '#9db8cf' };
    for (const [side, k, no, mat, st] of lots) {
      const x = side ? 430 : 80,
        y = 720 - k * 200,
        bw = 230,
        bh = 180;
      g.fillStyle = fill[mat];
      g.fillRect(x, y, bw, bh * 0.72);
      g.fillStyle = '#f1e6cc';
      g.fillRect(x, y + bh * 0.72, bw, bh * 0.28);
      g.strokeRect(x, y, bw, bh);
      g.strokeRect(x, y, bw, bh * 0.72);
      // Store front, storeys, the skylight cross.
      g.fillStyle = ink;
      g.font = 'bold 22px Georgia';
      g.textAlign = 'center';
      g.fillText(String(st), x + bw / 2, y + 60);
      g.font = '15px Georgia';
      g.fillText('S', x + (side ? 20 : bw - 20), y + 30);
      g.fillText(no, x + (side ? 18 : bw - 18), y + bh - 10);
      g.beginPath();
      g.moveTo(x + bw / 2 - 12, y + 92);
      g.lineTo(x + bw / 2 + 12, y + 116);
      g.moveTo(x + bw / 2 + 12, y + 92);
      g.lineTo(x + bw / 2 - 12, y + 116);
      g.stroke();
      g.fillText(mat === 'F' ? 'Shed' : 'Yd', x + bw / 2, y + bh - 14);
    }
    g.save();
    g.translate(370, 500);
    g.rotate(-PI / 2);
    type(g, 'HUDSON', 0, 10, 30, 'gothic', { align: 'center', colour: ink });
    g.restore();
    type(g, 'PERRY', 370, 52, 20, 'gothic', { align: 'center', colour: ink });
    type(g, 'CHARLES', 370, 950, 20, 'gothic', { align: 'center', colour: ink });
    g.fillStyle = ink;
    g.font = '15px Georgia';
    g.textAlign = 'left';
    g.fillText('Vol. 2   Sheet 81', 64, 980);
    g.textAlign = 'right';
    g.fillText('Water pipe 6"', 676, 40);
    pencil(g, 'Clara, an architect', '47: shed rebuilt 1931', 470, 990, 19);
    fade(g, w, h, 0.35, 0.03);
    foxing(g, w, h, r, 30, 0.8);
  },
});

// Theo's: a spectrogram of the North River at slack water, from his own
// tape, printed on a plotter: time across, pitch up, the ferry's horn the
// one bright bar.
piece('second-theo-river', {
  family: 'math',
  w: W,
  h: H,
  px: 115000,
  by: 'Theo',
  year: 2025,
  paint(g, w, h, r) {
    g.fillStyle = '#f4f2ec';
    g.fillRect(0, 0, w, h);
    const x0 = 70,
      y0 = 110,
      pw = w - 140,
      ph = 640,
      n = noise('theo-river');
    const cols = 150,
      rows = 110;
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const t = i / cols,
          f = j / rows;
        // Low rumble of the water, a wash slapping the piles, the horn.
        let v = 0.55 * Math.exp(-f * 5) + 0.25 * n.fbm(t * 9, f * 14, 3);
        v += 0.35 * Math.exp(-((f - 0.12) ** 2) / 0.002) * (0.5 + 0.5 * sin(t * 40));
        if (t > 0.58 && t < 0.72) for (const hz of [0.18, 0.36, 0.54]) v += 0.9 * Math.exp(-((f - hz) ** 2) / 0.0004) * (1 - hz);
        if (t > 0.2 && t < 0.24) v += 0.3 * (1 - f);
        v = clamp(v);
        g.fillStyle = css(mix('#f4f2ec', '#1b2a4a', v));
        g.fillRect(x0 + (t * pw) | 0, y0 + ph - ((f + 1 / rows) * ph) | 0, pw / cols + 1, ph / rows + 1);
      }
    g.strokeStyle = '#2a2a2a';
    g.lineWidth = 1;
    g.strokeRect(x0, y0, pw, ph);
    g.fillStyle = '#2a2a2a';
    g.font = '14px Arial';
    for (let k = 0; k <= 6; k++) g.fillText(k * 10 + ' s', x0 + (k / 6) * pw - 8, y0 + ph + 20);
    for (let k = 0; k <= 4; k++) g.fillText(k + ' kHz', 12, y0 + ph - (k / 4) * ph + 4);
    pencil(g, 'Theo', 'Pier 40, slack water 4:51 a.m.', x0, y0 + ph + 80, 26);
    pencil(g, 'Theo', 'the Kill van Kull horn at 37 s', x0, y0 + ph + 115, 22);
    pencil(g, 'Theo', 'Theo 25', w - 70, h - 40, 22, 'right');
  },
});

// Clara's measured drawing of the cast-iron front of No. 44, one bay, in
// ink on linen, for the landmarks file: dimensions in feet and inches.
piece('second-clara-front', {
  family: 'math',
  w: W,
  h: H,
  px: 115000,
  by: 'Clara',
  year: 2024,
  paint(g, w, h, r) {
    paper(g, w, h, '#e9eef0', r, 0.5);
    const ink = '#1d2a3a';
    g.strokeStyle = ink;
    g.lineWidth = 2;
    const x0 = 150,
      x1 = 590;
    // Cornice, three storeys of windows, the shop front, the columns.
    g.strokeRect(x0 - 30, 90, x1 - x0 + 60, 40);
    for (let k = 0; k < 6; k++) g.strokeRect(x0 - 24 + k * 80, 130, 30, 14);
    for (let s = 0; s < 3; s++) {
      const y = 170 + s * 170;
      for (const x of [x0 + 30, x1 - 150]) {
        g.strokeRect(x, y, 120, 130);
        g.beginPath();
        g.moveTo(x, y + 62);
        g.lineTo(x + 120, y + 62);
        g.stroke();
        g.strokeRect(x - 10, y - 14, 140, 12);
        g.strokeRect(x - 6, y + 130, 132, 8);
      }
    }
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(x0, 690);
    g.lineTo(x1, 690);
    g.stroke();
    for (const x of [x0, x0 + 147, x0 + 293, x1]) {
      g.strokeRect(x - 12, 690, 24, 210);
      g.strokeRect(x - 18, 690, 36, 14);
      g.strokeRect(x - 18, 886, 36, 14);
    }
    g.lineWidth = 1;
    for (let k = 0; k < 9; k++) {
      g.beginPath();
      g.moveTo(x0 + 20 + k * 47, 720);
      g.lineTo(x0 + 20 + k * 47, 880);
      g.stroke();
    }
    // Dimension lines with ticks.
    g.font = '15px Arial';
    g.fillStyle = ink;
    const dim = (xa, ya, xb, yb, label) => {
      g.beginPath();
      g.moveTo(xa, ya);
      g.lineTo(xb, yb);
      g.stroke();
      for (const [x, y] of [[xa, ya], [xb, yb]]) {
        g.beginPath();
        g.moveTo(x - 5, y + 5);
        g.lineTo(x + 5, y - 5);
        g.stroke();
      }
      g.textAlign = 'center';
      g.fillText(label, (xa + xb) / 2, (ya + yb) / 2 - 6);
    };
    dim(x0, 940, x1, 940, "25'-0\"");
    dim(x0 - 60, 690, x0 - 60, 900, "13'-6\"");
    dim(x1 + 50, 170, x1 + 50, 300, "6'-2\"");
    g.textAlign = 'left';
    g.font = 'bold 16px Arial';
    g.fillText('44 HUDSON ST.  FRONT ELEVATION  1/2" = 1\'-0"', 60, 50);
    pencil(g, 'Clara, an architect', 'columns cast by Badger 1888 — check the plate', 70, h - 20, 20);
  },
});

// ---- 51/3, Nina and Dario (who lights shows).

// Dario's light plot for the student show: the stage in plan, the pipes,
// each instrument drawn as its symbol with its channel and its gel.
piece('second-dario-plot', {
  family: 'math',
  w: W,
  h: H,
  px: 115000,
  by: 'Dario',
  year: 2026,
  paint(g, w, h, r) {
    g.fillStyle = '#f5f6f2';
    g.fillRect(0, 0, w, h);
    const ink = '#22262c';
    g.strokeStyle = ink;
    g.lineWidth = 1.5;
    // Stage, apron arc, proscenium.
    g.strokeRect(110, 240, 520, 520);
    g.beginPath();
    g.arc(370, 760, 260, 0, PI);
    g.stroke();
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(90, 760);
    g.lineTo(180, 760);
    g.moveTo(560, 760);
    g.lineTo(650, 760);
    g.stroke();
    g.lineWidth = 1;
    const gels = ['L104', 'R02', 'L201', 'R60', 'L104', 'R33'];
    let ch = 1;
    for (const [y, n, label] of [[300, 8, '1ST ELEC'], [480, 8, '2ND ELEC'], [640, 6, '3RD ELEC'], [860, 6, 'FOH']]) {
      g.beginPath();
      g.moveTo(90, y);
      g.lineTo(650, y);
      g.stroke();
      g.fillStyle = ink;
      g.font = 'bold 13px Arial';
      g.textAlign = 'left';
      g.fillText(label, 92, y - 26);
      for (let i = 0; i < n; i++) {
        const x = 140 + (i * 460) / (n - 1);
        // An ellipsoidal: a body and a barrel, pointing downstage.
        g.save();
        g.translate(x, y);
        g.rotate(((i - (n - 1) / 2) * 0.12) + (y > 800 ? PI : 0));
        g.strokeRect(-9, -6, 18, 26);
        g.strokeRect(-6, 20, 12, 14);
        g.restore();
        g.font = 'bold 12px Arial';
        g.textAlign = 'center';
        g.beginPath();
        g.arc(x, y - 16, 9, 0, tau);
        g.stroke();
        g.fillText(String(ch++), x, y - 12);
        g.font = '10px Arial';
        g.fillText(gels[(i + ch) % gels.length], x, y + 48);
      }
    }
    g.font = 'bold 18px Arial';
    g.textAlign = 'left';
    g.fillText('LATE SEATING — LIGHT PLOT — DARIO', 60, 60);
    g.font = '14px Arial';
    g.fillText('Scale 1/4" = 1\'-0"    Rev. 3    Studio B', 60, 84);
    pencil(g, 'Dario, a lighting student', 'cue 4 amber up, 2 count — L104 x 2 sheets', 60, 960, 22);
  },
});

// A page of the swatch book, the colours he lights her in, cut and pinned.
piece('second-dario-gels', {
  family: 'math',
  w: W,
  h: H,
  px: 100000,
  by: 'Dario',
  year: 2026,
  paint(g, w, h, r) {
    g.fillStyle = '#efe9dc';
    g.fillRect(0, 0, w, h);
    const sw = [
      ['L104', 'Deep Amber', '#f0a01c'],
      ['R02', 'Bastard Amber', '#f6c08a'],
      ['L201', 'Full C.T. Blue', '#7fa8e6'],
      ['R60', 'No Color Blue', '#bcd2f2'],
      ['R33', 'No Color Pink', '#f5b7c4'],
      ['L106', 'Primary Red', '#d3202e'],
      ['R80', 'Primary Blue', '#1e4fc8'],
      ['L136', 'Pale Lavender', '#c9b3e3'],
      ['R09', 'Pale Amber Gold', '#f4cf86'],
      ['L147', 'Apricot', '#f6a36f'],
      ['R124', 'Dark Green', '#2f8a4a'],
      ['L052', 'Light Lavender', '#b49ad8'],
    ];
    sw.forEach(([no, name, c], i) => {
      const x = 80 + (i % 3) * 200,
        y = 80 + Math.floor(i / 3) * 210;
      g.save();
      g.translate(x + 80, y + 80);
      g.rotate((r() - 0.5) * 0.08);
      // The sheet of gel: colour, a lighter wash where it doubles, a pin.
      g.fillStyle = c;
      g.globalAlpha = 0.85;
      g.fillRect(-70, -70, 140, 120);
      g.globalAlpha = 0.25;
      g.fillStyle = '#ffffff';
      g.fillRect(-70, -70, 60, 120);
      g.globalAlpha = 1;
      g.fillStyle = '#8a8a8a';
      g.beginPath();
      g.arc(0, -60, 5, 0, tau);
      g.fill();
      g.fillStyle = '#2a2a2a';
      g.font = 'bold 18px Arial';
      g.textAlign = 'center';
      g.fillText(no, 0, 76);
      g.font = '13px Arial';
      g.fillText(name, 0, 94);
      g.restore();
    });
    pencil(g, 'Nina, a dancer', 'what he lights me in — Nina', 80, h - 40, 26);
  },
});

// Nina's own floor pattern of the turn from the wedding film: footprints,
// counts, the bus stop where she tried it.
piece('second-nina-steps', {
  family: 'math',
  w: W,
  h: H,
  px: 100000,
  by: 'Nina',
  year: 2026,
  paint(g, w, h, r) {
    paper(g, w, h, '#f3ecd9', r, 0.8);
    const foot = (x, y, a, left, fill, n) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fillStyle = fill;
      g.beginPath();
      g.ellipse(left ? -2 : 2, -14, 13, 22, 0, 0, tau);
      g.fill();
      g.beginPath();
      g.ellipse(0, 20, 10, 12, 0, 0, tau);
      g.fill();
      g.restore();
      g.fillStyle = '#2b2622';
      g.font = hand('Nina, a dancer', 22, 'pen');
      g.fillText(String(n), x + 22, y + 6);
    };
    // Hers in black, his in outline grey: a box step into an under-arm turn.
    let n = 1;
    const path = [
      [370, 820, 0], [430, 760, 0.1], [430, 660, 0.2], [370, 600, 0.6], [420, 520, 1.4], [360, 450, 2.4],
      [290, 470, 3.4], [270, 390, 4.4], [330, 320, 5.6], [380, 250, 6.2],
    ];
    path.forEach(([x, y, a], i) => foot(x, y, a, i % 2 === 0, '#2b2622', n++));
    n = 1;
    for (let i = 0; i < 6; i++) foot(190 + (i % 2) * 50, 820 - i * 100, 0.05 * i, i % 2 === 0, '#9b958a', n++);
    g.strokeStyle = 'rgba(43,38,34,0.45)';
    g.setLineDash([6, 6]);
    g.beginPath();
    g.moveTo(370, 820);
    path.forEach(([x, y]) => g.lineTo(x, y));
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = '#2b2622';
    g.font = hand('Nina, a dancer', 30, 'pen');
    g.fillText('Mama, frame 212–476', 60, 90);
    g.font = hand('Nina, a dancer', 24, 'pen');
    g.fillText('turn on 5, NOT 4 — the peas go on 6', 60, 130);
    g.fillText('tried it at W 4th St stop — ok', 60, h - 50);
  },
});

// ---- 47/3, Otis (who repairs wooden boats in Red Hook) and Bea.

// The lines of his father's launch, taken off the hull at Dolly's yard on
// Staten Island: profile, half-breadths, body plan, and the offsets.
piece('second-otis-lines', {
  family: 'math',
  w: W,
  h: H,
  px: 115000,
  by: 'Otis',
  year: 2026,
  paint(g, w, h, r) {
    paper(g, w, h, '#eef0ea', r, 0.6);
    const ink = '#26303a';
    g.strokeStyle = ink;
    const L = 560,
      x0 = 90;
    // Sheer and keel in profile.
    const sheer = (t) => 210 - 34 * (1 - ((2 * t - 1) ** 2)) + 30 * t * t;
    const keel = (t) => 300 + 34 * sin(PI * Math.pow(t, 0.8));
    g.lineWidth = 2;
    g.beginPath();
    for (let i = 0; i <= 40; i++) g.lineTo(x0 + (i / 40) * L, sheer(i / 40));
    for (let i = 40; i >= 0; i--) g.lineTo(x0 + (i / 40) * L, keel(i / 40));
    g.closePath();
    g.stroke();
    // Stations.
    g.lineWidth = 0.8;
    for (let s = 0; s <= 10; s++) {
      const x = x0 + (s / 10) * L;
      g.beginPath();
      g.moveTo(x, 150);
      g.lineTo(x, 640);
      g.stroke();
      g.fillStyle = ink;
      g.font = '13px Arial';
      g.textAlign = 'center';
      g.fillText(String(s), x, 145);
    }
    // Half-breadth plan: waterlines.
    for (let wl = 0; wl < 4; wl++) {
      g.beginPath();
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        const b = (90 - wl * 18) * Math.pow(sin(PI * Math.pow(t, 0.85)), 0.7 + wl * 0.25);
        g.lineTo(x0 + t * L, 400 + b);
      }
      g.stroke();
    }
    g.beginPath();
    g.moveTo(x0, 400);
    g.lineTo(x0 + L, 400);
    g.stroke();
    // Body plan: half sections, fore right, aft left.
    const cx = 370,
      cy = 820;
    for (let s = 1; s < 10; s++) {
      const fore = s > 5,
        k = sin((PI * s) / 10);
      g.beginPath();
      for (let i = 0; i <= 20; i++) {
        const a = (i / 20) * (PI / 2);
        const x = cx + (fore ? 1 : -1) * 120 * k * sin(a) ** (fore ? 0.8 : 0.6),
          y = cy - 110 * k * cos(a) * 0.9 + 0 * r();
        g.lineTo(x, y);
      }
      g.stroke();
    }
    g.beginPath();
    g.moveTo(cx, cy - 140);
    g.lineTo(cx, cy + 20);
    g.moveTo(cx - 170, cy);
    g.lineTo(cx + 170, cy);
    g.stroke();
    g.font = hand('Otis, a boat carpenter', 24, 'pencil');
    g.fillStyle = '#4b4640';
    g.textAlign = 'left';
    g.fillText("Dad's launch, 22'-6\" — lines off the hull,", 60, 60);
    g.fillText('Great Kills, Jan. 2026. Rot fwd of stn 3.', 60, 92);
    g.fillText('O.', w - 90, h - 40);
  },
});

// Bea's: the hoist she made for Vera's retirement, drawn first, with the
// colours and the yardage of each bunting.
piece('second-bea-hoist', {
  family: 'math',
  w: W,
  h: H,
  px: 100000,
  by: 'Bea',
  year: 2014,
  paint(g, w, h, r) {
    paper(g, w, h, '#f4eedc', r, 0.8);
    const red = '#c0222e',
      yellow = '#f0c21c',
      blue = '#1d3f8f',
      white = '#f8f6ee';
    const flags = {
      S: [[0, 0, 1, 1, white], [0.33, 0.25, 0.67, 0.75, blue]],
      T: [[0, 0, 1 / 3, 1, red], [1 / 3, 0, 2 / 3, 1, white], [2 / 3, 0, 1, 1, blue]],
      G: [0, 1, 2, 3, 4, 5].map((i) => [i / 6, 0, (i + 1) / 6, 1, i % 2 ? blue : yellow]),
      E: [[0, 0, 1, 0.5, blue], [0, 0.5, 1, 1, red]],
      R: [[0, 0, 1, 1, red], [0.42, 0, 0.58, 1, yellow], [0, 0.4, 1, 0.6, yellow]],
      O: [],
    };
    const word = 'STGEORGE';
    for (let i = 0; i < 8; i++) {
      const x = 120,
        y = 70 + i * 108,
        fw = 120,
        fh = 90;
      g.save();
      g.translate(x, y);
      g.rotate((r() - 0.5) * 0.02);
      if (word[i] === 'O') {
        g.fillStyle = yellow;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, fh);
        g.lineTo(fw, fh);
        g.fill();
        g.fillStyle = red;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(fw, 0);
        g.lineTo(fw, fh);
        g.fill();
      } else
        for (const [a, b, c, d, col] of flags[word[i]]) {
          g.fillStyle = col;
          g.fillRect(a * fw, b * fh, (c - a) * fw + 0.5, (d - b) * fh + 0.5);
        }
      g.strokeStyle = '#3a3530';
      g.lineWidth = 1.2;
      g.strokeRect(0, 0, fw, fh);
      g.restore();
      g.fillStyle = '#2b2622';
      g.font = hand('Bea, a sailmaker', 28, 'pen');
      g.fillText(word[i], 60, y + 58);
      g.font = hand('Bea, a sailmaker', 20, 'pen');
      g.fillText(['bunting 1/2 yd white, 1/4 blue', '1/3 yd each', '6 strips — 3 yd', 'blue 1/2, red 1/2', 'red 1 yd + yellow tape', 'cut on bias!', '6 strips again', 'blue 1/2, red 1/2'][i], 270, y + 50);
    }
    g.save();
    g.translate(w - 60, 200);
    g.rotate(PI / 2);
    g.font = hand('Bea, a sailmaker', 26, 'pen');
    g.fillStyle = '#2b2622';
    g.fillText('for Vera — her terminal, window end first', 0, 0);
    g.restore();
  },
});

// Bea's photograph from when she was eight, enlarged from the business
// card: her uncle at the stern of a launch in Red Hook, grinning into the
// sun, his season's rates printed on his shirt.
piece('second-bea-otis', {
  family: 'photo',
  w: W,
  h: H,
  px: 110000,
  by: 'Bea',
  year: 1996,
  paint(g, w, h, r) {
    g.fillStyle = '#f2eee4';
    g.fillRect(0, 0, w, h);
    const x0 = 60,
      y0 = 60,
      iw = w - 120,
      ih = h - 260;
    g.save();
    g.beginPath();
    g.rect(x0, y0, iw, ih);
    g.clip();
    g.filter = 'saturate(0.62) sepia(0.32) contrast(0.92) blur(1.6px)';
    g.translate(w / 2, h / 2);
    g.rotate(0.035);
    g.translate(-w / 2, -h / 2);
    const sky = g.createLinearGradient(0, y0, 0, y0 + ih);
    sky.addColorStop(0, '#9fc0dc');
    sky.addColorStop(0.55, '#e4ddc6');
    sky.addColorStop(0.56, '#4c6a72');
    sky.addColorStop(1, '#2f4a52');
    g.fillStyle = sky;
    g.fillRect(x0, y0, iw, ih);
    // Red Hook: the grain terminal across the water.
    g.fillStyle = '#8f8a80';
    g.fillRect(x0, y0 + ih * 0.38, iw * 0.7, ih * 0.17);
    for (let i = 0; i < 12; i++) g.fillRect(x0 + 20 + i * 36, y0 + ih * 0.3, 26, ih * 0.1);
    // The launch's stern, varnished, and the man.
    g.fillStyle = '#7a4a26';
    g.beginPath();
    g.moveTo(x0, y0 + ih * 0.78);
    g.quadraticCurveTo(x0 + iw * 0.6, y0 + ih * 0.72, x0 + iw, y0 + ih * 0.7);
    g.lineTo(x0 + iw, y0 + ih);
    g.lineTo(x0, y0 + ih);
    g.fill();
    g.fillStyle = '#e8e4d8';
    g.fillRect(x0 + iw * 0.38, y0 + ih * 0.42, iw * 0.26, ih * 0.32);
    g.fillStyle = '#2a2a2e';
    g.font = 'bold 15px Arial';
    g.textAlign = 'center';
    g.fillText('WOOD BOATS', x0 + iw * 0.51, y0 + ih * 0.52);
    g.fillText('$45/HR', x0 + iw * 0.51, y0 + ih * 0.56);
    g.fillStyle = '#6b4a36';
    g.beginPath();
    g.ellipse(x0 + iw * 0.51, y0 + ih * 0.34, 42, 52, 0, 0, tau);
    g.fill();
    g.fillStyle = '#f4efe0';
    g.fillRect(x0 + iw * 0.47, y0 + ih * 0.37, 36, 7);
    g.fillStyle = '#6b4a36';
    g.fillRect(x0 + iw * 0.3, y0 + ih * 0.45, iw * 0.09, ih * 0.2);
    g.fillRect(x0 + iw * 0.63, y0 + ih * 0.3, iw * 0.07, ih * 0.18);
    g.filter = 'none';
    g.restore();
    for (let i = 0; i < 2000; i++) {
      g.fillStyle = css(r() < 0.5 ? '#ffffff' : '#000000', 0.07);
      g.fillRect(x0 + r() * iw, y0 + r() * ih, 1.6, 1.6);
    }
    pencil(g, 'Bea, a sailmaker', 'Uncle Otis, Red Hook — I was 8', x0, h - 120, 28);
  },
});

// Which frame shows which: by household number (suites.js homes), left to
// right.
export const trios = {
  0: ['second-sanborn', 'second-theo-river', 'second-clara-front'],
  6: ['second-otis-lines', 'second-bea-otis', 'second-bea-hoist'],
  2: parkTrio,
  10: kayTrio,
  14: ['second-dario-plot', 'second-nina-steps', 'second-dario-gels'],
};
void rng;
