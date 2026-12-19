// A canary riding on the roof light of Manny's cab. Ruth Ellison on the
// second floor of 44 once made a little film in black paper of a taxicab
// going up Hudson Street at about a block a week, and in the back of the
// cab rode a canary who had got loose in the city and was trying to find
// his way home. As a girl she could whistle a sparrow down off a wire.
// Here is the canary, out of the picture and on the roof of a real cab,
// hopping up and down the sign, cocking his head at the traffic. Come too
// close and he's off into the tree outside the market. Whistle and he
// sings back, and if he's hiding in the tree a whistle brings him home.
import * as T from 'three';
import { loft } from './assets/profiles.js';
import { add, canvas, line, group, shapes, animateParts, eye, pi } from './render.js';
import { lens } from './lens.js';
import { touch } from './touch.js';
import { worked } from './works.js';
import { variation } from './street-trees.js';

const { sin, cos, min, max, hypot, atan2, exp } = Math;

// The top of the roof light on Manny's cab (parked at 4.315, -4.14 facing
// downtown); the sign runs across the car, along x.
const roof = new T.Vector3(4.315, 1.651, -4.014);
// Where he goes when frightened: into the crown of the tree by the market.
const hideout = new T.Vector3(1.85, 4.72, -1.72).sub(roof);

const yellow = 0xe8be1e,
  pale = 0xf2d54a,
  olive = 0xc3a019,
  beak = 0xe2a27c,
  pink = 0xcf9184;

function shapesFor() {
  if (shapes.duetQuill) return;
  // Curved vanes with a pale shaft and a narrow, dark trailing edge.
  const quill = (shapes.duetQuill = new T.PlaneGeometry(1, 1, 6, 12));
  const { position: p, uv } = quill.attributes;
  for (let i = 0; i < p.count; i++) {
    const t = uv.getY(i),
      x = uv.getX(i) - 0.5;
    const width = Math.pow(Math.max(0, sin(pi * t)), 0.46) * (0.64 + 0.64 * t);
    p.setXYZ(i, x * width, 0.32 - 1.8 * x * x - 0.6 * t * t, t - 0.5);
  }
  quill.computeVertexNormals();
  canvas('flightVane', 96, 256, (c, w, h) => {
    c.fillStyle = '#fff9d1';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 54; i++) {
      c.strokeStyle = i % 3 ? '#94734754' : '#6d482551';
      c.beginPath();
      c.moveTo(0, i * 5 + 21);
      c.lineTo(49, i * 5);
      c.lineTo(w, i * 5 + 23);
      c.stroke();
    }
    c.fillStyle = '#fff6cc';
    c.fillRect(46, 0, 4, 233);
  });
  // Small overlapping coverts follow the surface around the neck and breast.
  canvas(
    'canaryDown',
    512,
    480,
    (c, w, h) => {
      c.fillStyle = '#ffe592';
      c.fillRect(0, 0, w, h);
      const r = variation(5874);
      for (let row = 22; row >= -2; row--)
        for (let i = -1; i <= 24; i++) {
          const x = ((i + (row % 2) * 0.5) * w) / 24,
            y = row * 22 + r(-4, 4);
          const g = c.createLinearGradient(x, y, x, y + 38);
          g.addColorStop(0, '#edb93c');
          g.addColorStop(1, r() < 0.5 ? '#fff6ad' : '#ffeb71');
          c.fillStyle = g;
          c.beginPath();
          c.ellipse(x, y, 14, 36, r(-0.18, 0.18), 0, 2 * pi);
          c.fill();
          c.strokeStyle = '#fff7ce61';
          for (let j = 0; j < 6; j++) {
            c.beginPath();
            c.moveTo(x, y + j * 3);
            c.lineTo(x + (j % 2 ? 8 : -8), y + j * 3 + 10);
            c.stroke();
          }
        }
    },
    false,
    180000,
  );
  shapes.duetBeak = new T.CylinderGeometry(0.035, 0.5, 1, 16);
}

const ell = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) => {
  shapesFor();
  shapes.songOval ??= new T.SphereGeometry(0.5, 24, 16);
  add('songOval', x, y, z, w, h, d, c, c === yellow || c === pale ? 'canaryDown' : 'white', rx, ry, rz);
};
const quill = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) =>
  add('duetQuill', x, y, z, w, h, d, c, 'flightVane', rx, ry, rz);

// Sections measured in millimetres. The lower nape runs inside the breast
// so that looking over either shoulder never exposes a cut edge.
const neck = new T.Vector3(0, 0.054, 0.022),
  throat = new T.Vector3(0, 0.049, 0.034);
function body() {
  const shape = loft(
    'canaryBreast',
    [
      [12, 0, 0, 1],
      [13, 9, 15, 1],
      [15, 14, 25, 1],
      [19, 18, 32, 0],
      [25, 21, 37, 0],
      [32, 22, 36, 4],
      [40, 21, 31, 10],
      [47, 19, 25, 16],
      [54, 16, 18, 20],
      [61, 12, 12, 23],
      [66, 0, 0, 23],
    ],
    36,
  );
  add(shape, 0, 0, 0, 0.001, 0.001, 0.001, 0xffed88, 'canaryDown');
  for (let j = -3; j <= 3; j++)
    quill(
      j * 0.0036,
      0.023 - 0.0006 * Math.abs(j),
      -0.051,
      0.009,
      0.002,
      0.065 + 0.001 * Math.abs(j),
      j % 2 ? 0xd4a735 : 0xc69029,
      -0.24,
      -j * 0.055,
    );
}

function perchedParts() {
  for (const s of [-1, 1]) {
    // The folded primaries overlap like shingles down the flank.
    for (let j = 0; j < 9; j++) {
      const t = j / 8;
      quill(
        s * (0.013 + 0.006 * sin(t * pi)),
        0.043 - 0.016 * t,
        -0.015 - 0.008 * t,
        0.014,
        0.004,
        0.067 - 0.009 * t,
        j % 2 ? 0xc29828 : 0xe2ad28,
        -0.39,
        s * 0.24,
        -s * (0.6 + t * 1.53),
      );
    }
    for (let row = 0; row < 4; row++)
      for (let j = 0; j < 6; j++) {
        const a = 0.45 + j * 0.37;
        quill(
          s * (0.009 + 0.014 * sin(a)),
          0.04 + 0.012 * cos(a) - row * 0.001,
          0.012 - 0.007 * row,
          0.011,
          0.004,
          0.023,
          [0xffea76, 0xf5cb36, 0xe5b423, 0xf2cc45][row],
          -0.44,
          0.11 * s,
          -s * a,
        );
      }
    const x = s * 0.009;
    line(x, 0.021, 0, x, 0.01, -0.002, 0.0018, pink, 'twig');
    line(x, 0.01, -0.002, x, 0.0012, 0.005, 0.0013, pink, 'twig');
    for (const a of [-0.55, 0, 0.55, pi]) {
      const l = a === 0 ? 0.013 : 0.01;
      const X = x + l * sin(a),
        Z = 0.005 + l * cos(a);
      line(x, 0.0012, 0.005, X, 0.0014, Z, 0.00085, pink, 'twig');
      line(X, 0.0014, Z, X + 0.002 * sin(a), 0.0003, Z + 0.002 * cos(a), 0.00052, 0x81544a, 'twig');
    }
  }
}
function head() {
  const crown = loft(
    'canaryCrown',
    [
      [43, 0, 0, 22],
      [47, 10, 11, 23],
      [53, 15, 16, 25],
      [59, 16.8, 18.5, 26],
      [65, 16.8, 18.4, 26],
      [71, 15, 16, 26],
      [76, 11, 12, 26],
      [79, 6, 7, 26],
      [80, 0, 0, 26],
    ],
    36,
  );
  add(crown, 0, 0, 0, 0.001, 0.001, 0.001, 0xffec73, 'canaryDown');
  for (const s of [-1, 1]) {
    const x = s * 0.014;
    add('round', x, 0.065, 0.035, 0.008, 0.002, 0.008, 0xb67829, 'white', 0, -s * 0.48, pi / 2);
    ell(x, 0.065, 0.035, 0.006, 0.0068, 0.006, 0x19120d);
    ell(x + s * 0.0021, 0.066, 0.0367, 0.0014, 0.0014, 0.0014, 0xfffdeb);
    for (let j = 0; j < 3; j++)
      quill(s * 0.015, 0.061 - j * 0.002, 0.031 - j * 0.002, 0.006, 0.001, 0.011, 0xffdf51, -0.1, -s * 0.3, -s * 1.8);
  }
  add('duetBeak', 0, 0.062, 0.048, 0.011, 0.014, 0.008, 0xe49a46, 'white', pi / 2 + 0.12);
  add('duetBeak', 0, 0.0587, 0.047, 0.009, 0.012, 0.005, beak, 'white', pi / 2 - 0.1);
  for (const s of [-1, 1]) ell(s * 0.003, 0.063, 0.046, 0.0012, 0.001, 0.002, 0x845127);
}
function flightWing(s) {
  ell(s * 0.029, 0.043, 0, 0.042, 0.008, 0.032, yellow);
  for (let j = 0; j < 14; j++) {
    const a = 0.29 + j * 0.086;
    quill(
      s * (0.025 + sin(a) * 0.032),
      0.044 - j * 0.00018,
      0.01 - cos(a) * 0.033,
      0.014,
      0.003,
      0.066,
      j % 2 ? olive : 0xe7b73b,
      0,
      -s * a,
    );
  }
}
function wings(up) {
  for (const s of [-1, 1])
    group(
      s * 0.015,
      0.044,
      0,
      0,
      () => group(-s * 0.015, -0.044, 0, 0, () => flightWing(s)),
      1,
      0,
      s * (up ? 0.75 : -0.55),
    );
}

export function canary() {
  shapesFor();
  const r = variation(9137);
  const bird = {
    pos: new T.Vector3(0.05, 0, 0),
    yaw: 0.4,
    flight: 0, // 0 perched, 1 in the air
    hidden: false,
    mode: 'perch',
    at: 0,
    next: 1.5,
    from: new T.Vector3(),
    to: new T.Vector3(),
    headYaw: 0,
    headTilt: 0,
    headNext: 0,
    sing: -9,
    last: -1,
    calm: 0,
    seen: false,
  };
  const B = new T.Matrix4(),
    E = new T.Euler(),
    Q = new T.Matrix4(),
    tmp = new T.Matrix4();

  function hop(time) {
    bird.mode = 'hop';
    bird.at = time;
    bird.from.copy(bird.pos);
    const x = max(-0.27, min(0.27, bird.pos.x + r(-0.22, 0.22)));
    bird.to.set(x, 0, r(-0.05, 0.05));
    bird.yaw = atan2(bird.to.x - bird.from.x, bird.to.z - bird.from.z);
  }
  function fly(time, to) {
    bird.mode = 'fly';
    bird.hidden = false;
    bird.at = time;
    bird.from.copy(bird.pos);
    bird.to.copy(to);
  }

  // One brain for all the parts, run once a frame by whichever part is first.
  function think(time) {
    if (time === bird.last) return;
    const dt = bird.last < 0 ? 0 : min(0.1, time - bird.last);
    bird.last = time;
    const here = roof.clone().add(bird.pos);
    const d = hypot(eye.position.x - here.x, eye.position.z - here.z),
      big = lens.height > 0.6 && eye.position.y > 1 && eye.position.y < 3.2;

    if ((bird.mode === 'perch' || bird.mode === 'hop') && big && d < 0.95) {
      fly(time, hideout);
      bird.calm = 0;
    }
    if (bird.mode === 'perch' && time > bird.next) {
      if (r() < 0.65) hop(time);
      else bird.yaw += r(-1.4, 1.4);
      bird.next = time + r(1.6, 4.2);
    }
    if (bird.mode === 'hop') {
      const u = min(1, (time - bird.at) / 0.22);
      bird.pos.lerpVectors(bird.from, bird.to, u);
      bird.pos.y = 0.035 * 4 * u * (1 - u);
      if (u >= 1) bird.mode = 'perch';
    }
    if (bird.mode === 'fly') {
      const dur = 1.5,
        u = min(1, (time - bird.at) / dur),
        e = u * u * (3 - 2 * u);
      const mid = bird.from.clone().lerp(bird.to, 0.5);
      mid.y = max(bird.from.y, bird.to.y) + 0.7;
      const a = bird.from.clone().lerp(mid, e),
        b = mid.clone().lerp(bird.to, e);
      const p = a.lerp(b, e);
      const v = p.clone().sub(bird.pos);
      if (v.lengthSq() > 1e-8) bird.yaw = atan2(v.x, v.z);
      bird.pos.copy(p);
      bird.flight = 1;
      if (u >= 1) {
        bird.flight = 0;
        if (bird.to.y > 1) {
          bird.mode = 'away';
          bird.hidden = true;
        } else {
          bird.mode = 'perch';
          bird.next = time + 1;
        }
      }
    }
    if (bird.mode === 'away') {
      // Home again once nobody big has been close to the cab for a while.
      const dc = hypot(eye.position.x - roof.x, eye.position.z - roof.z);
      bird.calm = !big || dc > 2.6 ? bird.calm + dt : 0;
      if (bird.calm > 9) fly(time, new T.Vector3(r(-0.2, 0.2), 0, 0));
    }
    // He looks about in little jerks, the way small birds do.
    if (time > bird.headNext) {
      bird.headYaw = r(-0.9, 0.9);
      bird.headTilt = r(-0.35, 0.35);
      bird.headNext = time + r(0.35, 1.1);
    }
    B.makeRotationFromEuler(E.set(bird.flight ? 0.42 : 0, bird.yaw, 0, 'YXZ')).setPosition(bird.pos);
    if (bird.hidden) B.scale(new T.Vector3(1e-4, 1e-4, 1e-4));
  }
  const about = (m, p, rot) => m.multiply(tmp.makeTranslation(p.x, p.y, p.z)).multiply(rot).multiply(tmp.makeTranslation(-p.x, -p.y, -p.z));
  const hide = (m) => m.scale(new T.Vector3(1e-4, 1e-4, 1e-4));

  group(roof.x, roof.y, roof.z, 0, () => {
    const R = 25;
    animateParts(0, 0, 0, (m, time) => {
      think(time);
      m.copy(B);
      return false;
    }, body, R);
    animateParts(0, 0, 0, (m, time) => {
      think(time);
      m.copy(B);
      if (bird.flight) hide(m);
      return false;
    }, perchedParts, R);
    for (const s of [-1, 1]) {
      const joint = new T.Vector3(s * 0.015, 0.044, 0);
      animateParts(0, 0, 0, (m, time) => {
        think(time);
        about(m.copy(B), joint, Q.makeRotationZ(s * (0.1 + 0.82 * sin(time * 22 * pi))));
        if (!bird.flight) hide(m);
        return false;
      }, () => flightWing(s), R);
    }
    animateParts(0, 0, 0, (m, time) => {
      think(time);
      const singing = time >= bird.sing && time - bird.sing < 1.8;
      const yaw = bird.flight ? 0 : singing ? 0.15 * sin(time * 9) : bird.headYaw,
        tilt = bird.flight ? 0 : singing ? -0.35 : bird.headTilt;
      Q.makeRotationFromEuler(E.set(singing ? -0.3 : 0, yaw, tilt, 'YXZ'));
      about(m.copy(B), neck, Q);
      return false;
    }, head, R);
    // His throat puffs out when he sings.
    animateParts(0, 0, 0, (m, time) => {
      think(time);
      const u = time - bird.sing,
        puff = u >= 0 && u < 1.8 ? 1 + 0.35 * (0.5 + 0.5 * sin(u * 26)) * exp(-u * 0.4) : 1;
      Q.makeScale(puff, puff, puff);
      about(m.copy(B), throat, Q);
      return false;
    }, () => ell(throat.x, throat.y, throat.z, 0.02, 0.019, 0.013, pale), R);
  });

  touch(
    roof.x,
    roof.y + 0.05,
    roof.z,
    0.36,
    1.7,
    () => (bird.mode === 'away' ? 'Whistle the canary back' : 'Whistle to the canary'),
    (audio) => {
      const time = bird.last;
      // Your whistle, and his answer: a run up and a long rolling trill.
      const song = [
        [79, 0.5],
        [84, 2],
        [86, 0.25],
        [88, 0.25],
        [86, 0.25],
        [88, 0.25],
        [91, 0.25],
        [89, 0.25],
        [91, 0.25],
        [89, 0.25],
        [93, 1],
      ];
      audio?.toy?.('comb', song, 0.13);
      if (bird.mode === 'away') fly(time, new T.Vector3(r(-0.2, 0.2), 0, 0));
      else if (bird.mode !== 'fly') bird.sing = time + 0.35;
      if (!bird.seen) {
        bird.seen = true;
        worked.listen?.('egg', {
          id: 'canary',
          name: 'Night fare',
          line: 'Whistled to the canary riding on the roof of Manny’s cab, and he sang back.',
        });
      }
    },
  );
}
