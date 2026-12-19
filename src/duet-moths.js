import { mm, sweep, coat, oval, bands } from "./assets/wildlife.js";
// Moths at the lamp by the newsstand. Late October on Hudson Street the
// last moths of the year are still about, and when the photocells switch
// the lanterns on at dusk three of them find the hollow post's lantern:
// looping round the glass, tapping at it, resting on it with their wings
// flat for a moment and going round again. From inside the lantern, at
// seven centimetres, they are the size of birds against the glass.
import * as T from "three";
import {
  add,
  line,
  plane,
  group,
  canvas,
  shapes,
  animateParts,
  pi,
} from "./render.js";
import { lampPower } from "./moment.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, hypot, atan2, exp } = Math;

// The lamp post with the hatch (street.js: lamp(1.11, -5.81)); its glass is
// an open frustum, narrow at the foot and wide at the top.
const post = { x: 1.11, z: -5.81 };
const glass = { y0: 3.873, y1: 4.489, r0: 0.178, r1: 0.278 };
const glassR = (y) =>
  glass.r0 +
  ((min(glass.y1, max(glass.y0, y)) - glass.y0) / (glass.y1 - glass.y0)) *
    (glass.r1 - glass.r0);
// The lanterns switch on in turn along the street (moment.js lanternPower).
const trigger = min(0.714, max(0, (4 - post.z) * 0.028));
const lit = () => {
  const u = (lampPower.value - trigger) / 0.227;
  return u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
};

function wingsAndBody() {
  if (shapes.duetMothBody) return;
  shapes.duetMothBody = new T.SphereGeometry(0.5, 8, 6);
  // A forewing over a hindwing, buff with two dark cross lines and a kidney
  // spot, drawn as a cutout so the outline is the wing's own.
  const paint = (mirror) => (c, w, h) => {
    c.clearRect(0, 0, w, h);
    if (mirror) {
      c.translate(w, 0);
      c.scale(-1, 1);
    }
    const wing = (path, fill) => {
      c.beginPath();
      path();
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    };
    // Hindwing, paler, tucked behind.
    wing(() => {
      c.moveTo(4, 70);
      c.bezierCurveTo(30, 118, 86, 124, 96, 100);
      c.bezierCurveTo(98, 86, 60, 70, 4, 60);
    }, "#cdbf9f");
    // Forewing, a long blade.
    wing(() => {
      c.moveTo(4, 58);
      c.bezierCurveTo(40, 18, 96, 6, 124, 12);
      c.bezierCurveTo(126, 40, 112, 76, 92, 86);
      c.bezierCurveTo(60, 86, 26, 74, 4, 68);
    }, "#b9a582");
    c.save();
    c.beginPath();
    c.moveTo(4, 58);
    c.bezierCurveTo(40, 18, 96, 6, 124, 12);
    c.bezierCurveTo(126, 40, 112, 76, 92, 86);
    c.bezierCurveTo(60, 86, 26, 74, 4, 68);
    c.closePath();
    c.clip();
    // Overlapping scales and branching veins stay inside the forewing.
    const speck = variation(574);
    for (let i = 0; i < 950; i++) {
      c.fillStyle = i % 3 ? "#6c463538" : "#fff0bd60";
      c.fillRect(speck() * 128, speck() * 90, 1.9, 1);
    }
    c.strokeStyle = "#78593982";
    c.lineWidth = 1.2;
    for (let i = 0; i < 7; i++) {
      c.beginPath();
      c.moveTo(4, 64);
      c.quadraticCurveTo(60, 37 + i * 5, 128 - i * 5, 10 + i * 14);
      c.stroke();
    }
    c.strokeStyle = "rgba(70,52,34,0.75)";
    c.lineWidth = 3;
    for (const x of [44, 86]) {
      c.beginPath();
      c.moveTo(x - 10, 14);
      c.quadraticCurveTo(x + 6, 50, x - 4, 92);
      c.stroke();
    }
    c.fillStyle = "rgba(80,58,38,0.8)";
    c.beginPath();
    c.ellipse(66, 46, 6, 9, 0.3, 0, pi * 2);
    c.fill();
    // Dusting along the leading edge.
    c.fillStyle = "rgba(230,218,190,0.5)";
    c.fillRect(0, 0, w, 22);
    c.restore();
  };
  canvas("duetMothWing", 128, 128, paint(false));
  canvas("duetMothWingM", 128, 128, paint(true));
}

// One moth, nose toward +z, feet toward -y; the wings hinge along the body.
const span = 0.014;
function body() {
  mm(() => {
    sweep(
      "lampMoth",
      [
        [0, 0, -8, 0],
        [0, 0, -6, 1.28],
        [0, 0, -3, 1.7],
        [0, 0, 3, 2.15],
        [0, 0, 5, 2.25],
        [0, 0, 7, 1.7],
        [0, 0.22, 9, 2.12],
        [0, 0, 11, 0],
      ],
      0xffffff,
      coat("mothCoat", ["#957752", "#5f4d38", "#947858", "#816745", "#5a432c"], undefined, true),
      12,
    );
    for (const s of [-1, 1]) {
      oval(s * 1.77, 0.37, 9.4, 1.65, 2.12, 2, 0x2c221a);
      sweep(
        "mothAnt" + s,
        [
          [s * 0.68, 1, 10, 0.18],
          [s * 1.78, 2.6, 12, 0.23],
          [s * 3, 3.26, 15, 0.17],
          [s * 4.5, 3.5, 17, 0],
        ],
        0x382b20,
      );
      for (let j = 0; j < 11; j++) {
        const t = j / 11;
        line(
          s * (1.39 + 2.6 * t),
          2.2 + 1.3 * t,
          11.8 + t * 4.6,
          s * (2.5 + 2 * t),
          2.2 + 1.4 * t,
          11.44 + t * 4.6,
          0.072,
          0xbfa26c,
        );
      }
      for (const j of [-1, 0, 1])
        sweep(
          "mothFoot" + s + j,
          [
            [s, -1, 4 + 1.4 * j, 0.27],
            [s * 2, -2, 4 + 3 * j, 0.2],
            [s * 4, -2.5, 3 + 4 * j, 0.13],
            [s * 4.4, -3, 3 + 5 * j, 0],
          ],
          0x654b30,
          "white",
          5,
          8,
        );
    }
  });
}
function wing(s) {
  // Lying flat in the x-z plane, from the hinge out to s*span, leading edge
  // forward. Planes show one face, so each wing is a top and an underside.
  const x = s * span * 0.5;
  if (s < 0) {
    plane(
      x,
      0.0003,
      -0.0008,
      span,
      span,
      0xffffff,
      "duetMothWing",
      pi,
      -pi / 2,
    );
    plane(x, 0.0001, -0.0008, span, span, 0xd9ccae, "duetMothWingM", 0, pi / 2);
  } else {
    plane(
      x,
      0.0003,
      -0.0008,
      span,
      span,
      0xffffff,
      "duetMothWingM",
      pi,
      -pi / 2,
    );
    plane(x, 0.0001, -0.0008, span, span, 0xd9ccae, "duetMothWing", 0, pi / 2);
  }
}

export function moths() {
  wingsAndBody();
  const r = variation(7701);
  const flock = [0, 1, 2].map((i) => ({
    i,
    phase: r() * pi * 2,
    speed: 2.2 + r() * 1.4,
    dir: i === 1 ? -1 : 1,
    pos: new T.Vector3(),
    heading: 0,
    pitch: 0,
    roll: 0,
    mode: "fly",
    until: 6 + r() * 10,
    rest: new T.Vector3(),
    restYaw: 0,
    come: -1,
    last: -1,
    theta: r() * pi * 2,
    flap: 0,
  }));
  const B = new T.Matrix4(),
    E = new T.Euler(),
    tmp = new T.Matrix4(),
    scale = new T.Vector3(1e-4, 1e-4, 1e-4);

  function think(m, time) {
    if (time === m.last) return;
    const dt = m.last < 0 ? 0 : min(0.1, max(0, time - m.last));
    m.last = time;
    const on = lit();
    if (on < 0.5) {
      m.come = -1;
      m.hidden = true;
      return;
    }
    // They arrive a few seconds after the lantern comes on, each from the
    // dark of the trees and each in its own time.
    if (m.come < 0) m.come = time + 2 + m.i * 2.6;
    const late = time - m.come;
    if (late < 0) {
      m.hidden = true;
      return;
    }
    m.hidden = false;
    const far = exp(-late / 1.6);

    if (m.mode === "rest") {
      m.pos.copy(m.rest);
      if (time > m.until) {
        m.mode = "fly";
        m.until = time + 4 + 6 * r();
      }
    } else {
      // Round and round the glass, never quite steady: the loop wobbles in
      // and out and up and down, and now and then the moth dives at the
      // glass and bounces off it.
      const t = time + m.phase;
      m.theta += m.dir * dt * m.speed * (0.8 + 0.35 * sin(t * 1.7));
      const y = 4.2 + 0.2 * sin(t * 0.9) + 0.07 * sin(t * 3.1 + m.i);
      const dive = max(0, sin(t * 0.9 + m.i * 2)) ** 4;
      const wide = 0.07 + 0.06 * sin(t * 1.3 + m.i) + 0.03 * sin(t * 4.7);
      const rad = glassR(y) + 0.012 + (wide + 2.2 * far) * (1 - dive);
      const p = new T.Vector3(
        post.x + rad * sin(m.theta),
        y + 0.6 * far,
        post.z + rad * cos(m.theta),
      );
      const v = p.clone().sub(m.pos);
      if (dt > 0 && v.lengthSq() > 1e-10) {
        m.heading = atan2(v.x, v.z);
        m.pitch = -atan2(v.y, hypot(v.x, v.z)) * 0.6;
      }
      m.roll = -0.35 * m.dir;
      m.pos.copy(p);
      // Settle on the glass for a few seconds, head up, wings flat to it.
      if (time > m.until && dive > 0.5) {
        m.mode = "rest";
        m.until = time + 3 + 5 * r();
        const ry = y;
        m.rest.set(
          post.x + (glassR(ry) + 0.003) * sin(m.theta),
          ry,
          post.z + (glassR(ry) + 0.003) * cos(m.theta),
        );
        m.restYaw = m.theta;
      }
    }
    if (m.mode === "rest") {
      // Belly to the glass, nose up; the glass leans out a little at the top.
      const lean = atan2(glass.r1 - glass.r0, glass.y1 - glass.y0),
        o = new T.Vector3(sin(m.restYaw), 0, cos(m.restYaw)),
        up = new T.Vector3(0, 1, 0);
      const nose = up
          .clone()
          .multiplyScalar(cos(lean))
          .addScaledVector(o, sin(lean)),
        back = o
          .clone()
          .multiplyScalar(cos(lean))
          .addScaledVector(up, -sin(lean)),
        side = back.clone().cross(nose);
      B.makeBasis(side, back, nose).setPosition(
        m.pos.x - post.x,
        m.pos.y,
        m.pos.z - post.z,
      );
      m.flap = 0.05;
    } else {
      B.makeRotationFromEuler(
        E.set(m.pitch, m.heading, m.roll, "YXZ"),
      ).setPosition(m.pos.x - post.x, m.pos.y, m.pos.z - post.z);
      m.flap = 0.9 * sin(time * 47 + m.phase * 9);
    }
    m.B = B.clone();
  }

  const R = 24;
  // Built at the post, so the rigs wake when someone comes near the lamp.
  group(post.x, 0, post.z, 0, () => {
    for (const m of flock) {
      const pose = (part) => (mat, time) => {
        think(m, time);
        if (m.hidden || !m.B) return (mat.makeScale(1e-4, 1e-4, 1e-4), false);
        mat.copy(m.B);
        if (part) mat.multiply(tmp.makeRotationZ(part * m.flap));
        return false;
      };
      animateParts(0, 0, 0, pose(0), body, R);
      animateParts(0, 0, 0, pose(1), () => wing(-1), R);
      animateParts(0, 0, 0, pose(-1), () => wing(1), R);
    }
  });
}
