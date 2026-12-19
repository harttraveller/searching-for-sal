import { mm, sweep, digits, songBody, songFace, songWing } from './assets/wildlife.js';
// House sparrows dust-bathing in the one dry place on Hudson Street.
// A car sat through the 2:40 shower in the east parking lane and left
// before five, so its rectangle of asphalt is still dry and dusty while
// the road round it shines. Three sparrows have found it: they scrape
// little hollows, shuffle down into them and throw the grit over their
// backs. Anyone full size who comes close sends them up into the tree by
// the hydrant; when the street has been quiet for a while they come back.
import * as T from 'three';
import { add, ball, line, group, animateParts, eye, pi } from './render.js';
import { lens } from './lens.js';

const { sin, cos, min, max, hypot, atan2 } = Math;
const road = -0.12;
// The dry rectangle (see the asphalt shading) is centred at (8.61, -5.62).
const home = new T.Vector3(8.61, road, -5.62);
// The honey locust in the east tree pit at z -6.12, among its lower twigs.
const perch = new T.Vector3(10.45, 2.9, -6.3);

function seeded(s) {
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const brown = 0x7b5637,
  buff = 0xb59a78,
  grey = 0x8a8682,
  bib = 0x2a2420,
  chestnut = 0x8a4b27;

// A sparrow about 15 cm long, facing +z, feet at the origin.
function body(male) {
  mm(
    () => {
      songBody();
      for (const s of [-1, 1]) {
        // The shanks run backwards to the ankle and forwards to the toes.
        group(s * 10, 0, 0, 0, () =>
          sweep(
            'sparrowLeg',
            [
              [0, 22, 0, 2.5],
              [0, 11, -3, 1.8],
              [0, 1.5, 6, 1.2],
            ],
            0xbc836a,
          ),
        );
        digits(s * 10, 1.35, 6, 0xbc836a);
      }
    },
    0,
    0,
    0,
    0,
    1.12,
  );
}
function head(male) {
  mm(() => songFace(false, male), 0, 0, 0, 0, 1.12);
}
function wings(spread) {
  mm(() => songWing(false, spread), 0, 0, 0, 0, 1.12);
}

function bird(k) {
  const r = seeded(9137 + k * 71);
  const b = {
    pos: new T.Vector3((k - 1) * 0.36, 0, (k % 2 ? 0.3 : -0.25) + r() * 0.2),
    yaw: r() * 2 * pi,
    mode: 'bath',
    at: 0,
    next: 1 + r() * 3,
    from: new T.Vector3(),
    to: new T.Vector3(),
    last: -1,
    calm: 0,
    flap: 0,
    shake: 0,
    peck: 0,
    hidden: false,
  };
  const M = new T.Matrix4(),
    E = new T.Euler(),
    tmp = new T.Matrix4(),
    tiny = new T.Vector3(1e-4, 1e-4, 1e-4);
  const away = perch.clone().sub(home);

  function think(time) {
    if (time === b.last) return;
    const dt = b.last < 0 ? 0 : min(1, time - b.last);
    b.last = time;
    const wx = home.x + b.pos.x,
      wz = home.z + b.pos.z,
      d = hypot(eye.position.x - wx, eye.position.z - wz),
      big = lens.height > 0.6 && eye.position.y < 3;
    const startle = big && d < 2.4 + k * 0.35;
    if ((b.mode === 'bath' || b.mode === 'hop') && startle) {
      b.mode = 'fly';
      b.at = time;
      b.from.copy(b.pos);
      b.to.copy(away).add(new T.Vector3((k - 1) * 0.3, 0, (k - 1) * 0.2));
    }
    if (b.mode === 'bath' && time > b.next) {
      if (r() < 0.45) {
        b.mode = 'hop';
        b.at = time;
        b.from.copy(b.pos);
        const a = r() * 2 * pi,
          s = 0.06 + r() * 0.1;
        b.to.set(max(-0.7, min(0.7, b.pos.x + cos(a) * s)), 0, max(-1.8, min(1.8, b.pos.z + sin(a) * s)));
        b.yaw = atan2(b.to.x - b.from.x, b.to.z - b.from.z);
      } else if (r() < 0.6) b.shake = time;
      else b.peck = time;
      b.next = time + 0.6 + r() * 2.2;
    }
    if (b.mode === 'hop') {
      const u = min(1, (time - b.at) / 0.18);
      b.pos.lerpVectors(b.from, b.to, u);
      b.pos.y = 0.03 * 4 * u * (1 - u);
      if (u >= 1) b.mode = 'bath';
    }
    if (b.mode === 'fly' || b.mode === 'back') {
      const u = min(1, (time - b.at) / 1.3),
        e = u * u * (3 - 2 * u);
      const p = b.from.clone().lerp(b.to, e);
      p.y += sin(u * pi) * 0.6;
      const v = p.clone().sub(b.pos);
      if (v.lengthSq() > 1e-8) b.yaw = atan2(v.x, v.z);
      b.pos.copy(p);
      b.flap = 1;
      if (u >= 1) {
        b.flap = 0;
        if (b.mode === 'fly') {
          b.mode = 'away';
          b.calm = 0;
        } else {
          b.mode = 'bath';
          b.next = time + 1;
        }
      }
    }
    if (b.mode === 'away') {
      // In the tree they sit still and are lost among the leaves.
      b.hidden = true;
      const dc = hypot(eye.position.x - home.x, eye.position.z - home.z);
      b.calm = !big || dc > 4 ? b.calm + dt : 0;
      if (b.calm > 8 + k * 2.5) {
        b.hidden = false;
        b.mode = 'back';
        b.at = time;
        b.from.copy(b.pos);
        b.to.set((k - 1) * 0.36 + (r() - 0.5) * 0.2, 0, (r() - 0.5) * 1.6);
      }
    } else b.hidden = false;
    // The bath: fluffed, low, wings and tail shivering.
    const shaking = b.mode === 'bath' && time - b.shake < 0.9;
    const pecking = b.mode === 'bath' && time - b.peck < 0.35;
    const roll = shaking ? 0.22 * sin(time * 38) : 0,
      dip = shaking ? -0.012 : 0,
      pitch = pecking ? 0.45 * sin(((time - b.peck) / 0.35) * pi) : b.flap ? -0.3 : 0;
    E.set(pitch, b.yaw, roll, 'YXZ');
    M.makeRotationFromEuler(E).setPosition(b.pos.x, b.pos.y + dip, b.pos.z);
    b.shaking = shaking;
  }
  const pose = (show) => (m, time) => {
    think(time);
    m.copy(M);
    if (b.hidden || !show(b, time)) m.scale(tiny);
    return false;
  };
  const R = 30;
  animateParts(0, 0, 0, pose(() => true), () => body(k !== 1), R);
  animateParts(0, 0, 0, pose(() => true), () => head(k !== 1), R);
  animateParts(0, 0, 0, pose((b) => !b.flap), () => wings(false), R);
  animateParts(
    0,
    0,
    0,
    pose((b, time) => b.flap && (time * 20) % 2 < 1),
    () => wings(true),
    R,
  );
  // Wings half open while shaking in the dust.
  animateParts(0, 0, 0, pose((b, time) => b.shaking && (time * 14) % 2 < 1), () => wings(true), R);
}

export function sparrows() {
  group(home.x, home.y, home.z, 0, () => {
    // The hollows they have scraped in the grit, and the grit thrown out.
    for (const [x, z, s] of [
      [-0.36, 0.32, 1],
      [0.02, -0.18, 0.85],
      [0.34, 0.41, 0.9],
      [0.1, 0.9, 0.7],
    ]) {
      add('cap', x, 0.0008, z, 0.11 * s, 0.0012, 0.09 * s, 0x4a4643, 'white', 0, 0, 0, 'lit');
      for (let j = 0; j < 7; j++) {
        const a = j * 0.9 + x * 5;
        ball(x + cos(a) * 0.07 * s, 0.0015, z + sin(a) * 0.06 * s, 0.004, 0.003, 0.004, 0x8d867c);
      }
    }
    // A pale breast feather lost in the shuffle.
    add('box', 0.2, 0.0012, -0.42, 0.012, 0.0008, 0.022, 0xd8cdb8, 'white', 0, 0.7, 0, 'velvet');
    for (let k = 0; k < 3; k++) bird(k);
  });
}
