import { mm, sectioned, coat as pelt, oval, sweep, dogHead, dogEar, paw } from "./assets/wildlife.js";
// Frank, waiting outside Brass & Bell. He was Evelyn Glass's, one of the
// two wirehaired dachshunds Ken had her down as before he knew her name
// (yards/yard-44.js: "Frank goes with Ann now, and Beans with me"). Ann has
// gone in to the watchmaker and tied him to the old brass ring on the
// bulkhead by the door. He does what dogs do outside shops: lies with his
// chin on his paws, sits up to watch the door, sighs, lies down again. Every
// time one of the shop's clocks strikes the quarter his ears come up, and
// because the clocks in there never strike together, they come up three
// times running. Now and then a shape crosses the glass and he stands and
// does a small hopeful dance on the spot. Stand near him and he looks up at
// you with his tail sweeping the sidewalk; pat him and he leans into it.
// His collar still carries Evelyn's tag.
import * as T from "three";
import {
  add,
  ball,
  box,
  ring,
  line,
  group,
  point,
  animateParts,
  eye,
} from "./render.js";
import { lens } from "./lens.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";
import { timeOfDay } from "./time.js";
import { strikers } from "./brass/strikes.js";

const { sin, cos, min, max, abs, atan2, hypot, sqrt, PI } = Math;

// 51 Hudson stands in group(15.35, 0, 2 - 2 * 10, -π/2) (block.js), its
// shopfront id 7. Brass & Bell's door is at local x -0.25 (interiors.js);
// the jambs stand at -1.125 and 0.625 and the right bay's bulkhead face is
// at local z 0.1125, 0.669 high (shopfronts.js). World x = 15.35 - local z,
// world z = -18 + local x.
const SHOP = { x: 15.35, z: -18, yaw: -PI / 2 };
const DOG = { x: 1.25, z: 0.62, yaw: 2.84 }; // facing the door, a little in
const RING = new T.Vector3(0.95, 0.4, 0.1125 + 0.016);
const DOOR = new T.Vector3(-0.25, 0.55, 0.15);

const coat = 0x7a6149,
  saddle = 0x463729,
  grizzle = 0x9b8b76,
  beard = 0xb4a68e,
  ear = 0x4f3d2e,
  dark = 0x16120f,
  collar = 0x9e3029,
  brass = 0xc9a24a,
  lead = 0x2e4a6e;

// Rest pose: standing, nose along +x, up +y, his right side +z; the origin
// is the sidewalk under the middle of him.
const HIP = new T.Vector3(-0.2, 0.06, 0);
const SHOULDER = new T.Vector3(0.17, 0.14, 0);
const NECK = new T.Vector3(0.3, 0.25, 0);
const TAILROOT = new T.Vector3(-0.26, 0.21, 0);
const CLIP = new T.Vector3(0.25, 0.25, 0);
const EARS = [-1, 1].map((s) => new T.Vector3(0.35, 0.32, 0.045 * s));
const PAWREST = new T.Vector3(0.18, 0, 0);
const LEAD = 0.95;

function torso() {
  mm(
    () => {
      sectioned(
        "dachshund",
        [
          [45, 0, 0, 142],
          [51, 27, 74, 135],
          [69, 46, 119, 111],
          [88, 55, 187, 42],
          [123, 70, 251, -8],
          [157, 76, 264, -8],
          [188, 72, 263, -8],
          [219, 54, 245, -3],
          [232, 30, 214, 1],
          [241, 0, 0, 0],
        ],
        0xffffff,
        pelt("saddle", ["#4a3829", "#6d5744", "#897059", "#ae9473"], undefined, true),
        34,
      );
      sweep(
        "doxieNeck",
        [
          [0, 149, 165, 70],
          [0, 199, 225, 61],
          [0, 235, 265, 51],
          [0, 267, 315, 45],
        ],
        coat,
      );
      for (const s of [-1, 1])
        group(52 * s, 0, 0, 0, () => {
          sweep(
            "doxieHeel",
            [
              [0, 167, -200, 33],
              [0, 110, -181, 37],
              [0, 58, -224, 21],
              [0, 23, -216, 16],
              [0, 12, -205, 10],
            ],
            coat,
          );
          group(0, 13, -207, 0, () => paw(0, 0, 0, grizzle), 1.21);
        });
    },
    0,
    0,
    0,
    PI / 2,
  );
  // Red collar, leather worn pale where the lead clips, and Evelyn's tag.
  ring(0.262, 0.232, 0, 0.055, 0.008, collar, -PI / 4, PI / 2);
  ball(0.236, 0.262, 0, 0.012, 0.012, 0.012, brass, "white", "metal");
  add("pole", 0.3, 0.188, 0, 0.026, 0.0025, 0.026, brass, "white", 0, 0, PI / 2 - 0.25, "metal");
}
function head() {
  mm(() => dogHead(true), NECK.x, 0.29, 0, 0, 1.09);
}
function earPart(s) {
  mm(() => dogEar(s, ear), 0.35, 0.32, s * 0.045);
}
function foreleg(s) {
  mm(
    () =>
      sweep(
        "doxieLeg",
        [
          [165, 165, 0, 25],
          [162, 115, 0, 27],
          [172, 63, 0, 19],
          [168, 27, 0, 17],
          [172, 1, 0, 14],
          [178, -6, 0, 8],
        ],
        coat,
      ),
    0,
    0,
    s * 0.047,
  );
}
function forepaw(s) {
  mm(() => paw(0, 0, 0, grizzle), 0.187, 0.013, s * 0.05, PI / 2, 1.24);
}
function tail() {
  mm(() =>
    sweep(
      "doxieBrush",
      [
        [-225, 191, 0, 21],
        [-268, 204, 0, 19],
        [-318, 221, 0, 15],
        [-365, 257, 0, 12],
        [-382, 299, 0, 8],
        [-392, 325, 0, 3],
        [-399, 330, 0, 0],
      ],
      saddle,
    ),
  );
}
function leadPiece() {
  add("pole", 0, 0, 0, 0.011, 1, 0.011, lead, "white", 0, 0, 0);
}

const smooth = (a, b, x) => {
  const t = min(1, max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const inside = (t, a, b, ramp) =>
  smooth(a, a + ramp, t) * (1 - smooth(b - ramp, b, t));

export function waitingDog() {
  const plan = new Map();
  const cycle = 64;
  const planFor = (n) => {
    if (!plan.has(n)) {
      const r = variation(48311 + n * 7919);
      plan.set(n, {
        up: r(22, 32),
        down: r(46, 56),
        dance: r() > 0.45 ? r(36, 42) : -1,
        sigh: r(6, 16),
      });
      if (plan.size > 8) plan.delete(plan.keys().next().value);
    }
    return plan.get(n);
  };

  // What he is doing now, worked out once a frame and shared by every part.
  const st = {
    last: NaN,
    lie: 1,
    sit: 0,
    hop: 0,
    roll: 0,
    alert: 0,
    look: new T.Vector3(),
    wagRate: 3,
    wagAmp: 0.1,
    thump: 0,
    breath: 0,
  };
  let patAt = -Infinity,
    patAsked = false;
  const toWorld = new T.Matrix4(),
    toLocal = new T.Matrix4();
  const visitor = new T.Vector3(),
    ringLocal = new T.Vector3(),
    doorLocal = new T.Vector3();
  let hand;

  const B = new T.Matrix4(),
    H = new T.Matrix4(),
    m1 = new T.Matrix4(),
    m2 = new T.Matrix4(),
    v1 = new T.Vector3(),
    v2 = new T.Vector3(),
    q = new T.Quaternion(),
    up = new T.Vector3(0, 1, 0),
    one = new T.Vector3(1, 1, 1);

  function think(t) {
    if (t === st.last) return;
    st.last = t;
    if (patAsked) {
      patAsked = false;
      patAt = t;
    }
    const n = Math.floor(t / cycle),
      u = t - n * cycle,
      p = planFor(n);
    // The day's round: chin on paws, sit up to watch, lie back down.
    let sit = inside(u, p.up, p.down, 1.6);
    let hop = 0;
    if (p.dance > 0 && u > p.dance && u < p.dance + 3.4) {
      const k = (u - p.dance) / 3.4;
      hop = sin(PI * k) * (0.5 + 0.5 * abs(sin(k * PI * 7)));
    }
    // The clocks inside strike the quarters by their own hands, one after
    // another: his ears come up for each.
    let strike = 0;
    for (const c of strikers) {
      const s = (((timeOfDay + t + c.err) % 900) + 900) % 900;
      strike = max(strike, inside(s, 0, 9, 0.5));
    }
    // A visitor close by: full size he sits up for, small he sniffs at.
    visitor.copy(eye.position).applyMatrix4(toLocal);
    const d = hypot(visitor.x, visitor.z);
    const big = lens.height > 0.6;
    const near = big ? 1 - smooth(1.6, 2.4, d) : 1 - smooth(0.6, 1.1, d);
    const patted = inside(t - patAt, 0, 4.2, 0.4);
    if (big) sit = max(sit, near, patted);
    hop *= 1 - near;
    st.sit += (sit - st.sit) * 0.06;
    st.lie = 1 - st.sit;
    st.hop = hop;
    st.alert = max(strike, near, sit * 0.6, hop > 0 ? 1 : 0);
    // Where he looks: the visitor if near, otherwise the door.
    if (near > 0.2) st.look.copy(visitor);
    else st.look.copy(doorLocal);
    st.roll = patted * 0.16 * (visitor.z > 0 ? 1 : -1);
    const happy = max(near, patted, hop > 0 ? 1 : 0);
    st.wagRate = 4 + 12 * happy;
    st.wagAmp = 0.12 + 0.5 * happy + 0.2 * patted;
    // Lying, the tail thumps the flags when the clocks strike; a sigh lifts
    // the ribs once a round.
    st.thump = strike * st.lie * abs(sin(t * 7));
    st.breath =
      0.003 * sin(t * 2.3) +
      0.008 * inside(u, p.sigh, p.sigh + 2.4, 1) * st.lie;
  }

  function bodyPose(m, t) {
    think(t);
    const pitch = 0.45 * st.sit + 0.12 * st.hop;
    const dy = -0.1 * st.lie - 0.07 * st.sit + 0.05 * st.hop + st.breath;
    m.makeTranslation(0, dy, 0)
      .multiply(m1.makeTranslation(HIP.x, HIP.y, HIP.z))
      .multiply(m2.makeRotationZ(pitch))
      .multiply(H.makeRotationX(st.roll))
      .multiply(m1.makeTranslation(-HIP.x, -HIP.y, -HIP.z));
    return m;
  }
  function headPose(m, t) {
    bodyPose(B, t);
    const pitchBody = 0.45 * st.sit + 0.12 * st.hop;
    const n = v1.copy(NECK).applyMatrix4(B);
    const dx = st.look.x - n.x,
      dz = st.look.z - n.z;
    let yaw = atan2(-dz, dx);
    yaw = max(-1.05, min(1.05, yaw)) * (0.25 + 0.75 * st.alert);
    const rise = atan2(st.look.y - n.y - 0.05, max(0.2, hypot(dx, dz)));
    const lifted = max(-0.5, min(0.6, rise));
    // Chin on paws when lying quietly; up and looking when anything stirs.
    const down = -0.72 * st.lie * (1 - st.alert);
    const pitch =
      down + lifted * st.alert - pitchBody * 0.85 + 0.04 * sin(t * 0.7);
    m.copy(B)
      .multiply(m1.makeTranslation(NECK.x, NECK.y, NECK.z))
      .multiply(m2.makeRotationY(yaw))
      .multiply(H.makeRotationZ(pitch))
      .multiply(m1.makeTranslation(-NECK.x, -NECK.y, -NECK.z));
    // The hand finds his head wherever it is.
    hand?.at.copy(v2.set(0.43, 0.28, 0).applyMatrix4(m).applyMatrix4(toWorld));
    return m;
  }
  const earPose = (i) => (m, t) => {
    headPose(m, t);
    const s = i ? 1 : -1;
    const perk = st.alert * (0.55 + 0.08 * sin(t * 9 + i));
    const e = EARS[i];
    m.multiply(m1.makeTranslation(e.x, e.y, e.z))
      .multiply(m2.makeRotationX(-s * perk * 0.7))
      .multiply(H.makeRotationZ(perk * 0.35))
      .multiply(m1.makeTranslation(-e.x, -e.y, -e.z));
  };
  // Forelegs: straight down from the shoulder when he sits or stands,
  // stretched out ahead along the flags when he lies.
  function footAt(t, out) {
    bodyPose(B, t);
    const s = v1.copy(SHOULDER).applyMatrix4(B);
    out.set(s.x + 0.01 + 0.16 * st.lie, 0, 0);
    return s;
  }
  const legPose = (m, t) => {
    const s = footAt(t, v2);
    const fx = v2.x,
      fy = 0.02;
    const dx = fx - s.x,
      dy = fy - s.y;
    const len = max(0.05, hypot(dx, dy));
    const phi = atan2(dx, -dy);
    m.makeTranslation((s.x + fx) / 2, (s.y + fy) / 2, 0)
      .multiply(m2.makeRotationZ(phi))
      .multiply(m1.makeScale(1, len / 0.14, 1))
      .multiply(H.makeTranslation(-SHOULDER.x, -0.07, 0));
  };
  const pawPose = (m, t) => {
    footAt(t, v2);
    m.makeTranslation(v2.x - PAWREST.x, 0, 0);
  };
  function tailPose(m, t) {
    bodyPose(m, t);
    const happy = st.wagAmp;
    const lift =
      1.0 * st.lie +
      0.85 * st.sit * (1 - st.hop) -
      0.25 * min(1, happy) * (1 - st.lie) -
      0.25 * st.thump;
    const wag =
      st.wagAmp * sin(t * st.wagRate) * (1 - 0.6 * st.lie * (1 - st.alert));
    m.multiply(m1.makeTranslation(TAILROOT.x, TAILROOT.y, TAILROOT.z))
      .multiply(m2.makeRotationY(wag))
      .multiply(H.makeRotationZ(lift))
      .multiply(m1.makeTranslation(-TAILROOT.x, -TAILROOT.y, -TAILROOT.z));
  }
  // The lead, in three lengths, from the ring to his collar: a loose curve
  // that lies on the flags when he is close and lifts as he moves off.
  const leadPose = (k) => (m, t) => {
    bodyPose(B, t);
    const c = v1.copy(CLIP).applyMatrix4(B);
    const span = c.distanceTo(ringLocal);
    const sag = sqrt(max(0, (LEAD / 2) ** 2 - (span / 2) ** 2)) * 0.9;
    const at = (u, out) => {
      out.lerpVectors(ringLocal, c, u);
      out.y = max(0.006, out.y - 4 * sag * u * (1 - u));
      return out;
    };
    const a = at(k / 3, new T.Vector3()),
      b = at((k + 1) / 3, v2);
    const dir = b.clone().sub(a);
    const len = dir.length();
    q.setFromUnitVectors(up, dir.normalize());
    m.compose(a.add(b).multiplyScalar(0.5), q, v1.set(1, max(0.001, len), 1));
  };

  group(SHOP.x, 0, SHOP.z, SHOP.yaw, () => {
    // The old tethering ring, screwed into the bulkhead long before Ann.
    box(
      RING.x,
      RING.y + 0.012,
      0.1125 + 0.004,
      0.05,
      0.065,
      0.008,
      brass,
      "white",
      0,
      0,
      0,
      "metal",
    );
    box(
      RING.x,
      RING.y + 0.03,
      0.1125 + 0.012,
      0.012,
      0.014,
      0.012,
      brass,
      "white",
      0,
      0,
      0,
      "metal",
    );
    ring(RING.x, RING.y, RING.z, 0.027, 0.0045, brass, 0, 0, "metal");

    group(DOG.x, 0, DOG.z, DOG.yaw, () => {
      const o = point(0, 0, 0);
      toWorld
        .makeBasis(
          point(1, 0, 0).sub(o),
          point(0, 1, 0).sub(o),
          point(0, 0, 1).sub(o),
        )
        .setPosition(o);
      toLocal.copy(toWorld).invert();
      // The ring and the door in his own frame.
      const shopToWorld = (v) => {
        const x = SHOP.x - v.z,
          z = SHOP.z + v.x;
        return new T.Vector3(x, v.y, z);
      };
      ringLocal
        .copy(shopToWorld(new T.Vector3(RING.x, RING.y - 0.025, RING.z)))
        .applyMatrix4(toLocal);
      doorLocal.copy(shopToWorld(DOOR)).applyMatrix4(toLocal);

      const R = 6;
      animateParts(0, 0, 0, (m, t) => void bodyPose(m, t), torso, R);
      animateParts(0, 0, 0, (m, t) => void headPose(m, t), head, R);
      for (const i of [0, 1])
        animateParts(0, 0, 0, earPose(i), () => earPart(i ? 1 : -1), R);
      for (const s of [-1, 1]) {
        animateParts(0, 0, 0, legPose, () => foreleg(s), R);
        animateParts(0, 0, 0, pawPose, () => forepaw(s), R);
      }
      animateParts(0, 0, 0, (m, t) => void tailPose(m, t), tail, R);
      for (const k of [0, 1, 2])
        animateParts(0, 0, 0, leadPose(k), leadPiece, R);

      const lines = [
        "Frank leans his whole weight into your hand.",
        "His tag says FRANK. On the back, in older letters: E. GLASS.",
        "He looks past you at the door, then back at you, tail going.",
      ];
      let pats = 0;
      hand = touch(
        0.42,
        0.27,
        0,
        0.13,
        1.25,
        () => "Pat the dog",
        (audio, notify) => {
          patAsked = true;
          audio?.toy?.("wind");
          notify?.(lines[pats % lines.length], 3200);
          if (pats++ === 0)
            worked.listen?.("egg", {
              id: "waiting-dog",
              name: "Frank",
              line: "Patted Frank, the wirehaired dachshund waiting outside Brass & Bell. He goes with Ann now; his tag still has Evelyn’s name on it.",
            });
        },
      );
    });
  });
}
