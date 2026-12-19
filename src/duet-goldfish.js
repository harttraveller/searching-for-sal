import {eased} from './edges.js';
import { mm, sweep, sectioned, coat, oval, vane } from "./assets/wildlife.js";
// Moon, the goldfish in the window at Side B Records. Theo keeps her in a
// round bowl on a shipping box against the glass, in the middle pane of
// the north window, where the morning sun finds her. She is named after
// the third of the eight paper fish Nell sent down for The Pelham Bay
// Hour: the lady with very good teeth who swallowed a small piece of the
// moon. Nell lettered the card. Moon circles, idles, rises now and then
// to nibble at the surface, and when somebody stops at the window she
// comes up to the glass and looks at them for as long as they stay.
import * as T from "three";
import {
  add,
  ball,
  pole,
  ring,
  line,
  plane,
  group,
  canvas,
  shapes,
  section,
  animateParts,
  eye,
  pi,
} from "./render.js";
import { hand } from "./handwriting.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, hypot, atan2, exp, sqrt, PI } = Math;

// Side B is shop 0 on the left (west) side: frame group(-4, 0, 12, pi/2),
// so world = (-4 + z, y, 12 - x). The right bay runs 0.875..4.5 with
// mullions at 2.083 and 3.292; its inside sill is at 0.603.
const bowl = { x: 2.69, top: 0.63, z: -0.3 };
const R = 0.1, // inside radius of the bowl
  C = 0.09, // its centre above the box top
  surface = 0.145;
const room = (y) => sqrt(max(0, R * R - (y - C) * (y - C))) - 0.026;

function card() {
  canvas("duetMoonCard", 300, 200, (c, w, h) => {
    c.fillStyle = "#f4ecd6";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(120,96,60,0.35)";
    c.lineWidth = 3;
    c.strokeRect(5, 5, w - 10, h - 10);
    c.fillStyle = "#1f3b63";
    c.textAlign = "center";
    c.font = hand("nell pelham bay", 70, "felt");
    c.fillText("MOON", w / 2, 78);
    // A small crescent beside the name.
    c.beginPath();
    c.arc(252, 50, 18, 0, pi * 2);
    c.fillStyle = "#e2a63a";
    c.fill();
    c.beginPath();
    c.arc(260, 44, 16, 0, pi * 2);
    c.fillStyle = "#f4ecd6";
    c.fill();
    c.fillStyle = "#1f3b63";
    c.font = hand("nell pelham bay", 26, "felt");
    c.fillText("swallowed a small piece of it", w / 2, 122);
    c.fillText("please tap gently", w / 2, 156);
    c.font = hand("nell pelham bay", 24, "felt");
    c.textAlign = "right";
    c.fillText("— N.", w - 24, 188);
  });
}

// Moon herself, nose toward +z, built round the middle of her body.
// A fin is a flexible web supported on fine rays. The distal margin
// splits on the midline of the caudal fan.
function fin(key, points, split = false) {
  if (!shapes[key]) {
    const g = (shapes[key] = new T.PlaneGeometry(1, 1, 32, 8));
    const { position: p, uv } = g.attributes;
    for (let i = 0; i < p.count; i++) {
      const v = uv.getY(i),
        u = uv.getX(i) * 2 - 1;
      const edge = split ? 1 - 0.39 * Math.exp(-9 * u * u) : 1 - 0.22 * u * u;
      const [length, span, rise] = points;
      p.setXYZ(
        i,
        v * (0.6 * sin(u * 14) + 1.2 * sin(u * 4 + v)),
        rise * v + (1 + span * v) * u * edge,
        -v * length * edge * (1 - 0.16 * u),
      );
    }
    g.computeVertexNormals();
    canvas(key, 192, 224, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#ffc47c91");
      grad.addColorStop(0.6, "#ff983db9");
      grad.addColorStop(1, "#de6427e3");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      for (let j = 0; j <= 16; j++) {
        ctx.fillStyle = j % 2 ? "#ffe7b5a8" : "#ec6c2199";
        ctx.fillRect(12 * j, 0, 2, h);
      }
    });
  }
  add(key, 0, 0, 0, 1, 1, 1, 0xffffff, key, 0, 0, 0, "scar");
}
function body() {
  mm(() => {
    const scales = coat("moonScales", ["#df5816", "#f07c20", "#ff9c34", "#f9b556", "#fff1c0"], (c, w, h) => {
      for (let j = 0; j < 16; j++)
        for (let i = 0; i <= 30; i++) {
          c.strokeStyle = "#ffedd28a";
          c.lineWidth = 2;
          c.beginPath();
          c.arc((i + (j % 2) * 0.5) * 17, j * 28, 13, 0, pi);
          c.stroke();
        }
    });
    sectioned(
      "moonBody",
      [
        [-10, 0, 0, 3],
        [-9, 3.8, 7, 4],
        [-7, 6, 11, 4],
        [-4, 7.6, 15, 3],
        [-2, 8.2, 18, 2],
        [0, 8.4, 20, 1],
        [2, 8.3, 19, 1.5],
        [5, 7, 15, 2],
        [8, 5, 11, 1],
        [10, 3, 6, 0],
        [11, 0, 0, 0],
      ],
      0xffffff,
      scales,
      32,
    );
    for (const s of [-1, 1]) {
      group(s * 5.65, 2.6, 14.8, s * 0.84, () => {
        oval(0, 0, 0, 4.7, 4.9, 1.93, 0xffde90);
        oval(0, 0, 0.66, 3.3, 3.5, 1.31, 0x231307);
        oval(-0.64, 0.8, 1.24, 0.88, 0.88, 0.45, 0xfffce7);
      });
      sweep(
        "gill" + s,
        [
          [s * 3.2, 7.2, 9, 0.08],
          [s * 6.85, 3, 9.9, 0.27],
          [s * 7.4, -1, 8.7, 0.31],
          [s * 5, -6, 10, 0],
        ],
        0xcb5f1c,
      );
      group(7 * s, -3, 7, -0.63 * s, () => fin("moonPectoral", [10, 3, -3]));
      group(3 * s, -7, -2, -s * 0.28, () => fin("moonPelvic", [9, 2, -4]));
    }
    group(0, 7, 5, 0, () => fin("moonDorsal", [14, 6, 4]));
    oval(0, -0.84, 20.6, 4.4, 2.6, 2.6, 0xde672e);
    oval(0, -0.65, 21.8, 2.6, 0.7, 0.4, 0x8d3325);
  });
}
function tail() {
  mm(() => {
    for (const s of [-1, 1]) group(0, 0, -14, -s * 0.31, () => fin("moonVeil", [26, 13, 1], true));
  });
}
function crate() {
  for (const s of [-1, 1])
    for (const d of [-1, 1]) eased(0.151 * s, 0.306, 0.136 * d, 0.03, 0.612, 0.03, 0x89582f, 0, 0, 0, "lit", "wood");
  for (let j = 0; j < 9; j++)
    for (const s of [-1, 1]) {
      const y = 0.0345 + j * 0.0686,
        wood = [0xb88958, 0xb4824b, 0xc3925d][j % 3];
      eased(0, y, s * 0.158, 0.36, 0.065, 0.014, wood, 0, 0, 0, "lit", "wood");
      eased(s * 0.173, y, 0, 0.014, 0.065, 0.301, wood, 0, 0, 0, "lit", "wood");
      for (const d of [-1, 1]) {
        add("round", d * 0.15, y, s * 0.165, 0.006, 0.002, 0.006, 0x604535, "white", pi / 2);
        add("box", d * 0.15, y, s * 0.166, 0.003, 0.0007, 0.0005, 0x2e2017, "white", 0, 0, j * 0.77);
        add("pebble", s * 0.18, y, d * 0.135, 0.0016, 0.005, 0.005, 0x735641);
      }
    }
  for (let j = -2; j <= 2; j++)
    eased(0, bowl.top - 0.006, j * 0.0685, 0.372, 0.012, 0.0678, 0xa47646, 0, 0, 0, "lit", "wood");
}
function castle() {
  mm(() => {
    const rose = 0xdc9fa9;
    // Wall courses stop either side of a clear passage through the gate.
    for (let j = 0; j < 6; j++) {
      const opening = [6, 6, 6, 5, 3, 0][j];
      for (const s of [-1, 1]) {
        eased((s * (18 + opening)) / 2, 2 + 4 * j, 0, 18 - opening, 3.95, 24, j % 2 ? rose : 0xc98d99);
        group(18 * s, 0, 0, 0, () => {
          if (!j)
            sectioned(
              "moonTower",
              [
                [0, 0],
                [0, 9],
                [4, 9],
                [6, 7],
                [39, 7],
                [41, 8.2],
                [44, 8.2],
                [44, 6],
                [41, 6],
                [41, 0],
              ],
              rose,
            );
          ring(0, 7 + 6 * j, 0, 7, 0.23, 0xba7784, pi / 2);
        });
      }
    }
    for (const s of [-1, 1]) {
      for (let j = 0; j < 7; j++) {
        const a = (2 * pi * j) / 7;
        eased(18 * s + 7 * sin(a), 46, 7 * cos(a), 3.6, 5, 2.45, rose, a);
      }
      for (let j = -1; j <= 1; j++) eased(j * 9, 26, s * 10, 4, 5, 4, rose);
    }
  });
}
function weed() {
  mm(() => {
    for (let k = 0; k < 3; k++)
      group(0, 0, 0, k * 2.1, () => {
        const h = 69 + k * 15;
        const stem = (t) => [8 * t + 2 * sin(7 * t), h * t, 4 * sin(4 * t)];
        sweep(
          "pondStem" + k,
          Array.from({ length: 9 }, (_, i) => [...stem(i / 8), 1.23 - i * 0.13]),
          0x3f7d3a,
        );
        for (let j = 0; j < 9; j++)
          group(...stem((j + 1) / 10), j * 2.4, () => {
            for (const s of [-1, 1]) vane(0, 3, s * 5, 4, 1, 14, j % 2 ? 0x69a743 : 0x468c39, -s * 0.55);
          });
      });
  });
}

export function goldfish() {
  card();
  const r = variation(4410);
  const fish = {
    pos: new T.Vector3(0.04, 0.09, 0),
    yaw: 0,
    pitch: 0,
    mode: "roam",
    until: 0,
    theta: 0.4,
    dir: 1,
    flip: 12 + r() * 10,
    nibble: 18 + r() * 12,
    last: -1,
    wag: 0,
    swim: 0,
    body: new T.Matrix4(),
  };
  const E = new T.Euler(),
    Q = new T.Quaternion(),
    one = new T.Vector3(1, 1, 1),
    seen = new T.Vector3(),
    target = new T.Vector3(),
    step = new T.Vector3(),
    tmp = new T.Matrix4(),
    hinge = new T.Matrix4().makeTranslation(0, 0, -0.014),
    unhinge = new T.Matrix4().makeTranslation(0, 0, 0.014);
  const turn = (from, to, k) => {
    let d = to - from;
    while (d > PI) d -= 2 * PI;
    while (d < -PI) d += 2 * PI;
    return from + d * k;
  };

  function think(time) {
    if (time === fish.last) return;
    const dt = fish.last < 0 ? 0 : min(0.1, max(0, time - fish.last));
    fish.last = time;
    // Where the visitor's eye is, in the bowl's own frame.
    eye.getWorldPosition(seen);
    const ex = 12 - seen.z - bowl.x,
      ey = seen.y - bowl.top,
      ez = seen.x + 4 - bowl.z;
    const near = hypot(ex, ey - C, ez) < 1.7;
    let speed = 0.07,
      faceEye = false,
      wantPitch = 0;

    if (fish.mode === "dart") {
      fish.theta += fish.dir * dt * 7.5;
      target.set(0.056 * sin(fish.theta), 0.092 + 0.012 * sin(time * 9), 0.056 * cos(fish.theta));
      speed = 0.45;
      if (time > fish.until) {
        fish.mode = "sulk";
        fish.until = time + 2.2;
      }
    } else if (fish.mode === "sulk") {
      // Low at the back, among the weed, gathering herself.
      target.set(0.02, 0.05, -0.045);
      speed = 0.12;
      if (time > fish.until) fish.mode = "roam";
    } else if (near) {
      // Up to the glass on the visitor's side, eye to eye as near as the
      // bowl allows, hanging there with small fin strokes.
      const h = hypot(ex, ez) || 1;
      const y = min(0.122, max(0.055, C + ((ey - C) / hypot(ex, ey - C, ez)) * 0.05));
      const rr = room(y);
      target.set((ex / h) * rr, y + 0.002 * sin(time * 1.9), (ez / h) * rr);
      speed = 0.09;
      faceEye = true;
      wantPitch = -max(-0.35, min(0.35, atan2(ey - fish.pos.y, h))) * 0.6;
    } else {
      // Round and round, at her own pace, sometimes the other way, and now
      // and then up to the top for whatever floats there.
      if (time > fish.flip) {
        fish.dir = -fish.dir;
        fish.flip = time + 14 + r() * 16;
      }
      if (fish.mode === "nibble" && time > fish.until) {
        fish.mode = "roam";
        fish.nibble = time + 20 + r() * 20;
      }
      if (fish.mode === "roam" && time > fish.nibble) {
        fish.mode = "nibble";
        fish.until = time + 3;
      }
      fish.theta += fish.dir * dt * (0.7 + 0.45 * sin(time * 0.37));
      if (fish.mode === "nibble") {
        target.set(0.03 * sin(fish.theta), surface - 0.012, 0.03 * cos(fish.theta));
        wantPitch = -0.55;
      } else {
        const y = 0.09 + 0.022 * sin(time * 0.23),
          rr = min(room(y), 0.046 + 0.01 * sin(time * 0.31));
        target.set(rr * sin(fish.theta), y, rr * cos(fish.theta));
      }
    }

    // Glide toward the target, no faster than she likes.
    step.subVectors(target, fish.pos);
    const want = step.length(),
      most = speed * dt;
    if (want > most) step.multiplyScalar(most / want);
    else step.multiplyScalar(1 - exp(-dt * 3));
    fish.pos.add(step);
    // Keep her inside the glass.
    fish.pos.y = min(surface - 0.01, max(0.032, fish.pos.y));
    const lim = room(fish.pos.y),
      rad = hypot(fish.pos.x, fish.pos.z);
    if (rad > lim) fish.pos.set((fish.pos.x * lim) / rad, fish.pos.y, (fish.pos.z * lim) / rad);

    const moving = dt > 0 ? step.length() / dt : 0;
    let wantYaw = fish.yaw;
    if (faceEye) wantYaw = atan2(ex - fish.pos.x, ez - fish.pos.z);
    else if (moving > 0.004) wantYaw = atan2(step.x, step.z);
    const k = 1 - exp(-dt * (fish.mode === "dart" ? 14 : 3.5));
    fish.yaw = turn(fish.yaw, wantYaw, k);
    fish.pitch += (wantPitch - fish.pitch) * k;

    // The tail beats harder the faster she goes.
    const rate = fish.mode === "dart" ? 13 : faceEye ? 5 : 7;
    fish.swim += dt * rate;
    const amp = fish.mode === "dart" ? 0.55 : faceEye ? 0.12 : 0.22 + min(0.2, moving * 3);
    fish.wag = amp * sin(fish.swim);

    E.set(fish.pitch, fish.yaw + 0.05 * sin(fish.swim + 1.2), 0, "YXZ");
    fish.body.compose(fish.pos, Q.setFromEuler(E), one);
  }

  const wake = 16;
  group(-4, 0, 12, pi / 2, () =>
    section(-1, true, "shop", () =>
      group(bowl.x, 0, bowl.z, 0, () => {
        crate();
        group(0, bowl.top, 0, 0, () => {
          // Gravel, a castle and a sprig of weed on the floor of the bowl.
          for (let j = 0; j < 46; j++) {
            const a = j * 2.3999,
              d = 0.05 * sqrt((j + 0.5) / 46),
              s = 0.006 + 0.004 * r();
            add(
              "pebble",
              d * cos(a),
              0.006 + 0.003 * r(),
              d * sin(a),
              s,
              s * 0.7,
              s,
              [0x2d4f7a, 0xd9d2c3, 0x8c5a3c, 0x3f7a5b, 0xe2b04a][j % 5],
            );
          }
          group(-0.03, 0.01, -0.03, 0.5, castle);
          animateParts(
            0.034,
            0.012,
            -0.018,
            (m, time) => {
              m.makeRotationZ(0.1 * sin(time * 0.8));
              m.multiply(tmp.makeRotationX(0.07 * sin(time * 0.57 + 1)));
              return false;
            },
            weed,
            wake,
          );
          animateParts(
            0,
            0,
            0,
            (m, time) => {
              think(time);
              m.copy(fish.body);
              return false;
            },
            body,
            wake,
          );
          animateParts(
            0,
            0,
            0,
            (m, time) => {
              think(time);
              m.copy(fish.body).multiply(hinge).multiply(tmp.makeRotationY(fish.wag)).multiply(unhinge);
              return false;
            },
            tail,
            wake,
          );
          // The glass: a flat foot, the round bowl, the rolled lip and
          // the water's skin.
          pole(0, 0.003, 0, 0.05, 0.006, 0xd5e6df, "white", "bottleglass");
          if (!shapes.moonGlass) {
            const profile = [];
            for (let i = 0; i <= 28; i++) {
              const y = 0.006 + (0.161 * i) / 28;
              profile.push(new T.Vector2(sqrt(R * R - (y - C) ** 2), y));
            }
            shapes.moonGlass = new T.LatheGeometry(profile, 64);
          }
          add("moonGlass", 0, 0, 0, 1, 1, 1, 0xcfe3dc, "white", 0, 0, 0, "bottleglass");
          ring(0, C + 0.077, 0, 0.064, 0.0032, 0xdcece6, pi / 2, 0, "bottleglass");
          pole(0, surface, 0, sqrt(R * R - (surface - C) ** 2) - 0.002, 0.0015, 0x9cc7bf, "white", "bottleglass");
          // Nell's card, propped against the bowl and facing the street.
          plane(-0.088, 0.03, 0.118, 0.078, 0.052, 0xffffff, "duetMoonCard", 0, -0.32, 0.06, "label");
          plane(-0.088, 0.03, 0.1175, 0.078, 0.052, 0xe8dfc8, "white", pi, 0.32, -0.06);
        });
      }),
    ),
  );

  // Tap the window pane in front of her.
  let found = false;
  touch(
    -4 + 0.055,
    bowl.top + C,
    12 - bowl.x,
    0.11,
    0.9,
    () => "Tap the glass",
    (audio) => {
      audio?.toy?.(
        "marble",
        [
          [93, 0.5],
          [93, 1],
        ],
        0.09,
      );
      fish.mode = "dart";
      fish.dir = fish.pos.x >= 0 ? 1 : -1;
      fish.theta = atan2(fish.pos.x, fish.pos.z);
      fish.until = (fish.last > 0 ? fish.last : 0) + 1.4;
      if (!found) {
        found = true;
        worked.listen?.("egg", {
          id: "goldfish",
          name: "A small piece of the moon",
          line: "Theo named the shop's goldfish after the third of Nell's paper fish, the lady who swallowed a small piece of the moon. She comes to the glass for anyone who stops.",
        });
      }
    },
  );
}
