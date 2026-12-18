// Notices that became decoration (a tenants' rally, a block party, a lost
// cat that came home) and the bills for three exhibitions.
import { piece } from './registry.js';
import { stockOf, ink, poly, disc, rect, small, serif, line, bug, folds, tape, pins, age, speckle, dots, figure } from './poster-press.js';
import { type, typeWidth } from './type.js';
import { hand } from '../handwriting.js';
import { tau, PI, sin, cos, min, noise } from './kit.js';

// 1. The tenants' rally of March 1974, a mimeographed-and-silkscreened
// bill in one ink, a raised fist made of the eight houses.
piece('poster-rally1974', {
  family: 'poster', w: 520, h: 780, px: 170000, year: 1974,
  paint(g, w, h, r) {
    stockOf(g, w, h, r, '#f0dc5c', 0.4);
    const m = w * 0.06, ink1 = '#1d1b4a';
    ink(g, ink1, () => {
      // Eight houses, shoulder to shoulder, one taller.
      for (let i = 0; i < 8; i++) {
        const hx = m + i * (w - 2 * m) / 8, hh = h * (0.18 + (i % 3) * 0.03);
        rect(g, hx + 2, h * 0.46 - hh, (w - 2 * m) / 8 - 4, hh);
      }
    });
    ink(g, '#f0dc5c', () => {
      for (let i = 0; i < 8; i++)
        for (let f = 0; f < 3; f++)
          for (let k = 0; k < 2; k++) rect(g, m + i * (w - 2 * m) / 8 + 8 + k * 22, h * (0.3 + f * 0.045), 12, 18);
    }, { mode: 'source-over' });
    line(g, 'NO 40%', w / 2, m + h * 0.09, w - 2 * m, 'gothicWide', ink1);
    line(g, 'TENANTS OF 44–51 HUDSON STREET', w / 2, h * 0.53, w - 2 * m, 'gothic', ink1);
    line(g, 'RALLY', w / 2, h * 0.64, (w - 2 * m) * 0.7, 'gothicWide', ink1);
    line(g, 'THURSDAY MARCH 14 · 7 P.M.', w / 2, h * 0.7, w - 2 * m, 'gothic', ink1);
    line(g, 'ON THE STOOP OF 46 · RAIN OR SHINE', w / 2, h * 0.74, w - 2 * m, 'gothicLight', ink1);
    small(g, 'Carmody Estates wants 40 per cent more from every flat on May 1.', w / 2, h * 0.79, h * 0.017, ink1, 'center', 'bold');
    small(g, 'We have the leases, the receipts and the boiler log. Bring yours.', w / 2, h * 0.815, h * 0.017, ink1, 'center');
    small(g, 'Hudson Street Tenants Committee · Chair A. Moreno, 46 Hudson 3F · Sec. R. Feld, 50 Hudson 2F', w / 2, h * 0.85, h * 0.014, ink1, 'center');
    small(g, 'Printed free by Sabo & Son, Lexington Ave.', m, h - m * 0.5, h * 0.012, ink1);
    speckle(g, w, h, r, 400, '#f0dc5c');
    age(g, w, h, r, 0.45);
    folds(g, w, h, 1, 1, 0.8);
  },
});

// 2. The block party of June 1986: a Day-Glo screen print by the kids'
// art teacher, with the street shut by sawhorses.
piece('poster-blockparty', {
  family: 'poster', w: 520, h: 760, px: 160000, year: 1986,
  paint(g, w, h, r) {
    stockOf(g, w, h, r, '#fbf6ea', 0.3);
    const pink = '#ff4f8b', cyan = '#1fb2d4', yellow = '#ffe03a', black = '#141414';
    ink(g, yellow, () => rect(g, 0, 0, w, h * 0.62));
    // Bunting.
    for (let k = 0; k < 3; k++)
      ink(g, k % 2 ? pink : cyan, () => {
        for (let i = 0; i < 12; i++) {
          const x = (i + (k % 2) * 0.5) * w / 11, y = h * (0.05 + k * 0.08) + sin(i * 0.6) * h * 0.01;
          poly(g, [[x, y], [x + w / 22, y + h * 0.05], [x + w / 11, y]]);
        }
      });
    ink(g, black, () => {
      for (const sx of [0.12, 0.62]) {
        rect(g, w * sx, h * 0.48, w * 0.26, h * 0.025);
        for (const l of [0.02, 0.22]) poly(g, [[w * (sx + l), h * 0.5], [w * (sx + l + 0.02), h * 0.5], [w * (sx + l + 0.05), h * 0.6], [w * (sx + l + 0.03), h * 0.6]]);
      }
    });
    ink(g, pink, () => {
      for (let i = 0; i < 6; i++) figure(g, w * (0.1 + i * 0.16), h * 0.6, h * (0.12 + (i % 2) * 0.04), pink, { woman: i % 2 === 0, arm: i % 3 ? 0.8 : -0.8 });
    });
    line(g, 'BLOCK PARTY', w / 2, h * 0.73, w * 0.9, 'gothicWide', black);
    line(g, 'HUDSON STREET · PERRY TO CHARLES', w / 2, h * 0.78, w * 0.86, 'gothic', cyan);
    line(g, 'SATURDAY JUNE 21 · NOON TILL DARK', w / 2, h * 0.825, w * 0.86, 'gothic', pink);
    small(g, 'Stickball · cake walk · Luca’s pies · music on the stoop of 49 · no cars', w / 2, h * 0.865, h * 0.018, black, 'center', 'bold');
    small(g, 'Hudson St. Block Association · rain date Sunday June 22 · 1986', w / 2, h * 0.89, h * 0.014, black, 'center');
    small(g, 'Printed by the art room, P.S. 3, 490 Hudson Street', w / 2, h * 0.95, h * 0.012, black, 'center');
    tape(g, w, h, r, [0, 1, 2, 3]);
  },
});

// 3. A lost-cat bill of May 1989, written out with a marker, then framed
// because she came back.
piece('poster-lostcat', {
  family: 'poster', w: 440, h: 580, px: 90000, year: 1989,
  paint(g, w, h, r) {
    stockOf(g, w, h, r, '#f6f2e6', 0.5);
    const black = '#191919';
    // A photocopied snapshot of a grey tabby on a radiator.
    const n = noise(4);
    dots(g, w * 0.15, h * 0.2, w * 0.7, h * 0.36, w * 0.014, black, (x, y) => {
      const u = (x - w * 0.15) / (w * 0.7), v = (y - h * 0.2) / (h * 0.36);
      let d = 0.2 + 0.25 * n.fbm(u * 5, v * 5, 2);
      const body = (u - 0.5) ** 2 / 0.08 + (v - 0.6) ** 2 / 0.05 < 1, head = (u - 0.72) ** 2 / 0.015 + (v - 0.35) ** 2 / 0.02 < 1;
      if (body || head) d = 0.55 + 0.35 * (sin(u * 40) > 0.3 ? 1 : 0);
      if (v > 0.82) d = 0.75 + 0.2 * (sin(u * 60) > 0 ? 1 : 0);
      return d;
    });
    g.fillStyle = black;
    g.font = hand('a girl of eleven', h * 0.1, 'felt');
    g.textAlign = 'center';
    g.fillText('LOST CAT', w / 2, h * 0.15);
    g.font = hand('a girl of eleven', h * 0.045, 'felt');
    g.fillText('PEPPER · grey tabby, white feet', w / 2, h * 0.64);
    g.fillText('got out Tuesday May 2', w / 2, h * 0.7);
    g.fillText('from the yard of 47 Hudson', w / 2, h * 0.76);
    g.fillText('she is shy, do not chase her', w / 2, h * 0.82);
    g.font = hand('a girl of eleven', h * 0.06, 'felt');
    g.fillText('212 555 0182', w / 2, h * 0.92);
    g.save();
    g.translate(w * 0.72, h * 0.3);
    g.rotate(-0.2);
    g.strokeStyle = '#b01e1e';
    g.lineWidth = h * 0.012;
    g.strokeRect(-w * 0.2, -h * 0.06, w * 0.4, h * 0.1);
    g.fillStyle = '#b01e1e';
    g.font = hand('a girl of eleven', h * 0.07, 'felt');
    g.fillText('FOUND!', 0, h * 0.02);
    g.restore();
    pins(g, w, h, r);
    age(g, w, h, r, 0.3);
  },
});

// Exhibitions.
// 4. The three printmakers whose sheets hang upstairs, at an invented print
// room, autumn 2026.
piece('poster-threeprint', {
  family: 'poster', w: 520, h: 760, px: 170000, year: 2026,
  paint(g, w, h, r) {
    stockOf(g, w, h, r, '#f4f1ea', 0.3);
    const m = w * 0.07, black = '#1a1a1a', red = '#d0412e';
    // Three samples, one of each hand: a spiral of seeds, a coin-toss
    // maze, a moire of rings.
    const cell = (w - 2 * m) / 3;
    for (let i = 0; i < 3; i++) {
      const cx = m + cell * (i + 0.5), cy = h * 0.3;
      g.save();
      g.beginPath();
      g.rect(cx - cell * 0.45, cy - cell * 0.6, cell * 0.9, cell * 1.2);
      g.clip();
      g.strokeStyle = g.fillStyle = i === 2 ? red : black;
      g.lineWidth = w * 0.003;
      if (i === 0)
        for (let k = 0; k < 220; k++) {
          const a = k * 2.39996, rr = Math.sqrt(k) * cell * 0.03;
          disc(g, cx + cos(a) * rr, cy + sin(a) * rr, cell * 0.012);
        }
      else if (i === 1)
        for (let a = 0; a < 8; a++)
          for (let b = 0; b < 11; b++) {
            const s = cell * 0.11, x0 = cx - cell * 0.45 + a * s, y0 = cy - cell * 0.6 + b * s;
            g.beginPath();
            if (r() < 0.5) { g.moveTo(x0, y0); g.lineTo(x0 + s, y0 + s); } else { g.moveTo(x0 + s, y0); g.lineTo(x0, y0 + s); }
            g.stroke();
          }
      else
        for (const [ox, oy] of [[-0.06, 0], [0.06, 0.03]])
          for (let k = 1; k < 30; k++) {
            g.beginPath();
            g.arc(cx + ox * cell, cy + oy * cell, k * cell * 0.022, 0, tau);
            g.stroke();
          }
      g.restore();
    }
    line(g, 'WHITLOW · BRILL · SENN', w / 2, h * 0.6, w - 2 * m, 'fairLight', black, { track: 0.1 });
    line(g, 'NUMBERS IN INK', w / 2, h * 0.67, (w - 2 * m) * 0.7, 'fairBold', red);
    small(g, 'Etchings, plotter drawings and screenprints, 2014–2026', w / 2, h * 0.71, h * 0.018, black, 'center');
    small(g, 'Thursday September 10 to Saturday October 31, 2026', w / 2, h * 0.75, h * 0.018, black, 'center', 'bold');
    small(g, 'Opening Thursday September 10, 6–8 p.m.', w / 2, h * 0.775, h * 0.016, black, 'center');
    small(g, 'CLARKSON STREET PRINT ROOM · 18 Clarkson Street · Wed–Sun 12–6', w / 2, h * 0.83, h * 0.015, black, 'center');
    small(g, 'Editions printed at Varick Street Press', w / 2, h * 0.855, h * 0.013, '#666', 'center');
    tape(g, w, h, r, [0, 1]);
  },
});

// 5. Iris Mora's own show of plain things, at the café, this autumn: the
// bill is itself a plain thing, a pair of scissors.
piece('poster-plainthings', {
  family: 'poster', w: 480, h: 680, px: 120000, year: 2026,
  paint(g, w, h, r) {
    stockOf(g, w, h, r, '#efe9db', 0.4);
    const m = w * 0.08, black = '#1c1c1c', orange = '#e2602c';
    ink(g, orange, () => {
      for (const s of [-1, 1]) {
        g.save();
        g.translate(w / 2, h * 0.3);
        g.rotate(s * 0.18);
        g.beginPath();
        g.ellipse(0, h * 0.14, w * 0.06, w * 0.09, 0, 0, tau);
        g.ellipse(0, h * 0.14, w * 0.035, w * 0.06, 0, 0, tau, true);
        g.fill('evenodd');
        g.restore();
      }
    });
    ink(g, '#9a9a9a', () => {
      for (const s of [-1, 1]) {
        g.save();
        g.translate(w / 2, h * 0.3);
        g.rotate(s * 0.18);
        poly(g, [[-w * 0.015, h * 0.07], [w * 0.015, h * 0.07], [w * 0.004, -h * 0.2], [-w * 0.004, -h * 0.2]]);
        g.restore();
      }
      disc(g, w / 2, h * 0.3, w * 0.012);
    });
    line(g, 'IRIS MORA', w / 2, h * 0.66, w - 2 * m, 'gothic', black, { max: h * 0.08 });
    line(g, 'PLAIN THINGS', w / 2, h * 0.73, (w - 2 * m) * 0.8, 'gothicLight', orange, { max: h * 0.045 });
    small(g, 'Screenprints · Village Coffee, 48 Hudson Street', w / 2, h * 0.79, h * 0.02, black, 'center');
    small(g, 'Sunday October 4 to Monday November 30, 2026', w / 2, h * 0.825, h * 0.019, black, 'center', 'bold');
    small(g, 'All work for sale. Ask Dana at the counter.', w / 2, h * 0.86, h * 0.017, black, 'center');
    pins(g, w, h, r);
  },
});

// 6. Pell Gomez's pixel pieces at a games arcade's back room, 2023.
piece('poster-pellgomez', {
  family: 'poster', w: 480, h: 680, px: 110000, year: 2023,
  paint(g, w, h, r) {
    stockOf(g, w, h, r, '#101418', 0);
    const green = '#9bd35a', pink = '#ff6fa8', white = '#f2f2f2';
    const px = w / 32;
    // A block of eight houses, one pixel to a window.
    for (let i = 0; i < 8; i++)
      for (let y = 0; y < 10 + (i % 3); y++)
        for (let x = 0; x < 3; x++) rect(g, px * (4 + i * 3 + x), h * 0.52 - px * y, px - 1, px - 1, (x + y + i) % 4 === 0 ? pink : y % 2 && x === 1 ? '#f8e27a' : green);
    g.imageSmoothingEnabled = false;
    type(g, 'PELL GOMEZ', w / 2, h * 0.66, h * 0.07, 'grot', { align: 'center', colour: white });
    type(g, 'ONE BIT AT A TIME', w / 2, h * 0.72, h * 0.032, 'grot', { align: 'center', colour: green });
    small(g, 'Giclée editions and a playable block · March 3 to April 30, 2023', w / 2, h * 0.78, h * 0.019, white, 'center');
    small(g, 'BACK ROOM GALLERY at Token Arcade, 212 Canal Street', w / 2, h * 0.81, h * 0.017, white, 'center');
    tape(g, w, h, r, [0, 1, 2, 3], '#c9c9b0');
  },
});
