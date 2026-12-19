// More of Tiny Town that answers a hand: the big wheel turned by its rim,
// the domino run pushed over, the Comet pulled a hand's length with the
// bear riding in it and tipped to work his growler, nesting dolls opened,
// the balloons set swinging, the black king laid down, the train waved off.
// Everything is built in the shop's own frame (x along the street, z into
// the shop negative), like the rest of src/toys.
import * as T from 'three';
import { eased } from '../edges.js';
import { lettering, textures } from '../render.js';
import { animateParts, box, ball, pole, line, group, point, pi } from '../render.js';
import { doormat, pinwheels } from '../doorways.js';
import { mover, slide, worked } from '../works.js';
import { touch, touchBox } from '../touch.js';
import { railwayParts } from '../railway.js';
import { paper, print } from '../printshop.js';
import { handle, now, smooth, egg, running } from './kit.js';

const { sin, cos, min, max, exp } = Math;

// ------------------------------------------------------------ the big wheel
// A flywheel: each push adds speed, the bearing takes it off again.
const wheel = { a: 0, v: 0, last: 0 };
export function ferrisAngle() {
  const t = performance.now() / 1000,
    dt = min(0.1, max(0, t - wheel.last));
  wheel.last = t;
  if (wheel.v > 0) {
    wheel.a += wheel.v * dt;
    wheel.v = max(0, wheel.v - (0.07 + 0.12 * wheel.v) * dt);
  }
  return wheel.a;
}
// In the wheel's own group: its hub stands at (0, 1.467), the disc face at
// z 0.42, the solid round it to z 0.375.
export function ferrisRim() {
  handle(
    0,
    1.467,
    0.46,
    0.34,
    () => (wheel.v > 0.05 ? 'Push the wheel round faster' : 'Turn the wheel'),
    (audio) => {
      wheel.last = performance.now() / 1000;
      wheel.v = min(1.6, wheel.v + 0.55);
      audio.answers?.('ratchet', 10);
      egg('toy-ferris', 'Round once', 'Turned the big wooden wheel at Tiny Town by its rim.');
    },
    2.4,
  );
}

// ------------------------------------------------------------ the domino run
// The arc of tall dominoes on the floor by the corner, as it stood: all of
// them standing now, set up for a push.
// One print for each half, so all 33 falling pieces share six little masks.
function spots(n, y) {
  const id = 'toyPips' + n;
  if (!textures[id]) lettering(id, 64, 64, null, '#fff5d1', (c) => {
    const dot = (x, y) => {
      c.beginPath();
      c.arc(x, y, 4.8, 0, pi * 2);
      c.fill();
    };
    if (n % 2) dot(32, 32);
    for (const s of [-1, 1]) {
      if (n >= 2) dot(32 + 17 * s, 32 + 17 * s);
      if (n >= 4) dot(32 + 17 * s, 32 - 17 * s);
      if (n === 6) dot(32 + 17 * s, 32);
    }
  });
  print(0, y, 0.0107, 0.061, 0.061, id);
}
export function dominoes(bands) {
  const n = 33,
    gap = (j) => 0.085 - 0.0012 * min(j, 25),
    starts = [0];
  for (let j = 1; j < n; j++) starts.push(starts[j - 1] + gap(j - 1));
  const run = { t0: -Infinity, down: false };
  const fall = 0.15,
    rise = 0.05;
  const lean = (j) => (j === n - 1 ? 1.5 : 1.08);
  const angle = (j, e) => {
    if (!Number.isFinite(e)) return run.down ? lean(j) : 0;
    if (run.down) {
      const u = (e - starts[j]) / fall;
      return u <= 0 ? 0 : u >= 1 ? lean(j) : lean(j) * u * u;
    }
    const u = (e - (n - 1 - j) * rise) / 0.18;
    return u <= 0 ? lean(j) : u >= 1 ? 0 : lean(j) * (1 - smooth(u));
  };
  const span = new T.Box3();
  const mat = new T.Matrix4(),
    spin = new T.Matrix4(),
    back = new T.Matrix4();
  const parts = [];
  for (let j = 0; j < n; j++) {
    const a = j * 0.11,
      x = 2.94 - 0.879 * cos(a),
      z = -1.548 + 0.776 * sin(a),
      yaw = Math.atan2(0.879 * sin(a), 0.776 * cos(a)),
      d = 0.021,
      px = x + (d / 2) * sin(yaw),
      pz = z + (d / 2) * cos(yaw);
    const part = animateParts(
      px,
      0,
      pz,
      (m) => {
        const e = now() - run.t0;
        spin.makeRotationY(yaw);
        back.makeRotationY(-yaw);
        m.copy(spin)
          .multiply(mat.makeRotationX(angle(j, e)))
          .multiply(back);
        return e > starts[n - 1] + 1 || !Number.isFinite(e);
      },
      () => group(x, 0.066, z, yaw, () => {
        eased(0, 0, 0, 0.068, 0.132, d, bands[Math.floor(j / 3) % 5]);
        box(0, 0, 0.0105, 0.059, 0.002, 0.0005, 0x462e29);
        spots(1 + j % 6, -0.032);
        spots(1 + (j + 1) % 6, 0.032);
      }),
      6,
    );
    parts.push(part);
    span.expandByPoint(point(x, 0, z)).expandByPoint(point(x, 0.14, z));
  }
  const busy = () => now() - run.t0 < (run.down ? starts[n - 1] + fall : n * rise + 0.2);
  touchBox(
    span.expandByScalar(0.03),
    1.7,
    () => (run.down !== busy() ? 'Stand the dominoes up' : 'Push the first domino'),
    (audio) => {
      if (busy()) return;
      run.down = !run.down;
      run.t0 = now();
      if (run.down) {
        audio.answers?.('dominoes', n);
        egg('toy-dominoes', 'All the way round', 'Pushed over the domino run on the floor at Tiny Town.');
      } else audio.answers?.('stand');
      for (const p of parts) p.asleep = false;
    },
  );
}

// ------------------------------------------------------------ the Comet
// In the wagon's own group (src/shop-life.js): the handle at +x. Pulled, it
// rolls a hand's length that way; the bear rides in it.
let riding = null;
export function comet(build) {
  return mover(
    0,
    0,
    0,
    (m, s) => {
      m.makeTranslation(0.14 * s, 0, 0);
      if (riding) riding.motion.asleep = false;
    },
    {
      title: ['Pull the wagon', 'Push the wagon back'],
      sound: 'none',
      kind: 'wagon',
      time: 0.9,
      reach: 1.8,
      then: (out, audio) => audio.answers?.('wagon'),
    },
    build,
  );
}
// The bear: tipped forward, his growler speaks; sat up, it speaks again.
export function bear(wagon, build) {
  const roll = new T.Matrix4();
  riding = mover(
    -0.196,
    0.2,
    0.09,
    (m, s) => {
      const u = wagon.state.s;
      m.makeTranslation(0.14 * u * u * (3 - 2 * u), 0, 0).multiply(roll.makeRotationX(0.55 * s));
    },
    {
      title: ['Tip the bear forward', 'Sit the bear up'],
      sound: 'none',
      kind: 'bear',
      time: 0.6,
      reach: 1.8,
      then: (forward, audio) => audio.answers?.('growl'),
    },
    build,
  );
  return riding;
}

// ------------------------------------------------------------ nesting dolls
// A turned doll lifted off the next one inside it. 'make(x, y, z, size,
// colour)' builds one doll (nestEgg in toyroom.js).
export function nestingDoll(make, x, y, z, d, c, inner) {
  make(x, y, z, d, c, 'base');
  make(x, y + 0.042 * d, z, d * 0.72, inner);
  slide(
    x,
    y,
    z,
    [0, 0.66 * d, 0],
    {
      title: ['Lift the doll open', 'Put the doll together'],
      sound: 'none',
      kind: 'doll',
      time: 0.45,
      reach: 1.7,
      then: (open, audio) => audio.answers?.('doll'),
    },
    () => make(x, y, z, d, c, 'lid'),
  );
}

// ------------------------------------------------------------ balloons
// The hanging balloons sway on their threads; a hand sets one swinging.
const pushes = [];
export function balloonSway(i) {
  const e = now() - (pushes[i] ?? -Infinity);
  return e < 14 ? 0.2 * exp(-0.3 * e) * sin(2.1 * e) : 0;
}
// In the balloon's own (scaled) group, its envelope at (0, -drop, 0).
export function balloonHandle(i, drop, scale) {
  handle(
    0,
    -drop,
    0,
    0.45 * scale,
    () => (now() - (pushes[i] ?? -Infinity) < 6 ? 'Push the balloon again' : 'Push the balloon'),
    (audio) => {
      pushes[i] = now();
      audio.hand('cloth');
    },
    2.3,
  );
}

// ------------------------------------------------------------ the black king
// In the chess set's frame: laid down in resignation, as it stands mated.
export function resign(x, y, z, build) {
  const tip = new T.Matrix4();
  mover(
    x,
    y,
    z,
    (m, s) => m.makeTranslation(0.004 * s, 0, 0).multiply(tip.makeRotationZ(-1.45 * s)),
    {
      title: ['Lay the black king down', 'Stand the black king up'],
      sound: 'none',
      kind: 'chess',
      time: 0.4,
      reach: 2.2,
      hit: [x, y + 0.035, z, 0.05, 0.08, 0.05],
      then: (down, audio) => {
        audio.answers?.('block');
        if (down)
          egg('toy-resign', 'Black resigns', 'Laid the black king down on the chess set in the window at Tiny Town.');
      },
    },
    build,
  );
}

// ------------------------------------------------------------ the train
// At the halt by the window the guard's flag sends the train off early.
export function waveOff() {
  const { train, L, mark } = railwayParts();
  touch(
    -1.75,
    0.06,
    -0.5,
    0.12,
    1.9,
    'Wave the train off',
    (audio) => {
      if (train.dwell > 0.7) train.dwell = 0.7;
      audio.hand('cloth');
    },
    () => train.dwell > 0.7 && train.run && Math.abs(train.s - mark.halt) < 0.5,
  );
  return L;
}

// ------------------------------------------------------------ rocked things
// A thing that rocks on its base when touched and settles: a boat on its
// keel, a jar of marbles shaken. 'build' draws it where it stands.
export function rocker(x, y, z, build, o) {
  const {
    title,
    again,
    sound,
    k = 0,
    amp = 0.16,
    freq = 7,
    decay = 1.6,
    radius = 0.12,
    reach = 1.8,
    hy = 0.12,
    roll = 'z',
  } = o;
  const st = running(
    x,
    y,
    z,
    (m, e) => {
      const a = e < 4 ? amp * exp(-decay * e) * sin(freq * e) : 0;
      if (roll === 'z') m.makeRotationZ(a);
      else m.makeRotationX(a);
      return e >= 4;
    },
    build,
    6,
  );
  handle(
    x,
    y + hy,
    z,
    radius,
    () => (now() - st.t0 < 2.5 ? again : title),
    (audio) => {
      st.start();
      audio.answers?.(sound, k);
    },
    reach,
  );
}

// ------------------------------------------------------------ marionettes
// The puppets on the back wall dance on their strings when worked.
const jigs = [];
// Pose the puppet: its own slow sway 'a', and the dance over it.
export function puppetPose(i, m, a) {
  const e = now() - (jigs[i] ?? -Infinity),
    f = e < 3 ? 1 - e / 3 : 0;
  // Before the first jig the elapsed time is infinite.
  m.makeRotationZ(f ? a + 0.09 * sin(6 * e) * f : a);
  if (f) m.elements[13] += 0.03 * Math.abs(sin(9 * e)) * f;
}
// In the puppet's own group: the cross bar at the origin, the figure
// hanging under it to y -0.5.
export function puppetHandle(i) {
  handle(
    0,
    -0.28,
    0.02,
    0.13,
    () => (now() - (jigs[i] ?? -Infinity) < 3 ? 'Dance the puppet again' : 'Dance the puppet'),
    (audio) => {
      jigs[i] = now();
      audio.answers?.('beads', 3);
    },
    1.9,
  );
}

// ------------------------------------------------------------ ABC blocks
// Maple cubes on the gift-wrap counter, lettered on four faces like the
// tiles in its front (the same printed letters). Turned over, each shows
// its next face.
export function abcBlocks(colours) {
  const letters = 'ABC123',
    S = 0.07;
  [
    [0.24, 0.27, 0.25, 0],
    [0.35, 0.29, -0.15, 2],
    [0.46, 0.26, 0.1, 4],
  ].forEach(([x, z, yaw, first]) => {
    const y = 0.825;
    const st = { q: 0, from: 0, t0: -Infinity };
    const turn = new T.Matrix4(),
      side = new T.Matrix4(),
      back = new T.Matrix4();
    side.makeRotationY(yaw);
    back.makeRotationY(-yaw);
    const motion = animateParts(
      x,
      y + S / 2,
      z,
      (m) => {
        const u = min(1, (now() - st.t0) / 0.3);
        m.copy(side)
          .multiply(turn.makeRotationX((-pi / 2) * (st.from + smooth(u) * (st.q - st.from))))
          .multiply(back);
        return u >= 1;
      },
      () =>
        group(x, y + S / 2, z, yaw, () => {
          const ink = colours[(first + 1) % colours.length];
          eased(0, 0, 0, S, S, S, 0xe8bc82, 0, 0, 0, 'lit', 'wood', 0.07);
          for (const s of [-1, 1]) {
            eased(s * 0.035, 0, 0, 0.001, 0.055, 0.055, ink);
            for (const t of [-1, 1]) {
              ball(s * 0.0356, t * 0.009, 0, 0.001, 0.019, 0.007, 0xffe4af);
              ball(s * 0.0356, 0, t * 0.009, 0.001, 0.007, 0.019, 0xffe4af);
            }
          }
          for (let f = 0; f < 4; f++) {
            const ch = letters[(first + f) % 6],
              id = paper('ABC' + ch, ch, 0.161, 0.158, null, '#fff1ce', 'Georgia');
            // front, top, back, bottom: each a quarter turn on from the last
            const a = (f * pi) / 2;
            eased(0, 0.035 * sin(a), 0.035 * cos(a), 0.058, 0.058, 0.001, ink, 0, -a);
            print(0, (S / 2 + 0.0008) * sin(a), (S / 2 + 0.0008) * cos(a), S * 0.82, S * 0.82, id, 0, -a);
          }
        }),
      4,
    );
    handle(
      x,
      y + S / 2,
      z,
      0.06,
      () => (now() - st.t0 < 1.2 ? 'Turn the block over again' : 'Turn the block over'),
      (audio) => {
        st.from = st.from + smooth(min(1, (now() - st.t0) / 0.3)) * (st.q - st.from);
        st.q = Math.round(st.from) + 1;
        st.t0 = now();
        motion.asleep = false;
        audio.answers?.('block');
      },
      1.6,
    );
  });
}

// ------------------------------------------------------------ at the door
// Just inside the street door (at x -0.3, 1.75 m wide): a crock of paper
// pinwheels on the right, clear of the train's up spiral, and the mat,
// clear of the floor run at z -0.5. Under the mat: a jack and a marble
// that got away, and a price ticket off a box.
export function doorway() {
  pinwheels(0.72, -1.12, [0xc23a2a, 0xe6b23a, 0x2a5a8a, 0x3a7a4a, 0xefe1b6, 0xd86a2a]);
  doormat(-0.3, -1.05, 1.1, 0.55, () => {
    group(-0.52, 0.004, -1.12, 0.6, () => {
      for (let k = 0; k < 3; k++)
        line(
          0,
          0.006,
          0,
          0.022 * cos((k * pi) / 1.5),
          0.006 + 0.01 * (k - 1),
          0.022 * sin((k * pi) / 1.5),
          0.0022,
          0x9aa0a4,
        );
      box(0, 0.006, 0, 0.004, 0.004, 0.004, 0x9aa0a4);
    });
    ball(-0.12, 0.008, -0.98, 0.016, 0.016, 0.016, 0x3a9a5a, 'white', 'dew');
    box(-0.05, 0.0035, -1.2, 0.05, 0.001, 0.028, 0xfff1cd, 'white', 0.4);
  });
}

// ------------------------------------------------------------ boxed games
// A boxed game on the wall shelves, drawn out a hand's length to read its
// lid and pushed back. In the shelf unit's frame, its front toward +z.
export function pullBox(build) {
  slide(
    0,
    0,
    0,
    [0, 0, 0.14],
    { title: ['Pull the box out', 'Push the box back'], sound: 'paper', kind: 'game', time: 0.35, reach: 1.7 },
    build,
  );
}

// ------------------------------------------------------------ the den drum
// A tin drum with its two sticks, in the children's den under the train
// table (shop frame). Beaten, the skin jumps and the sticks bounce; a
// knuckle on it (src/knock.js, which sounds it) makes them jump as well.
export function denDrum() {
  const x = -1.55,
    z = -1.75,
    R = 0.075,
    H = 0.07;
  pole(x, H / 2, z, R, H, 0xc23a2a, 'white', 'metal');
  for (const y of [0.006, H - 0.006]) pole(x, y, z, R + 0.004, 0.012, 0xe6b23a, 'white', 'metal');
  for (let k = 0; k < 8; k++) {
    const a = (k * pi) / 4;
    const b = a + pi / 8;
    for (const dir of [0, 1]) {
      const u = a + (dir * pi) / 4;
      line(
        x + 0.082 * cos(u),
        0.007,
        z + 0.082 * sin(u),
        x + 0.082 * cos(b),
        H - 0.007,
        z + 0.082 * sin(b),
        0.0014,
        0xefe1b6,
      );
    }
    for (const [theta, h] of [
      [a, 0.007],
      [b, H - 0.007],
    ])
      ball(x + 0.08 * cos(theta), h, z + 0.08 * sin(theta), 0.008, 0.008, 0.008, 0x935020);
  }
  const st = running(
    x,
    H,
    z,
    (m, e) => {
      const b = e < 0.5 ? 0.012 * Math.abs(sin(e * 25)) * (1 - e / 0.5) : 0;
      m.makeTranslation(0, b, 0);
      return !(e < 0.5);
    },
    () => {
      pole(x, H + 0.001, z, R - 0.004, 0.002, 0xefe6d2);
      for (const s of [-1, 1])
        line(x + 0.02 * s, H + 0.004, z - 0.03, x + 0.07 * s, H + 0.02, z + 0.09, 0.0035, 0xd6a572);
    },
    4,
  );
  const beat = (audio) => {
    st.start();
    audio.answers?.('drum', 1);
  };
  handle(x, H + 0.01, z, 0.09, () => (now() - st.t0 < 1.5 ? 'Beat it again' : 'Beat the drum'), beat, 1.2);
  const box3 = new T.Box3().setFromPoints([point(x - R, 0, z - R), point(x + R, H + 0.02, z + R)]).expandByScalar(0.01);
  worked.hear?.((kind, detail) => {
    if (kind === 'knock' && detail?.at && box3.containsPoint(detail.at)) st.start();
  });
}
