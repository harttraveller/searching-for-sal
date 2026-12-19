import { mm, sweep, sectioned, coat, oval } from "./assets/wildlife.js";
// A little brown bat sleeps under the cap of the lamp outside 47. By day it
// hangs head down from the cap's rim, wrapped in its own wings like a folded
// umbrella, breathing slowly; seen from below it is a small brown fig
// against the iron. When the photocells light this lamp (it is the first on
// the street to come on) the bat wakes, opens an eye, stretches its wings
// wide, lets go and drops, and then goes hunting round the light it slept
// on: fast ragged loops, sudden dips after insects, swings out along the
// street and back. Now and then it comes home, flips, hangs a while with its
// eyes open, and goes out again. The lamp is its house by day and its
// larder by night.
import * as T from "three";
import { add, line, group, shapes, animateParts, eye, pi } from "./render.js";
import { lampPower } from "./moment.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, atan2, hypot, abs } = Math;

// The lamp on the east curb outside 47 (street.js: lamp(10.26, 6)). Its cap
// is a cone frustum: underside at y 4.4915 with radius 0.353, the lantern
// glass below it reaching radius 0.278 at its top.
const post = { x: 10.26, z: 6 };
const capUnder = 4.4915;
// Roosting on the sidewalk side of the cap, its back to 47.
const outward = new T.Vector3(1, 0, 0);
const roost = new T.Vector3(0.318, capUnder - 0.04, 0);
// Lamps here switch on first (moment.js lanternPower: trigger 0 for z > 4).
const lit = () => lampPower.value > 0.3;

const brown = 0x7a5a3e,
  dark = 0x3c2c22,
  skin = 0x4a3428,
  membrane = 0x4b382d;

// Wing membranes, built in the body's x-z plane (x out along the span, z
// forward), from a shape drawn in x-y with y forward. The lit mode draws both
// faces. s = 1 is the bat's right wing, s = -1 its left.
const wrist = 0.055;
function membranes() {
  if (shapes.duetBatArm0) return;
  for (const s of [-1, 1]) {
    const arm = new T.Shape(),
      hand = new T.Shape();
    arm.moveTo(0, 6);
    arm.lineTo(30 * s, 12);
    arm.lineTo(55 * s, 8);
    arm.lineTo(57 * s, -5);
    arm.quadraticCurveTo(54 * s, -14, 46 * s, -28);
    arm.quadraticCurveTo(32 * s, -25, 16 * s, -44);
    arm.quadraticCurveTo(8 * s, -38, 0, -41);
    arm.closePath();
    hand.moveTo(0, 8);
    hand.quadraticCurveTo(45 * s, 9, 71 * s, -4);
    hand.quadraticCurveTo(50 * s, -8, 46 * s, -34);
    hand.quadraticCurveTo(32 * s, -25, 22 * s, -46);
    hand.quadraticCurveTo(20 * s, -22, -9 * s, -28);
    hand.lineTo(0, 8);
    for (const [part, path] of [
      ["Arm", arm],
      ["Hand", hand],
    ]) {
      const g = new T.ShapeGeometry(path, 10);
      g.rotateX(pi / 2);
      g.scale(0.001, 0.001, 0.001);
      shapes["duetBat" + part + (s + 1)] = g;
    }
  }
}

// The bat's own frame: nose +z, back +y, right wing +x. Body centre at 0.
const eyeAt = (s) => new T.Vector3(s * 0.0055, 0.0035, 0.034);
const mouthAt = new T.Vector3(0, -0.0035, 0.0405);
function torso() {
  mm(() => {
    const fur = coat("littleBrown", ["#503520", "#705036", "#8c6742", "#b8946c"], undefined, true);
    sectioned(
      "batChest",
      [
        [-10, 0, 0, 1],
        [-9, 5, 16, -1],
        [-7, 8, 21, -2],
        [-3, 10, 25, -1],
        [2, 11, 25, 0],
        [6, 10, 21, 3],
        [10, 7, 15, 6],
        [12, 0, 0, 8],
      ],
      0xffffff,
      fur,
    );
    sectioned(
      "batSkull",
      [
        [-7, 0, 0, 30],
        [-6, 5, 10, 30],
        [-3, 7, 13, 29],
        [0, 8.5, 14, 27],
        [4, 8, 12, 25],
        [7, 6, 9, 26],
        [9, 0, 0, 26],
      ],
      0xffffff,
      fur,
    );
    oval(0, 0, 41, 5, 3, 3, skin);
    for (const s of [-1, 1]) {
      oval(s * 1.33, 0, 42, 1.5, 1, 1, dark);
      group(
        s * 5,
        4,
        28,
        -s * 0.42,
        () => {
          sectioned(
            "batEar",
            [
              [-3, 0],
              [-1, 3, 2],
              [5, 4.5, 2.4],
              [11, 3.2, 1.9],
              [15, 0],
            ],
            skin,
          );
          sectioned(
            "batConcha",
            [
              [0, 0, 0, 1],
              [3, 3, 1.6, 1.3],
              [7, 2.8, 1.4, 1.4],
              [13, 0, 0, 1],
            ],
            dark,
          );
          oval(-s * 1, 3, 2.6, 1.6, 7, 1.3, 0x98705d, 0.24);
        },
        1,
        -0.3,
        -s * 0.41,
      );
      sweep(
        "batLeg" + s,
        [
          [s * 5, -1, -15, 2.45],
          [s * 8, -2, -25, 1.45],
          [s * 7, 0, -39, 1],
        ],
        skin,
      );
      for (const j of [-1, 0, 1])
        group(s * 7, 0, -39, j * 0.32, () => {
          sweep(
            "batHook",
            [
              [0, 0, 0, 0.54],
              [0, 0.5, -2.6, 0.47],
              [0, 1.62, -3, 0.3],
              [0, 2, -1.85, 0],
            ],
            dark,
            "white",
            6,
          );
        });
    }
    oval(0, -1, -30, 15, 2, 20, membrane);
  });
}
function wraps() {
  // Six parallel folds turn under the belly.
  for (const s of [-1, 1])
    mm(() => {
      for (let j = 0; j < 6; j++) {
        const a = j * 0.3;
        sweep(
          "batPleat" + s + j,
          [
            [s * 6, 3, 22, 1],
            [s * (11 - j * 0.65), 1 - 1.8 * j, 14, 3.6],
            [s * 12 * cos(a), -11 * sin(a), 0, 3.4],
            [s * 10 * cos(a), -9 * sin(a), -18, 2.9],
            [s * 7, -1, -32 + j, 0],
          ],
          j % 2 ? dark : membrane,
        );
      }
    });
}
function wing(s, part) {
  membranes();
  if (part === "arm") {
    add("duetBatArm" + (s + 1), 0, 0, 0, 1, 1, 1, membrane);
    mm(() =>
      sweep(
        "batForearm" + s,
        [
          [s * 4, 0, 6, 2],
          [s * 16, 0, 9, 1.4],
          [s * 30, 0, 12, 1.8],
          [s * 54, 0, 8, 1.35],
        ],
        skin,
      ),
    );
  } else {
    add("duetBatHand" + (s + 1), s * wrist, 0, 0, 1, 1, 1, membrane);
    mm(() => {
      sweep(
        "batThumb" + s,
        [
          [0, 0, 7, 1.2],
          [s * 5, 1, 13, 0.74],
          [s * 7, 1, 11, 0],
        ],
        dark,
      );
      for (const [x, z] of [
        [71, -4],
        [46, -34],
        [22, -46],
        [-9, -28],
      ]) {
        sweep(
          "batFinger" + s + x,
          [
            [0, 0.3, 7, 1.1],
            [s * x * 0.45, 0.6, 6 + z * 0.43, 0.84],
            [s * x * 0.65, 0.3, 5 + z * 0.65, 0.6],
            [s * x, 0, z, 0],
          ],
          skin,
          "white",
          7,
        );
      }
    }, s * wrist);
  }
}
function eyeball(s) {
  const e = eyeAt(s);
  oval(e.x, e.y, e.z, 0.0035, 0.0036, 0.0031, 0x3e271b);
  oval(e.x + s * 0.00022, e.y, e.z + 0.00055, 0.0028, 0.0029, 0.0027, 0x110b09);
  group(e.x, e.y, e.z, 0, () =>
    sweep(
      "batLid",
      [
        [0.0016, 0, 0.00041, 0.00015],
        [0.00096, 0.00131, 0.00061, 0.00025],
        [0, 0.00161, 0.00068, 0.00028],
        [-0.00121, 0.0012, 0.00055, 0.0002],
        [-0.00161, 0, 0.00032, 0.0001],
      ],
      0x62402b,
    ),
  );
  oval(e.x + s * 0.0005, e.y + 0.00064, e.z + 0.00171, 0.00061, 0.00061, 0.00015, 0xf2ece2);
}
function mouth() {
  mm(
    () => {
      oval(0, 0, 0, 6, 4, 3, 0x632735);
      oval(0, -0.97, 1.35, 3.7, 1.2, 0.79, 0xc8717b);
      for (const s of [-1, 1])
        for (const d of [-1, 1])
          sweep(
            "batTooth" + s + d,
            [
              [s * 1.89, d * 1.68, 0.48, 0.55],
              [s * 1.91, d * 1.26, 1.2, 0.42],
              [s * 1.69, d > 0 ? 0.12 : -0.47, 1.57, 0],
            ],
            0xffefd8,
          );
    },
    ...mouthAt.toArray(),
  );
}

const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const bump = (u, a, b) => smooth((u - a) / (b - a));

// The hunt, in the lamp's own frame: ragged loops round the light, a slow
// swing out along the curb and back, dives after insects and quick jinks.
function path(t, out) {
  const phi = 3.0 * t + 0.9 * sin(1.3 * t) + 0.5 * sin(0.41 * t);
  const R = 1.15 + 0.6 * sin(0.83 * t + 0.6 * sin(2.1 * t));
  const jink = 0.18 * sin(11 * t) * max(0, sin(0.5 * t)) ** 12;
  out.set(
    R * sin(phi) + 0.8 * sin(0.17 * t + 1.0) + jink,
    4.0 +
      0.5 * sin(0.66 * t) +
      0.2 * sin(2.7 * t + 1) -
      0.4 * max(0, sin(0.9 * t + 2)) ** 8,
    R * cos(phi) + 1.6 * sin(0.12 * t + 0.4),
  );
  out.x = min(3.2, max(-3.2, out.x));
  return out;
}

export function bat() {
  membranes();
  const r = variation(4117);
  const b = {
    mode: lit() ? "hunt" : "sleep",
    since: 0,
    until: 0,
    last: -1,
    pos: roost.clone(),
    q: new T.Quaternion(),
    heading: 0,
    roll: 0,
    eyes: [0.12, 0.12], // left, right: 0 shut, 1 open
    yawn: 0,
    wings: 0, // 0 folded away, 1 out
    a1: 0,
    a2: 0,
    breathe: 1,
    peek: -1,
    swoop: -1,
    swoopTo: new T.Vector3(),
    from: new T.Vector3(),
    fromQ: new T.Quaternion(),
    seen: false,
  };
  const hangQ = new T.Quaternion().setFromRotationMatrix(
    new T.Matrix4().makeBasis(
      new T.Vector3(0, 0, -1),
      outward.clone(),
      new T.Vector3(0, -1, 0),
    ),
  );
  b.q.copy(hangQ);
  const p = new T.Vector3(),
    prev = new T.Vector3(),
    tmpV = new T.Vector3(),
    E = new T.Euler(),
    fq = new T.Quaternion(),
    B = new T.Matrix4(),
    M = new T.Matrix4(),
    S = new T.Matrix4(),
    one = new T.Vector3(1, 1, 1);
  let follow = () => {};
  // A hunt clock that starts where the drop leaves off.
  let huntT0 = r() * 50;

  function flightQ(v, dt) {
    if (v.lengthSq() < 1e-8) return fq;
    const h = atan2(v.x, v.z);
    let dh = h - b.heading;
    while (dh > pi) dh -= 2 * pi;
    while (dh < -pi) dh += 2 * pi;
    b.heading = h;
    const turn = dt > 0 ? dh / dt : 0;
    b.roll += (min(0.9, max(-0.9, -turn * 0.14)) - b.roll) * min(1, dt * 8);
    const pitch = -atan2(v.y, hypot(v.x, v.z)) * 0.7;
    return fq.setFromEuler(E.set(pitch, h, b.roll, "YXZ"));
  }

  function hunting(time, out) {
    const t = time - huntT0;
    path(t, out);
    if (b.swoop >= 0) {
      const u = (time - b.swoop) / 2.4;
      if (u >= 1) b.swoop = -1;
      else out.lerp(b.swoopTo, sin(pi * u) ** 1.4);
    }
    return out;
  }

  function think(time) {
    if (time === b.last) return;
    const dt = b.last < 0 ? 0 : min(0.1, max(0, time - b.last));
    b.last = time;
    const on = lit();
    const u = time - b.since;
    follow();
    b.breathe = 1 + 0.045 * sin(time * 1.3);
    prev.copy(b.pos);

    if (b.mode === "sleep" || b.mode === "rest") {
      b.pos.copy(roost);
      b.q.copy(hangQ);
      b.wings = 0;
      const awake = b.mode === "rest";
      let left = awake ? 1 : 0.12,
        right = awake ? 1 : 0.12;
      b.yawn = 0;
      // A peek: one eye opens, a long yawn with the teeth showing, then the
      // eye shuts and the bat shuffles deeper into its wings.
      if (b.peek >= 0) {
        const k = time - b.peek;
        if (k > 4.2) b.peek = -1;
        else {
          left = max(left, bump(k, 0.1, 0.6) * (1 - bump(k, 3.3, 3.9)));
          b.yawn = bump(k, 1.2, 1.8) * (1 - bump(k, 2.6, 3.1));
          b.breathe *= 1 + 0.08 * b.yawn;
        }
      }
      b.eyes[0] = left;
      b.eyes[1] = right;
      if (b.mode === "sleep" && on) {
        if (!b.until) b.until = time + 5 + r() * 4;
        if (time > b.until && b.peek < 0) {
          b.mode = "wake";
          b.since = time;
        }
      } else if (b.mode === "rest" && time > b.until) {
        if (on) drop(time);
        else {
          b.mode = "sleep";
          b.until = 0;
        }
      }
    } else if (b.mode === "wake") {
      // Eyes open, a stretch: the wings come out of the cloak and spread
      // wide, beat twice slowly while it hangs, fold, and it lets go.
      b.pos.copy(roost);
      b.q.copy(hangQ);
      b.eyes[0] = b.eyes[1] = max(0.12, bump(u, 0.2, 0.7));
      b.yawn = bump(u, 0.6, 0.9) * (1 - bump(u, 1.2, 1.5)) * 0.7;
      b.wings = bump(u, 1.0, 1.5) * (1 - bump(u, 3.4, 3.8) * 0.4);
      b.a1 =
        -0.25 +
        0.35 * sin((u - 1.5) * 4) * bump(u, 1.6, 2.0) * (1 - bump(u, 2.9, 3.2));
      b.a2 = 0.2 * sin((u - 1.6) * 4);
      if (u > 3.9) drop(time);
    } else if (b.mode === "drop") {
      // Falls half a metre while the wings find the air, then flies.
      const k = smooth(u / 1.4);
      hunting(time, tmpV);
      p.copy(b.from).addScaledVector(outward, 0.25 * k).y -=
        0.55 * sin(min(1, u / 0.8) * pi * 0.5);
      b.pos.lerpVectors(p, tmpV, k);
      b.eyes[0] = b.eyes[1] = 1;
      b.wings = 1;
      b.yawn = 0;
      flap(time, 0.6 + 0.4 * k);
      const v = tmpV.copy(b.pos).sub(prev);
      flightQ(v, dt);
      b.q.slerpQuaternions(b.fromQ, fq, smooth(u / 0.5));
      if (u > 1.4) {
        b.mode = "hunt";
        b.since = time;
        b.until = time + 55 + r() * 40;
      }
    } else if (b.mode === "hunt") {
      if (!b.until) b.until = time + 40 + r() * 40;
      hunting(time, b.pos);
      b.eyes[0] = b.eyes[1] = 1;
      b.wings = 1;
      flap(time, 1);
      flightQ(tmpV.copy(b.pos).sub(prev), dt);
      b.q.copy(fq);
      if ((time > b.until || !on) && b.swoop < 0) {
        b.mode = "home";
        b.since = time;
        b.from.copy(b.pos);
      }
    } else if (b.mode === "home") {
      // Back to the cap: swings in from below and outside, flips, hangs.
      const k = smooth(u / 2.2);
      hunting(time, tmpV);
      tmpV.lerp(
        p
          .copy(roost)
          .addScaledVector(outward, 0.3)
          .setY(roost.y - 0.25),
        k,
      );
      if (u > 2.2) tmpV.copy(p).lerp(roost, smooth((u - 2.2) / 0.5));
      b.pos.copy(tmpV);
      b.wings = 1 - bump(u, 2.55, 2.9);
      b.eyes[0] = b.eyes[1] = 1;
      flap(time, 1 - 0.5 * bump(u, 2.2, 2.7));
      flightQ(tmpV.copy(b.pos).sub(prev), dt);
      b.q.copy(fq).slerp(hangQ, bump(u, 2.15, 2.7));
      if (u > 2.95) {
        b.mode = "rest";
        b.since = time;
        b.until = time + 12 + r() * 14;
      }
    }
  }

  function drop(time) {
    b.mode = "drop";
    b.since = time;
    b.from.copy(roost);
    b.fromQ.copy(hangQ);
    huntT0 = time - r() * 60 - 1.4;
  }

  function flap(time, strength) {
    const w = time * 52;
    b.a1 = strength * (0.15 + 0.85 * sin(w));
    b.a2 = strength * 0.55 * sin(w - 0.7);
  }

  // Parts are posed relative to the lamp's foot.
  const hidden = (m) => (m.makeScale(1e-4, 1e-4, 1e-4).setPosition(b.pos), false);
  const base = (m, time) => {
    think(time);
    return m.compose(b.pos, b.q, one);
  };
  const about = (m, at, s) =>
    m
      .multiply(M.makeTranslation(at.x, at.y, at.z))
      .multiply(s)
      .multiply(M.makeTranslation(-at.x, -at.y, -at.z));
  const origin = new T.Vector3();
  const shoulder = new T.Vector3();

  const R = 32;
  group(post.x, 0, post.z, 0, () => {
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        base(m, time);
        return (m.multiply(S.makeScale(b.breathe, b.breathe, 1)), false);
      },
      torso,
      R,
    );
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        base(m, time);
        const f = 1 - b.wings;
        if (f < 0.02) return hidden(m);
        return (
          about(
            m,
            origin,
            S.makeScale(
              0.6 + 0.4 * f * b.breathe,
              0.6 + 0.4 * f,
              0.85 + 0.15 * f,
            ),
          ),
          false
        );
      },
      wraps,
      R,
    );
    for (const s of [-1, 1]) {
      const wristAt = new T.Vector3(s * wrist, 0, 0);
      animateParts(
        0,
        0,
        0,
        (m, time) => {
          base(m, time);
          if (b.wings < 0.02) return hidden(m);
          m.multiply(M.makeRotationZ(s * b.a1));
          return (
            about(m, shoulder, S.makeScale(b.wings, 1, 0.3 + 0.7 * b.wings)),
            false
          );
        },
        () => wing(s, "arm"),
        R,
      );
      animateParts(
        0,
        0,
        0,
        (m, time) => {
          base(m, time);
          if (b.wings < 0.02) return hidden(m);
          m.multiply(M.makeRotationZ(s * b.a1));
          about(m, shoulder, S.makeScale(b.wings, 1, 0.3 + 0.7 * b.wings));
          return (about(m, wristAt, M.clone().makeRotationZ(s * b.a2)), false);
        },
        () => wing(s, "hand"),
        R,
      );
      // s = -1 is the left eye, which is the one a peek opens.
      animateParts(
        0,
        0,
        0,
        (m, time) => {
          base(m, time);
          const open = b.eyes[s < 0 ? 0 : 1];
          return (
            about(m, eyeAt(s), S.makeScale(1, max(0.08, open), 1)),
            false
          );
        },
        () => eyeball(s),
        R,
      );
    }
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        base(m, time);
        if (b.yawn < 0.02) return hidden(m);
        return (
          about(m, mouthAt, S.makeScale(0.5 + 0.5 * b.yawn, b.yawn, b.yawn)),
          false
        );
      },
      mouth,
      R,
    );
  });

  // The hand follows the bat: at the cap by day, on the wing at night.
  const hand = touch(
    post.x + roost.x,
    roost.y,
    post.z + roost.z,
    0.09,
    3.6,
    () =>
      b.mode === "hunt" || b.mode === "drop"
        ? "Watch the bat"
        : b.mode === "sleep"
          ? "Peek at the sleeping bat"
          : "Look at the bat",
    (audio) => {
      const time = b.last;
      if (b.mode === "hunt") {
        if (b.swoop >= 0) return;
        // A close pass: in toward you at head height and away again.
        tmpV.copy(eye.position).sub(new T.Vector3(post.x, 0, post.z));
        const side = new T.Vector3(-tmpV.z, 0, tmpV.x)
          .normalize()
          .multiplyScalar(0.45);
        b.swoopTo.copy(tmpV).add(side);
        b.swoopTo.y = max(1.2, eye.position.y + 0.25);
        b.swoop = time;
        audio?.toy?.("wind");
      } else if (b.mode === "sleep" || b.mode === "rest") {
        if (b.peek >= 0) return;
        b.peek = time;
        audio?.toy?.(
          "comb",
          [
            [98, 0.15],
            [101, 0.15],
            [96, 0.4],
          ],
          0.1,
        );
      } else return;
      if (!b.seen) {
        b.seen = true;
        worked.listen?.("egg", {
          id: "bat",
          name: "Lamplight supper",
          line: "Found the little brown bat that sleeps under the cap of the lamp outside 47, and hunts round it once it lights.",
        });
      }
    },
  );
  // Keep the hand on the bat, a little wider while it is flying.
  follow = () => {
    hand.at.set(post.x + b.pos.x, b.pos.y, post.z + b.pos.z);
    hand.radius = b.mode === "hunt" || b.mode === "drop" ? 0.35 : 0.09;
  };
  // For the review harness: force the evening and the hunt.
  if (typeof window !== "undefined")
    window.__duetBat = {
      state: b,
      wake: () => {
        b.mode = "sleep";
        b.until = 0.0001;
      },
      peek: () => (b.peek = b.last),
    };
}
