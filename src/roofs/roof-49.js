import { thimbleCase } from '../assets/minuscule.js';
import { loft } from '../assets/profiles.js';
import { vessel, stain } from '../assets/miniatures.js';
// The roof of 49, The Night Owl. Three households and the club use it.
// Rosie on the third floor has four placards out to dry on Kay's spoiled
// canary sheets (the Short Lease notice whose sevens slurred), one still
// only pencilled, the paint open and the brush down beside it and the
// rinsing jar knocked over. Hal at the top has chalked six lanes down the fall of the
// tar to the drain and set six pencils behind his yardstick, his card of
// runners and prices weighted with a crown cap: the post was five, and
// Mel has not come up. June has a stand and one of the club's chairs at
// the front, the waltz she is trying to get back written out on two
// pages, a clip light on the stand for after dark. Under the club chair
// the stencil and a summer's paper wasps' comb; by the drain the short
// lease's rota for the strainer; orange lichen on the party wall.
// The radio, the turbine and the drain are high-life.js and headhouse.js.
//
// Roof frame of 49 (see kit.js). Called from towers.js rooftopWorks(5).
import * as T from 'three';
import { add, animateParts, ball, box, canvas, group, line, pi, plane, pole, ring, section, solid } from '../render.js';
import { touch } from '../touch.js';
import { mover, worked } from '../works.js';
import { write } from '../handwriting.js';
import { pool } from '../yards/yard-ground.js';
import { egg, generator } from '../eggs/kit.js';
import { cell, slip, tag } from './kit.js';
import { chalk, evening, shownWhile } from './kit-east.js';

const { sin, cos, hypot, min, max } = Math;
const red = 0xb3261e,
  cream = 0xeee3c4,
  canary = 0xecd25a,
  ply = 0xc9b48e,
  lath = 0xb89a6c,
  beech = 0x6e4a2e,
  tin = 0xb7b9b2;

// ---- The small papers, on the roofs' shared sheet (kit.js) ----
cell('r49notice', 0.77, (c, w, h) => {
  c.textAlign = 'center';
  c.font = 'bold 15px Georgia';
  c.fillText('SHORT LEASE TENANTS’', w / 2, 30);
  c.fillText('ASSOCIATION', w / 2, 48);
  c.fillRect(30, 58, w - 60, 2);
  c.font = 'italic 17px Georgia';
  c.fillText('Notice of Meeting', w / 2, 84);
  c.font = '15px Georgia';
  c.fillText('Monday, November 2', w / 2, 112);
  // The sevens: a face with a ball at each tip, and this pull slurred.
  c.font = 'bold 30px Georgia';
  c.fillText('at 7 p.m.', w / 2, 152);
  c.globalAlpha = 0.45;
  c.fillText('7', w / 2 - 37, 154);
  c.globalAlpha = 1;
  c.font = '12px Georgia';
  c.fillText('in the cellar of No. 46,', w / 2, 184);
  c.fillText('by leave of the Superintendent', w / 2, 200);
  c.fillText('Election of a Chair · The Tariff', w / 2, 224);
  c.fillText('The Mice of No. 46', w / 2, 240);
  c.font = 'italic 12px Georgia';
  c.fillText('O. Pell, Sec.', w / 2, 266);
  c.font = '8px Georgia';
  c.fillText('Job 26-114 · 400', w / 2, 290);
});
cell('r49hal', 0.72, (c, w) => {
  write(c, 'Drain Stakes  9 f.|Thurs.  post 5:00', 10, 30, { who: 'hal', px: 19, tool: 'pencil', leading: 22, width: w - 14 });
  write(
    c,
    '1 Ticonderoga      5-2|2 Bank, green (Mel)   ev.|3 Dixon red          6-1|4 Eberhard          8-1|5 Mongol             4-1|6 stub, club         30-1|Venus scr. — wet|going: good, soft at drain',
    10,
    86,
    { who: 'hal', px: 15, tool: 'pencil', leading: 21, width: w - 14 },
  );
});
cell('r49rota', 1.45, (c, w) => {
  c.font = 'bold 15px Georgia';
  c.fillText('DRAIN No. 49 — STRAINER', 10, 24);
  write(c, 'Oct 12  leaves 18  grit 1 th.  Abel|Oct 19  leaves 31  grit 2 th.  Fenn|Oct 26  leaves 44  wasp 1  the Dorrs|Nov 2', 10, 50, {
    who: 'o. pell, secretary',
    px: 15,
    leading: 20,
    width: w - 14,
  });
  c.font = 'italic 11px Georgia';
  c.fillText('S.L.T.A.   O. Pell, Sec.', 10, 150);
});
cell('r49chair', 1.6, (c, w, h) => {
  c.textAlign = 'center';
  c.font = 'bold 34px Impact, sans-serif';
  c.fillText('NIGHT OWL  14', w / 2, 70);
  c.textAlign = 'left';
  write(c, 'reglued 3/19  M. Duarte', 18, 118, { who: 'm. duarte, club manager', px: 18, tool: 'pencil' });
});

// ---- The two placard faces and June's two pages: canvases of their own ----
function faces() {
  canvas('r49signA', 256, 192, (c, w, h) => {
    c.fillStyle = '#b3261e';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#efe4c6';
    c.textAlign = 'center';
    c.font = 'bold 50px Impact, "Arial Narrow", sans-serif';
    c.fillText('A STOOL', w / 2, 58);
    c.font = 'bold 40px Impact, "Arial Narrow", sans-serif';
    c.fillText('AT EVERY', w / 2, 112);
    c.fillText('REGISTER', w / 2, 166);
  });
  // The last board: the first line painted, the rest only pencilled.
  canvas('r49signC', 256, 192, (c, w, h) => {
    c.fillStyle = '#b3261e';
    c.fillRect(0, 0, w, h);
    c.textAlign = 'center';
    c.fillStyle = '#efe4c6';
    c.font = 'bold 50px Impact, "Arial Narrow", sans-serif';
    c.fillText('A STOOL', w / 2, 58);
    c.strokeStyle = 'rgba(40,30,30,0.55)';
    c.lineWidth = 1;
    c.font = 'bold 40px Impact, "Arial Narrow", sans-serif';
    c.strokeText('AT EVERY', w / 2, 112);
    c.font = 'bold 40px Impact, "Arial Narrow", sans-serif';
    c.strokeText('REGISTER', w / 2 - 4, 166);
    for (const y of [70, 124, 178]) {
      c.beginPath();
      c.moveTo(14, y);
      c.lineTo(w - 14, y);
      c.stroke();
    }
  });
  // The back of the board she turned: the last job on it, painted out
  // only at one corner.
  canvas('r49signB', 256, 192, (c, w, h) => {
    c.fillStyle = '#a92a22';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#e9dcb9';
    c.textAlign = 'center';
    c.font = 'bold 44px Impact, "Arial Narrow", sans-serif';
    c.fillText('LET', w / 2, 52);
    c.fillText('THE CASHIER', w / 2, 104);
    c.fillText('SIT DOWN', w / 2, 156);
    c.fillStyle = '#c9b48e';
    c.fillRect(0, h - 26, 64, 26);
    c.fillStyle = 'rgba(60,40,30,0.8)';
    c.font = '13px Georgia';
    write(c, 'Olympia 8th Av.', 140, h - 8, { who: 'rosie', px: 14, tool: 'pencil', color: '#3a2a22' });
  });
  const staff = (c, y, w) => {
    c.strokeStyle = '#8f8a86';
    c.lineWidth = 1;
    for (let k = 0; k < 5; k++) {
      c.beginPath();
      c.moveTo(12, y + k * 5);
      c.lineTo(w - 12, y + k * 5);
      c.stroke();
    }
  };
  // Noteheads and stems of a waltz tune, three to a bar, from a little
  // generator so the two pages differ.
  const tune = (c, y, w, seed, bars, gap) => {
    const r = generator(seed),
      bw = (w - 40) / 4;
    c.fillStyle = c.strokeStyle = '#2f2e33';
    for (let b = 0; b < 4; b++) {
      const x0 = 28 + b * bw;
      c.fillRect(x0 + bw - 2, y, 1, 20);
      if (gap && gap.includes(bars + b)) continue;
      for (let n = 0; n < 3; n++) {
        if (r() < 0.2) continue;
        const ny = y + 20 - Math.floor(r() * 9) * 2.5,
          nx = x0 + 8 + n * (bw / 3.3);
        c.beginPath();
        c.ellipse(nx, ny, 3.2, 2.3, -0.4, 0, 2 * pi);
        n === 0 && r() < 0.4 ? c.stroke() : c.fill();
        c.fillRect(nx + 2.6, ny - 15, 0.9, 15);
      }
    }
  };
  canvas('r49chart1', 256, 320, (c, w, h) => {
    c.fillStyle = '#f2ecdc';
    c.fillRect(0, 0, w, h);
    write(c, 'Everybody Home', 60, 30, { who: 'june', px: 22, tool: 'pencil', color: '#2f2e33' });
    write(c, 'waltz, F — for Dad, 1 a.m.', 70, 48, { who: 'june', px: 13, tool: 'pencil', color: '#2f2e33' });
    const chords = ['F  Dm7  Gm7  C7', 'F  F7  Bb  Bbm6', 'F/C  D7  Gm7  C7', 'Am7  D7  Gm7 C7  F'];
    for (let k = 0; k < 5; k++) {
      const y = 82 + k * 46;
      staff(c, y, w);
      if (k < 4) write(c, chords[k], 30, y - 6, { who: 'june', px: 12, tool: 'pencil', color: '#2f2e33' });
      tune(c, y, w, 4901 + k, k * 4, k === 4 ? [16, 17, 18, 19] : null);
    }
    write(c, '16 bars good. 17 on: ?', 120, 312, { who: 'june', px: 13, tool: 'pencil', color: '#2f2e33' });
  });
  canvas('r49chart2', 256, 320, (c, w, h) => {
    c.fillStyle = '#f2ecdc';
    c.fillRect(0, 0, w, h);
    write(c, 'bridge — as Eddie has it', 24, 28, { who: 'june', px: 16, tool: 'pencil', color: '#2f2e33' });
    for (let k = 0; k < 3; k++) {
      const y = 60 + k * 46;
      staff(c, y, w);
      write(c, ['Bb  Bbm6  F  D7', 'G7  ?  C7  —', 'F  Dm7  ?  ?'][k], 30, y - 6, { who: 'june', px: 12, tool: 'pencil', color: '#2f2e33' });
      tune(c, y, w, 4931 + k, 20 + k * 4, [22, 23, 29, 30, 31]);
    }
    write(
      c,
      'Dad dropped the needle anywhere —|so any bar has to end somewhere.|Aunt May: did WHBI keep the|48th St. acetate?  ask Sun.|Eddie 8:15, run it once at check',
      18,
      218,
      { who: 'june', px: 13, tool: 'pencil', color: '#2f2e33', leading: 17, width: w - 30 },
    );
  });
}

// ---- Rosie's placards ----
function placard(x, z, yaw, face, build = true) {
  group(x, 0, z, yaw, () => {
    // The lath under the board, its end proud toward the stair.
    box(0, 0.009, -0.25, 0.92, 0.018, 0.026, lath, 'wood', pi / 2);
    if (!build) return;
    box(0, 0.024, 0, 0.56, 0.012, 0.42, ply, 'wood');
    plane(0, 0.0305, 0, 0.555, 0.415, 0xffffff, face, pi, -pi / 2, 0, 'sign');
  });
}
function signs() {
  const r = generator(4917);
  // Kay's spoiled sheets, laid out overlapping as a drop cloth.
  for (let k = 0; k < 9; k++) {
    const x = -3.75 + (k % 5) * 0.6 + r() * 0.1,
      z = -2.05 - Math.floor(k / 5) * 0.55 - r() * 0.08;
    slip('r49notice', x, 0.0022 + k * 0.0002, z, 0.43, canary, pi + r() * 0.25 - 0.12, -pi / 2);
  }
  placard(-3.45, -2.2, 0.06, 'r49signA');
  placard(-1.75, -2.25, 0.08, 'r49signA');
  placard(-1.15, -2.85, -0.05, 'r49signC');
  // The one turned over: its back is the last job.
  const x = -2.6,
    z = -2.3,
    yaw = -0.04;
  group(x, 0, z, yaw, () => {
    mover(
      0,
      0.03,
      0.21,
      (m, s) => {
        m.makeRotationX(pi * s);
        m.setPosition(0, -0.008 * s, 0);
      },
      {
        title: ['Turn the placard over', 'Turn the placard face up'],
        sound: 'paper',
        kind: 'sign',
        time: 0.8,
        reach: 2.2,
        hit: [0, 0.05, 0, 0.56, 0.08, 0.42],
      },
      () => {
        box(0, 0.024, 0, 0.56, 0.012, 0.42, ply, 'wood');
        box(0, 0.012, -0.25, 0.026, 0.014, 0.92, lath, 'wood');
        plane(0, 0.0305, 0, 0.555, 0.415, 0xffffff, 'r49signA', pi, -pi / 2, 0, 'sign');
        plane(0, 0.0175, 0, 0.555, 0.415, 0xffffff, 'r49signB', pi, pi / 2, 0, 'sign');
      },
    );
  });
  // The quart of red, open, the brush down on the paper beside it.
  const tx = -0.55,
    tz = -2.55;
  vessel(tx, 0, tz, 0.083, 0.19, tin, 'tin', 'metal');
  ring(tx, 0.19, tz, 0.083, 0.005, 0x9c9e98, pi / 2, 0, 'metal');
  pole(tx, 0.184, tz, 0.078, 0.004, red, 'white', 'glass');
  // Runs of paint down the side.
  for (const [a, len] of [
    [0.4, 0.07],
    [0.9, 0.12],
    [2.6, 0.05],
  ])
    box(tx + 0.084 * sin(a), 0.19 - len / 2, tz + 0.084 * cos(a), 0.012, len, 0.003, red, 'white', a, 0, 0, 'glass');
  // The brush: handle, ferrule, red bristles.
  line(tx + 0.16, 0.011, tz - 0.12, tx + 0.36, 0.011, tz - 0.02, 0.0075, 0x7a5636, 'pole', 'wood');
  line(tx + 0.13, 0.011, tz - 0.135, tx + 0.16, 0.011, tz - 0.12, 0.011, 0xa8a89e, 'pole', 'white', 'metal');
  line(tx + 0.085, 0.009, tz - 0.158, tx + 0.13, 0.011, tz - 0.135, 0.012, red, 'cap', 'white', 'glass');
  // The jar she rinsed it in, on its side.
  line(tx + 0.3, 0.035, tz - 0.4, tx + 0.42, 0.035, tz - 0.36, 0.034, 0xdbe6e2, 'pole', 'white', 'glass');
  // The lid: down on the tar, upside down. Put it on and the paint is shut.
  const lx = tx - 0.14,
    lz = tz + 0.19;
  mover(
    lx,
    0.004,
    lz,
    (m, s) => {
      m.makeRotationX(pi * s);
      m.setPosition((tx - lx) * s, (0.19 - 0.004) * s + 0.12 * sin(pi * s), (tz - lz) * s);
    },
    {
      title: ['Put the lid on the paint', 'Take the lid off the paint'],
      sound: 'metal',
      kind: 'lid',
      time: 0.55,
      reach: 2.1,
      hit: [lx, 0.02, lz, 0.18, 0.04, 0.18],
      then(shut, audio, notify) {
        if (shut) worked.listen?.('lid', { id: 'roof-49-paint' });
      },
    },
    () => {
      pole(lx, 0.004, lz, 0.088, 0.008, 0xa3a59f, 'white', 'metal');
      pole(lx, 0.0005, lz, 0.07, 0.002, red, 'white', 'glass');
    },
  );
}

// ---- Hal's pencils ----
function race() {
  const S = [-0.55, -3.5],
    D = [-3.68, -4.94];
  const len = hypot(D[0] - S[0], D[1] - S[1]),
    dir = [(D[0] - S[0]) / len, (D[1] - S[1]) / len],
    perp = [-dir[1], dir[0]];
  const P = (along, across) => [S[0] + dir[0] * along + perp[0] * across, S[1] + dir[1] * along + perp[1] * across];
  const lane = 0.16,
    run = 2.85;
  // The chalk: rails between six lanes, the start and the finish.
  for (let k = 0; k <= 6; k++) {
    const a = P(-0.05, (k - 3) * lane),
      b = P(run + 0.06, (k - 3) * lane);
    chalk(a[0], a[1], b[0], b[1], 0xe8e4da, 0.012);
  }
  for (const along of [-0.05, run + 0.05]) {
    const a = P(along, -3 * lane - 0.04),
      b = P(along, 3 * lane + 0.04);
    chalk(a[0], a[1], b[0], b[1], along > 0 ? 0xe6d36a : 0xe8e4da, 0.03);
  }
  // Furlong ticks along the outer rail.
  for (let f = 1; f < 9; f++) {
    const a = P((run * f) / 9, 3 * lane),
      b = P((run * f) / 9, 3 * lane + 0.07);
    chalk(a[0], a[1], b[0], b[1], 0xe8e4da, 0.01);
  }
  // Hal's card under a crown cap, and his pencil stub to mark it.
  const card = P(-0.35, 3 * lane + 0.3);
  slip('r49hal', card[0], 0.0025, card[1], 0.12, 0xf3efe2, Math.atan2(dir[0], dir[1]) + pi, -pi / 2);
  const cap = P(-0.3, 3 * lane + 0.33);
  add('cap', cap[0], 0.004, cap[1], 0.03, 0.007, 0.03, 0xc23a2c, 'white', 0, 0, 0, 'metal');

  // The yardstick, laid across the lanes on the downhill side of the
  // pencils. Lift it and they go.
  const tilt = new T.Vector3(dir[0], 0, dir[1]);
  const gate = P(0.012, 0);
  const runners = [
    [0xe2b02a, 0.175, 2.75, 3.4],
    [0x2c6a3c, 0.168, 2.83, 2.9],
    [0xb52d24, 0.15, 2.2, 3.9],
    [0x3b4a8a, 0.14, 1.65, 3.1],
    [0xe2b02a, 0.16, 2.45, 3.6],
    [0x8b6a44, 0.07, 0.6, 1.7],
  ];
  const start = { t: 0, ahead: false, reached: 0 };
  const motions = [];
  const item = mover(
    gate[0],
    0.004,
    gate[1],
    (m, s) => {
      m.makeRotationAxis(tilt, 0.3 * s);
      m.setPosition(0, 0.07 * s, 0);
    },
    {
      title: ['Lift the yardstick', 'Set the pencils back at the start'],
      sound: 'paper',
      kind: 'gate',
      time: 0.35,
      reach: 1.8,
      hit: [gate[0], 0.03, gate[1], 0.32, 0.06, 0.32],
      then(lifted) {
        if (lifted)
          egg(
            'drain-stakes',
            'The Drain Stakes',
            'Lifted Hal’s yardstick and ran six pencils down the fall of the roof at 49 to the drain.',
          );
      },
    },
    () => {
      const a = P(0.012, -0.46),
        b = P(0.012, 0.46);
      line(a[0], 0.004, a[1], b[0], 0.004, b[1], 0.0045, 0xd8bc7a, 'box', 'wood');
    },
  );
  // Each runner: at rest behind the stick; its pose follows the stick's
  // goal by the wall clock, rolling as it goes.
  runners.forEach(([colour, length, far, secs], k) => {
    const r = 0.0037,
      c = P(-0.012, (k - 2.5) * lane),
      half = length / 2;
    const pencil = () => {
      const a = [c[0] - perp[0] * half, c[1] - perp[1] * half],
        b = [c[0] + perp[0] * half, c[1] + perp[1] * half];
      line(a[0], r, a[1], b[0], r, b[1], r, colour, 'pole', 'wood');
      const tipEnd = [b[0] + perp[0] * 0.016, b[1] + perp[1] * 0.016];
      const joint = [b[0] + perp[0] * 0.012, b[1] + perp[1] * 0.012];
      line(
        b[0],
        r,
        b[1],
        joint[0],
        r,
        joint[1],
        r,
        0xd8b88a,
        loft(
          'racePencil',
          [
            [-0.5, 0.5],
            [0.5, 0.13],
          ],
          12,
        ),
      );
      line(
        joint[0],
        r,
        joint[1],
        tipEnd[0],
        r,
        tipEnd[1],
        r,
        0x282322,
        loft(
          'raceLead',
          [
            [-0.5, 0.13],
            [0.5, 0],
          ],
          10,
        ),
      );
      if (k !== 5) {
        const fe = [a[0] - perp[0] * 0.01, a[1] - perp[1] * 0.01],
          er = [a[0] - perp[0] * 0.018, a[1] - perp[1] * 0.018];
        line(a[0], r, a[1], fe[0], r, fe[1], r * 1.04, 0xb8b4a6, 'pole', 'white', 'metal');
        line(fe[0], r, fe[1], er[0], r, er[1], r, 0xd88a86, 'pole', 'white', 'soft');
      }
    };
    const axis = new T.Vector3(perp[0], 0, perp[1]);
    motions.push(animatedPencil(c, axis, dir, far, secs, r, start, pencil));
  });
  // The stick wakes the runners when it is worked.
  const watch = item.motion.pose;
  item.motion.pose = (m, t) => {
    const settled = watch(m, t);
    const goal = item.state.goal === 1;
    if (goal !== start.ahead) {
      start.ahead = goal;
      start.t = performance.now() / 1000;
      for (const mo of motions) mo.asleep = false;
    }
    return settled;
  };
  return item;
}

// One pencil, rolling from where it was built 'far' metres along 'dir'
// in 'secs' seconds when the race is off, and lifted back in half a
// second when it is set again.
function animatedPencil(c, axis, dir, far, secs, r, start, build) {
  let at = 0,
    from = 0;
  return animateParts(
    c[0],
    r,
    c[1],
    (m) => {
      const t = performance.now() / 1000 - start.t;
      let d, done;
      if (start.ahead) {
        const u = min(1, max(0, (t - 0.25) / secs));
        // Quick off the mark, slowing on the seams and the soft by the drain.
        d = far * (1 - (1 - u) * (1 - u));
        done = u >= 1;
        from = d;
      } else {
        const u = min(1, t / 0.5);
        d = from * (1 - u);
        done = u >= 1;
      }
      at = d;
      m.makeRotationAxis(axis, -at / r);
      m.setPosition(dir[0] * at, 0, dir[1] * at);
      return done;
    },
    build,
    6,
  );
}

// ---- June's stand, the club's chair, the clip light ----
function stand() {
  const x = 1.55,
    z = -2.3;
  // Tripod and rod, black.
  for (let k = 0; k < 3; k++) {
    const a = (k * 2 * pi) / 3 + 0.4;
    line(x, 0.32, z, x + 0.3 * sin(a), 0.005, z + 0.3 * cos(a), 0.006, 0x1e1e1e, 'pole', 'white', 'metal');
  }
  pole(x, 0.55, z, 0.008, 1.1, 0x1e1e1e, 'white', 'metal');
  let lamp,
    spill = null;
  // The desk, leaning back toward the chair, and the pages on it.
  group(x, 1.12, z, pi, () => {
    group(0, 0, 0, 0, () => {
      box(0, 0, 0, 0.5, 0.3, 0.006, 0x222222, 'white', 0, 0, 0, 'metal');
      box(0, -0.15, 0.02, 0.5, 0.008, 0.04, 0x222222, 'white', 0, 0, 0, 'metal');
      // Page two underneath; page one on top, turned on its left edge.
      plane(0.117, 0.0, 0.0045, 0.23, 0.29, 0xffffff, 'r49chart2', 0, 0, 0, 'sign');
      mover(
        -0.001,
        0,
        0.006,
        (m, s) => m.makeRotationY(-pi * 0.92 * s),
        {
          title: ['Turn the page', 'Turn the page back'],
          sound: 'paper',
          kind: 'page',
          time: 0.6,
          reach: 1.6,
          hit: [0.115, 0, 0.01, 0.23, 0.29, 0.03],
        },
        () => {
          plane(0.117, 0.0, 0.0075, 0.23, 0.29, 0xffffff, 'r49chart1', 0, 0, 0, 'sign');
          plane(0.117, 0.0, 0.0068, 0.23, 0.29, 0xeee6d4, 'white', pi, 0, 0, 'paper');
        },
      );
      // Two wooden pegs against the wind.
      for (const s of [-1, 1]) box(s * 0.2, 0.145, 0.012, 0.012, 0.07, 0.016, 0xc9a878, 'wood');
      // The clip light on the top edge: arm, shade, bulb.
      box(0.19, 0.16, -0.005, 0.03, 0.025, 0.02, 0x1a1a1a, 'white', 0, 0, 0, 'metal');
      line(0.19, 0.17, -0.005, 0.1, 0.27, 0.05, 0.004, 0x1a1a1a, 'pole', 'white', 'metal');
      add('cap', 0.09, 0.255, 0.07, 0.07, 0.05, 0.07, 0x2a2a2a, 'white', -0.9, 0, 0, 'metal');
      lamp = evening(
        () => ball(0.09, 0.238, 0.088, 0.032, 0.032, 0.032, 0xffe2a8, 'white', 'glow'),
        (on) => {
          if (spill) spill.asleep = false;
        },
      );
    }, 1, -0.28);
  });
  // The light on the pages and the tar while it burns.
  spill = shownWhile(
    () => lamp.state.on,
    () => pool(x, 0.008, z - 0.25, 1.1),
  );
  touch(x - 0.09, 1.36, z - 0.08, 0.09, 1.7, () => (lamp.state.on ? 'Switch off the stand light' : 'Switch on the stand light'), (audio) => {
    const on = lamp.toggle();
    spill.asleep = false;
    audio.hand('switch', on);
    worked.listen?.('switch', { id: 'roof-49-stand' });
  });
  // The club's bentwood chair, facing the stand. Under the seat: the
  // club's stencil and the manager's mark, and a paper wasps' comb from the
  // summer it stood up here.
  group(x + 0.02, 0, z - 0.72, 0.1, () => {
    const seat = 0.455;
    // A solid for the seat only, clear of the tar: a 34 cm visitor goes under.
    solid(0, seat + 0.02, 0, 0.4, 0.07, 0.4);
    pole(0, seat, 0, 0.205, 0.028, beech, 'wood');
    ring(0, seat - 0.02, 0, 0.17, 0.009, beech, pi / 2, 0);
    for (let k = 0; k < 4; k++) {
      const a = pi / 4 + (k * pi) / 2;
      line(0.16 * sin(a), seat - 0.01, 0.16 * cos(a), 0.2 * sin(a), 0, 0.2 * cos(a), 0.0125, beech, 'pole', 'wood');
    }
    // The back hoop and its two uprights.
    for (const s of [-1, 1]) line(0.15 * s, seat, -0.12, 0.145 * s, 0.74, -0.165, 0.011, beech, 'pole', 'wood');
    group(0, 0.74, -0.165, 0, () => ring(0, 0, 0, 0.145, 0.011, beech, 0, 0), 1, 0.15);
    tag('r49chair', 0, seat - 0.015, 0, 0.2, 0, pi / 2);
    // The comb: grey paper cells on a stalk.
    const cx = 0.07,
      cz = 0.06;
    line(cx, seat - 0.015, cz, cx, seat - 0.028, cz, 0.0012, 0x7a746a, 'pole', 'white', 'paper');
    const cells = [[0, 0], [1, 0], [-1, 0], [0.5, 0.87], [-0.5, 0.87], [0.5, -0.87], [-0.5, -0.87], [1.5, 0.87], [1, 1.73], [-1.5, -0.87], [0, -1.73], [2, 0]];
    cells.forEach(([u, v], k) => {
      const deep = 0.016 - (hypot(u, v) / 2.2) * 0.007;
      pole(cx + u * 0.0052, seat - 0.028 - deep / 2, cz + v * 0.0052, 0.0028, deep, k % 4 ? 0x9a948a : 0x8a8478, 'white', 'paper');
      if (k % 5 === 2) pole(cx + u * 0.0052, seat - 0.029 - deep, cz + v * 0.0052, 0.0026, 0.0008, 0xd9d2c0, 'white', 'paper');
    });
  });
}

// ---- The short lease's rota at the drain ----
function rota() {
  const x = -3.22,
    z = -4.58;
  // A matchstick post in the seam, the tag on it.
  pole(x, 0.024, z, 0.0012, 0.048, 0xd9b77a, 'wood');
  ball(x, 0.05, z, 0.0034, 0.0045, 0.0034, 0x8a2a22, 'white', 'stone');
  group(x, 0.036, z + 0.0016, 0.35, () => {
    plane(0.011, 0, 0, 0.022, 0.0152, 0xeee5cc, 'white', 0, 0, 0, 'label');
    tag('r49rota', 0.011, 0, 0.0004, 0.021);
  });
  // The pail: a thimble with a wire bail, a thimble of grit beside it.
  group(x + 0.035, 0, z + 0.02, 0, () => {
    thimbleCase(0, 0, 0, 0xa8a496);
    ring(0, 0.018, 0, 0.0082, 0.0006, 0x8a8678, 0, 0, 'metal');
    ball(0, 0.017, 0, 0.012, 0.003, 0.012, 0x3b3631, 'white', 'stone');
  });
  // The rake: a piece of a tortoiseshell comb on a matchstick.
  group(x - 0.02, 0, z + 0.03, 0.8, () => {
    line(0, 0.0012, 0, 0, 0.0012, 0.05, 0.0011, 0xd9b77a, 'pole', 'wood');
    box(0, 0.0012, 0.052, 0.022, 0.0016, 0.004, 0x6a3a1e, 'white', 0, 0, 0, 'glass');
    for (let k = 0; k < 6; k++)
      box(-0.009 + k * 0.0036, 0.0012, 0.058, 0.0012, 0.0012, 0.009, 0x6a3a1e, 'white', 0, 0, 0, 'glass');
  });
}

// ---- Lichen on the coping of the party wall toward 51 ----
function lichen() {
  const r = generator(4929);
  const top = 0.37;
  for (let k = 0; k < 26; k++) {
    const x = -5 + (r() - 0.5) * 0.22,
      z = -3.3 - r() * 1.4,
      size = 0.003 + r() * r() * 0.011;
    const orange = r() < 0.7;
    const c = orange ? (r() < 0.5 ? 0xd88a1e : 0xe6a22a) : 0xa9ab9a;
    stain(x, top, z, size, size, c, k, 'leaf', 0.0008);
    if (!orange) continue;
    // Lobed rim and a few fruiting cups.
    const lobes = 5 + Math.floor(r() * 4);
    for (let j = 0; j < lobes; j++) {
      const a = (j / lobes) * 2 * pi + r();
      ball(x + size * cos(a), top + 0.0006, z + size * sin(a), size * 0.55, 0.0012, size * 0.55, c, 'white', 'leaf');
    }
    for (let j = 0; j < 1 + Math.floor(size * 160); j++) {
      const a = r() * 2 * pi,
        d = r() * size * 0.6;
      add(
        'cap',
        x + d * cos(a),
        top + 0.0012,
        z + d * sin(a),
        0.0016,
        0.001,
        0.0016,
        0xc0601a,
        'white',
        pi,
        0,
        0,
        'leaf',
      );
    }
  }
}

export function roof49() {
  faces();
  section(1, false, 'deck', () => {
    signs();
    race();
    stand();
    rota();
    lichen();
  });
}
