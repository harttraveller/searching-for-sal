// Films that were never made, one-sheets of their decades, and sixty years
// of bills for the Night Owl (49 Hudson, since 1933). Every name invented.
import { piece } from './registry.js';
import { stockOf, ink, poly, disc, rect, ridge, small, serif, line, bug, folds, tape, pins, age, speckle, dots, figure, skyline, mix } from './poster-press.js';
import { type, typeWidth } from './type.js';
import { tau, PI, sin, cos, min, max, noise } from './kit.js';

// The billing block at the foot of a one-sheet: names in a tall condensed
// face, the credits under them in one tight paragraph.
function billing(g, x, y, measure, size, lines, colour) {
  for (const [text, k = 1] of lines) {
    const s = min(size * k, measure / typeWidth(text, 1, 'gothicLight'));
    type(g, text, x + measure / 2, y + s, s, 'gothicLight', { align: 'center', colour });
    y += s * 1.35;
  }
  return y;
}
const sheet = (g, w, h, r, colour) => stockOf(g, w, h, r, colour, 0.4);

// 1. NORTH PIER, 1958: the Bijou's reel two is in Ruth's cans.
piece('poster-northpier', {
  family: 'poster', w: 540, h: 820, px: 210000, year: 1958,
  paint(g, w, h, r) {
    sheet(g, w, h, r, '#ede4cf');
    const m = w * 0.04, sky = '#e4874a', water = '#20384a', black = '#151618', yellow = '#f2c94e';
    ink(g, sky, () => rect(g, m, m, w - 2 * m, h * 0.62));
    ink(g, yellow, () => disc(g, w * 0.7, h * 0.34, w * 0.1));
    ink(g, water, () => rect(g, m, h * 0.42, w - 2 * m, h * 0.24));
    // The pier shed and the ship at it, in silhouette.
    ink(g, black, () => {
      poly(g, [[m, h * 0.46], [w * 0.55, h * 0.46], [w * 0.55, h * 0.4], [w * 0.3, h * 0.33], [m, h * 0.4]]);
      rect(g, m, h * 0.46, w * 0.55, h * 0.02);
      poly(g, [[w * 0.55, h * 0.46], [w - m, h * 0.45], [w - m, h * 0.4], [w * 0.62, h * 0.4]]);
      rect(g, w * 0.7, h * 0.33, w * 0.05, h * 0.07);
      for (let i = 0; i < 4; i++) rect(g, w * (0.6 + i * 0.09), h * 0.25, w * 0.006, h * 0.15);
      rect(g, w * 0.58, h * 0.27, w * 0.34, h * 0.003);
    });
    // Two figures on the planks, far apart.
    figure(g, w * 0.22, h * 0.63, h * 0.26, black, { lean: -0.04 });
    figure(g, w * 0.78, h * 0.62, h * 0.21, black, { woman: true });
    ink(g, '#2b4a5f', () => {
      for (let i = 0; i < 20; i++) rect(g, m + r() * (w - 2 * m), h * (0.48 + r() * 0.16), w * r.range(0.03, 0.12), h * 0.003);
    }, { mode: 'screen', alpha: 0.6 });
    serif(g, '“Every ship that docks there brings him something he can’t send back.”', w / 2, h * 0.68, h * 0.017, black, 'center', 'italic');
    line(g, 'NORTH PIER', w / 2, h * 0.775, w - 2 * m, 'fat', '#b5321f');
    billing(g, m, h * 0.795, w - 2 * m, h * 0.022, [['FRANK ODELL · MARGO VANCE · LEO STRAND'], ['WITH TERESA COLL · DIRECTED BY ARNOLD WEISZ', 0.65], ['SCREENPLAY BY RUTH KANE AND MORRIS DEAN · A MERIDIAN PICTURE', 0.6]], black);
    small(g, '58/214 · Copyright 1958 Meridian Pictures Corp. · Licensed for display only in connection with the exhibition of this picture at your theatre.', w / 2, h - m * 0.6, h * 0.0105, black, 'center');
    age(g, w, h, r, 0.32);
    folds(g, w, h, 1, 3, 1);
  },
});

// 2. SIX FLIGHTS UP, 1946: a stairwell from above, a hand on the rail.
piece('poster-sixflights', {
  family: 'poster', w: 540, h: 820, px: 210000, year: 1946,
  paint(g, w, h, r) {
    sheet(g, w, h, r, '#e9dfc8');
    const m = w * 0.04, green = '#1f4a42', cream = '#efe5c8', red = '#c1282d', black = '#141414';
    ink(g, green, () => rect(g, m, m, w - 2 * m, h * 0.7));
    // The well: nested rectangles narrowing to a lit floor far below.
    for (let i = 0; i < 9; i++) {
      const k = 1 - i * 0.1, cx = w / 2 + i * w * 0.012, cy = h * 0.37 + i * h * 0.006;
      ink(g, i % 2 ? '#2e6157' : '#173832', () => {
        g.lineWidth = w * 0.035 * k;
        g.strokeRect(cx - w * 0.38 * k, cy - h * 0.3 * k, w * 0.76 * k, h * 0.6 * k);
      }, { mode: 'source-over' });
      ink(g, cream, () => {
        g.lineWidth = w * 0.004;
        g.strokeRect(cx - w * 0.36 * k, cy - h * 0.285 * k, w * 0.72 * k, h * 0.57 * k);
      }, { mode: 'source-over', alpha: 0.5 });
    }
    ink(g, '#f4d77a', () => rect(g, w / 2 + w * 0.05, h * 0.4, w * 0.12, h * 0.07), { mode: 'source-over' });
    figure(g, w / 2 + w * 0.11, h * 0.465, h * 0.05, black);
    // A woman's face in profile at the left, painted flat in two tones.
    ink(g, '#e7b48e', () => {
      g.beginPath();
      g.moveTo(m, h * 0.12);
      g.bezierCurveTo(w * 0.28, h * 0.1, w * 0.33, h * 0.22, w * 0.3, h * 0.27);
      g.lineTo(w * 0.33, h * 0.31);
      g.lineTo(w * 0.29, h * 0.33);
      g.bezierCurveTo(w * 0.3, h * 0.38, w * 0.24, h * 0.42, w * 0.18, h * 0.45);
      g.lineTo(m, h * 0.5);
      g.closePath();
      g.fill();
    }, { mode: 'source-over' });
    ink(g, black, () => {
      g.beginPath();
      g.moveTo(m, h * 0.08);
      g.bezierCurveTo(w * 0.3, h * 0.04, w * 0.33, h * 0.16, w * 0.27, h * 0.2);
      g.bezierCurveTo(w * 0.16, h * 0.16, w * 0.1, h * 0.25, m, h * 0.3);
      g.closePath();
      g.fill();
    }, { mode: 'source-over' });
    ink(g, red, () => rect(g, w * 0.25, h * 0.355, w * 0.04, h * 0.008), { mode: 'source-over' });
    line(g, 'SIX FLIGHTS UP', w / 2, h * 0.8, w - 2 * m, 'decoBold', red);
    serif(g, 'Someone on the top floor has been listening.', w / 2, h * 0.835, h * 0.019, black, 'center', 'italic');
    billing(g, m, h * 0.85, w - 2 * m, h * 0.02, [['JOAN MERCER · PAUL DRAKE · in SIX FLIGHTS UP'], ['with EDDIE KESSEL · CORA BLAINE · Directed by MAX ROLLER · Produced by SIMON TAFT', 0.6]], black);
    small(g, '46/388 · Hudson-Ward Productions · Released thru Continental Pictures · Printed in U.S.A.', w / 2, h - m * 0.6, h * 0.0105, black, 'center');
    age(g, w, h, r, 0.45);
    folds(g, w, h, 1, 3, 1);
    speckle(g, w, h, r, 300, '#e9dfc8');
  },
});

// 3. THE LAMPLIGHTER, 1941: a street lantern and its long shadow.
piece('poster-lamplighter', {
  family: 'poster', w: 520, h: 800, px: 190000, year: 1941,
  paint(g, w, h, r) {
    sheet(g, w, h, r, '#ece2c4');
    const m = w * 0.04, night = '#1d1f3b', gold = '#f2b83c', black = '#101014', rose = '#b5413c';
    ink(g, night, () => rect(g, m, m, w - 2 * m, h * 0.72));
    const lx = w * 0.62, ly = h * 0.2;
    ink(g, gold, () => {
      const grad = g.createRadialGradient(lx, ly, 2, lx, ly, w * 0.5);
      grad.addColorStop(0, '#f8d36a');
      grad.addColorStop(1, 'rgba(248,211,106,0)');
      g.fillStyle = grad;
      g.fillRect(m, m, w - 2 * m, h * 0.72);
    }, { mode: 'screen' });
    ink(g, black, () => {
      rect(g, lx - w * 0.012, ly, w * 0.024, h * 0.5);
      poly(g, [[lx - w * 0.05, ly], [lx + w * 0.05, ly], [lx + w * 0.035, ly - h * 0.06], [lx - w * 0.035, ly - h * 0.06]]);
      poly(g, [[m, h * 0.7], [w - m, h * 0.66], [w - m, h * 0.72 + m], [m, h * 0.72 + m]]);
    }, { mode: 'source-over' });
    ink(g, gold, () => rect(g, lx - w * 0.03, ly - h * 0.05, w * 0.06, h * 0.045), { mode: 'source-over' });
    figure(g, w * 0.4, h * 0.69, h * 0.3, black, { arm: 0.9 });
    ink(g, black, () => {
      g.lineWidth = w * 0.006;
      g.beginPath();
      g.moveTo(w * 0.47, h * 0.52);
      g.lineTo(lx - w * 0.04, ly - h * 0.02);
      g.stroke();
    }, { mode: 'source-over' });
    ink(g, '#0a0a10', () => poly(g, [[w * 0.34, h * 0.69], [w * 0.46, h * 0.69], [m, h * 0.76], [m, h * 0.74]]), { alpha: 0.5 });
    line(g, 'THE LAMPLIGHTER', w / 2, h * 0.82, w - 2 * m, 'french', rose);
    billing(g, m, h * 0.84, w - 2 * m, h * 0.022, [['WALTER HAINES · IRENE DALE'], ['with SAM OKUN · LILA FARR · a STERLING production · directed by OTTO VANE', 0.62]], black);
    small(g, '41/107 · Property of National Screen Exchange · Must be returned', w / 2, h - m * 0.6, h * 0.011, black, 'center');
    age(g, w, h, r, 0.55);
    folds(g, w, h, 1, 3, 1);
  },
});

// 4. BANK STREET, 4 A.M., 1976: a photographic one-sheet, two-colour.
piece('poster-bankstreet', {
  family: 'poster', w: 540, h: 820, px: 210000, year: 1976,
  paint(g, w, h, r) {
    sheet(g, w, h, r, '#f0ece2');
    const m = w * 0.05, orange = '#e05a1f', black = '#151515';
    const n = noise(77);
    // A wet street in halftone: lamps, a cab's tail-lights, a figure.
    dots(g, m, m, w - 2 * m, h * 0.66, w * 0.012, black, (x, y) => {
      const u = (x - m) / (w - 2 * m), v = (y - m) / (h * 0.66);
      let d = 0.55 + 0.3 * n.fbm(u * 4, v * 6, 3) - 0.35 * Math.exp(-((u - 0.7) ** 2 + (v - 0.35) ** 2) * 30);
      d += v > 0.6 ? -0.25 * Math.abs(sin(u * 30 + v * 4)) : 0;
      if (Math.abs(u - 0.32) < 0.035 && v > 0.35 && v < 0.75) d = 0.95;
      if (Math.abs(u - 0.32) < 0.02 && v > 0.3 && v < 0.36) d = 0.95;
      return d;
    });
    ink(g, orange, () => {
      disc(g, w * 0.66, h * 0.5, w * 0.016);
      disc(g, w * 0.76, h * 0.5, w * 0.016);
      rect(g, w * 0.64, h * 0.52, w * 0.15, h * 0.08);
    }, { alpha: 0.75 });
    rect(g, m, h * 0.71, w - 2 * m, h * 0.006, orange);
    type(g, 'BANK STREET, 4 A.M.', m, h * 0.78, h * 0.05, 'gothic', { colour: black });
    small(g, 'The city was asleep. Nobody told Danny.', m, h * 0.81, h * 0.018, orange, 'left', 'bold');
    small(g, 'NICK ROSSO   ANNIE MAE GRANT   JULES FORTUNE   in a film by LEW TEPPER', m, h * 0.85, h * 0.016, black);
    small(g, 'Music by Benny Sato · Director of photography Ilse Varga · Produced by Mort Lipsky and Lew Tepper', m, h * 0.873, h * 0.012, black);
    small(g, 'A WEST TENTH FILMS release   R   RESTRICTED · Under 17 requires accompanying parent', m, h * 0.893, h * 0.012, black);
    small(g, '76/0412 · Printed in U.S.A.', m, h - m * 0.5, h * 0.011, black);
    age(g, w, h, r, 0.18);
    folds(g, w, h, 1, 3, 0.8);
    pins(g, w, h, r);
  },
});

// 5. THE TIDE TABLE, 1996: an art-house sheet, white space and laurels.
piece('poster-tidetable', {
  family: 'poster', w: 540, h: 800, px: 200000, year: 1996,
  paint(g, w, h, r) {
    sheet(g, w, h, r, '#f5f3ee');
    const m = w * 0.06, ink1 = '#27323a', sea = '#7fa3b2';
    // One photograph: a woman at a railing, the river beyond, cold blue.
    const x = m, y = m * 2.2, iw = w - 2 * m, ih = h * 0.5;
    rect(g, x, y, iw, ih, '#c9d6da');
    ink(g, sea, () => ridge(g, x, x + iw, y + ih * 0.55, ih * 0.04, y + ih, 9, sea, { scale: 6, sharp: 0 }));
    ink(g, '#56717c', () => skyline(g, x, x + iw, y + ih * 0.56, ih * 0.15, r, '#56717c', null, { wide: [0.02, 0.05] }));
    ink(g, '#2c3a40', () => {
      rect(g, x, y + ih * 0.78, iw, ih * 0.012);
      for (let i = 0; i < 14; i++) rect(g, x + i * iw / 13, y + ih * 0.78, iw * 0.004, ih * 0.22);
    });
    figure(g, x + iw * 0.64, y + ih, ih * 0.45, '#1f262a', { woman: true });
    type(g, 'THE TIDE TABLE', w / 2, y + ih + h * 0.09, h * 0.045, 'fairLight', { align: 'center', colour: ink1, track: 0.25 });
    small(g, 'a film by Mira Calloway', w / 2, y + ih + h * 0.125, h * 0.018, ink1, 'center');
    // Laurels for a festival that does not exist.
    for (const [cx, label] of [[w * 0.32, 'OFFICIAL SELECTION'], [w * 0.68, 'BEST FIRST FEATURE']]) {
      const cy = y + ih + h * 0.2;
      g.strokeStyle = ink1;
      g.lineWidth = w * 0.003;
      for (const s of [-1, 1])
        for (let i = 0; i < 7; i++) {
          const a = PI / 2 + s * (0.5 + i * 0.3);
          g.beginPath();
          g.ellipse(cx + cos(a) * w * 0.09, cy + sin(a) * w * 0.05, w * 0.012, w * 0.005, a + PI / 2, 0, tau);
          g.stroke();
        }
      small(g, label, cx, cy - h * 0.004, h * 0.0085, ink1, 'center', 'bold');
      small(g, 'Hudson River', cx, cy + h * 0.01, h * 0.008, ink1, 'center');
      small(g, 'Film Festival 1996', cx, cy + h * 0.022, h * 0.008, ink1, 'center');
    }
    small(g, 'SARA KELLER   DAVID OKORO   MAY TANAKA', w / 2, h * 0.86, h * 0.016, ink1, 'center');
    small(g, 'Pier Light Pictures · Opens Friday at the Bijou', w / 2, h * 0.885, h * 0.013, ink1, 'center');
    small(g, 'Printed by Spectrum Graphics, Long Island City', w / 2, h - m * 0.5, h * 0.01, '#888', 'center');
    tape(g, w, h, r, [0, 1]);
  },
});

// Night Owl bills, oldest first.
// 6. 1951: a letterpress bill in the boxing-poster way, wood type, red and
// black on buff, every line set to the full measure.
piece('poster-owl1951', {
  family: 'poster', w: 520, h: 800, px: 190000, year: 1951,
  paint(g, w, h, r) {
    sheet(g, w, h, r, '#efd9a6');
    const m = w * 0.05, red = '#b72a1f', black = '#1a1612';
    g.strokeStyle = black;
    g.lineWidth = w * 0.008;
    g.strokeRect(m * 0.6, m * 0.6, w - m * 1.2, h - m * 1.2);
    let y = m;
    const row = (text, face, share, colour) => {
      const s = (w - 2 * m) / typeWidth(text, 1, face);
      const size = min(s, h * share);
      y += size;
      type(g, text, w / 2, y, size, face, { align: 'center', colour });
      y += size * 0.25;
    };
    row('THE NIGHT OWL', 'french', 0.1, red);
    row('49 HUDSON STREET', 'gothic', 0.04, black);
    rect(g, m, y + 4, w - 2 * m, h * 0.004, black);
    y += h * 0.02;
    row('SATURDAY NOV. 10', 'gothic', 0.07, black);
    row('IN PERSON', 'slab', 0.035, red);
    row('CURLY MAYS', 'fat', 0.1, black);
    row('AND HIS RHYTHM FIVE', 'gothic', 0.05, black);
    rect(g, m, y + 4, w - 2 * m, h * 0.004, black);
    y += h * 0.02;
    row('ALSO · DELLA PRICE · SONGS', 'gothic', 0.045, red);
    row('DANCING 9 TILL 2', 'gothicWide', 0.06, black);
    row('ADMISSION 75¢ · TABLES $1', 'gothic', 0.04, black);
    row('ALL UNION MUSICIANS · LOCAL 802', 'gothicLight', 0.03, black);
    small(g, 'Union Show Print, 140 Christopher St. · 1951', m, h - m * 0.9, h * 0.014, black);
    bug(g, w - m * 1.8, h - m * 1.05, m * 0.4, black, '6');
    speckle(g, w, h, r, 700, '#efd9a6', 1.2);
    age(g, w, h, r, 0.4);
    pins(g, w, h, r);
  },
});

// 7. 1967: psychedelic, letters warped into a balloon, vibrating colours.
piece('poster-owl1967', {
  family: 'poster', w: 520, h: 800, px: 200000, year: 1967,
  paint(g, w, h, r) {
    sheet(g, w, h, r, '#f2e6c8');
    const orange = '#f26a2a', magenta = '#c12c86', green = '#3fae5a', violet = '#4a2b7a';
    for (let i = 0; i < 26; i++) {
      ink(g, i % 3 === 0 ? orange : i % 3 === 1 ? magenta : '#f2c83a', () => {
        g.beginPath();
        g.ellipse(w / 2, h * 0.42, w * (1.1 - i * 0.04), h * (0.8 - i * 0.028), 0, 0, tau);
        g.fill();
      }, { mode: 'source-over' });
    }
    // The title round an owl's two eyes.
    ink(g, violet, () => {
      for (const s of [-1, 1]) {
        disc(g, w / 2 + s * w * 0.15, h * 0.42, w * 0.13);
      }
    }, { mode: 'source-over' });
    ink(g, green, () => {
      for (const s of [-1, 1]) disc(g, w / 2 + s * w * 0.15, h * 0.42, w * 0.07);
    }, { mode: 'source-over' });
    ink(g, '#101010', () => {
      for (const s of [-1, 1]) disc(g, w / 2 + s * w * 0.15, h * 0.42, w * 0.03);
    }, { mode: 'source-over' });
    g.save();
    g.translate(w / 2, h * 0.2);
    g.scale(1, 1.6);
    line(g, 'NIGHT OWL', 0, 0, w * 0.82, 'decoBold', violet);
    g.restore();
    g.save();
    g.translate(w / 2, h * 0.68);
    g.scale(1, 1.8);
    line(g, 'ORRIN WALE', 0, 0, w * 0.8, 'decoBold', green);
    g.restore();
    ink(g, '#f6ecd2', () => {
      g.beginPath();
      g.roundRect(w * 0.12, h * 0.71, w * 0.76, h * 0.2, w * 0.05);
      g.fill();
    }, { mode: 'source-over' });
    line(g, 'ELECTRIC QUARTET', w / 2, h * 0.75, w * 0.6, 'fair', violet);
    line(g, 'FRI · SAT · MAY 26 · 27 · 1967', w / 2, h * 0.8, w * 0.66, 'fairBold', magenta);
    line(g, 'LIGHTS BY THE HUDSON JOY CO. · 49 HUDSON', w / 2, h * 0.84, w * 0.66, 'fair', violet);
    small(g, 'Tickets $2.50 at Side B Records & at the door · 9 p.m.', w / 2, h * 0.875, h * 0.017, '#101010', 'center', 'bold');
    small(g, 'Art: Kiki Morrow · Printed by the Free Press, 7 Bond St.', w / 2, h * 0.94, h * 0.012, '#3a2a40', 'center');
    age(g, w, h, r, 0.2);
    tape(g, w, h, r, [0, 1, 2, 3]);
  },
});

// 8. 1979: a photocopied bill, black on white, cut and pasted crooked.
piece('poster-owl1979', {
  family: 'poster', w: 500, h: 720, px: 150000, year: 1979,
  paint(g, w, h, r) {
    sheet(g, w, h, r, '#f1f0ea');
    const black = '#151515';
    const n = noise(9);
    // A grabbed photograph, blown out: a singer at a microphone.
    dots(g, w * 0.08, h * 0.2, w * 0.84, h * 0.44, w * 0.018, black, (x, y) => {
      const u = (x - w * 0.08) / (w * 0.84), v = (y - h * 0.2) / (h * 0.44);
      let d = 0.25 + 0.5 * n.fbm(u * 3, v * 3, 2);
      if ((u - 0.45) ** 2 / 0.02 + (v - 0.35) ** 2 / 0.04 < 1) d = 0.92;
      if (Math.abs(u - 0.45) < 0.16 && v > 0.5) d = 0.95;
      if (Math.abs(u - 0.7) < 0.01 && v > 0.3) d = 1;
      if ((u - 0.7) ** 2 / 0.002 + (v - 0.3) ** 2 / 0.003 < 1) d = 1;
      return d;
    });
    // Ransom-note words, each its own box at its own angle.
    const word = (text, x, y, s, a, inverse = false) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      const tw = typeWidth(text, s, 'gothic');
      if (inverse) rect(g, -tw / 2 - s * 0.2, -s * 1.2, tw + s * 0.4, s * 1.45, black);
      type(g, text, 0, 0, s, 'gothic', { align: 'center', colour: inverse ? '#f1f0ea' : black });
      g.restore();
    };
    word('MONDAYS', w * 0.32, h * 0.12, h * 0.07, -0.06, true);
    word('AT THE', w * 0.72, h * 0.1, h * 0.04, 0.08);
    word('OWL', w * 0.75, h * 0.17, h * 0.07, -0.03, true);
    word('LIVE:', w * 0.14, h * 0.69, h * 0.04, 0.05);
    word('THE SPLICES', w * 0.52, h * 0.76, h * 0.07, -0.04, true);
    word('+ CARBON COPY', w * 0.5, h * 0.84, h * 0.04, 0.03);
    word('SEPT 24 · $3', w * 0.6, h * 0.92, h * 0.045, -0.05, true);
    small(g, '49 HUDSON ST. 10PM  NO JAZZ TONIGHT SORRY VIC', w * 0.08, h * 0.97, h * 0.017, black, 'left', 'bold');
    // Copier grime.
    for (let i = 0; i < 400; i++) rect(g, r() * w, r() * h, r.range(0.5, 2), r.range(0.5, 2), 'rgba(20,20,20,0.5)');
    g.fillStyle = 'rgba(20,20,20,0.18)';
    g.fillRect(0, 0, w * 0.02, h);
    folds(g, w, h, 1, 1, 0.6);
    tape(g, w, h, r, [0, 3], '#d9d9c8');
  },
});

// 9. 1994: a bill for a Thursday residency, two inks on kraft, an upright
// bass cut out of the letters.
piece('poster-owl1994', {
  family: 'poster', w: 520, h: 780, px: 170000, year: 1994,
  paint(g, w, h, r) {
    sheet(g, w, h, r, '#c9a578');
    const m = w * 0.06, teal = '#1f6f73', cream = '#f4ead2', black = '#1c1a18';
    ink(g, teal, () => rect(g, m, m, w - 2 * m, h * 0.55));
    ink(g, cream, () => {
      // The bass: body, waist, neck, scroll.
      const cx = w / 2, cy = h * 0.4, s = h * 0.22;
      g.beginPath();
      g.ellipse(cx, cy + s * 0.35, s * 0.42, s * 0.48, 0, 0, tau);
      g.ellipse(cx, cy - s * 0.25, s * 0.32, s * 0.36, 0, 0, tau);
      g.fill();
      rect(g, cx - s * 0.05, cy - s * 1.3, s * 0.1, s * 1.1);
      disc(g, cx, cy - s * 1.32, s * 0.09);
    }, { mode: 'source-over' });
    ink(g, teal, () => {
      const cx = w / 2, cy = h * 0.4, s = h * 0.22;
      for (const k of [-1, 1]) {
        g.beginPath();
        g.ellipse(cx + k * s * 0.18, cy + s * 0.05, s * 0.025, s * 0.18, k * 0.2, 0, tau);
        g.fill();
      }
      for (let i = 0; i < 4; i++) rect(g, cx - s * 0.04 + i * s * 0.026, cy - s * 1.2, s * 0.006, s * 1.7);
    }, { mode: 'source-over' });
    line(g, 'THURSDAYS', w / 2, h * 0.67, w - 2 * m, 'gothicWide', black);
    line(g, 'THE LUCIA FERRO TRIO', w / 2, h * 0.725, w - 2 * m, 'gothic', teal);
    line(g, 'ALL FEBRUARY · FROM THE 10TH · 9 & 11', w / 2, h * 0.765, w - 2 * m, 'gothicLight', black);
    line(g, 'THE NIGHT OWL · 49 HUDSON ST · $8 · TWO-DRINK MINIMUM', w / 2, h * 0.8, w - 2 * m, 'gothicLight', black);
    small(g, 'Printed at Pier Graphics · 1994', m, h - m * 0.6, h * 0.014, black);
    speckle(g, w, h, r, 500, '#c9a578');
    pins(g, w, h, r);
  },
});

// 10. 2026: a screen print for this month's Thursdays: three inks, an owl
// on the keys.
piece('poster-owl2026', {
  family: 'poster', w: 520, h: 760, px: 180000, year: 2026,
  paint(g, w, h, r) {
    sheet(g, w, h, r, '#f1ebdd');
    const m = w * 0.06, plum = '#3b2440', mustard = '#e0a92e', coral = '#e46a50';
    ink(g, plum, () => rect(g, m, m, w - 2 * m, h * 0.58));
    // Piano keys along the foot of the picture.
    ink(g, '#f1ebdd', () => {
      for (let i = 0; i < 14; i++) rect(g, m + i * (w - 2 * m) / 14 + 1, h * 0.5, (w - 2 * m) / 14 - 3, h * 0.1);
    }, { mode: 'source-over' });
    ink(g, plum, () => {
      for (let i = 0; i < 14; i++) if (![2, 6, 9, 13].includes(i)) rect(g, m + (i + 0.65) * (w - 2 * m) / 14, h * 0.5, (w - 2 * m) / 25, h * 0.06);
    }, { mode: 'source-over' });
    // The owl, built of flat shapes, sitting on the keys.
    const cx = w / 2, cy = h * 0.34, s = w * 0.2;
    ink(g, mustard, () => {
      g.beginPath();
      g.ellipse(cx, cy + s * 0.2, s * 0.8, s, 0, 0, tau);
      g.fill();
      poly(g, [[cx - s * 0.75, cy - s * 0.3], [cx - s * 0.55, cy - s * 1.05], [cx - s * 0.25, cy - s * 0.6]]);
      poly(g, [[cx + s * 0.75, cy - s * 0.3], [cx + s * 0.55, cy - s * 1.05], [cx + s * 0.25, cy - s * 0.6]]);
    }, { mode: 'source-over' });
    ink(g, coral, () => {
      for (const k of [-1, 1]) disc(g, cx + k * s * 0.35, cy - s * 0.2, s * 0.3);
      poly(g, [[cx - s * 0.08, cy], [cx + s * 0.08, cy], [cx, cy + s * 0.18]]);
    }, { off: [1.5, -1] });
    ink(g, plum, () => {
      for (const k of [-1, 1]) disc(g, cx + k * s * 0.35, cy - s * 0.2, s * 0.11);
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
        g.beginPath();
        g.arc(cx + (i - 2) * s * 0.25 + (j % 2) * s * 0.12, cy + s * (0.45 + j * 0.2), s * 0.08, 0, PI);
        g.lineWidth = s * 0.035;
        g.stroke();
      }
    });
    line(g, 'JUNE LEE TRIO', w / 2, h * 0.69, w - 2 * m, 'fairBold', plum, { max: h * 0.06 });
    line(g, 'THURSDAYS IN OCTOBER · 9 & 11', w / 2, h * 0.735, w - 2 * m, 'gothic', coral, { max: h * 0.03 });
    line(g, 'OCT 1 · 8 · 15 · 22 · 29', w / 2, h * 0.772, (w - 2 * m) * 0.7, 'gothicLight', plum, { max: h * 0.024 });
    line(g, 'THE NIGHT OWL · 49 HUDSON STREET · SINCE 1933', w / 2, h * 0.81, w - 2 * m, 'gothicLight', plum, { max: h * 0.022 });
    small(g, 'June Lee piano · E. Marsh bass · F. Ortega drums · two-drink minimum at the tables', w / 2, h * 0.865, h * 0.015, plum, 'center');
    small(g, 'Screen printed by hand in an edition of 60, 49 Hudson, third floor', w / 2, h - m * 0.5, h * 0.012, '#6a5a60', 'center');
    // A second pull of the mustard, a hair off, in the margins: the screen's edge.
    ink(g, mustard, () => rect(g, m * 0.4, h - m * 0.3, w * 0.1, m * 0.05), { alpha: 0.5 });
  },
});
