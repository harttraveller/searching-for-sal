import {variation} from './street-trees.js';
import {loft} from './assets/profiles.js';
import { mm, sectioned, sweep, coat, oval, clothFold, vane, bloom } from "./assets/wildlife.js";
// A pie pulley across the yards behind 46. Fern Dalton keeps the fourth
// floor of 46, and the back sash on her landing (yards.js back(): the sash
// over the yard door, x 3.697 in 46's yard frame, centred y 11.989) looks
// straight across the gardens at the house behind, four storeys, with an
// iron fire escape on every floor (yards.js facing(2)). On the top one, at
// the same height as Fern's landing, lives Miss Alma, who has crossed the
// children of P.S. 3 at Hudson and Grove for longer than Fern can remember
// (docs/people/fern.md). Miss Alma came up between the two dismissals to see
// the seedlings, and afterwards it turned out the two of them could wave to
// each other across the yards.
//
// So there is a pulley line, the old New York way: a loop of cotton cord on
// two iron wheels, one on a bracket bolted into the brick beside Fern's
// landing window, the other on a post clamped to the top rail of Miss
// Alma's fire escape. On it hangs a small wicker basket. This afternoon it
// holds a china cup heaped with sugar, and a card in Fern's hand.
//
// Tug the line from the landing (F, at the window) and the cord runs: the
// wheels squeak round, the basket goes off across the yards, swinging back
// on its hook as it starts and forward as it stops. Over there it waits;
// it dips twice as somebody takes something out and puts something in; and
// it comes home with a slice of apple pie on a plate under a red checked
// napkin, and a note on spelling-pad paper. Look across afterwards and the
// pie cooling on Miss Alma's fire escape has a slice gone. Send the plate
// back and the basket brings home Fern's cup, rinsed, with a marigold in
// it. Fill the cup and it all starts again.
//
// Coordinates are in 46's yard frame (agents/claude/lore/yards-plan.md):
// group(-4, 0, 2, pi / 2), so local (x, y, z) is world (-4 + z, y, 2 - x).
// The rear wall's yard face is at z -11.08. Fern's sash: opening x 3.224 to
// 4.17, its stone sill x 3.117 to 4.278, y 11.0 to 11.135, out to z
// -11.24. The house behind: facing(2) is group(2.002, 0, -18.761); its top
// fire escape (k 3, y 10.611) has its deck top at 9.7475 from z -18.729 to
// -17.447, its front top rail at y 10.655 (top 10.683), z -17.466, running x
// 1.07 to 4.77, and the ladder to the roof at x 4.06 to 4.57. Miss Alma's
// window is the one at x 3.899.
import * as T from "three";
import {
  add,
  line,
  ring,
  plane,
  group,
  canvas,
  animateParts,
  shapes,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { write } from "./handwriting.js";
import { swing } from "./washline.js";

const { sin, cos, min, max, atan2, hypot } = Math;

// The two wheels (centres) and their radius.
const wheelR = 0.045;
const NEAR = new T.Vector3(2.98, 11.45, -11.23),
  FAR = new T.Vector3(3.4, 11.21, -17.42);
// The basket rides the lower strand; the upper one runs back above it.
const A = NEAR.clone().setY(NEAR.y - wheelR),
  B = FAR.clone().setY(FAR.y - wheelR),
  A2 = NEAR.clone().setY(NEAR.y + wheelR),
  B2 = FAR.clone().setY(FAR.y + wheelR);
const sagLow = 0.28,
  sagHigh = 0.12;
const yawL = atan2(B.x - A.x, B.z - A.z);
// Horizontal across the line (the basket tips about it), and along it.
const across = new T.Vector3(cos(yawL), 0, -sin(yawL)),
  along = new T.Vector3(sin(yawL), 0, cos(yawL));
const span = hypot(B.x - A.x, B.y - A.y, B.z - A.z);
// Where the basket rests at each end, as a fraction of the way across.
const tNear = 0.07,
  tFar = 0.93;
function onCord(t, out = new T.Vector3(), a = A, b = B, sag = sagLow) {
  return out.set(
    a.x + (b.x - a.x) * t,
    a.y + (b.y - a.y) * t - sag * 4 * t * (1 - t),
    a.z + (b.z - a.z) * t,
  );
}
const HOME = onCord(tNear);

// Seconds of each part of a trip.
const TUG = 0.6,
  OUT = 7,
  WAIT = 5,
  BACK = 7,
  SETTLE = 3,
  SWAP = 2.0;

const cotton = 0xe4dcc6,
  iron = 0x2f2d2a,
  wicker = 0xb7894f,
  china = 0xf3efe6,
  blue = 0x3b5c9e,
  crust = 0xc4832f,
  pastry = 0xd8a95a,
  apple = 0xe7c26c;

// ---- Paint -----------------------------------------------------------------
function paint() {
  // Woven willow round the basket: stakes every few centimetres, rows of
  // weavers in and out, a darker rod at the top for the rim.
  canvas("duetPieWicker", 512, 96, (c, w, h) => {
    c.fillStyle = "#8a6337";
    c.fillRect(0, 0, w, h);
    const rows = 7,
      stakes = 28,
      rh = h / rows,
      sw = w / stakes;
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < stakes; i++) {
        const over = (i + j) % 2 === 0;
        const g = c.createLinearGradient(0, j * rh, 0, (j + 1) * rh);
        g.addColorStop(0, over ? "#d7ae72" : "#a47a45");
        g.addColorStop(0.5, over ? "#e6c38b" : "#b78c55");
        g.addColorStop(1, over ? "#b98d53" : "#8c6539");
        c.fillStyle = g;
        c.fillRect(i * sw + 1, j * rh + 1, sw - 2, rh - 2);
      }
    c.fillStyle = "rgba(60,38,18,0.55)";
    for (let i = 0; i < stakes; i++) c.fillRect(i * sw - 1, 0, 2, h);
  });
  // Red and white gingham: two sets of stripes laid over each other.
  canvas("duetPieGingham", 128, 128, (c, w, h) => {
    c.fillStyle = "#f4efe6";
    c.fillRect(0, 0, w, h);
    const n = 8,
      s = w / n;
    c.fillStyle = "rgba(196,34,38,0.55)";
    for (let i = 0; i < n; i += 2) {
      c.fillRect(i * s, 0, s, h);
      c.fillRect(0, i * s, w, s);
    }
    c.fillStyle = "rgba(255,255,255,0.12)";
    for (let i = 0; i < w; i += 3) c.fillRect(i, 0, 1, h);
  });
  // Faint ruling on the reverse keeps ink from reading backwards when
  // the basket is seen from across the line.
  canvas("duetPieReverse", 96, 64, (c, w, h) => {
    c.fillStyle = "#e9dec6";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#9d94814a";
    for (let y = 11; y < h; y += 10) c.fillRect(0, y, w, 0.8);
  });
  // Fern's card: a plain index card with a small plantain leaf drawn in
  // the corner, the way she signs everything.
  canvas("duetPieFernNote", 320, 220, (c, w, h) => {
    c.fillStyle = "#f2ead6";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(170,60,60,0.5)";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, 44);
    c.lineTo(w, 44);
    c.stroke();
    c.strokeStyle = "rgba(90,120,170,0.35)";
    c.lineWidth = 1.2;
    for (let y = 78; y < h; y += 34) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    // The leaf: ribs running from the stalk to the tip.
    c.save();
    c.translate(w - 50, h - 40);
    c.rotate(-0.6);
    c.strokeStyle = "#4d6b3a";
    c.lineWidth = 1.6;
    c.beginPath();
    c.ellipse(0, -22, 13, 24, 0, 0, 2 * pi);
    c.stroke();
    for (const k of [-6, 0, 6]) {
      c.beginPath();
      c.moveTo(0, 6);
      c.quadraticCurveTo(k, -18, k * 0.4, -44);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(0, 2);
    c.lineTo(0, 18);
    c.stroke();
    c.restore();
    c.fillStyle = "#253552";
    write(c, "Alma —", 16, 34, { who: "fern", px: 26, color: "#253552" });
    write(
      c,
      "One cup, level, as promised.|For the apples.|The plantain says hello.  — Fern",
      16,
      72,
      {
        who: "fern",
        px: 22,
        width: w - 70,
        leading: 34,
        color: "#253552",
      },
    );
  });
  // Miss Alma's thank-you, on a leaf of a P.S. 3 spelling pad.
  canvas("duetPieAlmaNote", 320, 240, (c, w, h) => {
    c.fillStyle = "#f6f3e8";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(80,120,190,0.45)";
    c.lineWidth = 1.5;
    for (let y = 40; y < h; y += 32) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    c.strokeStyle = "rgba(200,60,70,0.6)";
    c.beginPath();
    c.moveTo(36, 0);
    c.lineTo(36, h);
    c.stroke();
    // Torn off at the top.
    c.fillStyle = "#cfc7b2";
    for (let x = 0; x < w; x += 8) c.fillRect(x, 0, 5, 3 + ((x * 7) % 5));
    write(
      c,
      "Thank you kindly, Fern!|Last of the Macouns.|Plate back when you can.|— Alma",
      44,
      34,
      {
        who: "miss alma",
        px: 23,
        width: w - 52,
        leading: 32,
        color: "#1f2a4a",
      },
    );
  });
  // A card taped inside the landing window, for anyone else on the stairs.
  canvas("duetPieWindowCard", 256, 170, (c, w, h) => {
    c.fillStyle = "#efe6cf";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(220,205,160,0.9)";
    c.fillRect(w / 2 - 34, 0, 68, 18);
    write(c, "BASKET|to Miss Alma's|one tug — gently!", 16, 56, {
      who: "fern",
      px: 26,
      width: w - 30,
      leading: 36,
      color: "#2a3a2c",
    });
  });
}

// A wedge of pie: a sector of 45 degrees, apex at the origin, pointing
// along +x, from y 0 to 1 (scaled in place by add()).
function wedgeShape() {
  if (shapes.duetPieWedge) return;
  const s = new T.Shape();
  s.moveTo(0, 0);
  s.absarc(0, 0, 1, -pi / 8, pi / 8, false);
  s.lineTo(0, 0);
  const g = new T.ExtrudeGeometry(s, {
    depth: 1,
    bevelEnabled: false,
    curveSegments: 6,
  });
  g.rotateX(-pi / 2);
  g.computeVertexNormals();
  shapes.duetPieWedge = g;
}
// One slice, apex at (x, y, z), turned 'yaw' about y, radius R.
function slice(x, y, z, yaw, R) {
  wedgeShape();
  const baked = coat(
    "pieDough",
    ["#f0ba6e", "#e89d4c", "#d4873d", "#a36024"],
    (c, w, h) => {
      for (let j = 0; j < 1200; j++) {
        c.fillStyle = j % 2 ? "#ffe2a24c" : "#6834083c";
        c.beginPath();
        c.ellipse((17 * j) % w, (j * 13.1) % h, 2 + 2 * sin(j), 1.5 + cos(j), j, 0, 2 * pi);
        c.fill();
      }
    },
    true,
  );
  const filling = coat(
    "pieApples",
    ["#d7933b", "#a85c1c", "#f1ae4b", "#c27626"],
    (c, w, h) => {
      for (let i = 0; i < 55; i++) {
        c.fillStyle = i % 3 ? "#f1c05d" : "#cc8e35";
        c.beginPath();
        c.ellipse((i * 117) % w, (i * 121) % h, 78, 21, 0.29 * sin(i), 0, 2 * pi);
        c.fill();
      }
    },
    true,
  );
  group(x, y, z, yaw, () => {
    add("duetPieWedge", 0, 0, 0, R, 0.005, R, pastry);
    add("duetPieWedge", 0, 0.005, 0, R * 0.971, 0.023, R * 0.971, 0xffffff, filling);
    for (const s of [-1, 1])
      group(0, 0, 0, (s * pi) / 8, () => {
        for (let j = 0; j < 8; j++) {
          const f = (j + 0.5) / 9;
          shapes.pieApple ??= new T.SphereGeometry(0.5, 9, 5);
          add(
            "pieApple",
            R * f,
            0.016 + 0.004 * sin(j * 3.2 + yaw),
            -s * 0.001,
            R * 0.183,
            0.009,
            0.004,
            j % 2 ? 0xe4a546 : 0xf7c16a,
            "white",
            0,
            0,
            0.19 * cos(j + yaw),
          );
        }
      });
    add("duetPieWedge", 0, 0.028, 0, R * 1.015, 0.007, R * 1.015, 0xffffff, baked);
    const ridge = Array.from({ length: 33 }, (_, i) => {
      const a = (pi * (i - 16)) / 128,
        r = R * (1 + 0.025 * sin(i * 1.28));
      return [r * cos(a), 0.031 + 0.002 * cos(i * 1.28), r * sin(a), 0.006 + 0.0007 * cos(i * 1.28)];
    });
    sweep("pieEdge" + R, ridge, 0xffffff, baked, 10, 40);
    for (let j = -1; j <= 1; j++)
      oval(R * (0.52 + 0.08 * (j % 2)), 0.0351, j * R * 0.098, R * 0.245, 0.0011, 0.0039, 0x915520, 0, -0.14 * j);
  });
}

// ---- The state of the line ---------------------------------------------------
// cargo: what is in the basket at the near end: 'sugar' (the first time),
// 'pie', then 'cup'. A trip turns sugar into pie and plate into cup.
const state = {
  cargo: "sugar",
  running: false,
  start: null,
  trip: 1,
  cut: false,
  sent: 0,
  skip: 0,
};
const sim = { time: null, phi: 0, dphi: 0, t: tNear, y: 0, psi: 0 };
const smooth = (u) => u * u * u * (u * (u * 6 - 15) + 10);
const accel5 = (u) => 60 * u - 180 * u * u + 120 * u * u * u;
const bump = (x, d) => (x > 0 && x < d ? sin((pi * x) / d) : 0);

function begin() {
  if (state.running) return false;
  if (state.cargo === "cup") state.cargo = "sugar";
  state.trip = state.cargo === "sugar" ? 1 : 2;
  if (state.trip === 2) state.cargo = "plate";
  state.running = true;
  state.start = null;
  state.skip = 0;
  state.sent++;
  return true;
}

// Advance the line to the scene clock 'time' (once per frame, whoever asks).
function advance(time) {
  if (sim.time === time) return;
  const dt = sim.time === null ? 0 : min(0.05, max(0, time - sim.time));
  sim.time = time;
  let a = 0,
    t = tNear,
    dy = 0;
  if (state.running) {
    if (state.start === null) state.start = time;
    const s = time - state.start + state.skip;
    const run = (tFar - tNear) * span;
    // Over at Miss Alma's, the cargo changes hands.
    if (s >= TUG + OUT + SWAP) {
      if (state.trip === 1 && state.cargo === "sugar") {
        state.cargo = "pie";
        state.cut = true;
      } else if (state.trip === 2 && state.cargo === "plate")
        state.cargo = "cup";
    }
    if (s < TUG) {
      dy = 0.02 * bump(s, TUG);
    } else if (s < TUG + OUT) {
      const u = (s - TUG) / OUT;
      t = tNear + (tFar - tNear) * smooth(u);
      a = (run * accel5(u)) / (OUT * OUT);
    } else if (s < TUG + OUT + WAIT) {
      const w = s - TUG - OUT;
      t = tFar;
      // Taken out, put in.
      dy = -0.03 * (bump(w - 1.0, 0.7) + bump(w - 3.0, 0.7));
    } else if (s < TUG + OUT + WAIT + BACK) {
      const u = (s - TUG - OUT - WAIT) / BACK;
      t = tFar - (tFar - tNear) * smooth(u);
      a = -(run * accel5(u)) / (BACK * BACK);
    } else if (s >= TUG + OUT + WAIT + BACK + SETTLE) {
      state.running = false;
      state.start = null;
    }
  }
  sim.t = t;
  sim.y = dy;
  // The basket on its hook, a pendulum driven by the cord's pull.
  const w2 = 9.8 / 0.55;
  for (let k = 0; k < 2; k++) {
    const h = dt / 2;
    sim.dphi += (-w2 * sim.phi - 1.1 * sim.dphi + a / 0.55) * h;
    sim.phi += sim.dphi * h;
  }
  sim.psi = 0.6 * swing(time);
}
const at = new T.Vector3(),
  qa = new T.Quaternion(),
  qb = new T.Quaternion(),
  unit = new T.Vector3(1, 1, 1),
  tiny = new T.Vector3(1e-4, 1e-4, 1e-4);
function basketPose(show) {
  return (m, time) => {
    advance(time);
    onCord(sim.t, at).sub(HOME);
    at.y += sim.y;
    qa.setFromAxisAngle(across, sim.phi);
    qb.setFromAxisAngle(along, sim.psi);
    m.compose(at, qa.multiply(qb), show() ? unit : tiny);
    return false;
  };
}

// ---- Building ----------------------------------------------------------------
function cords() {
  const n = 14;
  for (const [a, b, sag] of [
    [A, B, sagLow],
    [A2, B2, sagHigh],
  ]) {
    const p = new T.Vector3(),
      q = new T.Vector3();
    for (let i = 0; i < n; i++) {
      onCord(i / n, p, a, b, sag);
      onCord((i + 1) / n, q, a, b, sag);
      line(p.x, p.y, p.z, q.x, q.y, q.z, 0.0028, cotton);
    }
  }
}
function wheel(c) {
  // In a frame turned to the line: the wheel stands in local y-z.
  const sheave = loft(
    "pieSheave",
    [
      [-9, 36],
      [-9, 47],
      [-7, 49],
      [-5, 48],
      [-3, 44],
      [0, 42],
      [3, 44],
      [5, 48],
      [7, 49],
      [9, 47],
      [9, 36],
      [5, 34],
      [-5, 34],
      [-9, 36],
    ],
    52,
  );
  add(sheave, 0, 0, 0, 0.001, 0.001, 0.001, 0x62574d, "white", 0, 0, pi / 2, "metal");
  add("pole", 0, 0, 0, 0.022, 0.016, 0.022, 0x3b3834, "white", 0, 0, pi / 2);
  for (let k = 0; k < 3; k++) add("box", 0, 0, 0, 0.005, 0.074, 0.007, 0x45413b, "white", (k * pi) / 3);
}
function wheelRig(c) {
  let turned = 0;
  const q = new T.Quaternion(),
    zero = new T.Vector3();
  animateParts(
    c.x,
    c.y,
    c.z,
    (m, time) => {
      advance(time);
      turned = ((sim.t - tNear) * span) / wheelR;
      q.setFromAxisAngle(across, -turned);
      m.compose(zero, q, unit);
      return false;
    },
    () => group(c.x, c.y, c.z, yawL, wheel),
    16,
  );
}
function nearBracket() {
  const { x, y, z } = NEAR;
  // Join the fork cheeks to the narrower beam with a crosspiece.
  add("box", x, y + 0.079, z, 0.033, 0.012, 0.03, iron, "white", 0, 0, 0, "metal");
  line(x, y + 0.054, -11.09, x, y + 0.079, z + 0.058, 0.004, iron, "box", "white", "metal");
  for (const s of [-1, 1])
    add("round", x + s * 0.016, y, z, 0.015, 0.003, 0.015, 0x67625b, "white", 0, 0, pi / 2, "metal");
  // Plate bolted into the brick, an arm out over the wheel, a fork down.
  add(
    "box",
    x,
    y + 0.07,
    -11.086,
    0.05,
    0.09,
    0.012,
    iron,
    "white",
    0,
    0,
    0,
    "metal",
  );
  for (const k of [-1, 1])
    add("ball", x, y + 0.07 + k * 0.03, -11.094, 0.012, 0.012, 0.006, 0x56514a);
  add(
    "box",
    x,
    y + 0.08,
    (-11.092 + z - 0.02) / 2,
    0.018,
    0.016,
    -11.092 - (z - 0.02),
    iron,
    "white",
    0,
    0,
    0,
    "metal",
  );
  for (const k of [-1, 1])
    add(
      "box",
      x + k * 0.014,
      y + 0.03,
      z,
      0.004,
      0.11,
      0.03,
      iron,
      "white",
      0,
      0,
      0,
      "metal",
    );
  add(
    "pole",
    x,
    y,
    z,
    0.008,
    0.036,
    0.008,
    0x7a756c,
    "white",
    0,
    0,
    pi / 2,
    "metal",
  );
}
function farPost() {
  const { x, y, z } = FAR;
  for (const s of [-1, 1]) {
    add("round", x + s * 0.016, y, z, 0.015, 0.003, 0.015, 0x67625b, "white", 0, 0, pi / 2, "metal");
    const h = 10.655 + s * 0.028;
    line(x - 0.023, h, -17.446, x + 0.023, h, -17.446, 0.0038, iron);
    for (const t of [-1, 1])
      add("pole", x + t * 0.018, h, -17.446, 0.012, 0.006, 0.012, 0x716f6c, "white", 0, 0, pi / 2, "metal");
  }
  add("round", x, y - 0.058, -17.425, 0.033, 0.014, 0.033, iron, "white", 0, 0, 0, "metal");
  // A rod clamped to the top rail of the fire escape with a U-bolt.
  add(
    "box",
    x,
    10.655,
    -17.452,
    0.03,
    0.07,
    0.07,
    iron,
    "white",
    0,
    0,
    0,
    "metal",
  );
  add(
    "pole",
    x,
    (10.62 + y - 0.05) / 2,
    -17.425,
    0.024,
    y - 0.05 - 10.62,
    0.024,
    iron,
    "white",
    0,
    0,
    0,
    "metal",
  );
  for (const k of [-1, 1])
    add(
      "box",
      x + k * 0.014,
      y - 0.01,
      z,
      0.004,
      0.11,
      0.03,
      iron,
      "white",
      0,
      0,
      0,
      "metal",
    );
  add(
    "pole",
    x,
    y,
    z,
    0.008,
    0.036,
    0.008,
    0x7a756c,
    "white",
    0,
    0,
    pi / 2,
    "metal",
  );
}
// The basket, in a frame at the hook with local +z toward Miss Alma's.
function basket() {
  mm(() => {
    sweep(
      "pieHook",
      [
        [6, 0, 0, 1.9],
        [0, 8, 0, 2.1],
        [-8, 2, 0, 2.1],
        [3, -13, 0, 2.1],
        [8, -30, 0, 2.2],
        [0, -50, 0, 2.3],
        [-9, -42, 0, 2.1],
        [-7, -35, 0, 1.4],
      ],
      0x494139,
    );
    const bail = Array.from({ length: 21 }, (_, i) => [
      111 * cos((i * pi) / 20),
      -153 + 111 * sin((i * pi) / 20),
      0,
      5,
    ]);
    sweep("pieBail", bail, 0xa67a44, "white", 12, 44);
    sectioned(
      "pieBasket",
      [
        [-280, 0],
        [-280, 79],
        [-275, 87],
        [-254, 94],
        [-211, 105],
        [-152, 119],
        [-150, 115],
        [-151, 111],
        [-210, 98],
        [-252, 87],
        [-270, 78],
        [-270, 0],
      ],
      0xffffff,
      "duetPieWicker",
      56,
    );
    const { position, uv } = shapes.pieBasket.attributes;
    for (let i = 0; i < uv.count; i++) uv.setY(i, (position.getY(i) + 280) / 130);
    ring(0, -150, 0, 117, 8, 0x9c7140, pi / 2);
    // A folded liner supports the china just below the rim.
    sectioned(
      "pieLiner",
      [
        [-267, 0],
        [-267, 79],
        [-230, 91],
        [-192, 95],
        [-173, 98],
        [-163, 86],
        [-161, 65],
        [-161, 0],
      ],
      0xf5e7ca,
      "duetPieGingham",
      38,
    );
  });
}
function cup() {
  mm(
    () => {
      sectioned(
        "sugarChina",
        [
          [0, 0],
          [0, 19],
          [3, 21],
          [5, 20],
          [10, 27],
          [18, 31],
          [32, 35],
          [50, 37],
          [51, 34],
          [33, 32],
          [18, 28],
          [10, 20],
          [8, 0],
        ],
        china,
        "white",
        44,
      );
      ring(0, 51, 0, 36, 2, blue, pi / 2);
      sweep(
        "chinaHandle",
        [
          [32, 40, 0, 4],
          [46, 42, 0, 3.5],
          [54, 34, 0, 3.2],
          [48, 21, 0, 3.2],
          [29, 14, 0, 4],
        ],
        china,
        "white",
        12,
      );
    },
    -0.04,
    -0.161,
    0.02,
  );
}
function sugar() {
  mm(
    () => {
      sectioned(
        "looseSugar",
        [
          [0, 0],
          [0, 31],
          [5, 33],
          [9, 31],
          [13, 23],
          [17, 12],
          [19, 0],
        ],
        0xffffff,
        coat("sugarGrit", ["#fff9f1", "#ece8de"], undefined, true),
      );
      const r = variation(5701);
      for (let j = 0; j < 236; j++) {
        const radius = 31 * Math.sqrt(r()),
          a = r() * 2 * pi,
          q = 0.76 + r() * 0.63;
        const y = radius < 12 ? 19 - radius / 6 : radius < 23 ? 17 - (4 * (radius - 12)) / 11 : 13 - (radius - 23) / 2;
        add(
          "pebble",
          radius * cos(a),
          y + r() * 0.38 - 0.07,
          radius * sin(a),
          q,
          q * 0.87,
          q,
          j % 3 ? 0xfffdf0 : 0xe8e0d4,
          "white",
          a,
          j,
        );
      }
    },
    -0.04,
    -0.117,
    0.02,
  );
}
function fernNote() {
  group(0.05, -0.128, -0.035, pi + 0.35, () => {
    plane(0, 0, 0, 0.08, 0.055, 0xffffff, "duetPieFernNote", 0, 0, 0, "label");
    plane(0, 0, -0.0004, 0.08, 0.055, 0xffffff, "duetPieReverse", pi, 0, 0, "label");
  }, 1, -0.12);
}
function plate() {
  mm(
    () => {
      sectioned(
        "piePlate",
        [
          [0, 0],
          [0, 44],
          [2, 51],
          [3, 62],
          [8, 77],
          [11, 85],
          [13, 85],
          [14, 82],
          [10, 73],
          [7, 63],
          [6, 54],
          [6, 0],
        ],
        china,
        "white",
        48,
      );
      ring(0, 12, 0, 77, 1.5, blue, pi / 2);
    },
    0.005,
    -0.159,
    0.004,
  );
}
function pie() {
  slice(-0.035, -0.153, 0.006, 0.25, 0.08);
}
function napkin() {
  group(-0.022, -0.153, 0.011, 0.18, () => {
    clothFold(
      "pieDrape",
      [
        [0.005, -0.06],
        [0.012, -0.05],
        [0.026, -0.038],
        [0.04, -0.027],
        [0.042, -0.012],
        [0.041, 0.022],
        [0.033, 0.032],
        [0.012, 0.039],
        [0.005, 0.055],
      ],
      0.064,
      0xffffff,
      "duetPieGingham",
      0.003,
    );
  });
}
function almaNote() {
  group(0.045, -0.122, 0.05, pi - 0.3, () => {
    plane(0, 0, 0, 0.07, 0.052, 0xffffff, "duetPieAlmaNote", 0, 0, 0, "label");
    plane(0, 0, -0.0004, 0.07, 0.052, 0xffffff, "duetPieReverse", pi, 0, 0, "label");
  }, 1, -0.1);
}
function emptyPlate() {
  group(-0.02, -0.152, 0.01, 0.4, () => {
    clothFold(
      "pieFold",
      [
        [0.006, -0.025],
        [0.008, 0.023],
        [0.006, 0.028],
        [0.004, 0.029],
        [0.001, 0.025],
        [0, -0.025],
        [0.003, -0.027],
        [0.006, -0.025],
      ],
      0.06,
      0xffffff,
      "duetPieGingham",
      0.0015,
    );
  });
  group(0.037, -0.15, -0.009, 0.3, () => {
    sweep(
      "pieFork",
      [
        [0, 0, 0.043, 0],
        [0, 0, 0.04, 0.0038],
        [0, 0, 0.021, 0.003],
        [0, 0, -0.025, 0.0019],
        [0, 0, -0.032, 0.0038],
      ],
      0xc9c8c2,
    );
    for (let j = -1.5; j <= 1.5; j++)
      sweep(
        "pieProng" + j,
        [
          [0.0018 * j, 0, -0.031, 0.00093],
          [0.0026 * j, 0.0002, -0.038, 0.00079],
          [0.0026 * j, 0.002, -0.053, 0],
        ],
        0xc9c8c2,
      );
  });
  for (let i = 0; i < 6; i++)
    add("ball", 0.01 + 0.012 * sin(i * 2.1), -0.1525, 0.03 + 0.01 * cos(i * 1.7), 0.004, 0.002, 0.004, 0xc98c3a);
}
function marigold() {
  sweep(
    "pieStem",
    [
      [-0.04, -0.153, 0.02, 0.002],
      [-0.04, -0.11, 0.022, 0.0018],
      [-0.045, -0.07, 0.025, 0.002],
    ],
    0x4c6b2c,
  );
  bloom(-0.045, -0.071, 0.025, 0xe8861b);
  for (let j = 0; j < 5; j++)
    group(-0.042, -0.104 + j * 0.006, 0.024, j * 2.4, () =>
      vane(0, 0.004, 0.011, 0.011, 0.004, 0.029, 0x55772f, -0.39),
    );
}

// Miss Alma's pie cooling on her fire escape. Slice 6 points at Fern's
// window (+z) and is the one that goes over.
const PIE = { x: 3.0, y: 9.7475, z: -18.2, r: 0.1 };
function wholePie() {
  mm(
    () =>
      sectioned(
        "pieTin",
        [
          [0, 0],
          [0, 99],
          [2, 104],
          [23, 111],
          [25, 116],
          [27, 116],
          [28, 109],
          [4, 102],
          [3, 0],
        ],
        0x958b7d,
        "white",
        56,
      ),
    PIE.x,
    PIE.y,
    PIE.z,
  );
  for (let i = 0; i < 8; i++) if (i !== 6) slice(PIE.x, PIE.y + 0.004, PIE.z, (i * pi) / 4, PIE.r);
  group(PIE.x + 0.24, PIE.y, PIE.z + 0.04, 0.2, () => {
    clothFold(
      "teaFold",
      [
        [0.012, -0.047],
        [0.012, 0.041],
        [0.011, 0.049],
        [0.006, 0.05],
        [0.001, 0.048],
        [0, -0.042],
        [0.003, -0.049],
        [0.008, -0.05],
        [0.012, -0.047],
      ],
      0.16,
      0xffffff,
      "duetPieGingham",
    );
  });
}

// ---- Wiring --------------------------------------------------------------------
export function piePulley() {
  paint();
  wedgeShape();
  group(-4, 0, 2, pi / 2, () => {
    cords();
    nearBracket();
    farPost();
    wheelRig(NEAR);
    wheelRig(FAR);
    wholePie();
    // The slice of the cooling pie that goes over in the basket.
    animateParts(
      PIE.x,
      PIE.y,
      PIE.z,
      (m) => {
        m.makeScale(...(state.cut ? [1e-4, 1e-4, 1e-4] : [1, 1, 1]));
        return false;
      },
      () => slice(PIE.x, PIE.y + 0.004, PIE.z, (6 * pi) / 4, PIE.r),
      20,
    );
    // The basket and what is in it, each piece shown for its cargo.
    const has =
      (...list) =>
      () =>
        list.includes(state.cargo);
    const pieces = [
      [basket, () => true],
      [cup, has("sugar", "cup")],
      [sugar, has("sugar")],
      [fernNote, has("sugar")],
      [plate, has("pie", "plate")],
      [pie, has("pie")],
      [napkin, has("pie")],
      [almaNote, has("pie")],
      [emptyPlate, has("plate")],
      [marigold, has("cup")],
    ];
    for (const [build, show] of pieces)
      animateParts(
        HOME.x,
        HOME.y,
        HOME.z,
        basketPose(show),
        () => group(HOME.x, HOME.y, HOME.z, yawL, build),
        16,
      );
    // Fern's card, taped inside the lower pane of the landing window.
    plane(
      3.45,
      11.5,
      -11.014,
      0.09,
      0.06,
      0xffffff,
      "duetPieWindowCard",
      0,
      0,
      0.04,
      "label",
    );
    // Tug the line from the landing: aim at the window.
    touch(
      3.697,
      11.6,
      -10.87,
      0.34,
      1.9,
      () =>
        state.cargo === "pie"
          ? "Send the plate back"
          : state.cargo === "cup"
            ? "Fill the cup and send it over"
            : "Send the cup of sugar across",
      (audio) => {
        const first = state.sent === 0;
        if (!begin()) return;
        audio?.toy?.("wind");
        audio?.toy?.(
          "crank",
          [
            [86, 0.3],
            [89, 0.3],
            [86, 0.3],
            [89, 0.3],
            [86, 0.3],
          ],
          0.25,
        );
        setTimeout(() => audio?.toy?.("wind"), (TUG + OUT + WAIT) * 1000);
        setTimeout(
          () =>
            audio?.toy?.(
              "comb",
              [
                [79, 0.25],
                [84, 0.25],
                [88, 0.6],
              ],
              0.22,
            ),
          (TUG + OUT + WAIT + BACK) * 1000,
        );
        if (first)
          worked.listen?.("egg", {
            id: "pie-pulley",
            name: "Pie by return",
            line: "Sent Fern's cup of sugar across the yards on the pulley line from the top landing at 46. The basket came back from Miss Alma's fire escape with a slice of apple pie under a checked napkin and a thank-you note.",
          });
      },
      () => !state.running,
    );
  });
  if (typeof window !== "undefined")
    window.__duetPiePulley = {
      send: () => begin(),
      // Jump a running trip forward, for checking renders: 9 is the basket
      // waiting at Miss Alma's, 20 home again with the pie.
      jump(seconds) {
        if (!state.running) begin();
        state.skip = seconds;
      },
      state: () => ({
        ...state,
        t: +sim.t.toFixed(3),
        swing: +sim.phi.toFixed(3),
      }),
    };
}
