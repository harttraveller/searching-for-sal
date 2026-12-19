import * as T from 'three';
import { group, shapes, add } from './render.js';
import { nightCat } from './assets/night-cat.js';
// What the block does after dark that is a thing and not a light (the light
// is night.js). A shop that has shut looks shut: Hudson Market's produce
// stall on the pavement goes under a tarpaulin, roped down, and Village
// Coffee's two free tables are chained to their chairs. Each is built where
// it rests (shut, in place) and is taken in, shrunk into the crates or the
// table's foot, while the shop keeps its hours (hours.js, shopOpen). The
// doors and everything inside work at every hour: only these change.
import { box, line, ball, ring, plane, animateParts, capture, tintPart, pi } from './render.js';
import { hourUniforms as U } from './weather.js';
import { acrossLots } from './city/across.js';

const covers = [];
let hour = 17;
// A thing that is out only while `out()` holds. The pivot (x, y, z) is the
// place it shrinks into when it is taken in.
export function whileOut(out, x, y, z, build) {
  const state = { out, shown: null, part: null };
  state.part = animateParts(
    x,
    y,
    z,
    (m) => {
      const shown = out();
      // Small enough that a visitor of 8 mm finds nothing where it went.
      const s = shown ? 1 : 0.0001;
      m.makeScale(s, s, s);
      state.shown = shown;
      return true;
    },
    build,
    90,
  );
  covers.push(state);
}
const whileShut = (row, x, y, z, build) => whileOut(() => U.shopOpen.value[row] < 0.5, x, y, z, build);
const between = (a, b) => () => (a < b ? hour >= a && hour < b : hour >= a || hour < b);
// Called every frame with the hour (hours.js): wake whatever should change,
// and work the television.
export function nightTick(h) {
  hour = h;
  for (const c of covers) if (c.part && c.out() !== c.shown) c.part.asleep = false;
  television();
}

const canvas = 0x3a4634,
  faded = 0x4d5944,
  rope = 0xb3a383,
  steel = 0x2e2f31,
  brass = 0xc19a52;

// The stall: three stacks of crates at x -3.02 (z 6.34, 7.33, 8.32), the
// pie pumpkins in one low crate at x -2.32 (shops.js produce()).
// Press the sheet down where the ropes bear on it. Outside the top
// rectangle, turn the grid down the sides and gather the excess at the hem.
function sheet(name, x, top, z, width, length, drop, ties, color) {
  if (!shapes[name]) {
    const cloth = new T.PlaneGeometry(1, 1, 36, length > 2 ? 92 : 36);
    const { position: p, uv } = cloth.attributes;
    for (let i = 0; i < p.count; i++) {
      const u = (uv.getX(i) - 0.5) * 3,
        v = (0.5 - uv.getY(i)) * 3;
      const a = T.MathUtils.clamp(u, -1, 1),
        b = T.MathUtils.clamp(v, -1, 1);
      const hem = 2 * Math.max(0, Math.abs(u) - 1, Math.abs(v) - 1);
      const zz = z + (b * length) / 2;
      const free = Math.min(1, ...ties.map((t) => Math.abs(t - zz) * 10));
      const folds = Math.sin(zz * 39 + u * 9 + hem) + 0.48 * Math.sin(zz * 18 - u * 23);
      const flare = 0.009 + hem * (0.026 + free * 0.012 * folds);
      p.setXYZ(
        i,
        a * (width / 2 + flare * Math.abs(a) ** 6),
        -drop * hem + free * (0.006 * folds + 0.024 * (1 - a * a) * (1 - b * b) + hem * 0.012 * folds),
        b * (length / 2 + flare * Math.abs(b) ** 6),
      );
    }
    cloth.computeVertexNormals();
    shapes[name] = cloth;
  }
  add(name, x, top, z, 1, 1, 1, color, 'burlap');
}
function stall() {
  whileShut(2, -3.02, 0.42, 7.33, () => {
    const top = 1.09,
      x0 = -3.42,
      x1 = -2.62;
    sheet('marketCanvas', -3.02, top, 7.33, 0.8, 3.06, 0.75, [6.1, 7.33, 8.56], canvas);
    // Three ropes over the top, tied off low on each side.
    for (const z of [6.1, 7.33, 8.56]) {
      line(x0 - 0.035, 0.36, z, x0 - 0.01, top + 0.005, z, 0.007, rope);
      line(x0 - 0.01, top + 0.005, z, x1 + 0.01, top + 0.005, z, 0.007, rope);
      line(x1 + 0.01, top + 0.005, z, x1 + 0.035, 0.36, z, 0.007, rope);
      ball(x1 + 0.04, 0.35, z, 0.03, 0.03, 0.03, rope);
    }
    // A brick on the corner the wind lifts.
    box(-2.83, top + 0.04, 8.6, 0.2, 0.06, 0.095, 0x8f4a36, 'brick', 0.3);
    // The pumpkins' crate under its own fold of the sheet.
    sheet('marketFold', -2.32, 0.51, 6.34, 0.72, 1, 0.25, [6.34], faded);
    line(-2.7, 0.27, 6.34, -2.69, 0.51, 6.34, 0.007, rope);
    line(-2.69, 0.51, 6.34, -1.95, 0.51, 6.34, 0.007, rope);
    line(-1.95, 0.51, 6.34, -1.92, 0.27, 6.34, 0.007, rope);
  });
}
// A chain through both chairs and round the table's stem, and a padlock.
// The table stands at (-1.94, z); its chairs face it at z ± 0.67.
function chained(z) {
  whileShut(4, -1.94, 0.04, z, () => {
    const y = 0.3,
      path = [
        [-1.78, y + 0.02, z - 0.53],
        [-1.9, y - 0.03, z - 0.04],
        [-1.79, y + 0.02, z + 0.53],
        [-2.1, y - 0.01, z + 0.55],
        [-1.98, y - 0.04, z + 0.04],
        [-2.09, y + 0.01, z - 0.55],
        [-1.78, y + 0.02, z - 0.53],
      ];
    for (let k = 0; k + 1 < path.length; k++) {
      const [a, b, c] = path[k],
        [d, e, f] = path[k + 1];
      shapes.cafeLink ??= new T.TorusGeometry(0.012, 0.0028, 5, 10).scale(1.5, 1, 1);
      const span = Math.hypot(d - a, f - c),
        count = 2 * Math.round(span / 0.048);
      for (let i = 0; i < count; i++) {
        const t = i / count;
        const slope = (e - b - 0.04 * pi * Math.cos(pi * t)) / span;
        group(
          a + t * (d - a),
          b + t * (e - b) - 0.04 * Math.sin(pi * t),
          c + t * (f - c),
          -Math.atan2(f - c, d - a),
          () => {
            add('cafeLink', 0, 0, 0, 1, 1, 1, steel, 'white', ((i % 2) * pi) / 2);
          },
          1,
          0,
          Math.atan(slope),
        );
      }
    }
    // The lock hangs from the chain where it meets itself at the stem.
    ring(-1.9, y - 0.06, z - 0.04, 0.022, 0.004, 0x8d8a84, 0, pi / 2);
    box(-1.9, y - 0.115, z - 0.04, 0.042, 0.05, 0.02, brass);
  });
}
// ---- The small hours ------------------------------------------------------
// The black tom from the lots behind Perry comes along the back walls after
// midnight and sits on the coping at the end of the yard of 47, looking in.
// At that distance he is a shape against the sky glow and two points of
// eyeshine. Gone before the first light.
function cat() {
  const x = 15.35 + 17.962,
    y = 2.167,
    z = 3.4;
  whileOut(between(0.4, 5.2), x, y + 0.1, z, () => {
    group(x, y, z, -pi / 2, nightCat);
  });
}
// A set left on in the front room of the third floor at 48 after the
// household has gone to bed: its light flickers blue on the ceiling, seen
// from the street. From a quarter to one until ten past four.
let screen = [],
  cut = 0,
  level = 0.6;
function tv() {
  screen = capture(() => plane(-6.4, 10.26, -8.4, 3.4, 3.0, 0x2c3f6e, 'white', 0, pi / 2, 0, 'warmpool'));
}
function television() {
  if (!screen.length) return;
  const on = between(0.75, 4.17)();
  const now = performance.now() / 1000;
  if (now > cut) {
    // A new shot every second or two, some brighter, some nearly dark.
    const k = Math.sin(now * 12.9898) * 43758.5453;
    const r = k - Math.floor(k);
    level = 0.25 + 0.75 * r;
    cut = now + 0.4 + 1.8 * r;
  }
  const g = on ? level * (0.92 + 0.08 * Math.sin(now * 23)) : 0;
  for (const p of screen) tintPart(p, g);
}
// High up in the corner house across Perry, facing the block, one window
// stays lit all night behind a drawn blind, and in the small hours someone
// in there is still up: now and then a shadow crosses the blind and back.
// The pane is a switched pane of the near city's shader (city/across.js:
// colour 0xff0000 + b, lit while windowShare passes b).
function upLate() {
  const house = acrossLots.find((l) => l.dir < 0 && l.s > 0);
  if (!house) return;
  const { x, z, h } = house;
  let k = 0;
  while (3.42 + (k + 1) * 3.17 + 1.5 + 1.2 <= h) k++;
  const y = 3.42 + k * 3.17 + 1.5,
    tall = 1.72 - 0.08 * k,
    u = x - 3,
    face = z + 5.4;
  box(u, y, face + 0.043, 1.0, tall - 0.06, 0.004, 0xff0001, 'white', 0, 0, 0, 'ledge');
  const late = between(0.5, 4.6);
  animateParts(
    u,
    y,
    face + 0.046,
    (m, time) => {
      // A crossing of six seconds every forty-three, there and back.
      const t = time % 43,
        go = t < 6 ? t / 6 : t > 21 && t < 27 ? 1 - (t - 21) / 6 : -1;
      if (go < 0 || !late()) return m.makeScale(0.01, 0.01, 0.01), false;
      m.makeTranslation(-0.33 + 0.66 * go, 0, 0);
      return false;
    },
    () => {
      // Head and shoulders, soft at the edge as a shadow on cloth is.
      box(u, y + 0.05, face + 0.046, 0.34, 0.9, 0.003, 0x40302a, 'white', 0, 0, 0, 'ledge');
      box(u, y + 0.6, face + 0.046, 0.17, 0.22, 0.003, 0x40302a, 'white', 0, 0, 0, 'ledge');
    },
    260,
  );
}
export function nightThings() {
  stall();
  chained(-4.67);
  // The middle table is the writer's until the shop shuts (sidewalk.js).
  chained(-8.97);
  chained(-11.47);
  cat();
  tv();
  upLate();
}
