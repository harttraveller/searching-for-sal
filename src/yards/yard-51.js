// The back yard of 51 Hudson, in the yard frame of yards.js (see
// agents/claude/lore/yards-plan.md). Called once, inside the yard's section.
// East side: local +x is south; the shop's own brick wall stands on the
// north at x = -4.94 and takes what sun the yard gets; the fence to 49 is
// at x = +5 with the cats' gap at z = -15.246.
//
// Brass & Bell keeps a clockmaker's garden: a sundial that is wrong in
// a yard the sun leaves at three, with the shop's corrections taped to its
// pillar; a noon mark painted on the warm wall; a weather house and a
// barometer by the door; a rain gauge and its book; the case of a tall
// clock gone to the garden, its trunk for tools and its hood for ivy; pots
// in rows with zinc labels. At the foot of the fence the short lease keeps
// its time ball, dropped from the despatch clock of Stop 8 below the shop.
import { add, box, ball, pole, plane, line, ring, group, solid, pi, point, eye, animateParts, capture, tintPart, canvas } from '../render.js';
import { blade, creeper, fern } from '../vines.js';
import { variation } from '../street-trees.js';
import { touch } from '../touch.js';
import { worked } from '../works.js';
import { write } from '../handwriting.js';
import { pot } from './yard-44.js';
import { pool, bed, bricks, steppers, mossJoints, drift, spin, hinge } from './yard-ground.js';

const { sin, cos } = Math;
const brassy = 0xc99a45,
  verd = 0x5a8a72,
  stone = 0xa59d90,
  oak = 0x6a4a2e,
  zinc = 0xa8aca8,
  bench = 'brass and bell bench';

function papers() {
  // The shop's corrections, in a sleeve taped to the dial's pillar.
  canvas('y51dial', 200, 260, (c, w, h) => {
    c.fillStyle = '#ece4cc';
    c.fillRect(0, 0, w, h);
    const o = { who: bench, px: 15, tool: 'pen', color: '#1f2433', leading: 19 };
    write(c, 'Dial → clock (EST)', 10, 22, { ...o, px: 17 });
    write(c, 'Feb 11   + 14|Apr 15      0|May 14   − 4|Jun 13      0|Jul 26   + 6|Sep 1        0|Nov 3   − 16|Dec 25     0', 14, 48, o);
    write(c, 'then − 4 for 74° W|summer time + 60', 10, 210, { ...o, px: 14 });
    write(c, 'today: add 40', 10, 250, { ...o, px: 15, tool: 'pencil', color: '#6a2a20' });
  });
  // The rain book in its tin on the gauge post: October, inches at 8 a.m.
  canvas('y51rain', 220, 300, (c, w, h) => {
    c.fillStyle = '#f1ead6';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#9fb6cc';
    for (let y = 30; y < h; y += 18) c.fillRect(0, y, w, 1);
    c.fillStyle = '#c86a5a';
    c.fillRect(32, 0, 1, h);
    const o = { who: bench, px: 14, tool: 'pencil', color: '#2a2a30', leading: 18 };
    write(c, 'Oct. 2026', 40, 22, { ...o, px: 16 });
    const days = [
      ['17', '—'], ['18', '.06'], ['19', '—'], ['20', '—'], ['21', '.02'], ['22', '.31'], ['23', '.04'],
      ['24', '—'], ['25', '—'], ['26', '1.12  wind NE'], ['27', '.18'], ['28', '—'], ['29', '.02 dew?'],
    ];
    days.forEach(([d, v], k) => {
      write(c, d, 8, 46 + k * 18, o);
      write(c, v, 40, 46 + k * 18, o);
    });
    write(c, 'Pk. 1.07 (radio) — gauge high|again. Funnel bent? check', 8, 292 - 18, { ...o, px: 12 });
  });
  // The short lease's card on the time ball's mast.
  canvas('y51ball', 200, 120, (c, w, h) => {
    c.fillStyle = '#efe5c8';
    c.fillRect(0, 0, w, h);
    write(c, 'Time ball, rear of No. 51.|Hoisted :50, dropped :00 of the|minute while the boiler is up, from|the despatch clock, Stop 8. Lampmen|east set by it. Spoke renewed 1977,|ball recorked 2011. — O. Pell, Sec.', 8, 18, {
      who: 'O. Pell, Sec.',
      px: 12,
      tool: 'pen',
      color: '#2c2a3a',
      leading: 16,
    });
  });
  // The noon mark: the figure of eight a clockmaker paints for the sun's
  // spot through the plate above, with the months on it.
  canvas('y51noon', 128, 320, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.strokeStyle = 'rgba(70,28,22,0.92)';
    c.lineWidth = 3;
    c.beginPath();
    for (let k = 0; k <= 365; k++) {
      const a = (k / 365) * 2 * Math.PI,
        dec = 23.44 * sin(a - 1.39),
        eot = 7.7 * sin(a - 0.07) + 9.9 * sin(2 * a + 0.36);
      const x = w / 2 + eot * 2.6,
        y = 20 + ((23.44 - dec) / 46.88) * (h - 50);
      if (k) c.lineTo(x, y);
      else c.moveTo(x, y);
    }
    c.stroke();
    c.fillStyle = 'rgba(70,28,22,0.92)';
    c.font = '14px Georgia';
    const months = 'JFMAMJJASOND';
    for (let m = 0; m < 12; m++) {
      const a = ((m * 30.4 + 15) / 365) * 2 * Math.PI,
        dec = 23.44 * sin(a - 1.39),
        eot = 7.7 * sin(a - 0.07) + 9.9 * sin(2 * a + 0.36);
      const x = w / 2 + eot * 2.6,
        y = 20 + ((23.44 - dec) / 46.88) * (h - 50);
      c.fillRect(x - 4, y - 1, 8, 2);
      c.fillText(months[m], x + (eot > 0 ? 7 : -16), y + 5);
    }
    c.fillRect(w / 2 - 1, 4, 2, h - 8);
  });
}

// ---- the sundial ------------------------------------------------------------
function sundial() {
  group(0.7, 0, -14.1, 0, () => {
    box(0, 0.05, 0, 0.5, 0.1, 0.5, stone, 'stone');
    pole(0, 0.5, 0, 0.12, 0.8, stone, 'stone');
    for (const y of [0.12, 0.88]) pole(0, y, 0, 0.16, 0.06, 0x9a9284, 'stone');
    pole(0, 0.925, 0, 0.18, 0.012, brassy, 'white', 'metal');
    pole(0, 0.932, 0, 0.165, 0.002, 0x6a8a6a, 'white', 'metal');
    // Hour lines; noon toward the north (-x), and a scratched line where
    // someone marked the dial's noon this month with an awl.
    for (let k = -6; k <= 6; k++) {
      const a = (k * pi) / 12;
      box(-cos(a) * 0.09, 0.934, sin(a) * 0.09, 0.12, 0.001, 0.004, 0x2a2a22, 'white', a);
    }
    box(-0.1, 0.9345, 0.02, 0.14, 0.001, 0.002, 0xe0d6c0, 'white', 0.17);
    // The gnomon, at 40°43′ to the dial, bent once and soldered back.
    group(0.04, 0.934, 0, 0, () => {
      box(-0.07, 0.06, 0, 0.18, 0.004, 0.006, brassy, 'white', 0, 0, -0.71, 'metal');
      box(-0.02, 0.03, 0, 0.11, 0.05, 0.004, brassy, 'white', 0.03, 0, 0, 'metal');
      ball(-0.05, 0.035, 0, 0.012, 0.01, 0.01, 0xb8b4a8, 'white', 'metal');
    });
    plane(0.122, 0.62, 0.0, 0.1, 0.13, 0xffffff, 'y51dial', pi / 2, 0, 0, 'sign');
    plane(0.1225, 0.62, 0.0, 0.11, 0.14, 0xd8e0e0, 'white', pi / 2, 0, 0, 'vitrine');
    solid(0, 0.47, 0, 0.36, 0.94, 0.36);
  });
}

// ---- the noon mark on the shop's wall ------------------------------------------
function noonMark() {
  const X = -4.875,
    Z = -15.6;
  plane(X, 1.15, Z, 0.42, 1.05, 0xffffff, 'y51noon', pi / 2, 0, 0, 'scar');
  line(-4.875, 2.25, Z, -4.55, 2.25, Z, 0.014, 0x2b2926, 'pole', 'white', 'metal');
  line(-4.875, 2.05, Z, -4.6, 2.25, Z, 0.01, 0x2b2926, 'pole', 'white', 'metal');
  box(-4.55, 2.25, Z, 0.012, 0.12, 0.12, brassy, 'white', 0, 0, 0, 'metal');
  add('pole', -4.545, 2.25, Z, 0.03, 0.014, 0.03, 0x111111, 'white', 0, 0, pi / 2);
}

// ---- weather house and barometer by the door --------------------------------
function weather() {
  // On the rear wall, turned to face the yard (+z of this group is -z of the yard).
  group(-1.0, 1.45, -11.08, pi, () => {
    // The house, Black Forest work, its roof re-shingled in walnut veneer.
    box(0, 0, 0.05, 0.24, 0.2, 0.1, 0xb08a5a, 'wood');
    for (const s of [-1, 1]) box(s * 0.065, 0.13, 0.05, 0.15, 0.012, 0.13, 0x5a3420, 'wood', 0, 0, s * -0.6);
    for (const s of [-1, 1]) box(s * 0.06, -0.02, 0.101, 0.05, 0.1, 0.004, 0x1a1210, 'white');
    box(0, 0.05, 0.102, 0.05, 0.04, 0.004, 0xe8e0c8, 'white');
    let turned = 0;
    const figures = spin(0, -0.07, 0.1, (m) => {
      m.makeRotationY(turned * 0.55);
      return true;
    }, () => {
      box(0, 0, 0, 0.16, 0.006, 0.04, 0x6a4a2e, 'wood');
      // The man with the umbrella on the left, the woman on the right.
      for (const s of [-1, 1]) {
        pole(s * 0.06, 0.035, 0.0, 0.012, 0.06, s < 0 ? 0x2a3a5a : 0xb03a2a, 'white');
        ball(s * 0.06, 0.075, 0.0, 0.018, 0.02, 0.018, 0xe0c0a0, 'white');
      }
      add('cap', -0.06, 0.1, 0.0, 0.05, 0.015, 0.05, 0x1a1a1a, 'white');
    });
    // The barometer beside it, its set hand left at yesterday's reading.
    const B = -0.34;
    add('pole', B, 0, 0.02, 0.2, 0.04, 0.2, 0x5a3420, 'wood', pi / 2, 0, 0);
    plane(B, 0, 0.041, 0.17, 0.17, 0xece6d4, 'white');
    for (let k = 0; k < 11; k++) {
      const a = -1.2 + k * 0.24;
      box(B + sin(a) * 0.07, cos(a) * 0.07, 0.042, 0.002, 0.012, 0.001, 0x2a2a22, 'white', 0, 0, -a);
    }
    line(B, 0, 0.043, B + sin(0.35) * 0.075, cos(0.35) * 0.075, 0.043, 0.0015, brassy, 'pole', 'white', 'metal');
    let tapped = 0;
    const needle = spin(B, 0, 0.045, (m) => {
      const t = performance.now() / 1000 - tapped,
        a = 0.1 - 0.18 * Math.min(1, t * 3) + 0.03 * Math.exp(-t * 4) * sin(t * 30);
      m.makeRotationZ(-a);
      return t > 2;
    }, () => line(0, 0, 0, 0, 0.07, 0, 0.002, 0x111111, 'pole', 'white', 'metal'));
    touch(0, 0, 0.1, 0.13, 1.8, 'Tap the weather house', (audio) => {
      turned = turned ? 0 : -1;
      figures.asleep = false;
      audio.hand('key');
      worked.listen?.('weather-house', { id: 'yard-51', rain: !!turned });
    });
    touch(B, 0, 0.045, 0.1, 1.8, 'Tap the barometer', (audio) => {
      tapped = performance.now() / 1000;
      needle.asleep = false;
      audio.hand('glass');
      worked.listen?.('barometer', { id: 'yard-51' });
    });
  });
}

// ---- the rain gauge and its book ------------------------------------------
function rainGauge() {
  const X = 3.3,
    Z = -12.7;
  group(X, 0, Z, 0, () => {
    box(0, 0.45, 0, 0.08, 0.9, 0.08, 0x6e5a44, 'wood');
    pole(0, 1.05, 0, 0.065, 0.3, 0xb87333, 'white', 'metal');
    add('cap', 0, 1.22, 0, 0.13, 0.04, 0.13, 0xb87333, 'white', pi, 0, 0, 'metal');
    ring(0, 1.24, 0, 0.065, 0.006, 0xc8844a, pi / 2, 0, 'metal');
    for (const y of [0.95, 1.12]) ring(0, y, 0, 0.066, 0.005, verd, pi / 2, 0, 'metal');
    // The tin for the book, on the side of the post.
    box(0.075, 0.75, 0, 0.07, 0.16, 0.12, 0x2a4a3a, 'white', 0, 0, 0, 'metal');
    plane(0.111, 0.75, 0, 0.1, 0.14, 0xffffff, 'y51rain', pi / 2, 0, 0, 'sign');
    solid(0, 0.6, 0, 0.16, 1.2, 0.16);
  });
  hinge(X + 0.112, 0.75, Z - 0.06, 1.9, { title: ['Open the tin', 'Close the tin'], sound: 'lid', time: 0.45, reach: 1.6 }, () => {
    box(0.004, 0, 0.06, 0.008, 0.16, 0.12, 0x2f5a44, 'white', 0, 0, 0, 'metal');
    box(0.009, 0, 0.11, 0.004, 0.03, 0.01, brassy, 'white', 0, 0, 0, 'metal');
  });
}

// ---- the tall clock gone to the garden ---------------------------------------
function clockCase() {
  const X = -4.62,
    Z = -13.5;
  group(X, 0, Z, pi / 2, () => {
    box(0, 0.15, 0, 0.5, 0.3, 0.3, oak, 'wood');
    box(0, 0.85, -0.13, 0.36, 1.1, 0.02, oak, 'wood');
    for (const s of [-1, 1]) box(s * 0.17, 0.85, -0.02, 0.02, 1.1, 0.24, oak, 'wood');
    box(0, 1.65, -0.14, 0.46, 0.5, 0.02, 0x2a1a10, 'wood');
    for (const s of [-1, 1]) box(s * 0.22, 1.65, 0, 0.02, 0.5, 0.3, oak, 'wood');
    for (const y of [1.41, 1.89]) box(0, y, 0, 0.46, 0.02, 0.3, oak, 'wood');
    for (const s of [-1, 1]) box(0, 1.65 + s * 0.2, 0.145, 0.44, 0.06, 0.02, 0x5a3c24, 'wood');
    for (const s of [-1, 1]) box(s * 0.1, 2.0, 0, 0.26, 0.05, 0.32, 0x5a3c24, 'wood', 0, 0, s * -0.4);
    ball(0, 2.08, 0.0, 0.06, 0.08, 0.06, brassy, 'white', 'metal');
    // The hood's glass gone and the dial with it; ivy in a pot where the
    // movement stood, coming down over the door.
    pot(variation(5131), 0, 0.03, 0.18, 'cutting', 1.42, false);
    const g = variation(5132);
    for (let k = 0; k < 6; k++) {
      let px = g(-0.12, 0.12),
        py = 1.5,
        pz = 0.12;
      for (let j = 0; j < 7; j++) {
        const nx = px + g(-0.03, 0.03),
          ny = py - 0.09,
          nz = 0.17 + j * 0.004;
        line(px, py, pz, nx, ny, nz, 0.003, 0x4a3a26, 'twig');
        blade(nx, ny, nz, 0.05, 0.05, g(0, 6.28), g(-0.4, 0.3), [0x2f5b33, 0x4f7a35, 0x3e6b2c][j % 3]);
        px = nx;
        py = ny;
        pz = nz;
      }
    }
    // In the trunk: the tools on the pendulum's hooks, the bob for a plumb.
    box(0, 0.85, -0.115, 0.3, 1.06, 0.004, 0x2a1a10, 'wood');
    line(-0.07, 1.3, 0.06, -0.07, 0.55, 0.06, 0.002, 0xd8cfc0, 'twig');
    pole(-0.07, 0.52, 0.06, 0.05, 0.012, brassy, 'white', 'metal');
    box(0.05, 1.12, 0.06, 0.04, 0.24, 0.01, 0x8a8a84, 'white', 0, 0, 0, 'metal');
    box(0.05, 0.98, 0.06, 0.03, 0.08, 0.02, 0x6a4a2e, 'wood');
    ball(0.06, 0.72, 0.05, 0.08, 0.08, 0.06, 0xc29963, 'sisal');
    box(0.0, 0.42, 0.04, 0.2, 0.06, 0.06, 0xd0b070, 'paper', 0.1);
    solid(0, 1.05, -0.03, 0.5, 2.1, 0.26);
  });
  // The trunk door, hung on its left.
  group(X, 0, Z, pi / 2, () =>
    hinge(-0.17, 0, 0.12, -1.8, { title: ['Open the clock door', 'Close the clock door'], sound: 'cupboard', time: 0.5, reach: 1.7 }, () => {
      box(0.17, 0.85, 0.005, 0.34, 1.0, 0.02, 0x7a5434, 'wood');
      ball(0.31, 0.88, 0.02, 0.016, 0.016, 0.01, brassy, 'white', 'metal');
      // A brass-rimmed window in the door, for the bob that is not there.
      ring(0.17, 1.0, 0.016, 0.05, 0.006, brassy, 0, 0, 'metal');
    }),
  );
}

// ---- pots in rows, labelled ------------------------------------------------------
function pots() {
  const g = variation(5141);
  const kinds = ['geranium', 'succulent', 'thyme', 'cutting', 'rosemary', 'geranium', 'bulbs', 'grass'];
  // The theatre: three black-painted shelves under a little roof along the
  // fence, the pots in ranks, each with its zinc tag.
  group(4.62, 0, -13.45, -pi / 2, () => {
    for (const [y, d] of [
      [0.45, 0.12],
      [0.75, 0.0],
      [1.05, -0.12],
    ]) {
      box(0, y, d, 1.6, 0.025, 0.14, 0x1e1e1c, 'wood');
      for (let k = 0; k < 8; k++) {
        const x = -0.7 + k * 0.2;
        pot(g, x, d, 0.09, kinds[(k + Math.round(y * 10)) % 8], y + 0.0125, false);
        box(x + 0.03, y + 0.1, d + 0.035, 0.012, 0.05, 0.002, zinc, 'white', 0, 0.2, 0, 'metal');
      }
    }
    for (const s of [-1, 1]) box(s * 0.82, 0.7, -0.05, 0.04, 1.4, 0.38, 0x1e1e1c, 'wood');
    box(0, 1.42, -0.08, 1.7, 0.03, 0.44, 0x1e1e1c, 'wood', 0, -0.2);
    box(0, 0.7, -0.24, 1.6, 1.4, 0.02, 0x1e1e1c, 'wood');
    solid(0, 0.7, -0.05, 1.7, 1.45, 0.42);
  });
  // On the flags, in rows of five by size, as a repairer lays out parts.
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 3; j++) {
      const x = 3.2 + j * 0.3,
        z = -15.75 - i * 0.24;
      pot(g, x, z, 0.12 + j * 0.03, kinds[(i * 3 + j) % 8], 0, false);
      box(x + 0.06, 0.09, z + 0.03, 0.012, 0.05, 0.002, zinc, 'white', 0.3, 0.2, 0, 'metal');
    }
  for (let i = 0; i < 6; i++) pot(g, -0.9 + i * 0.26, -16.4 + (i % 2) * 0.1, g(0.14, 0.26), kinds[(i + 2) % 8], 0, false);
}

// A crab apple in a half barrel in the south corner, the fruit still on.
function crab() {
  const g = variation(5151);
  group(4.2, 0, -17.3, 0, () => {
    add('cap', 0, 0.24, 0, 0.66, 0.48, 0.66, 0x6b4a32, 'wood', pi);
    for (const y of [0.09, 0.39]) ring(0, y, 0, 0.31 + y * 0.05, 0.026, 0x3a3632, pi / 2, 0, 'metal');
    pole(0, 0.46, 0, 0.3, 0.02, 0x2e2418, 'stone');
    line(0, 0.46, 0, -0.1, 1.2, 0.05, 0.05, 0x4a3a30, 'twig');
    const limbs = [];
    for (let k = 0; k < 6; k++) {
      const a = k * 1.05 + 0.2,
        r = g(0.4, 0.75),
        end = [cos(a) * r - 0.2, g(1.8, 2.6), sin(a) * r];
      line(-0.1, 1.2, 0.05, ...end, 0.02, 0x4a3a30, 'twig');
      limbs.push(end);
    }
    for (const [x, y, z] of limbs) {
      for (let k = 0; k < 26; k++) blade(x + g(-0.3, 0.3), y + g(-0.35, 0.2), z + g(-0.3, 0.3), 0.06, 0.05, g(0, 6.28), g(-0.7, 0.3), [0x8a7a2a, 0x6a7a2a, 0xa8822a, 0x5a6a2a][k % 4]);
      for (let k = 0; k < 9; k++) ball(x + g(-0.3, 0.3), y + g(-0.4, 0.1), z + g(-0.3, 0.3), 0.025, 0.025, 0.025, k % 3 ? 0xa8241e : 0xc84a2a);
    }
    for (let k = 0; k < 14; k++) ball(g(-0.6, 0.6), 0.012, g(-0.5, 0.5), 0.025, 0.022, 0.025, 0x8a2a1e);
    solid(0, 0.24, 0, 0.62, 0.48, 0.62);
  });
}

// ---- lanterns: two on hooks, one switch ----------------------------------------
function lanterns() {
  const lit = [];
  const lamp = (x, y, z) => {
    box(x, y + 0.13, z, 0.13, 0.02, 0.13, 0x1a1a18, 'white', 0, 0, 0, 'metal');
    add('cap', x, y + 0.17, z, 0.1, 0.06, 0.1, 0x1a1a18, 'white', 0, 0, 0, 'metal');
    for (const s of [-1, 1]) for (const t of [-1, 1]) box(x + s * 0.055, y, z + t * 0.055, 0.01, 0.26, 0.01, 0x1a1a18, 'white', 0, 0, 0, 'metal');
    box(x, y - 0.13, z, 0.13, 0.02, 0.13, 0x1a1a18, 'white', 0, 0, 0, 'metal');
    lit.push(...capture(() => box(x, y, z, 0.1, 0.22, 0.1, 0xffc677, 'white', 0, 0, 0, 'glow')));
  };
  // On an iron crook over the dial, and on a bracket on the shop's wall.
  line(1.25, 0, -14.55, 1.25, 2.1, -14.55, 0.025, 0x1a1a18, 'pole', 'white', 'metal');
  line(1.25, 2.1, -14.55, 0.95, 2.0, -14.4, 0.02, 0x1a1a18, 'pole', 'white', 'metal');
  line(0.95, 2.0, -14.4, 0.95, 1.83, -14.4, 0.004, 0x1a1a18, 'twig');
  lamp(0.95, 1.68, -14.4);
  solid(1.25, 1.05, -14.55, 0.06, 2.1, 0.06);
  line(-4.94, 1.95, -12.7, -4.65, 1.95, -12.7, 0.02, 0x1a1a18, 'pole', 'white', 'metal');
  lamp(-4.65, 1.78, -12.7);
  let on = true;
  const thrown = animateParts(0, 0, 0, (m) => {
    m.makeTranslation(0, on ? 0 : -3, 0);
    return true;
  }, () => {
    pool(0.85, 0.006, -14.35, 2.8);
    pool(0.7, 0.95, -14.1, 0.7);
    pool(-4.6, 0.007, -12.8, 2.2);
    pool(-4.92, 1.5, -12.7, 1.8, pi / 2);
  }, 30);
  // The switch by the door, below the weather house.
  box(-1.4, 1.05, -11.1, 0.1, 0.13, 0.05, 0x5b5d59, 'white', 0, 0, 0, 'metal');
  box(-1.4, 1.0, -11.15, 0.035, 0.06, 0.025, 0xe9e2d0, 'white');
  line(-1.4, 1.12, -11.12, -1.4, 2.2, -11.12, 0.006, 0x23211f, 'twig');
  touch(-1.4, 1.0, -11.15, 0.05, 1.7, () => (on ? 'Switch off the lanterns' : 'Switch on the lanterns'), (audio) => {
    on = !on;
    thrown.asleep = false;
    for (const p of lit) tintPart(p, on ? 1 : 0.11);
    audio.hand('switch', on);
    worked.listen?.('switch', { id: 'yard-51' });
  });
}

// ---- the shop's back window, lit: the bench lamp behind frosted glass -----------
function workshopWindow() {
  const X = 1.4,
    Y = 1.55,
    Z = -11.085;
  box(X, Y, Z, 1.0, 1.1, 0.04, 0x324745, 'wood');
  plane(X, Y, Z - 0.022, 0.88, 0.98, 0xffd89a, 'white', pi, 0, 0, 'glow');
  for (let k = -2; k <= 2; k++) line(X + k * 0.18, Y - 0.5, Z - 0.05, X + k * 0.18, Y + 0.5, Z - 0.05, 0.012, 0x1a1a18, 'pole', 'white', 'metal');
  box(X, Y - 0.6, Z - 0.06, 1.1, 0.06, 0.14, stone, 'stone');
  // What stands on the sill outside: clock bells for bird baths, upturned.
  for (let k = 0; k < 4; k++) {
    const x = X - 0.4 + k * 0.27,
      r = 0.05 + (k % 2) * 0.02;
    add('cap', x, Y - 0.57 + r * 0.5, Z - 0.08, r * 2, r, r * 2, brassy, 'white', pi, 0, 0, 'metal');
    pole(x, Y - 0.57 + r * 0.98, Z - 0.08, r * 0.8, 0.002, 0x7f9095, 'white', 'dew');
  }
  pool(X, 0.006, -11.9, 2.6);
  pool(X, 0.0065, -11.6, 1.4);
}

// ---- the time ball: the short lease's, at 7 cm --------------------------------
function timeBall() {
  const X = 4.55,
    Z = -16.05;
  group(X, 0, Z, -pi / 2, () => {
    // A jam-jar lid for a platform, a spoke for the mast, matchstick ladder,
    // cotton guys to drawing pins in the fence boards.
    pole(0, 0.004, 0, 0.035, 0.008, 0xc8c2b0, 'white', 'alloy');
    line(0, 0.008, 0, 0, 0.46, 0, 0.0025, 0xb9bcbc, 'pole', 'white', 'alloy');
    box(0, 0.43, 0, 0.06, 0.003, 0.003, 0x8a6a4a, 'wood');
    for (let k = 0; k < 14; k++) box(0.006, 0.02 + k * 0.022, 0.004, 0.012, 0.0015, 0.0015, 0xd8b88a, 'wood');
    for (const s of [-1, 1]) line(0, 0.4, 0, s * 0.14, 0.0, -0.06, 0.0007, 0xd8d0c0, 'twig');
    // The halyard down the mast to its cleat, a matchstick in a cork.
    line(0.004, 0.41, 0.0, 0.012, 0.02, 0.0, 0.0006, 0xe8e0d0, 'twig');
    pole(0.016, 0.008, 0.0, 0.006, 0.016, 0xc49a64, 'wood');
    box(0.016, 0.02, 0.0, 0.002, 0.002, 0.02, 0xd8b88a, 'wood');
    // The despatch tube's speaking-pipe up from Stop 8, a drinking straw.
    line(-0.05, 0.0, 0.03, -0.05, 0.06, 0.03, 0.006, 0xd8d0c0, 'pole', 'white', 'porcelain');
    plane(0.03, 0.035, 0.046, 0.06, 0.036, 0xffffff, 'y51ball', 0, -0.2, 0, 'sign');
    // The keeper's lamp: a birthday candle stub in a thimble.
    pole(0.06, 0.009, -0.03, 0.009, 0.018, 0xb9bcbc, 'white', 'alloy');
    pole(0.06, 0.022, -0.03, 0.0035, 0.014, 0x6aa0d0, 'white');
    for (const a of [0, pi / 2]) plane(0.06, 0.034, -0.03, 0.004, 0.009, 0xffffff, 'white', a, 0, 0, 'fire');
    ball(0.06, 0.032, -0.03, 0.003, 0.005, 0.003, 0xffcf7a, 'white', 'glow');
    pool(0.06, 0.0095, -0.03, 0.22);
  });
  // The ball: a cork, painted red, rides the spoke.
  let hoistAt = -100,
    told = false;
  const up = 0.41,
    down = 0.3;
  // The ball rides up on the hour's last ten seconds of each minute, or
  // when hoisted by hand, and falls at once. The fall is seen as the first
  // frame that finds it down after a frame that found it up.
  let wasUp = false,
    byHandUp = false;
  const ballPart = spin(X, 0, Z, (m) => {
    const now = performance.now() / 1000,
      sec = now % 60,
      byHand = now - hoistAt;
    let y = down;
    if (byHand < 5) y = byHand < 2 ? down + (up - down) * (byHand / 2) : up;
    else if (sec >= 50) y = down + (up - down) * Math.min(1, (sec - 50) / 3);
    m.makeTranslation(0, y, 0);
    const isUp = y > down + 0.005;
    if (wasUp && !isUp && byHandUp && !told) {
      if (eye.position.y - centre.y < 0.1 && Math.hypot(eye.position.x - centre.x, eye.position.z - centre.z) < 0.8) {
        told = true;
        worked.listen?.('egg', {
          id: 'time-ball-51',
          name: 'At the drop',
          line: 'You hoisted the short lease’s time ball behind 51 and stood under it when it fell.',
        });
      }
    }
    if (isUp && !wasUp) byHandUp = byHand < 5;
    wasUp = isUp;
    return false;
  }, () => {
    ball(0, 0, 0, 0.026, 0.026, 0.026, 0xb02a22, 'wood');
    ring(0, 0, 0, 0.0135, 0.002, 0x1a1a18, pi / 2);
  }, 6);
  const centre = point(X, 0, Z);
  touch(X, 0.02, Z, 0.07, 1.7, 'Hoist the ball', (audio) => {
    hoistAt = performance.now() / 1000;
    ballPart.asleep = false;
    audio.hand('key');
    setTimeout(() => audio.hand('tick'), 5000);
    worked.listen?.('time-ball', { id: 'yard-51' });
  });
}

// ---- the bench under the noon mark, where the shop takes its tea ---------------
function seat() {
  group(-4.6, 0, -14.65, pi / 2, () => {
    for (const s of [-1, 1]) {
      box(s * 0.62, 0.22, 0, 0.05, 0.44, 0.42, 0x1a1a18, 'white', 0, 0, 0, 'metal');
      line(s * 0.62, 0.44, -0.2, s * 0.62, 0.85, -0.25, 0.03, 0x1a1a18, 'pole', 'white', 'metal');
    }
    for (let k = 0; k < 5; k++) box(0, 0.45, -0.17 + k * 0.085, 1.35, 0.025, 0.07, 0x7a5a3a, 'wood');
    for (let k = 0; k < 3; k++) box(0, 0.6 + k * 0.1, -0.23, 1.35, 0.06, 0.02, 0x7a5a3a, 'wood', 0, -0.12);
    // A green baize cloth on the seat, a watch movement on it under a
    // glass dome, the loupe and a cup of tea gone cold.
    box(0.3, 0.466, 0.02, 0.36, 0.004, 0.3, 0x2d4a3f, 'velvet');
    pole(0.3, 0.475, 0.02, 0.02, 0.006, brassy, 'white', 'metal');
    for (let k = 0; k < 4; k++) pole(0.3 + cos(k * 1.6) * 0.008, 0.479, 0.02 + sin(k * 1.6) * 0.008, 0.008 + k * 0.003, 0.002, k % 2 ? 0xb9b6ae : brassy, 'white', 'metal');
    add('cap', 0.3, 0.5, 0.02, 0.06, 0.05, 0.06, 0xdce6e4, 'white', pi, 0, 0, 'bottleglass');
    pole(0.42, 0.478, -0.05, 0.015, 0.025, 0x1a1a18, 'white');
    add('cap', -0.3, 0.505, 0.0, 0.08, 0.09, 0.08, 0xefe9dc, 'white', pi, 0, 0, 'porcelain');
    pole(-0.3, 0.538, 0.0, 0.035, 0.002, 0x8a6a3a, 'white');
    ring(-0.255, 0.505, 0.0, 0.022, 0.0055, 0xefe9dc, 0, 0, 'porcelain');
    solid(0, 0.24, 0, 1.4, 0.48, 0.44);
  });
}

// ---- small places -------------------------------------------------------------------
function small() {
  const g = variation(5161);
  // 34 cm: Dutch's way through the boards from 49, fur on the splinter.
  for (let k = 0; k < 7; k++) line(4.96, 0.152, -15.3 + k * 0.006, 4.94 + g(-0.01, 0.01), 0.13 + g(0, 0.02), -15.3 + k * 0.007, 0.0006, 0x8a8478, 'twig', 'white', 'fur');
  // 8 mm: moss in the north corner, a saucer of rain under the dial, a
  // snail on the clock's plinth, the underside of a pot on feet.
  for (let k = 0; k < 120; k++) {
    const x = -4.92 + g(0, 1) ** 2 * 0.9,
      z = -17.86 + g(0, 1) ** 2 * 1.0,
      s = g(0.015, 0.05);
    ball(x, 0.001, z, s, s * 0.35, s, [0x4f6e26, 0x6c8a32, 0x3d5a22, 0x7e9440][k % 4], 'white', 'bryum');
  }
  fern(-4.7, 0, -17.55, 0.4, 5162);
  pole(0.3, 0.008, -14.55, 0.1, 0.016, 0xa65a3a, 'stone', 'porcelain');
  plane(0.3, 0.0135, -14.55, 0.17, 0.17, 0x6c7a78, 'white', 0, -pi / 2, 0, 'dew');
  plane(0.32, 0.0145, -14.53, 0.05, 0.05, 0xa8241e, 'maple', 0.7, -pi / 2);
  group(-4.4, 0.3, -13.62, 0, () => {
    add('cap', 0, 0.012, 0.0, 0.022, 0.018, 0.02, 0x8a6a4a, 'white', pi / 2, 0, 0, 'porcelain');
    ball(0.014, 0.002, 0.0, 0.024, 0.008, 0.009, 0x9a8a72, 'white', 'dew');
  });
  for (let k = 0; k < 3; k++) box(-1.6 + 0.12 * cos(k * 2.1), 0.012, -15.9 + 0.12 * sin(k * 2.1), 0.03, 0.024, 0.03, 0x9a5a3e, 'stone');
  for (let k = 0; k < 6; k++) ball(-1.6 + g(-0.07, 0.07), 0.003, -15.9 + g(-0.07, 0.07), 0.012, 0.005, 0.007, 0x6a6a68, 'white', 'porcelain');
  pot(g, -1.6, -15.9, 0.3, 'rosemary', 0.024);
}

export function yard51() {
  papers();
  sundial();
  noonMark();
  weather();
  rainGauge();
  clockCase();
  pots();
  crab();
  lanterns();
  workshopWindow();
  timeBall();
  seat();
  small();
  // Creeper on wires up the shop's warm wall, the brick between.
  for (const y of [0.9, 1.5, 2.1]) line(-4.9, y, -16.2, -4.9, y, -17.7, 0.0012, 0x8a8a84, 'twig');
  for (let k = 0; k < 3; k++) group(-4.9, 0, -16.3 - k * 0.6, pi / 2, () => creeper(0, 0, 0, 2.2, 5170 + k, true));
  for (const y of [0.9, 1.6]) line(0.2, y, -11.1, 2.4, y, -11.1, 0.0012, 0x8a8a84, 'twig');
  // The door lamp on the wall and the flags.
  pool(-2.79, 1.75, -11.085, 2.3, pi);
  pool(-2.79, 0.005, -11.85, 2.0);
  // The ground: a bed along the fence under the theatre, stepping stones
  // from the door past the dial to the shelter, moss in the joints.
  bed(4.45, -13.45, 0.8, 1.9);
  const g0 = variation(5187);
  // Old brick laid round the dial, and from the door to the bench.
  bricks(0.7, -14.1, 2.4, 2.4, 0.2);
  plane(-2.6, 0.006, -12.85, 2.2, 1.5, 0xc4806a, 'brick', 0.05, -pi / 2);
  // Thyme and sedum in low pans round the fountain's door side.
  for (let k = 0; k < 5; k++) {
    const a = 0.35 + k * 0.42;
    pot(g0, -2.49 - 1.0 * cos(a), -14.78 + 1.0 * sin(a), 0.14 + (k % 2) * 0.04, k % 2 ? 'thyme' : 'succulent', 0, k === 2);
  }
  // Pots crowded by the step and the bins, where the shop's cuttings wait.
  const g = variation(5186);
  for (let i = 0; i < 7; i++) pot(g, -1.75 + (i % 4) * 0.26, -12.5 - Math.floor(i / 4) * 0.28 + (i % 2) * 0.06, g(0.12, 0.26), ['geranium', 'cutting', 'thyme', 'rosemary', 'succulent'][i % 5], 0, i % 3 === 0);
  steppers([[-3.4, -12.4], [-1.2, -13.4], [0.2, -15.3], [1.6, -16.6]], 5181);
  mossJoints(14, 10, -5, -1.0, 5182);
  drift(-4.5, -11.7, 0.4, 0.3, 30, 5183);
  drift(3.0, -17.6, 0.7, 0.2, 30, 5184);
  drift(-1.2, -16.6, 0.6, 0.3, 25, 5185, [0x8a7a2a, 0xa8822a, 0x8a2a1e, 0xc65a27]);
}
