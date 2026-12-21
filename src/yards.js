import { trench, foundation } from './archaeology.js';
import { binBay } from './street-furniture.js';
import {
  box,
  add,
  wall,
  solid,
  plane,
  group,
  pole,
  ball,
  ring,
  line,
  pi,
  section,
  animateParts,
  canvas,
  textures,
} from './render.js';
import { floors, roof, yardDoor, yardOpen, plans, yardWall } from './geography.js';
import { row } from './addresses.js';
import { label, brass, cream, iron, glow } from './block.js';
import { variation } from './street-trees.js';
import { courtyard } from './court-life.js';
import { swing, worked } from './works.js';
import { write } from './handwriting.js';
import { yard44 } from './yards/yard-44.js';
import { yard45 } from './yards/yard-45.js';
import { yard46 } from './yards/yard-46.js';
import { yard47 } from './yards/yard-47.js';
import { yard48 } from './yards/yard-48.js';
import { yard49 } from './yards/yard-49.js';
import { yard50 } from './yards/yard-50.js';
import { yard51 } from './yards/yard-51.js';
import { spoons } from './eggs/spoons.js';
import { gazingBall } from './eggs/gazing-ball.js';
const yardModules = [yard44, yard45, yard46, yard47, yard48, yard49, yard50, yard51];

const wood = 0x83624b,
  slate = 0x686361,
  glass = 0x355055,
  metal = 0x393635;
const trim = [0x48423f, 0xd9d0b8, 0x23483f, 0x833d2c, 0x697462, 0x2f363c, 0x7e614b, 0x324745];
const border = yardWall.depth;
const latch = [0.096, 0.088, 0.146, 0.134, 0.091, 0.085, 0.102, 0.204];

function rearExit(id) {
  const x = yardDoor[id],
    s = plans[id].dir,
    c = trim[id],
    open = yardOpen[id];
  group(x, 0, -11, 0, () => {
    for (const side of [-1, 1]) {
      box(side * 0.559, 1.187, 0, 0.098, 2.38, 0.267, c);
      box(side * 0.627, 1.188, -0.135, 0.083, 2.393, 0.1, c);
      for (let k = 0; k < 3; k++) box(side * 0.549, 0.352 + k * 0.808, 0.161, 0.059, 0.118, 0.048, brass);
    }
    box(0, 2.371, 0, 1.291, 0.112, 0.317, c);
    box(0, 2.482, -0.12, 1.553, 0.141, 0.51, row[id].stone);
    for (let k = -1; k <= 1; k++) box(k * 0.407, 2.584, -0.321, 0.037, 0.126, 0.097, metal);
    // Every yard door is on its latch. The two that stand open in the
    // afternoon are hooked back against the jamb; the rest are shut, with
    // a gap under the leaf that a 7 cm visitor walks through.
    const gap = latch[id],
      low = (0.871 + gap) / 2,
      foot = (gap + 2.313) / 2,
      tall = 2.313 - gap,
      words = ['KEEP LATCHED', '', 'SORT GLASS', 'BINS OUT MON & THU', '', 'NO BIKES IN THE HALL', 'NO SMOKING', ''][
        id
      ];
    swing(
      -0.5385 * s,
      0,
      0.0285,
      s * pi * 0.5,
      {
        open,
        title: ['Open door', 'Close door'],
        sound: 'door',
        time: 0.7,
        reach: 1.8,
        shut: [0, foot, 0, 1.013, tall, 0.084],
        ajar: [-0.567 * s, foot, -0.51, 0.084, tall, 1.013],
        then(opened) {
          if (opened) worked.listen?.('yard-door', { id });
        },
      },
      () => {
        box(0, low, 0, 1.012, 0.871 - gap, 0.081, c, 'wood');
        for (let sign of [-1, 1]) {
          const off = sign * 0.056;
          box(0, low, off, 0.829, 0.72 - gap, 0.054, id % 3 === 1 ? row[id].stone : metal);
          box(0, low, sign * 0.091, 0.755, 0.66 - gap, 0.036, c, 'wood');
          box(sign * 0.463, 1.597, 0, 0.091, 1.447, 0.093, c);
          const u = 0.463 * s;
          box(u, 1.024, sign * 0.055, 0.074, 0.212, 0.019, metal);
          line(u, 0.989, sign * 0.062, u, 0.989, sign * 0.072, 0.034, brass);
          line(u, 0.989, sign * 0.071, u, 0.989, sign * 0.101, 0.014, brass);
          ball(u, 0.989, sign * 0.114, 0.072, 0.074, 0.065, brass);
          for (const h of [0.932, 1.116]) line(u, h, sign * 0.064, u, h, sign * 0.067, 0.005, brass);
          line(u, 1.067, sign * 0.061, u, 1.067, sign * 0.071, 0.022, brass);
          box(u, 1.067, sign * 0.072, 0.004, 0.021, 0.003, iron);
        }
        box(0, 2.233, 0, 0.927, 0.173, 0.097, c);
        for (let i = 0; i <= 3; i++) box(0, 0.882 + 0.417 * i, 0, 0.877, 0.051, 0.078, c);
        for (let k of [-1, 1]) box(k * 0.131, 1.51, 0, 0.026, 1.28, 0.035, c);
        plane(0, 1.51, 0, 0.881, 1.299, 0xd0e3df, 'white', 0, 0, 0, 'vitrine');
        if (id === 7) {
          // Taped to the central light, with a plain paper back to the yard.
          canvas('yard-cat', 384, 288, (g, w, h) => {
            g.fillStyle = '#fdf0c2';
            g.fillRect(0, 0, w, h);
            write(g, 'Don’t let|the cat out!', 18, 113, {
              who: 'asha',
              tool: 'felt',
              color: '#273769',
              px: 53,
              width: w - 36,
              leading: 81,
              align: 'center',
              underline: 'out!',
            });
          });
          box(0, 1.51, 0.002, 0.207, 0.155, 0.002, 0xfdf0c2, 'white', 0, 0, 0.05);
          plane(0, 1.51, 0.004, 0.207, 0.155, 0xffffff, 'yard-cat', 0, 0, 0.05, 'sign');
          box(-0.004, 1.586, 0.005, 0.085, 0.023, 0.001, 0xd7c799, 'white', 0, 0, -0.032);
        } else if (words) {
          box(0, 1.521, 0.057, 0.63, 0.198, 0.023, metal);
          plane(
            0,
            1.521,
            0.071,
            0.603,
            0.171,
            0xffffff,
            label('yard-' + id, words, '#363a35', '#e7d8b8', 'Arial', 3.6),
            0,
            0,
            0,
            'sign',
          );
        }
      },
    );
    box(0, -0.058, 0, 1.184, 0.116, 0.407, slate, 'stone');
    const u = s * 0.814;
    box(u, 1.862, -0.15, 0.136, 0.202, 0.111, metal);
    ball(u, 1.906, -0.298, 0.157, 0.275, 0.166, 0xffc06e, 'white', 'glow');
    add('cap', u, 2.077, -0.296, 0.343, 0.118, 0.343, trim[id]);
    glow(u, 1.938, -0.413, 0.472);
  });
}
function sash(x, y, id, wide) {
  const c = trim[id],
    w = wide ? 1.224 : 0.945;
  for (let s of [-1, 1]) {
    box(x + s * (w / 2 - 0.018), y, -11, 0.096, 1.799, 0.19, c);
    box(x, y + 0.847 * s, -11.017, w, 0.096, 0.211, c);
    box(x, y + 0.924 * s, -11.081, w + 0.216, 0.139, 0.321, row[id].stone);
    for (let k of [-1, 1]) box(x + s * w * 0.16, y + k * 0.411, -11.042, 0.021, 0.824, 0.041, c);
  }
  box(x, y, -11, w, 0.071, 0.121, c);
  // Separate upper and lower sashes meet under a brass cam lock.
  box(x, y + 0.009, -10.936, w - 0.119, 0.006, 0.009, 0x493b32);
  box(x, y, -10.929, 0.093, 0.036, 0.018, brass, 'white', 0, 0, 0, 'metal');
  line(x, y, -10.921, x, y, -10.906, 0.013, iron);
  line(x, y, -10.905, x + 0.041, y + 0.008, -10.905, 0.008, brass);
  box(x, y - 0.794, -10.912, w - 0.117, 0.023, 0.039, c);
  if (id === 2 || id === 4 || id === 1) {
    for (let k of [-1, 1]) box(x, y + k * 0.434, -11.022, w, 0.028, 0.044, c);
  }
  plane(x, y, -11.026, w - 0.044, 1.714, 0xf5ecdf, 'white', 0, 0, 0, 'vitrine');
  solid(x, y, -11, w, 1.823, 0.149);
}
// Openings are cut only in the bays clear of the diagonal stringers.
// Seen from the dark half-landing the back sash frames a patch of sky.
function back(id) {
  const x = yardDoor[id],
    b = row[id],
    p = plans[id],
    dir = p.dir;
  const panel = (a, e, lo, hi) => {
    if (e - a < 0.001) return;
    wall((a + e) / 2, (lo + hi) / 2, -11, e - a, hi - lo, 0.16, b.wall, b.map);
  };
  // A wall head that lands on a floor line is cut 24 mm short so it sits
  // inside the slab above (see add() in render.js). The stair hall has no
  // slab, and the cut left a slot at every storey with the yard showing
  // through. These panels lap a hair above the line and are never cut.
  const seam = 0.004;
  for (let k = 0; k < 4; k++) {
    const low = floors[k] + (k ? seam / 2 : 0),
      h = floors[k + 1] + seam;
    let left = -5;
    const windows = [{ x, door: k === 0 }];
    // The bay beyond the stairs houses the freight lift on every floor.
    for (const { x, door, wide } of windows) {
      const r = door ? 0.536 : wide ? 0.612 : 0.473;
      const mid = floors[k] + 1.589;
      panel(left, x - r, low, h);
      if (door) {
        panel(x - r, x + r, 2.363, h);
        rearExit(id);
      } else {
        panel(x - r, x + r, low, mid - 0.876);
        panel(x - r, x + r, mid + 0.876, h);
        sash(x, mid, id, wide);
      }
      left = x + r;
    }
    panel(left, 5, low, h);
  }
  box(0, roof - 0.113, -11.104, 10, 0.131, 0.234, b.stone);
  const side = dir * 4.748;
  pole(side, 6.766, -11.229, 0.082, 13.551, id === 7 ? 0x468072 : metal);
  solid(side, 6.766, -11.229, 0.166, 13.551, 0.166);
  for (let i = 0; i < 9; i++) {
    pole(side, 0.543 + i * 1.516, -11.228, 0.098, 0.086, 0x58514a);
    box(side, 0.544 + i * 1.516, -11.116, 0.185, 0.101, 0.126, metal);
  }
  line(side, 0.327, -11.23, side, 0.093, -11.46, 0.087, metal);
  if (id === 1 || id === 6) {
    const txt = id === 1 ? 'NO BALL|PLAYING' : 'PLEASE|CLOSE GATE';
    plane(
      id === 1 ? -1.573 : 1.902,
      2.172,
      -11.086,
      2.369,
      0.862,
      0xe3b891,
      label('yardRule' + id, txt, null, '#cfb295', 'Georgia', 2.75),
      pi,
      0,
      0,
      'sign',
    );
  }
}

// The boards on party fences do not all reach the ground. At the foot of
// each opening is a small track through the soil under the fallen leaves.
export const gapDepth = (id) => (id === 1 ? 15.93 : 12.862 + (id % 3) * 1.192);
function fence(id, edge) {
  const rng = variation(1214 + id),
    end = (id >= 6 && edge > 0) || (id <= 1 && edge < 0);
  const side = id % 2 ? -edge : edge,
    d0 = 11.063,
    d1 = border + 0.038,
    len = d1 - d0;
  if (end) {
    wall(side * 4.942, 1.203, -(d0 + d1) / 2, 0.128, 2.436, len, row[id].wall, row[id].map);
    box(side * 4.942, 2.461, -(d0 + d1) * 0.5, 0.188, 0.093, len, row[id].stone);
    return;
  }
  const gap = gapDepth(id);
  group(side * 5, 0, -d0, pi * 0.5, () => {
    for (let j = 0; j < 44; j++) {
      const d = (len * (j + 0.5)) / 44,
        h = rng(1.743, 1.884),
        bottom = Math.abs(d + d0 - gap) < 0.311 ? 0.146 : 0.017 + 0.009 * (1 + Math.sin(j * 1.737 + id));
      // A dry reveal between cedar and wet pavers. The posts and the
      // bottom edge of each individual plank stop different sizes.
      solid(d, (h + bottom) / 2, 0, len / 44 - 0.002, h - bottom, 0.065);
      box(
        d,
        (h + bottom) / 2,
        0,
        len / 44 - 0.002,
        h - bottom,
        0.065,
        id % 3 ? [0x78614c, 0x746151, 0x775d46][j % 3] : 0x58635a,
        'wood',
      );
      for (let y of [0.205, 1.516]) box(d, y, 0.036, 0.012, 0.012, 0.013, 0x48423b);
    }
    for (let y of [0.217, 1.522]) box(len / 2, y, -0.065, len, 0.101, 0.072, 0x615340, 'wood');
    for (let i = 0; i < 6; i++) {
      const x = 0.13 + (i * (len - 0.26)) / 5;
      if (Math.abs(x + d0 - gap) < 0.321) continue;
      wall(x, 0.939, 0, 0.109, 1.878, 0.134, wood, 'wood');
      box(x, 1.905, 0, 0.137, 0.058, 0.149, slate);
    }
  });
}
function pavers(id) {
  const rand = variation(492 + id);
  const colors = [0x97816b, 0xb2a18b, 0x8d7d70, 0xb58a68, 0x987d67, 0x716b5e, 0xab9588, 0x867c74];
  if (!id) foundation();
  else box(0, -0.119, -14.488, 10, 0.213, 7.222, 0x504133, 'stone');
  const n = 11 + ((id * 5) % 8),
    m = Math.round(n * 0.706);
  for (let j = 0; j < m; j++) {
    for (let i = 0; i < n; i++) {
      if (!id && i === 1 && j === 4) {
        trench();
        continue;
      }
      const a = -5 + (i * 10) / n,
        b = a + 10 / n,
        d = 10.994 + (j * 7.01) / m;
      box(
        (a + b) * 0.5,
        -0.05,
        -d - 3.505 / m,
        b - a - 0.006,
        0.1,
        7.01 / m - 0.006,
        rand() < 0.132 ? colors[(id + 3) % 8] : colors[id],
        'stone',
      );
    }
  }
  const maps = ['fieldRed', 'lime', 'flemish', 'ashlar', 'tapestry', 'fieldRed', 'lime', 'flemish'];
  const wallTint = id === 1 ? 0xfdf6e6 : id === 6 ? 0xf4cc9e : row[id].wall;
  solid(0, 1.041, -border, 10, 2.106, yardWall.thickness);
  // Short lengths of brickwork between projecting piers.
  for (let k = 0; k < 5; k++) {
    box(k * 2 - 4, 1.041, -border, 2, 2.106, yardWall.thickness, wallTint, maps[id]);
    const x = yardWall.piers[k];
    if (x === undefined) continue;
    box(x, 1.043, -border, yardWall.pierWidth, 2.106, yardWall.pierDepth, wallTint, maps[id]);
    box(x, 2.137, -border, 0.361, 0.12, 0.365, row[id].stone);
    box(x, 0.094, -border, 0.336, 0.19, 0.339, row[id].stone);
  }
  box(0, 2.124, -border, 10, 0.086, 0.284, row[id].stone);
  for (let j = 0; j < 20; j++) box(-4.75 + j * 0.5, 2.126, -border, 0.009, 0.092, 0.289, 0x68564a);
}

// The rows seen across the gardens (the backs of the houses on Perry,
// Charles and the next street over) are built whole in src/city/near.js.
function facing() {}
export function backyard(id) {
  const i = Math.floor(id / 2) - 1,
    left = id % 2 === 0;
  back(id);
  facing(id);
  section(i, left, 'yard', () => {
    pavers(id);
    binBay(id);
    fence(id, 1);
    if (id < 2) fence(id, -1);
    courtyard(id);
    yardModules[id]();
    spoons(id);
    gazingBall(id);
  });
}
