import { mm, oval, sectioned, coat, vane, sweep, digits, fan } from './assets/wildlife.js';
// A red-tailed hawk on the cornice of 47. New York has kept its hawks for
// decades now, and this one has the Ferrara's cornice for a lookout: high
// over the street, back to the sun, turning its head in quick little jerks
// to look up and down the block. Now and then it rouses, shaking every
// feather out and settling them again, or stretches a wing down past its
// tail. Every few minutes it drops off the lip, opens out on flat wings
// and circles the street once or twice above the roofs, the rusty tail
// fanned and catching the light, before it sweeps back in, flares, lands
// facing the wall and hops round to face the street again.
//
// Ruth Ellison across the way at 44 does its scream. So does every film
// with an eagle in it.
import * as T from "three";
import { add, group, animateParts, eye } from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, atan2, hypot, floor, PI } = Math;

// 47 Hudson (building 3, east side) stands in group(15.35, 0, 2, -pi/2):
// world x = 15.35 - local z, world z = 2 + local x. The top of its cornice
// cap is at 14.62 and its front edge 0.714 out from the wall (facades.js).
// The hawk grips the front of the cap near the north end of the run.
const P = { x: 15.35 - 0.66, y: 14.62, z: 2 + 3.6 };
// Facing out over the street, -x. A heading h points the bird's nose along
// (cos h, 0, -sin h).
const OUT = PI;
// Body centre above the feet, in the bird's own frame (nose +x, up +y);
// perched upright, the body pitched nose-up by UPRIGHT.
const C = new T.Vector3(-0.02, 0.26, 0);
const UPRIGHT = 1.0;
const NECK = new T.Vector3(0.12, 0.035, 0);
const TAIL = new T.Vector3(-0.14, 0, 0);
const SHOULDER = (s) => new T.Vector3(0.03, 0.035, s * 0.06);

const back = 0x5a3f2a,
  breast = 0xe9dcc3,
  band = 0x4a3424,
  crown = 0x5e4430,
  throat = 0xe6d8bd,
  bill = 0x2d2b2a,
  cere = 0xd9b34a,
  dark = 0x24170e,
  legs = 0xd8b13c,
  rust = 0xb4502a,
  rustUnder = 0xdcb49a,
  wingTop = 0x56402c,
  wingUnder = 0xe3d6c0,
  bar = 0x3a2a1e,
  tips = 0x2a1f18;

const ball = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) => oval(x, y, z, w, h, d, c, rx, ry, rz);

// Body and folded wings rotate about the sternum on takeoff. The head
// compensates for pitch at NECK, the talons stay planted at stone height.
function body() {
  mm(
    () => {
      const feather = coat('hawkMantle', ['#523821', '#5a402b', '#785233', '#e3c59b', '#efe0c3'], (c, w, h) => {
        for (let j = 0; j < 37; j++) {
          const a = (j / 37) * 2 * PI;
          c.fillStyle = j % 2 ? '#724929' : '#67402b';
          c.beginPath();
          c.ellipse((w * j) / 37, 282 + sin(7 * a) * 18, 6, 21 + 8 * cos(8 * a), 0.26 * sin(a), 0, 2 * PI);
          c.fill();
        }
      });
      sectioned(
        'redTailKeel',
        [
          [-88, 0, 0, 27],
          [-84, 34, 71, 26],
          [-70, 57, 112, 16],
          [-43, 78, 137, 7],
          [-11, 88, 153, 0],
          [21, 88, 152, -3],
          [46, 81, 139, 5],
          [69, 64, 111, 20],
          [83, 41, 73, 37],
          [87, 0, 0, 40],
        ],
        0xffffff,
        feather,
      );
    },
    C.x,
    C.y,
    0,
    PI / 2,
  );
}
function head() {
  const n = NECK.clone().add(C);
  mm(
    () => {
      sectioned(
        'hawkCrown',
        [
          [-41, 0, 0, 8],
          [-32, 28, 34, 12],
          [-16, 38, 46, 17],
          [4, 42, 51, 21],
          [23, 43, 49, 26],
          [41, 41, 45, 25],
          [54, 33, 35, 24],
          [62, 22, 26, 24],
          [65, 0, 0, 24],
        ],
        0xffffff,
        coat('hawkCrownMap', ['#472f20', '#70472a', '#895635', '#e5c99f', '#ecdab6']),
      );
      for (const s of [-1, 1]) {
        oval(s * 32, 29, 54, 17, 19, 19, 0xd29846);
        oval(s * 35, 29, 57, 14, 15, 15, 0x21160d);
        oval(s * 39, 32, 61, 3.5, 3.5, 3.5, 0xffffff);
        sweep(
          'hawkBrow' + s,
          [
            [s * 40, 31, 23, 4],
            [s * 38, 40, 42, 7],
            [s * 28, 39, 59, 6],
            [s * 15, 35, 70, 1],
          ],
          crown,
        );
      }
      sweep(
        'hawkCere',
        [
          [0, 13, 60, 17],
          [0, 17, 71, 15],
          [0, 17, 78, 12],
        ],
        cere,
      );
      sweep(
        'hawkHook',
        [
          [0, 17, 74, 11],
          [0, 17, 84, 11],
          [0, 10, 95, 8],
          [0, 1, 100, 5],
          [0, -11, 100, 2],
          [0, -15, 99, 0],
        ],
        bill,
        'white',
        16,
      );
      sweep(
        'hawkLower',
        [
          [0, 1, 57, 13],
          [0, -1, 73, 10],
          [0, -2, 85, 6],
          [0, -4, 94, 0],
        ],
        0x473f33,
      );
      for (const s of [-1, 1]) oval(s * 12, 20, 77, 4, 5, 7, dark, 0, -s * 0.41);
    },
    n.x,
    n.y,
    0,
    PI / 2,
  );
}
function folded(s) {
  mm(
    () => {
      oval(-s * 73, 16, -43, 42, 114, 252, wingTop, 0.09, -s * 0.07);
      for (let j = 0; j < 12; j++) {
        const a = j / 11;
        vane(
          -s * (67 + 24 * sin(PI * a)),
          65 - a * 95,
          -111,
          31,
          9,
          299 - a * 55,
          j % 3 ? wingTop : tips,
          0.14,
          s * -0.125,
          s * (0.52 + a * 2.04),
        );
      }
      for (let row = 0; row < 5; row++)
        for (let j = 0; j < 9; j++) {
          const a = 0.21 + j * 0.34;
          vane(
            -s * (65 + 31 * sin(a)),
            19 + 57 * cos(a),
            54 - 32 * row,
            27,
            7,
            97,
            [0x65432b, 0x826044, 0x59402f, 0x674831][(j + row) % 4],
            -0.07,
            s * -0.12,
            s * a,
          );
        }
    },
    C.x,
    C.y,
    0,
    PI / 2,
  );
}
function wing(s) {
  const S = SHOULDER(s).add(C);
  mm(() => fan(-s, wingTop, tips, 0x966b43), S.x, S.y, S.z, PI / 2, 7);
}
function tail() {
  const R = TAIL.clone().add(C);
  mm(
    () => {
      for (let j = -5; j <= 5; j++) {
        vane(j * 8, -0.88 * Math.abs(j), -76, 29, 8, 243 - 5 * Math.abs(j), j % 2 ? rust : 0xbe592f, 0, -j * 0.048);
      }
    },
    R.x,
    R.y,
    0,
    PI / 2,
  );
}
function stance() {
  for (const s of [-1, 1])
    mm(
      () => {
        sweep(
          'hawkBreeches',
          [
            [0, 219, -7, 32],
            [0, 170, -1, 31],
            [0, 136, -6, 29],
            [0, 96, -12, 19],
            [0, 81, -12, 9],
          ],
          0xffffff,
          coat('hawkLegs', ['#9e7144', '#f1ddbf', '#e5c488']),
        );
        sweep(
          'hawkShin',
          [
            [0, 108, -11, 11],
            [0, 75, -12, 10],
            [0, 36, 0, 8],
            [0, 9, 9, 9],
          ],
          legs,
        );
        group(0, 6, 9, 0, () => digits(0, 0, 0, legs), 4.6);
      },
      0,
      0,
      0.033 * s,
      PI / 2,
    );
}

// ---- Where it goes when it goes --------------------------------------------

const start = new T.Vector3(P.x + C.x * cos(OUT), P.y + C.y, P.z);
const ring = { x: 6.2, y: 18, z: 1.5, r: 6.8 };
const path = (() => {
  const pts = [
    start.clone(),
    new T.Vector3(13.6, 14.25, 5.25),
    new T.Vector3(12.4, 14.7, 3.7),
  ];
  // Round the street anticlockwise from above, a lap and two thirds,
  // riding up and down a little on the air off the roofs.
  for (let a = 0; a <= 2 * PI + 4.4 + 1e-6; a += 0.62)
    pts.push(
      new T.Vector3(
        ring.x + ring.r * cos(a) * (1 + 0.06 * sin(a * 1.3)),
        ring.y + 0.9 * sin(a * 0.7 + 0.6) - (a < 0.7 ? 0.8 : 0),
        ring.z - ring.r * sin(a),
      ),
    );
  pts.push(
    new T.Vector3(9.3, 16.5, 7.4),
    new T.Vector3(12.4, 15.5, 6.1),
    new T.Vector3(13.95, 15.05, 5.68),
    start.clone(),
  );
  return new T.CatmullRomCurve3(pts, false, "centripetal");
})();
const speed = 6.2;
const flight = path.getLength() / speed;
const every = 190;
const first = 45;
// Seconds since the last take-off, or -1 if it has never flown.
const since = (t) => (t < first ? -1 : (t - first) % every);
const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

// Short, sharp head turns: a new place to look every second or two, got to
// in a tenth of a second.
function scan(t) {
  const k = floor(t / 1.3);
  const at = (j) => {
    const r = variation(9011 + j * 37);
    r();
    return {
      look: (r() - 0.5) * 3.0,
      tilt: (r() - 0.6) * 0.5,
      hold: 0.55 + r() * 0.9,
    };
  };
  const a = at(k - 1),
    b = at(k);
  const u = ease((t - k * 1.3 - (1.3 - b.hold) * 0.3) / 0.11);
  return {
    look: a.look + (b.look - a.look) * u,
    tilt: a.tilt + (b.tilt - a.tilt) * u,
  };
}

export function hawk() {
  const state = { poke: -1, stare: -1, last: 0 };
  const M = new T.Matrix4(),
    A = new T.Matrix4(),
    B = new T.Matrix4(),
    q = new T.Quaternion(),
    E = new T.Euler(),
    v = new T.Vector3(),
    w = new T.Vector3(),
    one = new T.Vector3(1, 1, 1),
    tiny = new T.Vector3(1e-4, 1e-4, 1e-4);
  const now = { t: -1 };
  let pose = null;

  // Everything the parts need, worked out once per frame.
  function think(t) {
    if (t === now.t) return pose;
    now.t = t;
    state.last = t;
    if (state.poke >= 0) {
      state.stare = t;
      state.poke = -1;
    }
    const s = since(t);
    const p = {
      flying: s >= 0 && s < flight,
      heading: OUT,
      pitch: UPRIGHT,
      roll: 0,
      at: start.clone(),
      spread: 0,
      flap: 0,
      tailUp: -0.2,
      fan: 0.8,
      look: 0,
      tilt: 0,
      rouse: 0,
      stretch: 0,
      shiver: 0,
    };
    if (p.flying) {
      const u = s / flight;
      p.at.copy(path.getPointAt(u));
      path.getTangentAt(u, v);
      path.getTangentAt(min(1, u + 0.01), w);
      p.heading = atan2(-v.z, v.x);
      let turn = atan2(-w.z, w.x) - p.heading;
      turn = ((turn + 3 * PI) % (2 * PI)) - PI;
      p.roll = max(-0.55, min(0.55, (turn / (0.01 * path.getLength())) * 4.2));
      const level = atan2(v.y, hypot(v.x, v.z)) * 0.7;
      // Off the lip and into the air, and the same backwards to land:
      // upright and wings shut at either end.
      const off = ease(s / 0.7),
        on = ease((flight - s) / 0.9);
      const open = min(off, on);
      p.pitch = UPRIGHT + (level - UPRIGHT) * open;
      p.spread = ease(min(s / 0.35, (flight - s) / 0.25));
      // A few slow beats to get going and to brake; then fixed wings.
      p.flap =
        0.55 * sin(s * 8.5) * max(0, 1 - s / 1.8) +
        0.6 * sin(s * 9.5) * max(0, 1 - (flight - s) / 1.6);
      p.tailUp = -0.2 + 0.2 * open;
      p.fan = 0.8 + 0.8 * open;
      p.look = 0.25 * sin(s * 0.9);
      p.tilt = -0.35 * open;
    } else {
      // Just down: landed facing the wall, then a hop round to the street.
      if (s >= flight)
        p.heading = OUT - PI * (1 - ease((s - flight - 0.5) / 0.6));
      const sc = scan(t);
      p.look = sc.look;
      p.tilt = sc.tilt;
      const r = (t + 7) % 29;
      if (r < 1.1) {
        p.rouse = sin((r / 1.1) * PI);
        p.shiver = 0.07 * sin(r * 70) * p.rouse;
      }
      const w2 = (t + 19) % 53;
      if (w2 < 2.4) p.stretch = sin((w2 / 2.4) * PI);
      // Looked at: the whole head comes round to the visitor and stays.
      if (state.stare >= 0 && t - state.stare < 4.5) {
        v.set(P.x, P.y + 0.36, P.z);
        w.copy(eye.position).sub(v);
        let look = atan2(-w.z, w.x) - p.heading;
        look = ((look + 3 * PI) % (2 * PI)) - PI;
        const k =
          ease((t - state.stare) / 0.15) *
          ease((4.5 - (t - state.stare)) / 0.3);
        p.look += (max(-2.3, min(2.3, look)) - p.look) * k;
        p.tilt +=
          (max(-0.9, min(0.5, atan2(w.y, hypot(w.x, w.z)))) - p.tilt) * k;
        p.rouse = 0;
        p.stretch = 0;
      }
    }
    pose = p;
    return p;
  }

  // The body's matrix relative to the feet: where it is, which way it
  // faces, how upright it stands and how it banks.
  function bodyMatrix(p, out) {
    if (p.flying)
      out
        .makeTranslation(p.at.x - P.x, p.at.y - P.y, p.at.z - P.z)
        .multiply(A.makeRotationY(p.heading));
    else
      out.makeRotationY(p.heading).multiply(A.makeTranslation(C.x, C.y, C.z));
    out.multiply(A.makeRotationZ(p.pitch));
    out.multiply(A.makeRotationX(p.roll + p.shiver));
    const f = 1 + 0.09 * p.rouse;
    out.multiply(A.makeScale(f, f, f));
    // The parts were built around C; bring C to the origin first.
    return out.multiply(A.makeTranslation(-C.x, -C.y, -C.z));
  }
  const about = (out, o, R) =>
    out
      .multiply(A.makeTranslation(o.x, o.y, o.z))
      .multiply(R)
      .multiply(A.makeTranslation(-o.x, -o.y, -o.z));

  const rig = (fn) => (mat, time) => {
    const p = think(time);
    fn(mat, p);
    return false;
  };
  const parts = {
    body: rig((m, p) => bodyMatrix(p, m)),
    head: rig((m, p) => {
      bodyMatrix(p, m);
      const n = NECK.clone().add(C);
      B.makeRotationZ(-p.pitch * 0.9)
        .multiply(A.makeRotationY(p.look))
        .multiply(new T.Matrix4().makeRotationZ(p.tilt));
      about(m, n, B);
    }),
    tail: rig((m, p) => {
      bodyMatrix(p, m);
      const r = TAIL.clone().add(C);
      B.makeRotationZ(p.tailUp).multiply(
        A.makeScale(1, 1, p.fan + 0.5 * p.stretch),
      );
      about(m, r, B);
    }),
    stance: rig((m, p) => {
      if (p.flying) return m.compose(v.set(0, -0.5, 0), q.identity(), tiny);
      m.makeRotationY(p.heading);
    }),
    folded: (s) =>
      rig((m, p) => {
        const out = p.spread > 0.4 || (s > 0 && p.stretch > 0.15);
        if (out) return m.compose(v.set(0, -0.5, 0), q.identity(), tiny);
        bodyMatrix(p, m);
      }),
    wing: (s) =>
      rig((m, p) => {
        const stretching = !p.flying && s > 0 && p.stretch > 0.15;
        if (p.spread < 0.4 && !stretching)
          return m.compose(v.set(0, -0.5, 0), q.identity(), tiny);
        bodyMatrix(p, m);
        const S = SHOULDER(s).add(C);
        if (stretching) {
          // Down and back past the tail, the primaries splayed.
          const k = p.stretch;
          B.makeRotationY(-1.25 * k)
            .multiply(A.makeRotationX(0.75 * k))
            .multiply(new T.Matrix4().makeScale(1, 1, 0.55 + 0.4 * k));
        } else {
          // A shallow dihedral, the beat, and the wing opening out.
          const lift = 0.1 + p.flap;
          E.set(-s * lift, 0, 0);
          B.makeRotationFromEuler(E).multiply(
            A.makeScale(max(0.3, p.spread), 1, max(0.05, p.spread)),
          );
        }
        about(m, S, B);
      }),
  };

  const reach = 80;
  group(P.x, P.y, P.z, 0, () => {
    animateParts(0, 0, 0, parts.stance, stance, reach);
    animateParts(0, 0, 0, parts.body, body, reach);
    animateParts(0, 0, 0, parts.head, head, reach);
    animateParts(0, 0, 0, parts.tail, tail, reach);
    for (const s of [-1, 1]) {
      animateParts(0, 0, 0, parts.folded(s), () => folded(s), reach);
      animateParts(0, 0, 0, parts.wing(s), () => wing(s), reach);
    }
  });

  return touch(
    P.x - 0.03,
    P.y + 0.3,
    P.z,
    0.35,
    18,
    () => "Watch the hawk",
    (audio) => {
      state.poke = 1;
      audio?.toy?.(
        "wind",
        [
          [93, 0.12],
          [90, 0.45],
          [86, 0.55],
        ],
        0.2,
      );
      if (!state.seen) {
        state.seen = true;
        worked.listen?.("egg", {
          id: "hawk",
          name: "Kee-eeeer",
          line: "A red-tailed hawk keeps watch from the cornice of 47, turning its head in little jerks. When I looked up it swung its whole head round, stared straight down at me and screamed, the hoarse cry every film gives its eagles. Every few minutes it circles the street above the roofs. Ruth Ellison across the way can do the call, and the pigeons can't tell them apart.",
        });
      }
    },
    () => !pose || !pose.flying,
  );
}
