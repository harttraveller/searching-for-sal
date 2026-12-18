// Railway, steamer and airline bills of real places by companies that never
// ran, a city by night, a letting bill for this block, and the sky as a
// destination. Flat colour, two to four inks, a printer's line and a union
// label in the margin, the way a commercial studio of each decade set them.
import { piece } from './registry.js';
import { stockOf, ink, poly, disc, rect, ridge, small, serif, line, bug, folds, tape, pins, age, speckle, figure, skyline, mix, css } from './poster-press.js';
import { type } from './type.js';
import { tau, PI, sin, cos, min, max } from './kit.js';

// The common frame of a travel bill: picture block on top, lettering band
// below, printer's line in the foot margin.
function bill(g, w, h, r, { stock = '#eee2c6', margin = 0.045, band = 0.26 } = {}) {
  stockOf(g, w, h, r, stock, 0.5);
  const m = w * margin;
  return { m, x: m, y: m, iw: w - 2 * m, ih: h * (1 - band) - m, by: h * (1 - band), bh: h * band - m * 1.6 };
}
function foot(g, w, h, m, text, local = '6', colour = '#3a3530') {
  small(g, text, m, h - m * 0.45, m * 0.36, colour);
  bug(g, w - m * 1.6, h - m * 0.62, m * 0.42, colour, local);
}

// 1. The Catskills by the Hudson Line, 1937: river, mountains, a streamlined
// engine along the east shore.
piece('poster-catskills', {
  family: 'poster', w: 600, h: 900, px: 230000, year: 1937,
  paint(g, w, h, r) {
    const { m, x, y, iw, ih, by } = bill(g, w, h, r, { stock: '#efe3c2' });
    const sky = '#e6a25a', far = '#7f8f9a', mid = '#3f6a6e', near = '#22403f', river = '#9cc0bf', red = '#b23a26';
    ink(g, sky, () => rect(g, x, y, iw, ih * 0.6));
    ink(g, '#f6d38a', () => disc(g, x + iw * 0.7, y + ih * 0.3, iw * 0.09));
    ink(g, far, () => ridge(g, x, x + iw, y + ih * 0.42, ih * 0.16, y + ih * 0.7, 11, far, { scale: 2.2 }));
    ink(g, mid, () => ridge(g, x, x + iw, y + ih * 0.56, ih * 0.12, y + ih * 0.8, 23, mid, { scale: 3 }), { off: [1.5, 0] });
    ink(g, river, () => rect(g, x, y + ih * 0.64, iw, ih * 0.16));
    ink(g, '#d8e6df', () => {
      for (let i = 0; i < 9; i++) rect(g, x + iw * r.range(0.05, 0.8), y + ih * r.range(0.66, 0.78), iw * r.range(0.04, 0.12), ih * 0.004);
    });
    ink(g, near, () => {
      poly(g, [[x, y + ih * 0.78], [x + iw, y + ih * 0.74], [x + iw, y + ih], [x, y + ih]]);
    });
    // The train: a streamlined engine and four cars on the shore embankment.
    ink(g, '#1c1d1f', () => {
      const ty = y + ih * 0.86, th = ih * 0.05;
      g.beginPath();
      g.moveTo(x + iw * 0.12, ty + th);
      g.lineTo(x + iw * 0.12, ty + th * 0.2);
      g.quadraticCurveTo(x + iw * 0.13, ty - th * 0.1, x + iw * 0.2, ty - th * 0.1);
      g.lineTo(x + iw * 0.95, ty - th * 0.3);
      g.lineTo(x + iw * 0.95, ty + th);
      g.fill();
    });
    ink(g, red, () => {
      const ty = y + ih * 0.86, th = ih * 0.05;
      rect(g, x + iw * 0.14, ty + th * 0.35, iw * 0.81, th * 0.18);
      for (let i = 0; i < 18; i++) rect(g, x + iw * (0.26 + i * 0.038), ty + th * 0.02, iw * 0.022, th * 0.2);
    });
    ink(g, '#f6e3a4', () => {
      const ty = y + ih * 0.86, th = ih * 0.05;
      disc(g, x + iw * 0.135, ty + th * 0.25, th * 0.14);
      for (let i = 0; i < 4; i++) rect(g, x + iw * (0.3 + i * 0.165), ty + th * 0.62, iw * 0.12, th * 0.04);
      g.globalAlpha = 0.5;
      for (let i = 0; i < 6; i++) disc(g, x + iw * (0.2 - i * 0.03), ty - th * (0.6 + i * 0.5), th * (0.3 + i * 0.12));
    }, { mode: 'source-over' });
    ink(g, '#2c2a28', () => rect(g, x, by - m * 0.2, iw, m * 0.12));
    line(g, 'THE CATSKILLS', w / 2, by + h * 0.085, iw, 'decoBold', red);
    line(g, 'BY THE HUDSON LINE', w / 2, by + h * 0.13, iw * 0.7, 'fair', '#22403f');
    line(g, 'HUDSON VALLEY RAILWAY · FROM GRAND CENTRAL · 3 HOURS', w / 2, by + h * 0.165, iw * 0.92, 'gothicLight', '#22403f');
    foot(g, w, h, m, 'Litho. in U.S.A. by Mott & Lyle, 228 West 18th St., N.Y. · Form 37-4');
    age(g, w, h, r, 0.3);
    folds(g, w, h, 1, 1, 0.7);
  },
});

// 2. A steamer to an island that is not on any chart, 1952.
piece('poster-merrow', {
  family: 'poster', w: 600, h: 880, px: 220000, year: 1952,
  paint(g, w, h, r) {
    const { m, x, y, iw, ih, by } = bill(g, w, h, r, { stock: '#f2ead6', band: 0.3 });
    const sea = '#24597a', teal = '#4fa39b', sand = '#f0c46c', coral = '#e0563c', navy = '#162a44';
    ink(g, '#bfe0e0', () => rect(g, x, y, iw, ih));
    ink(g, sand, () => disc(g, x + iw * 0.22, y + ih * 0.22, iw * 0.12));
    ink(g, teal, () => ridge(g, x + iw * 0.35, x + iw, y + ih * 0.5, ih * 0.16, y + ih * 0.56, 5, teal, { scale: 1.4, sharp: 0.2 }));
    ink(g, sea, () => rect(g, x, y + ih * 0.55, iw, ih * 0.45));
    // Swell as rows of flat crescents.
    ink(g, '#3f86a0', () => {
      for (let row = 0; row < 7; row++)
        for (let i = 0; i < 9; i++) {
          const cx = x + iw * ((i + (row % 2) * 0.5) / 8.5), cy = y + ih * (0.6 + row * 0.06);
          g.beginPath();
          g.ellipse(cx, cy, iw * 0.05, ih * 0.008, 0, PI, tau);
          g.fill();
        }
    });
    // The steamer, bow on, white with a red funnel.
    const sx = x + iw * 0.42, sy = y + ih * 0.62, s = iw * 0.5;
    ink(g, '#f6f1e6', () => {
      poly(g, [[sx - s * 0.4, sy], [sx + s * 0.4, sy - s * 0.02], [sx + s * 0.32, sy + s * 0.12], [sx - s * 0.33, sy + s * 0.13]]);
      rect(g, sx - s * 0.25, sy - s * 0.12, s * 0.5, s * 0.12);
      rect(g, sx - s * 0.14, sy - s * 0.2, s * 0.3, s * 0.08);
    }, { mode: 'source-over' });
    ink(g, coral, () => poly(g, [[sx + s * 0.02, sy - s * 0.2], [sx + s * 0.04, sy - s * 0.34], [sx + s * 0.13, sy - s * 0.34], [sx + s * 0.12, sy - s * 0.2]]));
    ink(g, navy, () => {
      rect(g, sx - s * 0.4, sy + s * 0.05, s * 0.78, s * 0.025);
      for (let i = 0; i < 7; i++) disc(g, sx - s * 0.2 + i * s * 0.065, sy - s * 0.06, s * 0.012);
      rect(g, sx + s * 0.02, sy - s * 0.31, s * 0.11, s * 0.025);
    });
    ink(g, navy, () => rect(g, x, by - m * 0.1, iw, h * 0.3 - m * 0.9));
    line(g, 'MERROW ISLAND', w / 2, by + h * 0.085, iw * 0.92, 'fairBold', sand, { max: h * 0.068 });
    line(g, 'DAILY FROM THE BATTERY · 9 A.M.', w / 2, by + h * 0.135, iw * 0.78, 'fair', '#f2ead6');
    line(g, 'THREE HOURS ON THE OPEN SOUND · RETURN FARE $2.40', w / 2, by + h * 0.175, iw * 0.86, 'gothicLight', '#9fd0c8');
    line(g, 'HARBOR & SOUND STEAMBOAT CO.', w / 2, by + h * 0.225, iw * 0.6, 'slab', coral);
    foot(g, w, h, m, 'Printed by the Bowne-Ferris Co., 41 Pearl St., New York · 8-52', '6', '#2a3a48');
    age(g, w, h, r, 0.22);
    tape(g, w, h, r, [0, 1]);
  },
});

// 3. An airline to Ponce, out of Idlewild, 1958.
piece('poster-ponce', {
  family: 'poster', w: 600, h: 900, px: 220000, year: 1958,
  paint(g, w, h, r) {
    const { m, x, y, iw, ih, by } = bill(g, w, h, r, { stock: '#f4ecda', band: 0.28 });
    const sun = '#f7b733', pink = '#e8607a', green = '#2f7a4e', blue = '#2a6fb0', dark = '#1d2a36';
    ink(g, pink, () => rect(g, x, y, iw, ih));
    ink(g, sun, () => disc(g, x + iw * 0.5, y + ih * 0.5, iw * 0.32));
    // Palms, flat, two greens off register.
    for (const [px, tilt, k] of [[0.18, -0.2, 1], [0.82, 0.25, 0.85], [0.66, 0.1, 0.65]]) {
      const bx = x + iw * px, base = y + ih, top = y + ih * (1 - 0.72 * k);
      ink(g, dark, () => {
        g.lineWidth = iw * 0.022 * k;
        g.beginPath();
        g.moveTo(bx, base);
        g.quadraticCurveTo(bx + iw * tilt * 0.2, (base + top) / 2, bx + iw * tilt * 0.35, top);
        g.stroke();
      });
      ink(g, green, () => {
        const tx = bx + iw * tilt * 0.35;
        for (let i = 0; i < 7; i++) {
          const a = -PI / 2 + (i - 3) * 0.48;
          g.beginPath();
          g.moveTo(tx, top);
          g.quadraticCurveTo(tx + cos(a) * iw * 0.16 * k, top + sin(a) * iw * 0.1 * k, tx + cos(a) * iw * 0.24 * k, top + sin(a) * iw * 0.06 * k + iw * 0.08 * k);
          g.quadraticCurveTo(tx + cos(a) * iw * 0.14 * k, top + sin(a) * iw * 0.06 * k + iw * 0.02, tx, top);
          g.fill();
        }
      }, { off: [2, 1] });
    }
    // The airliner crossing the sun.
    ink(g, '#f8f4ea', () => {
      const px = x + iw * 0.5, py = y + ih * 0.36, s = iw * 0.42;
      poly(g, [[px - s * 0.5, py], [px + s * 0.5, py - s * 0.06], [px + s * 0.52, py - s * 0.02], [px - s * 0.48, py + s * 0.05]]);
      poly(g, [[px - s * 0.05, py], [px + s * 0.12, py - s * 0.02], [px - s * 0.2, py + s * 0.24], [px - s * 0.3, py + s * 0.24]]);
      poly(g, [[px + s * 0.38, py - s * 0.04], [px + s * 0.48, py - s * 0.05], [px + s * 0.5, py - s * 0.18], [px + s * 0.45, py - s * 0.18]]);
    }, { mode: 'source-over' });
    type(g, 'PONCE', w / 2, by + h * 0.1, h * 0.09, 'fat', { align: 'center', colour: blue });
    line(g, 'PUERTO RICO', w / 2, by + h * 0.145, iw * 0.5, 'fair', pink);
    line(g, 'ISLAND AIR LINES · NONSTOP FROM IDLEWILD', w / 2, by + h * 0.185, iw * 0.9, 'gothic', dark);
    line(g, 'SIX HOURS BY DC-6B · DAILY EXCEPT TUESDAY', w / 2, by + h * 0.215, iw * 0.8, 'gothicLight', dark);
    foot(g, w, h, m, 'Island Air Lines, 545 Fifth Avenue, New York 17 · Printed in U.S.A.', '6', dark);
    age(g, w, h, r, 0.26);
    folds(g, w, h, 1, 2, 0.8);
  },
});

// 4. The line home for Luca: New York, Naples, Bari, 1955.
piece('poster-adriatica', {
  family: 'poster', w: 640, h: 900, px: 240000, year: 1955,
  paint(g, w, h, r) {
    const { m, x, y, iw, ih, by } = bill(g, w, h, r, { stock: '#f1e4c8', band: 0.24 });
    const sky = '#f2c15a', sea = '#16607c', white = '#f7f0df', stone = '#e7c98f', rust = '#b9472b', dark = '#1e2b33';
    ink(g, sky, () => rect(g, x, y, iw, ih));
    ink(g, sea, () => rect(g, x, y + ih * 0.62, iw, ih * 0.38), { mode: 'source-over' });
    // Bari old town on the mole: a basilica, its campanile, white houses.
    ink(g, stone, () => {
      for (let i = 0; i < 14; i++) {
        const bw = iw * r.range(0.05, 0.1), bh = ih * r.range(0.08, 0.2);
        rect(g, x + iw * (0.38 + i * 0.045), y + ih * 0.62 - bh, bw, bh);
      }
      rect(g, x + iw * 0.6, y + ih * 0.3, iw * 0.06, ih * 0.32);
      poly(g, [[x + iw * 0.6, y + ih * 0.3], [x + iw * 0.63, y + ih * 0.25], [x + iw * 0.66, y + ih * 0.3]]);
      poly(g, [[x + iw * 0.68, y + ih * 0.62], [x + iw * 0.68, y + ih * 0.44], [x + iw * 0.76, y + ih * 0.38], [x + iw * 0.84, y + ih * 0.44], [x + iw * 0.84, y + ih * 0.62]]);
    }, { mode: 'source-over' });
    ink(g, rust, () => {
      for (let i = 0; i < 12; i++) rect(g, x + iw * (0.4 + i * 0.048), y + ih * r.range(0.5, 0.58), iw * 0.012, ih * 0.02);
      disc(g, x + iw * 0.76, y + ih * 0.47, iw * 0.02);
    });
    // The liner, broadside, coming in.
    const sx = x + iw * 0.05, sy = y + ih * 0.74, s = iw * 0.62;
    ink(g, dark, () => poly(g, [[sx, sy], [sx + s, sy - s * 0.03], [sx + s * 0.95, sy + s * 0.1], [sx + s * 0.05, sy + s * 0.1]]));
    ink(g, white, () => {
      rect(g, sx + s * 0.15, sy - s * 0.09, s * 0.7, s * 0.09);
      rect(g, sx + s * 0.28, sy - s * 0.15, s * 0.42, s * 0.06);
    }, { mode: 'source-over' });
    ink(g, rust, () => {
      for (const k of [0.4, 0.55]) poly(g, [[sx + s * k, sy - s * 0.15], [sx + s * (k + 0.01), sy - s * 0.27], [sx + s * (k + 0.08), sy - s * 0.27], [sx + s * (k + 0.08), sy - s * 0.15]]);
      rect(g, sx + s * 0.02, sy + s * 0.07, s * 0.94, s * 0.012);
    });
    ink(g, dark, () => {
      for (let i = 0; i < 14; i++) disc(g, sx + s * (0.18 + i * 0.045), sy - s * 0.045, s * 0.008);
    });
    ink(g, '#2a7d96', () => {
      for (let i = 0; i < 10; i++) rect(g, x + iw * r.range(0, 0.9), y + ih * r.range(0.86, 0.98), iw * r.range(0.05, 0.15), ih * 0.005);
    });
    ink(g, dark, () => rect(g, x, by - m * 0.1, iw, m * 0.1));
    line(g, 'NEW YORK · NAPOLI · BARI', w / 2, by + h * 0.07, iw, 'gothicWide', rust);
    line(g, 'LINEA ADRIATICA', w / 2, by + h * 0.135, iw * 0.82, 'modern', dark);
    line(g, 'SAILINGS FORTNIGHTLY FROM PIER 84 · TOURIST CLASS FROM $210', w / 2, by + h * 0.175, iw * 0.9, 'gothicLight', dark);
    foot(g, w, h, m, 'Linea Adriatica S.p.A., 24 State Street, New York 4 · Stampato in Italia · Bari 1955', '', dark);
    age(g, w, h, r, 0.34);
    folds(g, w, h, 1, 1, 0.9);
  },
});

// 5. The Kerry coast by the western railway, about 1949.
piece('poster-kerry', {
  family: 'poster', w: 600, h: 880, px: 210000, year: 1949,
  paint(g, w, h, r) {
    const { m, x, y, iw, ih, by } = bill(g, w, h, r, { stock: '#eef0e4', band: 0.25 });
    const sky = '#cfe0e0', hill = '#5c8f53', hill2 = '#3d6b42', sea = '#4b7f98', cream = '#f5ecd4', ochre = '#c98a2f', dark = '#20302c';
    ink(g, sky, () => rect(g, x, y, iw, ih));
    ink(g, '#ffffff', () => {
      for (let i = 0; i < 5; i++) {
        g.beginPath();
        g.ellipse(x + iw * r.range(0.1, 0.9), y + ih * r.range(0.08, 0.3), iw * r.range(0.08, 0.16), ih * 0.03, 0, 0, tau);
        g.fill();
      }
    }, { mode: 'source-over', alpha: 0.7 });
    ink(g, sea, () => rect(g, x, y + ih * 0.5, iw, ih * 0.5));
    ink(g, '#9ab7b0', () => ridge(g, x, x + iw * 0.6, y + ih * 0.5, ih * 0.1, y + ih * 0.52, 3, '#9ab7b0', { scale: 1.5 }));
    ink(g, hill, () => ridge(g, x + iw * 0.3, x + iw, y + ih * 0.32, ih * 0.22, y + ih, 41, hill, { scale: 1.2, sharp: 0.1 }));
    ink(g, hill2, () => ridge(g, x + iw * 0.5, x + iw, y + ih * 0.62, ih * 0.1, y + ih, 7, hill2, { scale: 2 }), { off: [1, 1] });
    // Stone walls, a white cottage, the line along the cliff.
    ink(g, cream, () => {
      rect(g, x + iw * 0.62, y + ih * 0.46, iw * 0.12, ih * 0.06);
    }, { mode: 'source-over' });
    ink(g, dark, () => {
      poly(g, [[x + iw * 0.6, y + ih * 0.465], [x + iw * 0.68, y + ih * 0.42], [x + iw * 0.76, y + ih * 0.465]]);
      g.lineWidth = ih * 0.004;
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        g.moveTo(x + iw * 0.4, y + ih * (0.6 + i * 0.06));
        g.quadraticCurveTo(x + iw * 0.7, y + ih * (0.56 + i * 0.07), x + iw, y + ih * (0.62 + i * 0.05));
        g.stroke();
      }
      rect(g, x + iw * 0.06, y + ih * 0.88, iw * 0.4, ih * 0.025);
    });
    ink(g, ochre, () => {
      rect(g, x + iw * 0.1, y + ih * 0.865, iw * 0.08, ih * 0.025);
      for (let i = 0; i < 3; i++) rect(g, x + iw * (0.19 + i * 0.085), y + ih * 0.868, iw * 0.075, ih * 0.02);
    });
    line(g, 'KERRY', w / 2, by + h * 0.1, iw * 0.6, 'fat', '#2f5a3a');
    line(g, 'THE WESTERN SHORE BY RAIL', w / 2, by + h * 0.145, iw * 0.84, 'fair', dark);
    line(g, 'GREAT SOUTHERN & WESTERN · TRALEE · DINGLE · VALENTIA', w / 2, by + h * 0.18, iw * 0.92, 'gothicLight', dark);
    foot(g, w, h, m, 'Printed in Ireland by Healy & Sons, Dublin · 1949', '', dark);
    age(g, w, h, r, 0.3);
    pins(g, w, h, r);
  },
});

// 6. The steamer up to Bear Mountain, about 1934: a Palisades cliff.
piece('poster-palisade', {
  family: 'poster', w: 560, h: 860, px: 200000, year: 1934,
  paint(g, w, h, r) {
    const { m, x, y, iw, ih, by } = bill(g, w, h, r, { stock: '#efe0c0', band: 0.25 });
    const sky = '#f0d9a0', cliff = '#8a4b32', cliff2 = '#5a2e22', river = '#3b6e86', black = '#1b1a19', red = '#c2372a';
    ink(g, sky, () => rect(g, x, y, iw, ih));
    ink(g, river, () => rect(g, x, y + ih * 0.6, iw, ih * 0.4));
    ink(g, cliff, () => poly(g, [[x, y + ih * 0.15], [x + iw * 0.34, y + ih * 0.2], [x + iw * 0.42, y + ih * 0.62], [x, y + ih * 0.62]]));
    ink(g, cliff2, () => {
      for (let i = 0; i < 8; i++) rect(g, x + iw * (0.03 + i * 0.045), y + ih * (0.2 + (i % 3) * 0.02), iw * 0.012, ih * 0.4);
    });
    ink(g, '#6a8a5a', () => ridge(g, x + iw * 0.4, x + iw, y + ih * 0.5, ih * 0.1, y + ih * 0.61, 19, '#6a8a5a', { scale: 2 }));
    // The sidewheeler, white with black stacks.
    const sx = x + iw * 0.38, sy = y + ih * 0.74, s = iw * 0.56;
    ink(g, '#f6efe2', () => {
      poly(g, [[sx, sy], [sx + s, sy - s * 0.02], [sx + s * 0.96, sy + s * 0.06], [sx + s * 0.03, sy + s * 0.07]]);
      rect(g, sx + s * 0.1, sy - s * 0.12, s * 0.8, s * 0.12);
      rect(g, sx + s * 0.2, sy - s * 0.18, s * 0.6, s * 0.06);
    }, { mode: 'source-over' });
    ink(g, black, () => {
      for (const k of [0.4, 0.56]) rect(g, sx + s * k, sy - s * 0.32, s * 0.05, s * 0.14);
      g.beginPath();
      g.arc(sx + s * 0.5, sy - s * 0.02, s * 0.1, PI, tau);
      g.fill();
      for (let i = 0; i < 16; i++) rect(g, sx + s * (0.12 + i * 0.048), sy - s * 0.09, s * 0.02, s * 0.04);
    });
    ink(g, '#d8e8ee', () => {
      for (let i = 0; i < 8; i++) rect(g, sx - s * 0.2 + r() * s * 0.2, sy + s * (0.05 + i * 0.015), s * r.range(0.1, 0.3), s * 0.005);
    });
    type(g, 'BEAR MOUNTAIN', w / 2, by + h * 0.075, h * 0.062, 'french', { align: 'center', colour: red });
    line(g, 'BY THE PALISADE STEAMERS', w / 2, by + h * 0.12, iw * 0.84, 'gothic', black);
    line(g, 'FROM WEST 42ND ST. 9:40 A.M. · ROUND TRIP $1.25 · MUSIC ABOARD', w / 2, by + h * 0.155, iw * 0.94, 'gothicLight', black);
    line(g, 'PALISADE STEAMBOAT COMPANY', w / 2, by + h * 0.19, iw * 0.62, 'slab', cliff2);
    foot(g, w, h, m, 'Kessler Litho Co., 10 Desbrosses St., N.Y.', '6', black);
    age(g, w, h, r, 0.42);
    folds(g, w, h, 1, 1, 1);
    speckle(g, w, h, r, 300, '#efe0c0');
  },
});

// 7. New York by night from a sightseeing coach, the year of the fair.
piece('poster-bynight', {
  family: 'poster', w: 600, h: 900, px: 230000, year: 1939,
  paint(g, w, h, r) {
    const { m, x, y, iw, ih, by } = bill(g, w, h, r, { stock: '#ece2ca', band: 0.22 });
    const night = '#141c3a', deep = '#25306a', gold = '#f3c64d', cream = '#f5ead0', red = '#d1402e';
    ink(g, night, () => rect(g, x, y, iw, ih));
    ink(g, deep, () => {
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        g.moveTo(x + iw * (0.3 + i * 0.08), y + ih);
        g.lineTo(x + iw * (0.1 + i * 0.16), y);
        g.lineTo(x + iw * (0.14 + i * 0.16), y);
        g.closePath();
        g.fill();
      }
    }, { mode: 'screen', alpha: 0.6 });
    ink(g, '#f7f1dd', () => {
      for (let i = 0; i < 70; i++) disc(g, x + r() * iw, y + r() * ih * 0.4, iw * 0.0025);
    }, { mode: 'source-over' });
    ink(g, '#0b0f20', () => skyline(g, x, x + iw, y + ih * 0.8, ih * 0.6, r, '#0b0f20', null, { wide: [0.05, 0.11] }));
    ink(g, gold, () => {
      for (let i = 0; i < 500; i++) {
        const xx = x + r() * iw, yy = y + ih * (0.3 + r() * 0.5);
        rect(g, xx, yy, iw * 0.004, ih * 0.005);
      }
    }, { mode: 'source-over', alpha: 0.85 });
    ink(g, '#2a3a6a', () => rect(g, x, y + ih * 0.8, iw, ih * 0.2));
    ink(g, gold, () => {
      for (let i = 0; i < 30; i++) rect(g, x + iw * r(), y + ih * (0.82 + r() * 0.16), iw * 0.002, ih * r.range(0.02, 0.08));
    }, { alpha: 0.5, mode: 'screen' });
    // The coach, open top, in red.
    ink(g, red, () => {
      const cx = x + iw * 0.08, cy = y + ih * 0.92, s = iw * 0.4;
      g.beginPath();
      g.roundRect(cx, cy - s * 0.14, s, s * 0.14, s * 0.03);
      g.fill();
    }, { mode: 'source-over' });
    ink(g, '#101010', () => {
      const cx = x + iw * 0.08, cy = y + ih * 0.92, s = iw * 0.4;
      disc(g, cx + s * 0.2, cy, s * 0.04);
      disc(g, cx + s * 0.8, cy, s * 0.04);
      for (let i = 0; i < 8; i++) disc(g, cx + s * (0.12 + i * 0.1), cy - s * 0.16, s * 0.022);
    });
    line(g, 'NEW YORK BY NIGHT', w / 2, by + h * 0.075, iw, 'decoBold', night);
    line(g, 'LIBERTY SIGHTSEEING COACHES · NIGHTLY 8 P.M. FROM TIMES SQUARE · $1.50', w / 2, by + h * 0.115, iw * 0.95, 'gothicLight', night);
    line(g, 'CHINATOWN · THE BOWERY · THE VILLAGE · HARLEM', w / 2, by + h * 0.155, iw * 0.9, 'fair', red);
    foot(g, w, h, m, 'Liberty Sightseeing Corp., 1560 Broadway · Printed in U.S.A. · 1939', '6', night);
    age(g, w, h, r, 0.2);
  },
});

// 8. A transit diagram of a system the city never built, 1964.
piece('poster-transit', {
  family: 'poster', w: 700, h: 900, px: 260000, year: 1964,
  paint(g, w, h, r) {
    stockOf(g, w, h, r, '#f3f0e6', 0.4);
    const m = w * 0.05;
    rect(g, m, m, w - 2 * m, h * 0.1, '#1b1b1b');
    type(g, 'NORTH RIVER RAPID TRANSIT', m * 1.5, m + h * 0.06, h * 0.034, 'grot', { colour: '#f3f0e6' });
    small(g, 'SYSTEM MAP · EFFECTIVE SEPTEMBER 1964', m * 1.5, m + h * 0.087, h * 0.014, '#f3f0e6', 'left');
    // A river.
    ink(g, '#bcd8e8', () => {
      g.lineWidth = w * 0.07;
      g.beginPath();
      g.moveTo(w * 0.12, h * 0.15);
      g.lineTo(w * 0.12, h * 0.55);
      g.lineTo(w * 0.3, h * 0.88);
      g.stroke();
    });
    const lines = [
      ['A', '#d8452e', [[0.25, 0.2], [0.25, 0.5], [0.45, 0.7], [0.45, 0.88]]],
      ['B', '#f0a21d', [[0.65, 0.18], [0.65, 0.4], [0.35, 0.4], [0.2, 0.55]]],
      ['C', '#2a7fc0', [[0.2, 0.3], [0.85, 0.3], [0.85, 0.82]]],
      ['D', '#3e9a4a', [[0.45, 0.18], [0.45, 0.6], [0.75, 0.6], [0.75, 0.88]]],
      ['E', '#8a4fa0', [[0.3, 0.75], [0.6, 0.75], [0.6, 0.5], [0.85, 0.5]]],
    ];
    const stops = ['Perry', 'Charles', 'Gansevoort', 'Canal', 'Hudson Yards', 'Bethune', 'Tenth Ave', 'Chambers', 'Morton', 'Clarkson', 'Abingdon', 'Jane', 'Horatio', 'Vestry', 'Laight', 'Desbrosses', 'Spring', 'Barrow', 'Leroy', 'Bank', 'Greenwich', 'West 14', 'West 23', 'Pier 46', 'Christopher'];
    let k = 0;
    for (const [name, colour, pts] of lines) {
      g.lineWidth = w * 0.016;
      g.lineJoin = 'round';
      g.strokeStyle = colour;
      g.beginPath();
      pts.forEach(([u, v], i) => (i ? g.lineTo(u * w, v * h) : g.moveTo(u * w, v * h)));
      g.stroke();
      for (let i = 0; i < pts.length - 1; i++)
        for (let t = 0; t < 1; t += 0.5) {
          const u = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, v = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t;
          g.fillStyle = '#ffffff';
          g.strokeStyle = '#1b1b1b';
          g.lineWidth = w * 0.004;
          g.beginPath();
          g.arc(u * w, v * h, w * 0.011, 0, tau);
          g.fill();
          g.stroke();
          small(g, stops[k++ % stops.length], u * w + w * 0.018, v * h - h * 0.008, h * 0.014, '#1b1b1b');
        }
      const [u, v] = pts[0];
      disc(g, u * w, v * h - h * 0.03, w * 0.022, colour);
      type(g, name, u * w, v * h - h * 0.022, w * 0.022, 'grot', { align: 'center', colour: '#ffffff' });
    }
    rect(g, m, h * 0.9, w - 2 * m, h * 0.002, '#1b1b1b');
    small(g, 'Fare 15¢ · Free transfer at Canal and at Chambers · Trains every 4 minutes in rush hours', m, h * 0.925, h * 0.015, '#1b1b1b');
    small(g, 'North River Rapid Transit Authority · 370 Jay Street · Form NR-211', m, h * 0.95, h * 0.013, '#555');
    bug(g, w - m * 1.6, h * 0.94, m * 0.4, '#555', '6');
    age(g, w, h, r, 0.15);
    folds(g, w, h, 2, 1, 0.8);
  },
});

// 9. A letting bill for this block, 1931: the eight houses from the air,
// drawn by the agent's draughtsman the year the last one went up.
piece('poster-letting', {
  family: 'poster', w: 640, h: 900, px: 250000, year: 1931,
  paint(g, w, h, r) {
    stockOf(g, w, h, r, '#efe4c6', 0.6);
    const m = w * 0.05, dark = '#24211e', green = '#3f6b55', brick = '#a5523a', cream = '#f3e8cd';
    line(g, 'HUDSON STREET', w / 2, m + h * 0.07, w - 2 * m, 'deco', dark);
    line(g, 'BETWEEN PERRY AND CHARLES', w / 2, m + h * 0.105, (w - 2 * m) * 0.7, 'fair', brick);
    // The block in a bird's-eye view: two rows of four, the street between.
    const cx = w / 2, cy = h * 0.47, sx = w * 0.06, sy = h * 0.022;
    const iso = (a, b, c = 0) => [cx + (a - b) * sx, cy + (a + b) * sy - c];
    ink(g, '#c9c2b0', () => poly(g, [iso(-0.5, -4.5), iso(1.5, -4.5), iso(1.5, 4.5), iso(-0.5, 4.5)]));
    const heights = [4, 4, 4, 4, 4, 4, 4, 4];
    for (let side = 0; side < 2; side++)
      for (let i = 3; i >= 0; i--) {
        const a0 = side ? 1.6 : -3.2, a1 = a0 + 1.6, b0 = -4.4 + i * 2.2, b1 = b0 + 2.1, tall = h * 0.03 * heights[i] * (1 + 0.08 * ((i + side) % 3));
        const top = [iso(a0, b0, tall), iso(a1, b0, tall), iso(a1, b1, tall), iso(a0, b1, tall)];
        ink(g, brick, () => poly(g, [iso(a1, b0), iso(a1, b1), iso(a1, b1, tall), iso(a1, b0, tall)]), { mode: 'source-over' });
        ink(g, mix(brick, '#000000', 0.25), () => poly(g, [iso(a0, b1), iso(a1, b1), iso(a1, b1, tall), iso(a0, b1, tall)]), { mode: 'source-over' });
        ink(g, '#d7cdb4', () => poly(g, top), { mode: 'source-over' });
        ink(g, cream, () => {
          for (let f = 1; f < 4; f++)
            for (let k = 0; k < 4; k++) {
              const [px, py] = iso(a1, b0 + 0.3 + k * 0.45, (tall * f) / 4 + h * 0.012);
              poly(g, [[px, py], [px + sx * 0.25, py + sy * 0.25], [px + sx * 0.25, py + sy * 0.25 - h * 0.014], [px, py - h * 0.014]]);
            }
        }, { mode: 'source-over' });
        ink(g, green, () => {
          const [px, py] = iso(a1 + 0.02, b0 + 0.1, h * 0.022);
          poly(g, [[px, py], [px - sx * 1.8, py + sy * 1.8], [px - sx * 1.8 + 4, py + sy * 1.8 + 6], [px + 4, py + 6]]);
        });
      }
    const tx = h * 0.68;
    line(g, 'SHOPS AND APARTMENTS TO LET', w / 2, tx, w - 2 * m, 'gothic', dark);
    line(g, 'STEAM HEAT · ELECTRIC LIGHT · HOT WATER DAY AND NIGHT', w / 2, tx + h * 0.04, (w - 2 * m) * 0.9, 'gothicLight', dark);
    line(g, 'FOUR ROOMS FROM $38 A MONTH · STORES WITH CELLARS', w / 2, tx + h * 0.075, (w - 2 * m) * 0.82, 'gothicLight', brick);
    line(g, 'CARMODY ESTATES', w / 2, tx + h * 0.14, (w - 2 * m) * 0.6, 'modern', dark);
    line(g, '31 CHAMBERS STREET · WORTH 2-0480', w / 2, tx + h * 0.175, (w - 2 * m) * 0.6, 'fair', dark);
    small(g, 'Drawn by M. Halpern · Printed by the Mercantile Press, 96 Greenwich St. · 9-31', m, h - m * 0.6, h * 0.014, dark);
    bug(g, w - m * 1.6, h - m * 0.75, m * 0.42, dark, '6');
    age(g, w, h, r, 0.5);
    folds(g, w, h, 1, 2, 1);
  },
});

// 10. Saturn as a destination, in the manner of a 1950s airline bill.
piece('poster-saturn', {
  family: 'poster', w: 600, h: 880, px: 220000, year: 1957,
  paint(g, w, h, r) {
    const { m, x, y, iw, ih, by } = bill(g, w, h, r, { stock: '#f0e8d4', band: 0.24 });
    const space = '#101932', ochre = '#e3a446', rose = '#d9785e', ring = '#f2dca0', teal = '#3aa59a';
    ink(g, space, () => rect(g, x, y, iw, ih));
    ink(g, '#f8f2e0', () => {
      for (let i = 0; i < 120; i++) disc(g, x + r() * iw, y + r() * ih, iw * r.range(0.001, 0.004));
    }, { mode: 'source-over' });
    const cx = x + iw * 0.55, cy = y + ih * 0.38, R = iw * 0.24;
    const ringPath = (a, b) => {
      g.beginPath();
      g.ellipse(cx, cy, R * 2, R * 0.46, -0.32, a, b);
      g.ellipse(cx, cy, R * 1.45, R * 0.32, -0.32, b, a, true);
      g.closePath();
    };
    ink(g, ring, () => {
      ringPath(PI, tau);
      g.fill();
    }, { mode: 'source-over' });
    ink(g, ochre, () => disc(g, cx, cy, R), { mode: 'source-over' });
    ink(g, rose, () => {
      g.save();
      g.beginPath();
      g.arc(cx, cy, R, 0, tau);
      g.clip();
      for (let i = -3; i <= 3; i++) {
        g.save();
        g.translate(cx, cy);
        g.rotate(-0.32);
        g.fillRect(-R, i * R * 0.24, 2 * R, R * 0.07);
        g.restore();
      }
      g.restore();
    });
    ink(g, ring, () => {
      ringPath(0, PI);
      g.fill();
    }, { mode: 'source-over' });
    // Titan's ground in the foreground, and two figures looking up.
    ink(g, teal, () => ridge(g, x, x + iw, y + ih * 0.86, ih * 0.08, y + ih, 31, teal, { scale: 2 }));
    ink(g, '#14202a', () => {
      figure(g, x + iw * 0.28, y + ih * 0.94, ih * 0.14, '#14202a', { arm: -0.6 });
      figure(g, x + iw * 0.36, y + ih * 0.945, ih * 0.125, '#14202a', { woman: true });
    });
    line(g, 'SATURN', w / 2, by + h * 0.095, iw * 0.7, 'decoBold', space);
    line(g, 'SEE THE RINGS FROM TITAN', w / 2, by + h * 0.14, iw * 0.7, 'fair', rose);
    line(g, 'FOURTEEN MONTHS OUT · THE LONG WAY ROUND BY JUPITER', w / 2, by + h * 0.175, iw * 0.9, 'gothicLight', space);
    foot(g, w, h, m, 'Interplanetary Lines · Ticket office, 10 Columbus Circle, New York 19', '6', space);
    age(g, w, h, r, 0.22);
    tape(g, w, h, r, [0, 1, 2, 3]);
  },
});

// 11. The total eclipse of 24 January 1925, as the evening paper's bill
// for its viewing cards.
piece('poster-eclipse', {
  family: 'poster', w: 580, h: 860, px: 200000, year: 1925,
  paint(g, w, h, r) {
    stockOf(g, w, h, r, '#ece0c2', 0.8);
    const m = w * 0.06, black = '#1a1714', red = '#b2311f';
    line(g, 'TOTAL ECLIPSE', w / 2, m + h * 0.08, w - 2 * m, 'french', black);
    line(g, 'OF THE SUN', w / 2, m + h * 0.13, (w - 2 * m) * 0.5, 'slab', red);
    // The path of the shadow over the island: a band, with the corona.
    const cx = w / 2, cy = h * 0.42;
    ink(g, black, () => disc(g, cx, cy, w * 0.2));
    ink(g, red, () => {
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * tau, l = w * (0.24 + 0.08 * Math.abs(sin(a * 3 + 1)));
        g.lineWidth = w * 0.006;
        g.beginPath();
        g.moveTo(cx + cos(a) * w * 0.21, cy + sin(a) * w * 0.21);
        g.lineTo(cx + cos(a) * l, cy + sin(a) * l);
        g.stroke();
      }
    });
    const ty = h * 0.7;
    line(g, 'SATURDAY JANUARY 24 1925', w / 2, ty, w - 2 * m, 'gothic', black);
    line(g, 'THE SHADOW CROSSES MANHATTAN AT 9.11 A.M.', w / 2, ty + h * 0.045, (w - 2 * m) * 0.95, 'gothicLight', black);
    line(g, 'NORTH OF 96TH STREET THE SUN GOES OUT ENTIRELY', w / 2, ty + h * 0.08, (w - 2 * m) * 0.9, 'gothicLight', red);
    line(g, 'SMOKED GLASS VIEWING CARDS FREE WITH THE EVENING CLARION', w / 2, ty + h * 0.13, (w - 2 * m) * 0.95, 'gothicLight', black);
    small(g, 'Clarion Job Print, 18 Park Row · 1-25', m, h - m * 0.5, h * 0.014, black);
    bug(g, w - m * 1.4, h - m * 0.65, m * 0.38, black, '6');
    age(g, w, h, r, 0.6);
    folds(g, w, h, 1, 1, 1);
    speckle(g, w, h, r, 400, '#ece0c2');
  },
});

// 12. An observatory's open night, 1962: the dome, the slit, a queue.
piece('poster-opennight', {
  family: 'poster', w: 560, h: 840, px: 190000, year: 1962,
  paint(g, w, h, r) {
    stockOf(g, w, h, r, '#f1ede2', 0.4);
    const m = w * 0.05, navy = '#1e2c55', orange = '#e2702e', white = '#f1ede2';
    ink(g, navy, () => rect(g, m, m, w - 2 * m, h * 0.62));
    ink(g, white, () => {
      for (let i = 0; i < 90; i++) disc(g, m + r() * (w - 2 * m), m + r() * h * 0.35, w * r.range(0.001, 0.003));
    }, { mode: 'source-over' });
    const cx = w / 2, base = m + h * 0.62;
    ink(g, '#c9cdd6', () => {
      g.beginPath();
      g.arc(cx, base - h * 0.16, w * 0.24, PI, tau);
      g.fill();
      rect(g, cx - w * 0.24, base - h * 0.16, w * 0.48, h * 0.16);
    }, { mode: 'source-over' });
    ink(g, navy, () => {
      rect(g, cx - w * 0.03, base - h * 0.16 - w * 0.24, w * 0.06, w * 0.24);
      rect(g, cx - w * 0.04, base - h * 0.08, w * 0.08, h * 0.08);
    }, { mode: 'source-over' });
    ink(g, orange, () => {
      g.save();
      g.translate(cx, base - h * 0.16 - w * 0.1);
      g.rotate(-0.5);
      rect(g, -w * 0.02, -h * 0.13, w * 0.04, h * 0.13);
      g.restore();
      for (let i = 0; i < 9; i++) figure(g, m + w * 0.06 + i * w * 0.045, base, h * 0.06 + (i % 3) * h * 0.006, '#0e1530', { woman: i % 2 === 1 });
    });
    const ty = h * 0.74;
    line(g, 'OPEN NIGHT', w / 2, ty, w - 2 * m, 'fairBold', navy);
    line(g, 'FRIDAY OCTOBER 19 1962 · 8 TO 11 P.M.', w / 2, ty + h * 0.045, (w - 2 * m) * 0.9, 'gothic', orange);
    line(g, 'JUPITER AND ITS FOUR MOONS THROUGH THE 12-INCH REFRACTOR', w / 2, ty + h * 0.08, (w - 2 * m) * 0.95, 'gothicLight', navy);
    line(g, 'VAN CORTLANDT OBSERVATORY · RIVERDALE · ADMISSION FREE', w / 2, ty + h * 0.11, (w - 2 * m) * 0.9, 'gothicLight', navy);
    small(g, 'Cloudy skies postpone to the following Friday · 242nd St. station, then a short walk', m, h - m * 0.9, h * 0.014, navy);
    bug(g, w - m * 1.5, h - m * 0.7, m * 0.38, navy, '6');
    age(g, w, h, r, 0.2);
    pins(g, w, h, r);
  },
});

// 13. Mars at its nearest, 1956: a roof-top bill.
piece('poster-mars', {
  family: 'poster', w: 520, h: 780, px: 170000, year: 1956,
  paint(g, w, h, r) {
    stockOf(g, w, h, r, '#efe7d2', 0.5);
    const m = w * 0.05, rust = '#c4462a', dark = '#2a1d1a', sand = '#e9a65a';
    ink(g, dark, () => rect(g, m, m, w - 2 * m, h * 0.6));
    ink(g, rust, () => disc(g, w / 2, m + h * 0.3, w * 0.28), { mode: 'source-over' });
    ink(g, sand, () => {
      g.save();
      g.beginPath();
      g.arc(w / 2, m + h * 0.3, w * 0.28, 0, tau);
      g.clip();
      for (let i = 0; i < 7; i++) {
        g.beginPath();
        g.ellipse(w / 2 + w * r.range(-0.2, 0.2), m + h * r.range(0.2, 0.4), w * r.range(0.04, 0.12), w * r.range(0.02, 0.05), r() * PI, 0, tau);
        g.fill();
      }
      g.restore();
      disc(g, w / 2, m + h * 0.3 - w * 0.25, w * 0.04);
    }, { mode: 'multiply' });
    ink(g, '#f6f1e2', () => disc(g, w / 2 - w * 0.01, m + h * 0.3 - w * 0.255, w * 0.03), { mode: 'source-over' });
    const ty = h * 0.72;
    line(g, 'MARS', w / 2, ty, (w - 2 * m) * 0.7, 'gothicWide', rust);
    line(g, 'NEARER THAN IT WILL BE AGAIN TILL 1971', w / 2, ty + h * 0.05, w - 2 * m, 'gothicLight', dark);
    line(g, 'FRIDAY SEPTEMBER 7 1956 · DUE SOUTH AT MIDNIGHT', w / 2, ty + h * 0.085, w - 2 * m, 'gothicLight', dark);
    line(g, 'AMATEUR ASTRONOMERS · TELESCOPES ON THE ROOF', w / 2, ty + h * 0.12, (w - 2 * m) * 0.9, 'gothicLight', rust);
    small(g, 'Village Amateur Astronomers · Printed by Hudson Job Press', m, h - m * 0.6, h * 0.016, dark);
    bug(g, w - m * 1.5, h - m * 0.75, m * 0.4, dark, '6');
    age(g, w, h, r, 0.32);
    folds(g, w, h, 1, 1, 0.6);
  },
});
