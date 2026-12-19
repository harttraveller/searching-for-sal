// The roof of 44 Hudson, the Carmody. Whose it is: the third floor's and
// the fourth's. Theo has a microphone out over Hudson Street on a stand and
// is taping the block's hour for the show he and his sister still mean to
// make; Ken has three printing frames out on a board in the last of the sun
// (photographs of type, before inking); Zoe's deck chair is in the lee of
// the bulkhead, facing west, with an orange peeled in one piece beside it.
// Ruth on the second floor puts seed out on the back coping. The bulbs on
// their wire were everybody's idea and Ken wired the switch.
//
// At 7 cm: the short lease keeps a signal lamp on the front coping, a
// flashlight bulb in a sardine tin, shuttered, worked from the tar by a
// cord. Its lamp book says what the signals are.
//
// Roof frame of 44: x across the lot (+x toward 46), z = minus the distance
// back from the street wall, y up from the membrane.
import { add, ball, box, group, line, plane, pole, ring, solid, animateParts, pi } from '../render.js';
import { swing } from '../works.js';
import { scope } from '../peephole.js';
import { touch } from '../touch.js';
import { write } from '../handwriting.js';
import { egg, play } from '../eggs/kit.js';
import { cell, slip, tag, deck, bulbs, bulbSwitch, grit, lost } from './kit.js';

const iron = 0x2f2d2a,
  pine = 0x9c7a52,
  alu = 0xa9a79f;

cell('w44log', 0.74, (c, w) => {
  write(c, 'Roof 44 · Thu 29 Oct|tape 14 A · 3¾ · mic E', 12, 30, { who: 'theo', px: 19, leading: 24, width: w - 16 });
  write(
    c,
    '4:31 start|4:38 one bird out, 46 loft|4:44 horn, river, 2 long|4:47 drill stops, Perry|4:51 bus, kneels at Charles|4:58 bullhorn — “settle”|5:00 bells, five|5:02 bird back in|counter 412',
    12,
    84,
    { who: 'theo', px: 17, leading: 20.5, width: w - 16 },
  );
});
cell('w44proof', 1.45, (c, w, h) => {
  // A line of standing type photographed before inking, printed out in the
  // sun: it reads backwards, as the metal does.
  c.save();
  c.translate(w, 0);
  c.scale(-1, 1);
  c.textAlign = 'center';
  c.font = 'italic 25px Georgia';
  c.fillText('Mr. and Mrs. Anthony Russo', w / 2, h * 0.36);
  c.font = '17px Georgia';
  c.fillText('request the pleasure of your company', w / 2, h * 0.58);
  c.font = '13px Georgia';
  c.fillText('SATURDAY THE TWENTY-EIGHTH OF NOVEMBER', w / 2, h * 0.76);
  c.restore();
  c.globalAlpha = 0.5;
  c.lineWidth = 3;
  c.strokeRect(6, 6, w - 12, h - 12);
});
cell('w44ken', 6, (c, w) => write(c, '1) 3:40   2) 4:05   3) 4:20 — in by 5:15', 8, 30, { who: 'ken', px: 24, tool: 'pencil', width: w - 10 }));
cell('w44lamp', 1.05, (c, w) =>
  write(c, 'Lamp 2 · 44 to 45|lit 5 p.m. to 7 a.m.|one long: line clear|three short: hold Stop 1|cell new 12 Oct|A. Marsh', 10, 30, {
    who: 'a marsh keeper',
    px: 19,
    leading: 26,
    width: w - 12,
  }),
);

cell('w44survey', 1.35, (c, w, h) => {
  // Clara's plane-table sheet: the station on this roof, rays to the
  // corners of the row across the street, the cornice line between them.
  c.lineWidth = 1.4;
  const sx = w * 0.5,
    sy = h * 0.92;
  const tops = [0.08, 0.2, 0.33, 0.47, 0.6, 0.73, 0.86].map((u, k) => [w * u, h * (0.3 - 0.05 * Math.sin(k * 1.7))]);
  for (const [x, y] of tops) {
    c.beginPath();
    c.moveTo(sx, sy);
    c.lineTo(x, y);
    c.stroke();
  }
  c.lineWidth = 3;
  c.beginPath();
  tops.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
  c.lineWidth = 1.4;
  c.beginPath();
  c.arc(sx, sy, 5, 0, 7);
  c.stroke();
  write(c, '45  47  49 — cornices|Sta. 3, roof 44|29 Oct  4:15', 10, 26, { who: 'clara', px: 16, leading: 19, width: w * 0.5 });
  ['A', 'B', 'C', 'D', 'E', 'F', 'G'].forEach((t, k) => write(c, t, tops[k][0] - 4, tops[k][1] - 8, { who: 'clara', px: 14 }));
});

function planeTable() {
  // Clara's plane table in the middle of the roof, the sheet pinned to the
  // board and the sight rule laid on it toward 45.
  const x = 0.4,
    z = -3.8,
    top = 0.98;
  for (let k = 0; k < 3; k++) {
    const a = 1.1 + (k * 2 * pi) / 3;
    line(x + 0.38 * Math.cos(a), 0, z + 0.38 * Math.sin(a), x, top - 0.08, z, 0.014, 0x8a6a44, 'pole', 'wood');
  }
  pole(x, top - 0.06, z, 0.05, 0.06, 0x3a3631, 'white', 'metal');
  box(x, top, z, 0.62, 0.025, 0.48, 0x9a7d58, 'wood');
  solid(x, top / 2, z, 0.5, top, 0.5);
  slip('w44survey', x, top + 0.0135, z, 0.5, 0xf1ead8, pi / 2, -pi / 2);
  // The sight rule: a brass edge, a vane at each end.
  const ux = x - 0.02,
    uz = z;
  box(ux, top + 0.02, uz, 0.035, 0.012, 0.46, 0xb8904a, 'white', 0.03, 0, 0, 'alloy');
  for (const s of [-1, 1]) box(ux, top + 0.075, uz + s * 0.21, 0.03, 0.1, 0.004, 0xb8904a, 'white', 0.03, 0, 0, 'alloy');
  // Two pencils and the eraser.
  for (const s of [0, 1]) line(x + 0.18 + s * 0.03, top + 0.017, z - 0.15, x + 0.2 + s * 0.03, top + 0.017, z + 0.02, 0.0045, 0xd9b23a);
  box(x - 0.2, top + 0.02, z - 0.17, 0.05, 0.012, 0.02, 0xd57b86);
  scope(ux, top + 0.08, uz - 0.21, {
    title: ['Sight along the rule', 'Step back'],
    kind: 'lens',
    world: [15.6, 13.3, 12],
    fov: 6,
    swing: 0.06,
    box: [0.08, 0.12, 0.06],
    reach: 1.4,
    id: 'roof-44-alidade',
  });
}

function crate(x, z, yaw, col) {
  // A milk crate, open on top, in blue plastic.
  group(x, 0, z, yaw, () => {
    const s = 0.33,
      h = 0.28;
    for (const u of [-1, 1])
      for (const v of [-1, 1]) box((u * s) / 2.08, h / 2, (v * s) / 2.08, 0.024, h, 0.024, col);
    for (const y of [0.012, h - 0.012, h * 0.52])
      for (const v of [-1, 1]) {
        box(0, y, (v * s) / 2.08, s, 0.022, 0.012, col);
        box((v * s) / 2.08, y, 0, 0.012, 0.022, s, col);
      }
    for (let k = -2; k <= 2; k++) {
      box(k * 0.055, h / 2, s / 2.08, 0.012, h, 0.01, col);
      box(k * 0.055, h / 2, -s / 2.08, 0.012, h, 0.01, col);
      box(0, 0.006, k * 0.055, s, 0.01, 0.014, col);
    }
    solid(0, h / 2, 0, s, h, s);
  });
}

function recorder() {
  // Theo's stand: a tripod, a boom out over the rail, the microphone in a
  // grey wind sock pointed at the street.
  const mx = -3.95,
    mz = -0.47;
  for (let k = 0; k < 3; k++) {
    const a = 0.4 + (k * 2 * pi) / 3;
    line(mx + 0.24 * Math.cos(a), 0.004, mz + 0.24 * Math.sin(a), mx, 0.42, mz, 0.008, 0x1c1c1c, 'pole', 'white', 'metal');
  }
  pole(mx, 0.92, mz, 0.011, 1.0, 0x1c1c1c, 'white', 'metal');
  pole(mx, 1.42, mz, 0.018, 0.05, 0x111111, 'white', 'metal');
  line(mx, 1.43, mz - 0.18, mx + 0.04, 1.5, mz + 0.42, 0.007, 0x1c1c1c, 'pole', 'white', 'metal');
  add('ball', mx + 0.036, 1.495, mz + 0.38, 0.085, 0.085, 0.21, 0x8d8a85, 'white', 0.1, 0.06, 0, 'linen');
  box(mx - 0.005, 1.42, mz - 0.2, 0.05, 0.05, 0.05, 0x111111, 'white', 0, 0, 0, 'metal');
  // The cable, down the stand and over the tar to the machine.
  const run = [
    [mx + 0.03, 1.49, mz + 0.28],
    [mx, 1.42, mz],
    [mx + 0.012, 0.42, mz],
    [mx + 0.18, 0.006, mz - 0.12],
    [-3.45, 0.006, -0.72],
    [-3.33, 0.3, -0.69],
  ];
  for (let k = 1; k < run.length; k++) line(...run[k - 1], ...run[k], 0.0045, 0x161514);
  crate(-3.2, -0.8, 0.12, 0x2d4f86);
  // The machine on the crate: a portable reel-to-reel, its lid off.
  const x = -3.2,
    y = 0.29,
    z = -0.8;
  group(x, y, z, 0.12, () => {
    box(0, 0.05, 0, 0.34, 0.1, 0.25, 0x8e8c86, 'white', 0, 0, 0, 'metal');
    box(0, 0.101, 0, 0.33, 0.004, 0.24, 0x4c4a46, 'white', 0, 0, 0, 'metal');
    for (let k = 0; k < 3; k++) pole(-0.06 + k * 0.06, 0.07, 0.127, 0.011, 0.016, 0x1a1918, 'white', 'metal');
    box(0.1, 0.07, 0.126, 0.05, 0.03, 0.004, 0xe9dcae, 'white', 0, 0, 0, 'glass');
    box(0, 0.104, 0.085, 0.06, 0.008, 0.03, 0x2b2a28, 'white', 0, 0, 0, 'metal');
    // Headphones over the corner.
    ring(-0.18, 0.06, -0.06, 0.08, 0.006, 0x222120, 0, pi / 2);
    for (const s of [-1, 1]) pole(-0.185, 0.06 + s * 0.075, -0.06, 0.03, 0.022, 0x1a1a1a);
    slip('w44log', 0.205, -0.02, 0.035, 0.12, 0xece4cc, -0.3, -pi / 2 + 0.03);
  });
  // Two reels, supply full and take-up thin, which turn while it plays.
  const state = { playing: false, last: 0 };
  const reels = [
    [-0.085, 0.052],
    [0.085, 0.03],
  ].map(([u, pack], k) => {
    const c = Math.cos(0.12),
      s = Math.sin(0.12);
    const rx = x + u * c,
      rz = z - u * s,
      ry = y + 0.112;
    let angle = k;
    const motion = animateParts(
      rx,
      ry,
      rz,
      (m) => {
        const t = performance.now() / 1000,
          dt = Math.min(0.05, t - state.last || 0);
        if (k === 1) state.last = t;
        if (state.playing) angle -= dt * (k ? 3.6 : 2.4);
        m.makeRotationY(angle);
        return !state.playing;
      },
      () => {
        pole(rx, ry, rz, 0.062, 0.005, 0x9a9890, 'white', 'metal');
        pole(rx, ry + 0.004, rz, pack, 0.005, 0x3b2a1f);
        pole(rx, ry + 0.007, rz, 0.012, 0.01, 0xdedbd2, 'white', 'metal');
        for (let j = 0; j < 3; j++) box(rx, ry + 0.0035, rz, 0.014, 0.002, 0.11, 0x5b5953, 'white', (j * pi) / 3, 0, 0, 'metal');
      },
      16,
    );
    return motion;
  });
  line(x - 0.12, y + 0.112, z + 0.065, x + 0.11, y + 0.112, z + 0.04, 0.0018, 0x3b2a1f);
  touch(x, y + 0.08, z, 0.17, 1.6, () => (state.playing ? 'Stop the tape' : 'Play the tape back'), (audio) => {
    state.playing = !state.playing;
    state.last = performance.now() / 1000;
    for (const m of reels) m.asleep = false;
    audio.hand('switch', state.playing);
    if (state.playing) play('tape', 0);
  });
}

function frames() {
  // Ken's plank on two piers of cinder block, three frames on it propped
  // to face the sun over the street.
  const x = 1.55,
    z = -0.62,
    top = 0.4;
  for (const s of [-1, 1])
    for (const k of [0, 1]) box(x + s * 0.52, 0.095 + k * 0.19, z, 0.19, 0.19, 0.39, 0x8f8a82, 'stone');
  box(x, top - 0.013, z, 1.42, 0.026, 0.3, 0x8b7354, 'wood');
  solid(x, top / 2, z, 1.42, top, 0.39);
  // The pencilled times along the front edge of the plank.
  tag('w44ken', x - 0.32, top - 0.013, z + 0.151, 0.32);
  const frame = (u, open) => {
    group(x + u, top, z, 0, () => {
      // The prop behind it.
      line(0, 0, -0.12, 0, 0.1, -0.06, 0.008, pine, 'pole', 'wood');
      group(0, 0.06, 0, 0, () => {
        // The back board and the paper on it.
        box(0, 0.006, 0, 0.3, 0.012, 0.25, 0x6d5338, 'wood');
        if (open) slip('w44proof', 0, 0.0135, 0, 0.245, 0xc9a78a, 0, -pi / 2);
        else plane(0, 0.0135, 0, 0.26, 0.21, 0xc9a78a, 'white', 0, -pi / 2, 0, 'label');
        const lid = () => {
          for (const s of [-1, 1]) {
            box(s * 0.145, 0.026, 0, 0.018, 0.026, 0.25, pine, 'wood');
            box(0, 0.026, s * 0.118, 0.3, 0.026, 0.016, pine, 'wood');
          }
          // The negative (dark, the letters clear) under the glass.
          plane(0, 0.0145, 0, 0.26, 0.21, 0x2a2622, 'white', 0, -pi / 2, 0, 'glass');
          plane(0, 0.038, 0, 0.275, 0.22, 0xdde6e6, 'white', 0, -pi / 2, 0, 'glass');
          for (const s of [-1, 1]) box(s * 0.07, 0.04, 0.1, 0.012, 0.004, 0.05, 0x6f6c66, 'white', 0, 0, 0, 'metal');
        };
        if (!open) return lid();
        swing(0, 0.026, -0.125, -1.2, { axis: 'x', title: ['Lift the glass', 'Lay the glass back'], sound: 'glass', kind: 'thing', time: 0.6, reach: 1.9 }, lid);
      }, 1, 0.5);
    });
  };
  frame(-0.46, false);
  frame(0, true);
  frame(0.46, false);
}

function chair() {
  // A striped deck chair in the lee of the bulkhead, turned to the west. It
  // stands close in to the bulkhead's wall: in the middle of the strip it
  // shut the straight walk from the roof's middle to the rear rail, which
  // the game's own check takes at every size.
  const stripes = [0xc8442c, 0xeee5cf, 0x2f6c78, 0xeee5cf, 0xc8442c];
  group(-2.68, 0, -9.35, pi + 0.18, () => {
    for (const s of [-1, 1]) {
      const u = s * 0.29;
      line(u, 0.0, 0.5, u, 0.43, 0.2, 0.017, pine, 'pole', 'wood');
      line(u, 0.0, -0.28, u, 0.42, 0.3, 0.016, pine, 'pole', 'wood');
      line(u * 1.05, 0.0, 0.05, u * 1.05, 0.5, 0.38, 0.015, pine, 'pole', 'wood');
      // (from the cross rail up: a visitor of 7 cm or less walks under the chair)
      solid(u, 0.28, 0.1, 0.05, 0.32, 0.7);
    }
    for (const [y, z] of [[0.43, 0.22], [0.02, 0.5], [0.02, -0.28]]) line(-0.3, y, z, 0.3, y, z, 0.014, pine, 'pole', 'wood');
    // The seat's sling.
    for (let i = 0; i < 5; i++) box(-0.2 + i * 0.1, 0.33, 0.16, 0.1, 0.006, 0.32, stripes[i], 'white', 0, 0.35, 0, 'linen');
    solid(0, 0.3, 0.12, 0.56, 0.06, 0.42);
    // The back, which folds down onto the seat.
    swing(
      0,
      0.43,
      0.22,
      2.1,
      {
        axis: 'x',
        title: ['Fold the chair back', 'Put the chair back up'],
        sound: 'cloth',
        kind: 'thing',
        time: 0.5,
        reach: 1.7,
      },
      () => {
        for (const s of [-1, 1]) line(s * 0.27, 0.43, 0.22, s * 0.27, 0.98, -0.2, 0.016, pine, 'pole', 'wood');
        line(-0.27, 0.98, -0.2, 0.27, 0.98, -0.2, 0.014, pine, 'pole', 'wood');
        for (let i = 0; i < 5; i++) box(-0.2 + i * 0.1, 0.69, 0.03, 0.1, 0.006, 0.62, stripes[i], 'white', 0, -0.92, 0, 'linen');
      },
    );
    // One orange, peeled in one piece, the peel left by the leg.
    for (let k = 0; k < 7; k++) {
      const a = k * 0.9;
      box(0.42 + 0.035 * Math.cos(a), 0.008 + k * 0.004, 0.32 + 0.035 * Math.sin(a), 0.028, 0.006, 0.014, 0xe0761e, 'white', a, 0.3, 0, 'leaf');
    }
    ball(0.5, 0.006, 0.45, 0.011, 0.008, 0.009, 0xf2efe0);
  });
}

function sparrows() {
  // Ruth's seed on the back coping, and the sparrows that come for it.
  const y = 0.452,
    z = -10.95;
  pole(-3.15, y + 0.008, z, 0.06, 0.016, 0xece5d6, 'white', 'china');
  for (let k = 0; k < 14; k++) ball(-3.15 + 0.035 * Math.cos(k * 2.4) * (k % 3), y + 0.018, z + 0.03 * Math.sin(k * 2.4) * (k % 3) * 0.6, 0.006, 0.004, 0.006, 0xd4c08e);
  for (let k = 0; k < 9; k++) ball(-3.6 + k * 0.1, y + 0.002, z - 0.05 + (k % 3) * 0.04, 0.005, 0.003, 0.005, 0xcdb682);
  const bird = (x, yaw, peck) =>
    group(x, y, z, yaw, () => {
      ball(0, 0.04, 0, 0.065, 0.055, 0.11, 0x7c5b3b);
      ball(0, 0.033, 0.01, 0.05, 0.04, 0.08, 0xb9a688);
      ball(0, peck ? 0.045 : 0.075, peck ? 0.07 : 0.055, 0.042, 0.04, 0.045, 0x6a4b30);
      ball(0, peck ? 0.038 : 0.073, peck ? 0.094 : 0.08, 0.012, 0.01, 0.018, 0x3a3128);
      box(0, 0.045, -0.075, 0.035, 0.008, 0.06, 0x4e3a28, 'white', 0, -0.3);
      for (const s of [-1, 1]) line(s * 0.012, 0.0, 0.005, s * 0.012, 0.02, 0.0, 0.0018, 0x8a6f5a);
    });
  bird(-3.6, 1.2, true);
  bird(-2.85, -0.6, false);
  bird(-4.2, 2.4, true);
}

function signalLamp() {
  // The short lease's lamp 2, on the front coping, shown to 45.
  const x = -1.5,
    y = 0.792,
    z = -0.13;
  group(x, y, z, 0, () => {
    // A sardine tin on its side, its key still curled on the strip.
    box(0, 0.0125, 0, 0.075, 0.025, 0.045, 0xc9c6bb, 'white', 0, 0, 0, 'metal');
    box(0, 0.025, 0.002, 0.07, 0.002, 0.04, 0x9b958a, 'white', 0, 0, 0, 'metal');
    ball(0, 0.012, 0.024, 0.009, 0.012, 0.009, 0xffe0a0, 'white', 'glow');
    ball(0, 0.012, 0.022, 0.016, 0.02, 0.014, 0xe8eef0, 'white', 'glass');
    // The cell it runs on, in its strap.
    box(0.058, 0.024, -0.004, 0.026, 0.048, 0.017, 0x23211f);
    box(0.058, 0.05, -0.004, 0.02, 0.005, 0.012, 0xb0aca0, 'white', 0, 0, 0, 'metal');
    line(0.05, 0.05, -0.004, 0.02, 0.02, 0.0, 0.0008, 0xb7442a);
    // Its lamp book, under a pebble.
    slip('w44lamp', -0.07, 0.001, -0.02, 0.05, 0xe7dcc2, 0.2, -pi / 2);
    ball(-0.07, 0.006, -0.035, 0.014, 0.01, 0.012, 0x77706a, 'stone');
  });
  // The shutter, a flap of tin hinged above the bulb; the cord runs from it
  // over the inner edge of the coping and down to a key ring on the tar.
  let first = true;
  swing(
    x,
    y + 0.028,
    z + 0.03,
    -1.2,
    {
      axis: 'x',
      title: ['Pull the cord', 'Let the cord go'],
      sound: 'metal',
      kind: 'thing',
      time: 0.18,
      reach: 1.7,
      hit: [x, 0.03, -0.272, 0.05, 0.06, 0.03],
      then: (open) => {
        if (open && first) {
          first = false;
          egg('roof-44-lamp', 'Lamp two', 'Pulled the cord of the short lease’s signal lamp on the front coping of 44.');
        }
      },
    },
    () => box(x, y + 0.012, z + 0.033, 0.05, 0.03, 0.002, 0xa8a398, 'white', 0, 0, 0, 'metal'),
  );
  line(x, y + 0.03, z + 0.02, x, y + 0.004, -0.262, 0.0007, 0xcfc4a8);
  line(x, y + 0.004, -0.262, x, 0.04, -0.252, 0.0007, 0xcfc4a8);
  ring(x, 0.026, -0.258, 0.014, 0.0016, 0xb9b6ad, 0, 0, 'metal');
}

function lights() {
  // Two poles, the aerial mast and the bulkhead carry the wire.
  for (const [px, pz, h] of [[-4.6, -5.4, 2.62], [-4.6, -0.5, 2.55]]) {
    pole(px, h / 2, pz, 0.021, h, iron, 'white', 'metal');
    solid(px, h / 2, pz, 0.05, h, 0.05);
    box(px, 0.09, pz, 0.39, 0.18, 0.19, 0x8f8a82, 'stone');
    for (const y of [0.45, 0.7]) box(px - 0.13, y, pz, 0.26, 0.02, 0.03, iron, 'white', 0, 0, 0, 'metal');
  }
  const parts = bulbs(
    [
      [-2.02, 2.6, -7.9],
      [-4.6, 2.58, -5.4],
      [-4.6, 2.52, -0.5],
      [3.92, 2.5, -1.51],
      [3.2, 2.6, -7.9],
    ],
    0.24,
    0.62,
  );
  // The switch, in a grey cast box by the door, its conduit up the wall.
  const x = 1.95,
    y = 1.3,
    z = -7.92;
  box(x, y, z + 0.035, 0.11, 0.16, 0.07, 0x7d807c, 'white', 0, 0, 0, 'metal');
  box(x, y, z + 0.075, 0.018, 0.04, 0.02, 0x2a2a28, 'white', 0, 0, 0, 'metal');
  line(x, y + 0.08, z + 0.03, x, 2.6, z + 0.03, 0.01, 0x7d807c, 'pole', 'white', 'metal');
  line(x, 2.6, z + 0.03, 3.2, 2.6, z + 0.03, 0.01, 0x7d807c, 'pole', 'white', 'metal');
  bulbSwitch(parts, x, y, z + 0.06, 1.4);
}

export function roof44() {
  deck(0, () => {
    recorder();
    frames();
    planeTable();
    chair();
    sparrows();
    signalLamp();
    lights();
    // Grit on the tar where the critic stood: along the Charles parapet,
    // in the seam by the tank, round the drain and the door.
    grit(
      [
        [-4.25, -3.3, 0.5, 26],
        [-4.1, -6.4, 0.4, 14],
        [1.7, -2.3, 0.6, 22],
        [2.62, -5.22, 0.45, 18],
        [0.4, -7.2, 0.5, 16],
        [-3.2, -9.9, 0.6, 18],
        [-1.0, -0.5, 0.4, 12],
      ],
      4401,
    );
    // Where the critic lay at 8 mm along the Charles parapet, and at 34 cm
    // by the seam: what the wind left.
    lost([
      [2, -4.075, -3.2, 0],
      [0, -4.05, -3.13, 0],
      [3, -4.02, -3.04, 0.6],
      [1, -4.13, -3.1, 2.2],
      [2, 2.25, -2.1, 0],
      [3, 2.6, -2.0, 1.4],
    ]);
  });
}
