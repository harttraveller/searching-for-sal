import { loft, pipe } from '../assets/profiles.js';
// What a hand goes to in the stair halls: the stair light's brass tumblers,
// one on every landing where a hand coming out of a flat door finds it and
// all of them wired two ways, so any one works the whole hall and every one
// shows whether it is on; the radiator by the street end of each ground
// hall, whose valve turns and whose pipes knock; and the extinguisher on
// its bracket with the super's inspection tag.
//
// hallWorks is called from landingOf in landings.js, in the landing's group
// (x = the building's u, z = minus the depth, y above this floor).
import { add, ball, box, group, line, pi, pole, ring as torus } from '../render.js';
import { light, mover, swing, worked } from '../works.js';
import { lamps } from '../illumination.js';
import { touch } from '../touch.js';
import { entrances, plans, backWall } from '../geography.js';
import { egg } from '../eggs/kit.js';
import { tags, print, write } from './sheets.js';
import { meterCupboard } from './meters.js';

const brass = 0xb08a46,
  iron = 0x2c2a27;
const ring = (x, y, z, r, t, c, rx = 0, ry = 0) => torus(x, y, z, r, r * 0.15, c, rx, ry);

// ---- The stair light, switched two ways ------------------------------------
const plates = new Map();
const hallOf = (id) => lamps().find((lamp) => lamp.hall === id);
function show(id, on) {
  for (const item of plates.get(id) ?? []) {
    const goal = on ? 1 : 0;
    if (item.state.goal === goal) continue;
    item.state.goal = goal;
    item.motion.asleep = false;
  }
}
// A globe worked by its own cord tells the plates too.
worked.hear((kind, detail) => {
  if (kind === 'lamp' && detail?.hall != null) show(detail.hall, detail.on);
});
// An old brass tumbler on a round pattress, its face toward local +z. The
// dolly points up when the light is on.
export function hallPlate(x, y, z, yaw, id) {
  group(x, y, z, yaw, () => {
    add(loft('hallSwitchBase', [
      [0, 0], [0, 0.037], [0.003, 0.037], [0.006, 0.035], [0.008, 0.031], [0.008, 0],
    ], 24), 0, 0, 0, 1, 1, 1, 0x5a3f24, 'wood', pi / 2);
    add('round', 0, 0, 0.01, 0.058, 0.005, 0.058, brass, 'white', pi / 2, 0, 0, 'metal');
    torus(0, 0, 0.0124, 0.027, 0.0012, 0xd8b56a, 0, 0, 'metal');
    torus(0, 0, 0.013, 0.015, 0.001, 0x76502d);
    for (const s of [-1, 1]) box(s * 0.021, 0, 0.0136, 0.0054, 0.0008, 0.0004, 0x302318, 'white', 0, 0, 0.64 * s);
    ball(0, 0, 0.013, 0.03, 0.03, 0.014, 0xc9a35a, 'white', 'metal');
    for (const s of [-1, 1]) add('pole', s * 0.021, 0, 0.0128, 0.006, 0.0015, 0.006, 0x6d5326, 'white', pi / 2, 0, 0, 'metal');
    const item = mover(
      0,
      0,
      0.016,
      (m, s) => m.makeRotationX(0.55 - 1.1 * s),
      {
        title: ['Switch on the stair light', 'Switch off the stair light'],
        open: true,
        time: 0.08,
        sound: 'switch',
        kind: 'switch',
        hit: [0, 0, 0.016, 0.07, 0.07, 0.03],
        reach: 1.5,
        range: 9,
        then(on, audio) {
          const hall = hallOf(id);
          if (hall) light([hall], on, audio);
          show(id, on);
        },
      },
      () => {
        line(0, 0, 0.016, 0, 0, 0.037, 0.0035, 0xd8b56a, 'pole', 'white', 'metal');
        ball(0, 0, 0.037, 0.011, 0.011, 0.011, 0xe2c27c, 'white', 'metal');
      },
    );
    (plates.get(id) ?? plates.set(id, []).get(id)).push(item);
  });
}
// Where the plate goes on each landing: beside the first door, on its latch
// side, a hand's breadth past the architrave. 51's first floor has the
// lantern under that side, so its plate is on the other.
const flip = new Set(['7-1']);
function landingPlate(id, j) {
  const p = plans[id];
  const e = j ? entrances[id][j - 1][0] : null;
  let u;
  if (j === 0) u = p.street < 0 ? p.entry + 0.76 : p.street > 0 ? p.entry - 0.76 : p.entry + 0.76;
  else if (e.side) u = 1.12;
  else {
    const latch = flip.has(id + '-' + j) ? -1 : 1;
    u = e.u + latch * (e.depth < backWall - 0.01 ? 0.8 : 0.72);
  }
  hallPlate(u, 1.3, -(backWall + 0.064), pi, id);
}

// ---- The radiator ------------------------------------------------------------
// Cast-iron columns on two feet, its back to the wall at z = 0, facing +z.
function radiator(id, n = 13) {
  const col = [0x8a8478, 0x6e6a5c, 0xb8b2a2, 0x4a4a44, 0x9a8f78, 0x6a2f24, 0xa8a392, 0x5a5e58][id];
  const len = n * 0.064,
    h = 0.62,
    y0 = 0.1;
  for (const y of [y0 + 0.021, y0 + h - 0.021]) line(-len / 2, y, 0.08, len / 2, y, 0.08, 0.018, col);
  for (let k = 0; k < n; k++) {
    const x = -len / 2 + 0.032 + k * 0.064;
    for (const z of [0.05, 0.11]) pole(x, y0 + h / 2, z, 0.014, h - 0.06, col);
    box(x, y0 + 0.02, 0.08, 0.05, 0.04, 0.1, col);
    box(x, y0 + h - 0.02, 0.08, 0.05, 0.04, 0.1, col);
  }
  for (const s of [-1, 1]) box(s * (len / 2 - 0.05), y0 / 2, 0.08, 0.05, y0, 0.1, col);
  // No solid: it stands 14 cm off the wall, less than a grown body's own
  // half width, and a solid here shut the 78 cm corridors of the four
  // return-stair houses. The small are stopped by its columns and feet.
  // The supply comes up out of the floor at the near end to the valve.
  const vx = -len / 2 - 0.05;
  line(vx, 0, 0.08, vx, y0 + h - 0.06, 0.08, 0.013, 0x7a6a52);
  line(vx, y0 + h - 0.06, 0.08, -len / 2 + 0.02, y0 + h - 0.06, 0.08, 0.013, 0x7a6a52);
  pole(vx, y0 + h - 0.03, 0.08, 0.024, 0.07, brass, 'white', 'metal');
  pole(vx, y0 + h + 0.02, 0.08, 0.008, 0.05, brass, 'white', 'metal');
  // The return and its air vent at the far end, with the key on its nail.
  const fx = len / 2 - 0.015;
  ball(fx, y0 + h - 0.05, 0.135, 0.022, 0.032, 0.022, 0xc9a35a, 'white', 'metal');
  add('pole', fx, y0 + h - 0.05, 0.15, 0.007, 0.012, 0.007, 0x7a5a2a, 'white', pi / 2, 0, 0, 'metal');
  box(fx + 0.06, y0 + h + 0.14, 0.004, 0.004, 0.004, 0.008, iron);
  box(fx + 0.06, y0 + h + 0.115, 0.01, 0.03, 0.04, 0.004, brass, 'white', 0, 0, 0, 'metal');
  let open = true;
  const last = { t: -9 };
  // The wheel, turned by hand; a quarter turn and a half.
  mover(
    vx,
    y0 + h + 0.05,
    0.08,
    (m, s) => m.makeRotationY(-s * 4.7),
    {
      title: ['Open the valve', 'Close the valve'],
      open: true,
      time: 1.1,
      sound: 'metal',
      kind: 'valve',
      reach: 1.6,
      then(on, audio, notify) {
        open = on;
        if (on) {
          for (const [k, t] of [380, 620, 1500, 1720].entries())
            setTimeout(() => audio.hand(k % 2 ? 'tock' : 'thud'), t);
          notify?.('Steam knocks along the pipe, twice, and twice again. Then the iron starts to tick.', 3600);
        } else notify?.('The wheel goes stiff the last half turn. The knocking stops.', 2800);
      },
    },
    () => {
      ring(vx, y0 + h + 0.05, 0.08, 0.04, 0.006, 0x8a1f1a, pi / 2, 0);
      for (const a of [0, pi / 3, (2 * pi) / 3]) box(vx, y0 + h + 0.05, 0.08, 0.08, 0.006, 0.006, 0x8a1f1a, 'white', a);
      pole(vx, y0 + h + 0.052, 0.08, 0.009, 0.012, brass, 'white', 'metal');
    },
  );
  touch(
    fx,
    y0 + h - 0.05,
    0.14,
    0.05,
    1.5,
    () => 'Bleed the radiator',
    (audio, notify) => {
      const now = performance.now();
      if (now - last.t < 1500) return;
      last.t = now;
      audio.hand('key');
      notify?.(
        open
          ? 'Air hisses out of the vent, then a spit of rusty water. The key goes back on its nail.'
          : 'The vent breathes in. The valve is shut and the iron is cold.',
        3200,
      );
    },
  );
}

// ---- The extinguisher ----------------------------------------------------------
// Its back to the wall at z = 0, facing +z. The tag hangs from the handle
// on a wire and turns over to the service company's side.
const tagged = [
  ['Oct 15', 'Oct 14', 'Oct 16', 'Sep 30'],
  ['Oct 15', 'Oct 14', 'Oct 16', 'Oct 2'],
  ['Oct 13', 'Oct 13', 'Oct 15', 'Sep 29'],
  ['Oct 13', 'Oct 13', 'Oct 15', 'Sep 29'],
  ['Oct 13', 'Oct 13', 'Oct 15', 'Oct 1'],
  ['Oct 14', 'Oct 15', 'Oct 17', 'Oct 3'],
  ['Oct 14', 'Oct 15', 'Oct 17', 'Oct 3'],
  ['Oct 14', 'Oct 15', 'Oct 17', 'Oct 2'],
];
for (let id = 0; id < 8; id++) {
  tags.cell('extF' + id, 0.55, (c, w, h) => {
    print(c, 'INSPECTION|RECORD', w / 2, 30, 20, { bold: true, face: 'Arial', align: 'center' });
    print(c, 'Hudson ' + (44 + id), w / 2, 78, 15, { face: 'Arial', align: 'center' });
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(10, 90);
    c.lineTo(w - 10, 90);
    c.stroke();
    tagged[id].forEach((d, k) => {
      const y = 128 + k * 50;
      print(c, String(2026 - k), 12, y, 16, { bold: true, face: 'Arial' });
      write(c, d + ' W.B.', 54, y, { who: 'W. Brannigan, super', px: 17 });
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(10, y + 14);
      c.lineTo(w - 10, y + 14);
      c.stroke();
    });
  });
  tags.cell('extB' + id, 0.55, (c, w) => {
    print(c, 'BLEECKER|FIRE|EQUIPMENT', w / 2, 34, 19, { bold: true, face: 'Arial', align: 'center' });
    print(c, '26 Morton St|WAtkins 9-3170', w / 2, 112, 13, { face: 'Arial', align: 'center' });
    print(c, 'RECHARGED', 14, 176, 14, { bold: true, face: 'Arial' });
    write(c, ['3/24', '5/23', '11/24', '2/25', '6/24', '3/24', '9/22', '1/25'][id] + '  F.R.', 30, 210, { who: 'fire equipment man', px: 24 });
    print(c, 'HYDRO TEST DUE', 14, 262, 14, { bold: true, face: 'Arial' });
    write(c, String(2028 + (id % 3)), 40, 296, { who: 'fire equipment man', px: 26 });
  });
}
function extinguisher(id) {
  const red = 0x9a1c16,
    y0 = 0.42,
    h = 0.46;
  box(0, y0 + h * 0.72, 0.012, 0.05, 0.12, 0.024, iron);
  pole(0, y0 + h / 2, 0.09, 0.075, h, red, 'white', 'metal');
  ball(0, y0 + h, 0.09, 0.15, 0.08, 0.15, red, 'white', 'metal');
  pole(0, y0 + h + 0.05, 0.09, 0.02, 0.05, iron, 'white', 'metal');
  box(0.02, y0 + h + 0.08, 0.09, 0.09, 0.012, 0.025, iron, 'white', 0, 0, -0.15, 'metal');
  box(-0.03, y0 + h + 0.065, 0.09, 0.07, 0.01, 0.022, iron, 'white', 0, 0, 0.1, 'metal');
  line(-0.04, y0 + h + 0.05, 0.09, 0, y0 + h + 0.05, 0.09, 0.011, iron);
  add(
    pipe(
      'fireHose',
      [
        [-0.03, 0.51, 0.09],
        [-0.09, 0.504, 0.102],
        [-0.105, 0.41, 0.12],
        [-0.085, 0.15, 0.13],
      ],
      0.009,
    ),
    0,
    y0,
    0,
    1,
    1,
    1,
    0x171519,
  );
  line(-0.085, y0 + 0.243, 0.13, -0.058, y0 + 0.243, 0.12, 0.012, iron);
  pole(-0.085, y0 + 0.12, 0.13, 0.012, 0.06, iron, 'white', 'metal');
  // A paper band round the shell.
  pole(0, y0 + h * 0.45, 0.09, 0.0765, 0.12, 0xe6dcc4);
  // No solid, for the same reason as the radiator's.
  // The tag, hung by a wire from the handle.
  const tx = 0.055,
    ty = y0 + h + 0.0,
    tz = 0.17;
  line(0.045, y0 + h + 0.075, 0.1, tx, ty + 0.04, tz, 0.0012, 0x9a9a92);
  swing(
    tx,
    ty,
    tz,
    pi,
    {
      title: ['Turn the tag over', 'Turn the tag back'],
      sound: 'paper',
      kind: 'tag',
      time: 0.4,
      reach: 1.4,
    },
    () => {
      add('plane', tx, ty, tz, 0.064, 0.116, 1, 0xefe6cc, 'white', 0, 0, 0);
      tags.tag('extF' + id, tx, ty, tz + 0.0005, 0.064);
      tags.tag('extB' + id, tx, ty, tz - 0.0005, 0.064, pi);
      ring(tx, ty + 0.05, tz, 0.006, 0.001, 0x9a9a92, 0, 0);
    },
  );
}

// ---- Where each house has them on the ground floor ------------------------------
// [u, where] for the meter cupboard, the radiator and the extinguisher.
// 'back' is the hall face of the wall behind the shop, 'side' the end wall
// beyond the foot of the stair, with the depth given.
const ground = [
  { meters: ['back', -1.6, 0.8], radiator: ['back', -0.5], extinguisher: ['back', 2.0] },
  { meters: ['back', 2.82, 0.66], radiator: ['side', 8.75], extinguisher: ['side', 9.32] },
  { meters: ['back', 3.85, 0.8], radiator: ['side', 8.65], extinguisher: ['back', -0.12] },
  { meters: ['back', -2.6, 0.8], radiator: ['back', -4.2], extinguisher: ['back', -1.92] },
  { meters: ['back', 1.55, 0.8], radiator: ['back', 3.95], extinguisher: ['back', 0.85] },
  { meters: ['back', 1.7, 0.8], radiator: ['back', -2.2], extinguisher: ['back', 0.3] },
  { meters: ['back', -2.75, 0.74], radiator: ['side', 8.75], extinguisher: ['side', 9.32] },
  { meters: ['back', -4.0, 0.8], radiator: ['side', 8.65], extinguisher: ['back', 0.1] },
];
function at(p, [where, v], fn) {
  if (where === 'back') group(v, 0, -(backWall + 0.06), pi, fn);
  else group(-p.dir * 4.86, 0, -v, (p.dir * pi) / 2, fn);
}
export function hallWorks(id, j) {
  if (j > 3) return;
  landingPlate(id, j);
  if (j) return;
  const p = plans[id],
    g = ground[id];
  at(p, g.meters, () => meterCupboard(id, g.meters[2]));
  at(p, g.radiator, () => radiator(id, p.turn && g.radiator[0] === 'back' ? 11 : 13));
  at(p, g.extinguisher, () => extinguisher(id));
}
// The tenants and the visitor share one find for the plates: all eight
// halls' lights out and on again is nothing; this is for the meters
// (meters.js) and the boxes (mail.js).
export { egg };
