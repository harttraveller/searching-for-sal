import { mm, sectioned, sweep, oval, coat } from "./assets/wildlife.js";
// Sneakers on the drop ladder at 49. Some kid on the block tied an old
// pair of red canvas high-tops together by the laces and slung them up at
// the Night Owl's fire escape until they caught on the bottom rung of the
// drop ladder, stowed out of reach above the sidewalk. They have hung there
// since, one lower than the other, swinging and slowly turning in the wind.
// Both rubber toe caps are scuffed grey, the left one is worn through at
// the toe, and the owner wrote his name on the side of the sole in marker,
// the way you do when everyone at school has the same shoes.
// From the sidewalk you can lob a pebble up at them. It ticks the low one
// and falls back, and the pair swings harder for a while.
import * as T from "three";
import {
  add,
  line,
  plane, ring,
  group,
  canvas,
  shapes,
  animateParts,
  eye,
  pi,
} from "./render.js";
import { swing } from "./washline.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";

const { sin, cos, exp, max, min } = Math;

// The bottom rung of the drop ladder at 49 (facades.js platform, building
// 5, floor 1: rung at local (-2.13, y - 0.205, 1.543) in the building frame
// group(15.35, 0, -8, -pi/2)), so world x = 15.35 - 1.543, z = -8 + x.
// The laces cross the top of the rung a little south of its middle.
const at = { x: 13.807, y: 4.154, z: -10.1 };
// The frame below has local x along the rung (world +z) and local +z out
// over the sidewalk towards the street (world -x).
const toLocal = (p) => new T.Vector3(p.z - at.z, p.y - at.y, at.x - p.x);

const red = 0x9a3b31,
  rubber = 0xe6e0d0,
  scuff = 0xb9b4a7,
  stripe = 0x2b3550,
  lace = 0xd9d2c1,
  inside = 0x221d1a;

// [lace length, the side of the rung it hangs on, base twist, the name].
const pair = [
  {
    L: 0.52,
    side: 1,
    twist: 0.45,
    phase: 0,
    words: ["MIKEY R.", "8-B"],
    hole: true,
  },
  {
    L: 0.4,
    side: -1,
    twist: 2.55,
    phase: 0.35,
    words: ["MIKEY", "★"],
    hole: false,
  },
];
const lean = 0.16; // the V the two laces make over the rung

function sides() {
  if (shapes.duetSneakerDisc) return;
  shapes.duetSneakerDisc = new T.CircleGeometry(0.5, 16);
  pair.forEach((s, i) =>
    canvas("duetSneakerName" + i, 256, 48, (c, w, h) => {
      c.fillStyle = "#e6e0d0";
      c.fillRect(0, 0, w, h);
      // Rubber foxing: a little grime along the bottom edge.
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "rgba(120,112,100,0)");
      g.addColorStop(1, "rgba(120,112,100,0.45)");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#1f2230";
      c.font = 'bold 30px "Comic Sans MS", "Marker Felt", sans-serif';
      c.textBaseline = "middle";
      c.save();
      c.translate(20, h / 2 + 2);
      c.rotate(-0.04);
      c.fillText(s.words[0], 0, 0);
      c.restore();
      c.font = 'bold 26px "Comic Sans MS", "Marker Felt", sans-serif';
      c.fillText(s.words[1], w - 64, h / 2 + 1);
    }),
  );
}

// One high-top in its own frame: sole on y = 0, toe towards +x, heel at
// -x, the outer side towards +z. 'i' says which name it carries.
function shoe(i = 0, hole = true) {
  const outer = i === 0 ? 1 : -1;
  mm(() => {
    const canvas = coat("canvasHigh", ["#b64e35", "#a4402d", "#8c2e20"]);
    const base = [
      [-154, 3, 1, 13],
      [-148, 9, 26, 13],
      [-140, 14, 38, 13],
      [-115, 15, 44, 13],
      [-73, 15, 48, 13],
      [-32, 15, 48, 14],
      [0, 15, 48, 13],
      [45, 16, 51, 12],
      [93, 16, 50, 13],
      [122, 16, 47, 16],
      [142, 14, 33, 22],
      [152, 8, 14, 24],
      [154, 0, 0, 24],
    ];
    // Lengthwise profiles carry the toe spring through the foxing and sole.
    group(
      0,
      0,
      0,
      0,
      () => {
        sectioned(
          "highSole",
          base.map(([x, h, w, y]) => [x, h, w, 0, -y]),
          rubber,
        );
        sectioned(
          "highTrim",
          base.map(([x, h, w, y]) => [x, 2, w * 0.935, 0, -y - 6]),
          stripe,
        );
        for (let j = 0; j < 18; j++) {
          const x = -128 + j * 14;
          add("box", 1, x, 0, 2.3, 9, 58, j % 2 ? 0x9b7551 : 0x8e6745);
        }
      },
      1,
      0,
      -pi / 2,
    );
    sectioned(
      "highRise",
      [
        [22, 142, 43, 0, -3],
        [27, 142, 47, 0, -2],
        [48, 133, 46, 0, -6],
        [65, 118, 45, 0, -19],
        [79, 97, 44, 0, -40],
        [93, 78, 43, 0, -58],
        [109, 66, 42, 0, -69],
        [129, 60, 41, 0, -76],
        [150, 58, 41, 0, -80],
        [167, 59, 43, 0, -82],
        [174, 59, 43, 0, -82],
        [177, 56, 40, 0, -82],
        [175, 51, 36, 0, -82],
        [153, 50, 35, 0, -82],
        [111, 50, 35, 0, -78],
        [86, 0, 0, 0, -74],
      ],
      0xffffff,
      canvas,
      42,
    );
    sectioned(
      "highLining",
      [
        [104, 0, 0, 0, -78],
        [108, 49, 34, 0, -78],
        [144, 50, 35, 0, -82],
        [163, 49.5, 34.5, 0, -82],
      ],
      inside,
    );
    sectioned(
      "highToe",
      [
        [22, 51, 46, 0, 91],
        [32, 57, 48, 0, 92],
        [42, 53, 47, 0, 94],
        [55, 40, 42, 0, 97],
        [64, 24, 32, 0, 90],
        [69, 12, 23, 0, 81],
        [70, 0, 0, 0, 78],
      ],
      rubber,
    );
    oval(134, 46, 0, 24, 20, 38, scuff, 0, 0, -0.58);
    if (hole) oval(106, 63, 12, 24, 5, 17, inside, 0, 0.1, -0.35);
    const eyelets = [
      [48, 70, 77],
      [24, 81, 90],
      [4, 93, 101],
      [-11, 109, 118],
      [-21, 130, 136],
      [-27, 151, 155],
      [-29, 167, 171],
    ];
    for (const s of [-1, 1]) {
      for (const [j, [x, y, m]] of eyelets.entries()) {
        ring(x, y, s * 21, 4, 1.2, 0xd3cbc0, -pi / 2, 0, "metal");
        if (j > 0) {
          const [a, b, h] = eyelets[j - 1];
          sweep(
            "highLace" + s + j,
            [
              [a, b - 4, s * 21, 2.4],
              [a + 4, b + 3, s * 20, 2.7],
              [(a + x) / 2 + 6, (m + h) / 2 + 1.8 * s, 0, 2.7],
              [x + 4, y + 4, -s * 20, 2.7],
              [x, y - 3, -s * 21, 2.4],
            ],
            lace,
          );
        }
      }
      sweep(
        "highTie" + s,
        [
          [-32, 167, s * 21, 2.6],
          [-57, 186, s * 15, 2.7],
          [-88, 176, 0, 2.8],
        ],
        lace,
      );
      sweep(
        "highPanel" + s,
        [
          [-134, 26, s * 23, 1.3],
          [-126, 67, s * 26, 1.5],
          [-130, 130, s * 20, 1.5],
          [-133, 172, s * 22, 1.5],
        ],
        0xe7d3ad,
      );
    }
    const key = "highText" + i;
    if (!shapes[key]) {
      const g = (shapes[key] = new T.PlaneGeometry(1, 1, 24, 4)),
        p = g.attributes.position;
      for (let j = 0; j < p.count; j++) {
        const x = p.getX(j) * 165 * outer,
          y = p.getY(j) * 15;
        const k = base.findIndex((row) => row[0] >= x),
          [a, b, w, h] = base[k - 1],
          [f, l, r, t] = base[k],
          v = (x - a) / (f - a);
        const dz = (w + (r - w) * v) * Math.sqrt(1 - (y / (b + (l - b) * v)) ** 2) + 0.65;
        p.setXYZ(j, x, y + h + (t - h) * v, outer * dz);
      }
      g.computeVertexNormals();
    }
    add(key, 0, 0, 0, 1, 1, 1, 0xffffff, "duetSneakerName" + i, 0, 0, 0, "label");
  });
}

export function sneakers() {
  sides();
  const state = { throw: null, hit: -1e9, audio: null, found: false };
  const q = new T.Quaternion(),
    qa = new T.Quaternion(),
    ax = new T.Vector3(1, 0, 0),
    ay = new T.Vector3(0, 1, 0),
    zero = new T.Vector3(),
    one = new T.Vector3(1, 1, 1);
  // How hard the last pebble set them going, fading.
  const knock = (time, scale) => {
    const d = time - state.hit;
    if (d < 0 || d > 14) return [0, 0];
    const f = exp(-d / 2.6);
    return [scale * 0.42 * f * sin(4.2 * d), scale * 1.1 * f * sin(1.4 * d)];
  };

  group(at.x, at.y, at.z, -pi / 2, () => {
    // The knot where the laces cross the top of the rung.
    line(0, 0.004, -0.026, 0, 0.012, 0, 0.004, lace);
    line(0, 0.012, 0, 0, 0.004, 0.026, 0.004, lace);
    add("ball", 0.006, 0.012, 0.004, 0.016, 0.012, 0.014, lace);

    pair.forEach((s, i) => {
      animateParts(
        0,
        0,
        0,
        (m, time) => {
          const t = time - s.phase;
          const [kick, spin] = knock(time - 0.12 * i, i === 0 ? 1 : 0.55);
          const phi = -s.side * lean + 1.25 * swing(t) + kick;
          const psi =
            s.twist +
            0.5 * sin(0.21 * t + i) +
            0.22 * sin(0.57 * t + 2 * i) +
            spin;
          q.setFromAxisAngle(ax, phi).multiply(qa.setFromAxisAngle(ay, psi));
          m.compose(zero, q, one);
          return false;
        },
        () => {
          // The lace from the rung down to the collar, and its bow.
          line(0, 0, 0, 0, -s.L, 0, 0.0035, lace);
          add("ball", 0, -s.L, 0, 0.018, 0.012, 0.014, lace);
          line(0, -s.L, 0, 0.012, -s.L - 0.035, 0.008, 0.003, lace);
          // Hanging from the collar, toe down: the collar point of the
          // shoe sits at the end of the lace.
          group(
            0,
            -s.L,
            0,
            0,
            () => group(0.088, -0.176, 0, 0, () => shoe(i, s.hole)),
            1,
            0,
            -0.78,
          );
        },
        26,
      );
    });

    // The pebble: thrown from the hand, up to the low shoe, and back down.
    const aim = new T.Vector3(0, -pair[0].L - 0.1, pair[0].side * 0.1);
    const flight = 0.75,
      ground = -at.y + 0.012;
    const p = new T.Vector3(),
      scale = new T.Vector3();
    const pebble = animateParts(
      0,
      0,
      0,
      (m, time) => {
        const th = state.throw;
        if (!th) {
          m.compose(zero, q.identity(), scale.set(1e-4, 1e-4, 1e-4));
          return true;
        }
        if (th.t0 === null) {
          th.t0 = time;
          state.hit = time + flight;
        }
        const u = time - th.t0;
        if (u < flight) {
          const k = u / flight;
          p.lerpVectors(th.from, aim, k);
          p.y += max(0.5, 0.35 * th.from.distanceTo(aim)) * 4 * k * (1 - k);
        } else {
          if (!th.ticked) {
            th.ticked = true;
            state.audio?.toy?.(
              "marble",
              [
                [93, 0.3],
                [86, 0],
              ],
              0.4,
            );
          }
          // Off the canvas and back down, towards the street, with one hop.
          const d = u - flight,
            v0 = 0.6,
            fall = (v0 + Math.sqrt(v0 * v0 + 2 * 9.8 * (aim.y - ground))) / 9.8;
          p.copy(aim);
          p.z += 0.9 * min(d, fall + 0.4) * (d < fall ? 1 : 0.8);
          if (d < fall) p.y += v0 * d - 4.9 * d * d;
          else {
            const e = d - fall;
            p.y = ground + max(0, 0.9 * e - 4.9 * e * e);
          }
          if (d > fall + 2.5) {
            state.throw = null;
            m.compose(zero, q.identity(), scale.set(1e-4, 1e-4, 1e-4));
            return true;
          }
        }
        m.compose(p, q.setFromAxisAngle(ax, 7 * u), one);
        return false;
      },
      () => add("pebble", 0, 0, 0, 0.024, 0.019, 0.021, 0x8d877b),
      40,
    );

    // In this frame, so the hand finds the low shoe where it hangs.
    touch(
      0,
      -pair[0].L - 0.12,
      0.08,
      0.32,
      5.2,
      "Throw a pebble at the sneakers",
      (audio) => {
        state.audio = audio;
        const hand = eye.position.clone();
        hand.y -= 0.25;
        state.throw = { from: toLocal(hand), t0: null, ticked: false };
        pebble.asleep = false;
        audio?.toy?.("wind", [], 0.4);
        if (!state.found) {
          state.found = true;
          worked.listen?.("egg", {
            id: "sneakers",
            name: "Up on the ladder",
            line: "Lobbed a pebble at the red high-tops slung over the drop ladder at 49 and set them swinging.",
          });
        }
      },
      () => !state.throw,
    );
  });
}
