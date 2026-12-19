import {loft} from './assets/profiles.js';
import { mm, sectioned, coat, oval, sweep } from "./assets/wildlife.js";
// Celeste's bees. On the flat back deck of 48, behind the slate ridge where
// nobody on the sidewalk can see, Celeste from the fourth floor keeps two
// hives on cinder blocks: a pale yellow one with a little sun on its front
// and a sky blue one with a swan in a net tutu, both edged in a painted
// running stitch like a hem. Their top boxes carry their names in her hand,
// DOT and MADAME. A brick on each lid keeps the wind off.
//
// It is a cool afternoon at the end of October, just after a shower, so the
// traffic is thin and slow: a few foragers walk out to the edge of the
// landing board, lift off, climb over the iron cresting on the ridge and
// curve out over Hudson Street towards the street trees, and come back the
// same way, some of them with orange pollen on their legs. A few young bees
// hang in the air in front of the boxes learning where home is, two stand
// guard on each board and two drink at a saucer of pebbles. When the
// lanterns come on they all go in.
//
// Imani's order book at 46 has "honey 2 jars" against the cake for Ari and
// Luis. A third hexagonal jar waits on the party wall with a scrap of
// gingham over its lid and a label in Celeste's pencil.
import * as T from "three";
import {
  add,
  box,
  pole,
  ring,
  line,
  ball,
  plane,
  group,
  canvas,
  shapes,
  solid,
  animateParts,
  eye,
  pi,
} from "./render.js";
import { lampPower } from "./moment.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";
import { hand } from "./handwriting.js";

const { sin, cos, min, max, atan2, hypot, exp } = Math;

// 48 Hudson (building 4, west side) stands in group(-4, 0, -8, pi/2): world
// x = -4 + local z, world z = -8 - local x. Its roof deck is flat at 13.55
// from local z -4.52 (the foot of the slate's back fall) to the stair
// headhouse wall at -7.94. The slate rises to a ridge with iron cresting
// at z -3.61, about 1.25 above the deck at the tips. The party wall with 50
// runs along local x = 5 with its coping top at 0.3685 (headhouse.js).
const ROOF = { x: -4, y: 13.55, z: -8, yaw: pi / 2 };
const toLocal = (v) => new T.Vector3(-8 - v.z, v.y - ROOF.y, v.x + 4);

// Keep the full-size path at depth 6.58 and the rear stair approach clear.
const HIVES = [
  {
    x: 1.95,
    z: -5.68,
    yaw: 0.05,
    paint: 0xe8d596,
    upper: 0xe2cc84,
    face: "duetHiveSun",
    name: "duetHiveDot",
  },
  {
    x: 2.82,
    z: -5.66,
    yaw: -0.04,
    paint: 0x9fc6de,
    upper: 0x94bcd6,
    face: "duetHiveSwan",
    name: "duetHiveMadame",
  },
];
// Heights in a hive's own frame: blocks, floor, brood box, super, cover.
const H = {
  block: 0.19,
  floor: 0.22,
  deep0: 0.24,
  deep1: 0.483,
  sup1: 0.653,
  lid: 0.718,
};
const SLOT = { y: 0.23, z: 0.258 }; // the reduced entrance
const BOARD = { y: 0.22, z: 0.31 }; // front edge of the landing board
const SAUCER = { x: 1.2, z: -5.21 };
const JAR = { x: 4.965, y: 0.3685, z: -5.3 };

function hivePoint(h, x, y, z, out = new T.Vector3()) {
  const c = cos(h.yaw),
    s = sin(h.yaw);
  return out.set(h.x + x * c + z * s, y, h.z - x * s + z * c);
}

// ---- Paint -----------------------------------------------------------------

function brushed(c, w, h, base, seed) {
  const r = variation(seed);
  c.fillStyle = base;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) {
    c.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.07)" : "rgba(60,40,20,0.06)";
    c.fillRect(r(-20, w), r(0, h), r(30, 140), r(1, 3));
  }
}
function stitch(c, w, h, colour) {
  c.save();
  c.strokeStyle = colour;
  c.lineWidth = 3;
  c.setLineDash([9, 6]);
  c.strokeRect(9, 9, w - 18, h - 18);
  c.restore();
}

function paint() {
  if (shapes.duetBeeDone) return;
  shapes.duetBeeDone = true;

  canvas("duetHiveSun", 256, 148, (c, w, h) => {
    brushed(c, w, h, "#e8d596", 4801);
    stitch(c, w, h, "#c4683a");
    const r = variation(4802);
    const cx = 128,
      cy = 74;
    c.fillStyle = "#ee9f33";
    for (let i = 0; i < 12; i++) {
      const a = (i * pi) / 6 + r(-0.08, 0.08),
        long = 44 + r(-4, 5);
      c.beginPath();
      c.moveTo(cx + 22 * cos(a - 0.17), cy + 22 * sin(a - 0.17));
      c.quadraticCurveTo(cx + 36 * cos(a + 0.12), cy + 36 * sin(a + 0.12), cx + long * cos(a), cy + long * sin(a));
      c.lineTo(cx + 22 * cos(a + 0.17), cy + 22 * sin(a + 0.17));
      c.fill();
    }
    c.fillStyle = "#f6c23e";
    c.beginPath();
    c.arc(cx, cy, 25, 0, pi * 2);
    c.fill();
    // Asleep in the middle of the afternoon, and smiling about it.
    c.strokeStyle = "#7a3b1e";
    c.lineWidth = 2.5;
    c.lineCap = "round";
    for (const s of [-1, 1]) {
      c.beginPath();
      c.arc(cx + s * 9, cy - 4, 4.5, 0.15 * pi, 0.85 * pi);
      c.stroke();
    }
    c.beginPath();
    c.arc(cx, cy + 4, 9, 0.2 * pi, 0.8 * pi);
    c.stroke();
    c.fillStyle = "rgba(225,100,70,0.55)";
    for (const s of [-1, 1]) {
      c.beginPath();
      c.arc(cx + s * 16, cy + 6, 4, 0, pi * 2);
      c.fill();
    }
    // A dotted flight round the sun, and the little bee that flew it.
    c.fillStyle = "#6d4b2a";
    for (let i = 0; i < 22; i++) {
      const a = -0.6 + i * 0.24;
      c.beginPath();
      c.arc(cx + 72 * cos(a), cy + 46 * sin(a), 1.6, 0, pi * 2);
      c.fill();
    }
    const bx = cx + 72 * cos(-0.85),
      by = cy + 46 * sin(-0.85);
    c.fillStyle = "rgba(255,255,255,0.8)";
    for (const s of [-1, 1]) {
      c.beginPath();
      c.ellipse(bx + s * 4, by - 6, 4, 6, s * 0.5, 0, pi * 2);
      c.fill();
    }
    c.fillStyle = "#e0a12c";
    c.beginPath();
    c.ellipse(bx, by, 8, 5.5, -0.3, 0, pi * 2);
    c.fill();
    c.fillStyle = "#3a2716";
    for (const d of [-2.5, 2.5]) c.fillRect(bx + d - 1, by - 5, 2.2, 10);
  });

  canvas("duetHiveSwan", 256, 148, (c, w, h) => {
    brushed(c, w, h, "#9fc6de", 4803);
    stitch(c, w, h, "#f4efe4");
    // A ripple to sit on.
    c.strokeStyle = "#5f93b8";
    c.lineWidth = 3;
    c.beginPath();
    for (let x = 52; x <= 204; x += 4) c.lineTo(x, 116 + 3 * sin(x * 0.18));
    c.stroke();
    // The swan, white, with a neck like a question mark.
    c.fillStyle = "#fbfaf4";
    c.beginPath();
    c.moveTo(84, 104);
    c.bezierCurveTo(88, 80, 140, 78, 168, 96);
    c.bezierCurveTo(176, 88, 182, 92, 180, 100);
    c.bezierCurveTo(176, 112, 120, 118, 84, 104);
    c.fill();
    c.lineWidth = 9;
    c.strokeStyle = "#fbfaf4";
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(100, 96);
    c.bezierCurveTo(86, 70, 84, 46, 98, 36);
    c.bezierCurveTo(106, 30, 114, 36, 110, 44);
    c.stroke();
    c.fillStyle = "#e8873a";
    c.beginPath();
    c.moveTo(112, 40);
    c.lineTo(124, 46);
    c.lineTo(111, 47);
    c.fill();
    c.fillStyle = "#1d1a18";
    c.beginPath();
    c.arc(104, 39, 2, 0, pi * 2);
    c.fill();
    // Her tutu: pink net in scallops round the middle.
    c.fillStyle = "rgba(242,170,196,0.85)";
    c.strokeStyle = "rgba(205,110,150,0.9)";
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(96, 90);
    for (let i = 0; i <= 8; i++) {
      const x = 96 + i * 9;
      c.quadraticCurveTo(x - 4.5, 106 + (i % 2) * 3, x, 92 + i * 0.4);
    }
    c.lineTo(168, 86);
    c.lineTo(96, 86);
    c.fill();
    c.stroke();
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.moveTo(100 + i * 8, 88);
      c.lineTo(98 + i * 8.4, 101);
      c.stroke();
    }
    // A crown of three dots, because she is the lead.
    c.fillStyle = "#f2d46b";
    for (const [x, y] of [
      [93, 28],
      [99, 25],
      [105, 27],
    ]) {
      c.beginPath();
      c.arc(x, y, 2.4, 0, pi * 2);
      c.fill();
    }
  });

  const nameBoard = (id, base, ink, seed, word, slipper) =>
    canvas(id, 256, 102, (c, w, h) => {
      brushed(c, w, h, base, seed);
      c.fillStyle = ink;
      c.font = hand("celeste", 52, "bold felt");
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(word, slipper ? 116 : 128, 54);
      if (slipper) {
        // A pink pointe shoe with its ribbons loose.
        c.fillStyle = "#eaa2b8";
        c.beginPath();
        c.ellipse(212, 58, 16, 8, -0.35, 0, pi * 2);
        c.fill();
        c.strokeStyle = "#d77a98";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(206, 54);
        c.bezierCurveTo(196, 36, 222, 30, 214, 20);
        c.moveTo(210, 54);
        c.bezierCurveTo(226, 42, 236, 44, 238, 30);
        c.stroke();
      } else {
        // Three painted petals for a full stop.
        c.fillStyle = "#c4683a";
        for (let i = 0; i < 5; i++) {
          const a = (i * 2 * pi) / 5;
          c.beginPath();
          c.ellipse(208 + 6 * cos(a), 56 + 6 * sin(a), 5, 3, a, 0, pi * 2);
          c.fill();
        }
      }
    });
  nameBoard("duetHiveDot", "#e2cc84", "#8a4a24", 4804, "Dot", false);
  nameBoard("duetHiveMadame", "#94bcd6", "#f6f2ea", 4805, "Madame", true);

  canvas("duetHoneyLabel", 160, 200, (c, w, h) => {
    c.fillStyle = "#f3e9cf";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#b8503a";
    c.lineWidth = 4;
    c.strokeRect(7, 7, w - 14, h - 14);
    c.fillStyle = "#3a3330";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = hand("celeste", 30, "pencil");
    c.fillText("Hudson St", w / 2, 44);
    c.fillText("Rooftop", w / 2, 78);
    c.font = hand("celeste", 26, "pencil");
    c.fillText("fall 2026", w / 2, 114);
    // A hexagon, and a bee leaving it.
    c.strokeStyle = "#a8742a";
    c.lineWidth = 2.5;
    c.beginPath();
    for (let i = 0; i <= 6; i++) {
      const a = (i * pi) / 3;
      c.lineTo(62 + 13 * cos(a), 156 + 13 * sin(a));
    }
    c.stroke();
    c.setLineDash([3, 4]);
    c.beginPath();
    c.moveTo(76, 152);
    c.quadraticCurveTo(92, 136, 100, 150);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = "#d39a2a";
    c.beginPath();
    c.ellipse(104, 153, 6, 4, 0.3, 0, pi * 2);
    c.fill();
  });

  canvas("duetGingham", 64, 64, (c, w, h) => {
    c.fillStyle = "#f6f1ea";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(196,64,64,0.55)";
    for (let i = 0; i < 8; i += 2) {
      c.fillRect(i * 8, 0, 8, h);
      c.fillRect(0, i * 8, w, 8);
    }
  });

  canvas("duetBeeBands", 32, 64, (c, w, h) => {
    // Top of the drawing is the waist, bottom the sting.
    const bands = ["#c9902c", "#c9902c", "#3a2614", "#d09a36", "#33210f"];
    bands.push("#c08a32", "#2b1b0d", "#2b1b0d");
    bands.forEach((col, i) => {
      c.fillStyle = col;
      c.fillRect(0, (i * h) / bands.length, w, h / bands.length + 1);
    });
  });

  canvas("duetBeeWing", 272, 136, (c, w, h) => {
    c.beginPath();
    c.moveTo(6, 62);
    c.bezierCurveTo(113, 1, 255, 1, 263, 52);
    c.bezierCurveTo(268, 109, 203, 108, 144, 98);
    c.quadraticCurveTo(51, 82, 6, 62);
    c.closePath();
    c.fillStyle = "#bdd4d8cb";
    c.fill();
    c.strokeStyle = "#6d5533";
    c.lineWidth = 4;
    c.stroke();
    c.clip();
    c.lineWidth = 2.2;
    for (const path of [
      [
        [7, 62],
        [103, 39],
        [193, 34],
        [264, 53],
      ],
      [
        [7, 62],
        [97, 59],
        [172, 70],
        [225, 59],
        [267, 68],
      ],
      [
        [11, 62],
        [112, 80],
        [167, 93],
        [253, 90],
      ],
      [
        [94, 38],
        [103, 59],
        [105, 78],
      ],
      [
        [155, 70],
        [167, 47],
        [191, 34],
        [205, 12],
      ],
      [
        [170, 70],
        [176, 90],
      ],
      [
        [195, 36],
        [212, 61],
        [232, 87],
      ],
      [
        [98, 56],
        [122, 19],
      ],
    ]) {
      c.beginPath();
      for (const p of path) c.lineTo(...p);
      c.stroke();
    }
  });
}

// ---- The hives -------------------------------------------------------------

function cinder(x, z) {
  for (const s of [-1, 1]) {
    box(x, H.block / 2 + s * 0.078, z, 0.19, 0.034, 0.39, 0x96928b, "stone");
    box(x, H.block / 2, z + s * 0.176, 0.19, 0.122, 0.038, 0x8f8b84, "stone");
  }
  box(x, H.block / 2, z, 0.19, 0.122, 0.038, 0x8f8b84, "stone");
}

function hive(h) {
  group(h.x, 0, h.z, h.yaw, () => {
    cinder(-0.12, 0);
    cinder(0.12, 0);
    const wood = 0xa07c57;
    // Floor and landing board, and the entrance reducer with its slot.
    box(0, 0.205, 0.03, 0.42, 0.03, 0.57, wood, "wood");
    for (const s of [-1, 1]) {
      box(s * 0.2, 0.23, -0.0, 0.02, 0.02, 0.51, wood, "wood");
      box(s * 0.13, SLOT.y, 0.248, 0.16, 0.02, 0.02, 0xb08c63, "wood");
    }
    box(0, 0.23, -0.248, 0.42, 0.02, 0.02, wood, "wood");
    box(0, SLOT.y, 0.218, 0.1, 0.019, 0.012, 0x130e0a);
    // The brood box and the super, with a dark seam between.
    const deepY = (H.deep0 + H.deep1) / 2,
      deepH = H.deep1 - H.deep0;
    const supY = (H.deep1 + 0.002 + H.sup1) / 2,
      supH = H.sup1 - H.deep1 - 0.002;
    box(0, deepY, 0, 0.42, deepH, 0.51, h.paint, "wood");
    box(0, supY, 0, 0.42, supH, 0.51, h.upper, "wood");
    box(0, H.deep1 + 0.001, 0, 0.416, 0.003, 0.506, 0x3a3026);
    plane(0, deepY, 0.2556, 0.42, deepH, 0xffffff, h.face);
    plane(0, supY, 0.2556, 0.42, supH, 0xffffff, h.name);
    for (const [y, ht] of [
      [deepY + 0.04, 0.03],
      [supY + 0.02, 0.025],
    ])
      for (const s of [-1, 1]) box(s * 0.2105, y, 0, 0.004, ht, 0.12, 0x5d4632, "wood");
    for (const [h0, ht] of [
      [H.deep0, deepH],
      [H.deep1 + 0.002, supH],
    ])
      for (const s of [-1, 1])
        for (const dir of [-1, 1]) {
          for (let j = 0; j < 7; j++) {
            const end = j % 2 === 0;
            box(
              s * 0.201,
              h0 + ((j + 0.5) * ht) / 7,
              dir * 0.246,
              end ? 0.02 : 0.019,
              ht / 7 - 0.0009,
              end ? 0.019 : 0.021,
              end ? 0xa87643 : 0xb08f6d,
              "wood",
            );
          }
          for (const y of [h0 + 0.015, h0 + ht - 0.015]) oval(s * 0.202, y, 0.256, 0.004, 0.004, 0.002, 0x59564e);
        }
    // Telescoping cover in galvanised tin, and a brick for the wind.
    box(0, (H.sup1 + H.lid) / 2, 0, 0.47, H.lid - H.sup1, 0.56, 0x9c9d9b, "stone", 0, 0, 0, "metal");
    box(0.04, H.lid + 0.0285, -0.05, 0.2, 0.057, 0.095, 0x9c4a35, "stone", 0.35);
    solid(0, H.lid / 2, 0.02, 0.48, H.lid, 0.6);
  });
}

// Overturned pickle bucket with the smoker, its burlap still in the nozzle,
// and a hive tool with the red end worn to steel.
function kit() {
  const x = 3.74,
    z = -5.55;
  group(x, 0, z, 0.4, () => {
    mm(() =>
      sectioned(
        "hivePail",
        [
          [0, 0],
          [0, 143],
          [8, 149],
          [342, 156],
          [352, 160],
          [360, 160],
          [360, 0],
        ],
        0xded9cc,
        "white",
        40,
      ),
    );
    for (const y of [0.18, 0.196, 0.318, 0.342]) ring(0, y, 0, 0.154, 0.003, 0xadaca1, pi / 2);
    for (const s of [-1, 1]) oval(s * 0.155, 0.305, 0, 0.013, 0.032, 0.032, 0x756d59);
    sweep(
      "pailHandle",
      [
        [-0.158, 0.305, 0, 0.003],
        [-0.139, 0.23, 0.056, 0.003],
        [0, 0.174, 0.101, 0.003],
        [0.139, 0.23, 0.056, 0.003],
        [0.158, 0.305, 0, 0.003],
      ],
      0x807966,
    );
    ring(0, 0.012, 0, 0.152, 0.012, 0xd6d1c3, pi / 2);
    ring(0, 0.09, 0, 0.148, 0.007, 0xd6d1c3, pi / 2);
    solid(0, 0.18, 0, 0.3, 0.36, 0.3);
    const top = 0.36;
    // Smoker.
    pole(-0.03, top + 0.085, 0, 0.048, 0.17, 0xb2b0a8, "white", "metal");
    for (const y of [top + 0.04, top + 0.13]) ring(-0.03, y, 0, 0.058, 0.0025, 0x8c8a84, pi / 2);
    const spout = loft(
      "beeSmoke",
      [
        [168, 48],
        [171, 52],
        [179, 51],
        [198, 39, 38, 3, 4],
        [221, 21, 20, 9, 13],
        [247, 11, 12, 17, 27],
        [262, 10, 11, 23, 35],
        [263, 8, 9, 23, 35],
        [246, 9, 10, 17, 27],
        [219, 16, 17, 9, 13],
        [199, 0, 0, 3, 4],
      ],
      32,
    );
    add(spout, -0.03, top, 0, 0.001, 0.001, 0.001, 0xa9a7a0, "white", 0, 0, 0, "metal");
    for (let j = 0; j < 16; j++) {
      const a = (j * pi) / 8;
      line(
        -0.03 + 0.058 * cos(a),
        top + 0.04,
        0.058 * sin(a),
        -0.03 + 0.058 * cos(a),
        top + 0.13,
        0.058 * sin(a),
        0.001,
        0x797466,
      );
    }
    for (const s of [0, 1])
      box(0.04 + s * 0.022, top + 0.09, 0, 0.006, 0.13, 0.075, 0x7a5638, "wood", 0, 0, s ? -0.25 : 0);
    box(0.051, top + 0.09, 0, 0.018, 0.1, 0.06, 0x5e3f2a, "white", 0, 0, -0.12);
    // Hive tool.
    group(0.07, top + 0.003, 0.09, 0.9, () => {
      box(0, 0, 0, 0.2, 0.004, 0.032, 0x8d8f91, "white", 0, 0, 0, "metal");
      box(-0.055, 0.0004, 0, 0.09, 0.0044, 0.0325, 0xa8372b, "white");
      box(0.1, 0.008, 0, 0.012, 0.004, 0.032, 0x8d8f91, "white", 0, 0, -0.9, "metal");
    });
  });
}

// A saucer of rainwater with pebbles to stand on.
function saucer() {
  const r = variation(4810);
  group(SAUCER.x, 0, SAUCER.z, 0, () => {
    mm(() =>
      sectioned(
        "beeSaucer",
        [
          [0, 0],
          [0, 94],
          [4, 101],
          [23, 118],
          [28, 120],
          [32, 117],
          [32, 112],
          [26, 110],
          [13, 99],
          [11, 94],
          [11, 0],
        ],
        0xb2623f,
        "stone",
        44,
      ),
    );
    pole(0, 0.022, 0, 0.105, 0.002, 0x56646b, "white", "glaze");
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        d = 0.03 + 0.065 * r();
      add(
        "ball",
        d * cos(a),
        0.024,
        d * sin(a),
        r(0.022, 0.034),
        r(0.012, 0.02),
        r(0.02, 0.03),
        [0x9b968d, 0x7f7a73, 0xb9b1a2][i % 3],
        "stone",
        0,
        r(0, pi),
      );
    }
  });
}

// The jar on the party wall.
function jar() {
  const { x, y, z } = JAR;
  group(x, y, z, 0, () => {
    // Six flat faces with rounded arrises, a separate meniscus and gathered cotton.
    if (!shapes.honeySkirt) {
      for (const [key, profile] of [
        [
          "honeyGlass",
          [
            [0, 0],
            [0, 30],
            [2, 33],
            [5, 34],
            [77, 34],
            [82, 33],
            [86, 30],
            [93, 30],
            [93, 27],
            [87, 27],
            [81, 31],
            [6, 31],
            [4, 28],
            [4, 0],
          ],
        ],
        [
          "honeyFill",
          [
            [4, 0],
            [4, 29],
            [7, 31],
            [74, 31],
            [73, 28],
            [73, 0],
          ],
        ],
        [
          "honeySkirt",
          [
            [75, 43],
            [85, 37],
            [90, 33],
            [96, 34],
            [104, 31],
            [106, 27],
            [106, 0],
          ],
        ],
      ]) {
        const n = 72,
          g = shapes[loft(key, profile, n)],
          p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const a = ((i % n) * 2 * pi) / n;
          const fold = key === "honeySkirt";
          const k = fold
            ? 1 + 0.06 * sin(11 * a) * Math.min(1, Math.abs(92 - p.getY(i)) / 14)
            : 0.866 / Math.cos((((i % 12) - 6) * pi) / 36);
          p.setXYZ(i, p.getX(i) * k, p.getY(i) + (fold && p.getY(i) < 89 ? sin(7 * a) * 3 : 0), p.getZ(i) * k);
        }
        g.computeVertexNormals();
      }
    }
    add("honeyGlass", 0, 0, 0, 0.001, 0.001, 0.001, 0xffebc2, "white", 0, 0, 0, "glass");
    add("honeyFill", 0, 0, 0, 0.001, 0.001, 0.001, 0xc87919);
    pole(0, 0.095, 0, 0.03, 0.012, 0xc9a24a, "white", "metal");
    add("honeySkirt", 0, 0, 0, 0.001, 0.001, 0.001, 0xffffff, "duetGingham");
    ring(0, 0.091, 0, 0.034, 0.00165, 0xeadbba, pi / 2);
    // The flat face toward the deck carries the label.
    plane(-0.0297, 0.04, 0, 0.03, 0.038, 0xffffff, "duetHoneyLabel", -pi / 2);
  });
}

// ---- A bee, built with its wing hinge at the origin, nose +z ---------------

const FEET = 0.0062; // hinge height above whatever it stands on
function beeBody() {
  mm(() => {
    sweep(
      "honeyAbdomen",
      [
        [0, -3.6, -8.9, 0],
        [0, -3.5, -7.9, 1.3],
        [0, -3, -6, 2.17],
        [0, -2.6, -3.6, 2.03],
        [0, -2.5, -1, 0.96],
      ],
      0xffffff,
      "duetBeeBands",
      10,
      12,
    );
    sweep(
      "honeyThorax",
      [
        [0, -2.3, -2, 1.1],
        [0, -2.2, -0.6, 2.14],
        [0, -2.3, 0.86, 2],
        [0, -2.4, 2.5, 1.2],
        [0, -2.9, 3.48, 1.59],
        [0, -3.6, 4.8, 0],
      ],
      0xffffff,
      coat("beeVelvet", ["#33211b", "#30231a", "#ad752e", "#896432"], undefined, true),
      10,
      12,
    );
    for (const s of [-1, 1]) {
      sweep(
        "beeEye" + s,
        [
          [s * 0.84, -4.1, 3.6, 0],
          [s * 1.2, -3.3, 3.76, 0.71],
          [s * 1.19, -2.6, 3.6, 0.69],
          [s * 0.88, -1.9, 3.41, 0],
        ],
        0x191210,
        "white",
        7,
        6,
      );
      sweep(
        "beeFeel" + s,
        [
          [s * 0.53, -2, 4.32, 0.16],
          [s * 1.24, 0.12, 5.15, 0.14],
          [s * 1.54, 0.17, 5.4, 0.13],
          [s * 2, -0.31, 7.25, 0.21],
          [s * 2, -0.35, 7.5, 0],
        ],
        0x261a0e,
        "white",
        5,
        9,
      );
      for (let j = -1; j <= 1; j++)
        sweep(
          "beeFoot" + s + j,
          [
            [s * 1, -3, 1.19 * j, 0.28],
            [s * 2.6, -3.4, 2 * j, 0.31],
            [s * 3, -3.3, 2.35 * j, 0.22],
            [s * 3.55, -5.7, 3 * j, j < 0 ? 0.42 : 0.19],
            [s * 4.2, -6.1, 3.3 * j, 0.13],
            [s * 4.74, -6.14, 3.5 * j, 0],
          ],
          0x261c10,
          "white",
          5,
          9,
        );
    }
  });
}
function beeWing(s) {
  // The narrower hind wing hooks under the forewing along the trailing vein.
  plane(s * 0.0036, 0, -0.0023, 0.0067, 0.0029, 0xe4e5d7, "duetBeeWing", s * 0.43, -pi / 2);
  plane(s * 0.0044, 0.0002, -0.0012, 0.0085, 0.0042, 0xffffff, "duetBeeWing", s * 0.16, -pi / 2);
}
function beePollen() {
  for (const s of [-1, 1])
    ball(
      s * 0.003,
      -0.0058,
      -0.0021,
      0.0023,
      0.0024,
      0.0026,
      0xe9a426,
      "white",
      "fur",
    );
}

// ---- Behaviour -------------------------------------------------------------

const bezier = (a, b, c, d, t, out) => {
  const u = 1 - t;
  return out
    .copy(a)
    .multiplyScalar(u * u * u)
    .addScaledVector(b, 3 * u * u * t)
    .addScaledVector(c, 3 * u * t * t)
    .addScaledVector(d, t * t * t);
};
const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

export function beehives() {
  paint();
  const r = variation(4820);
  const debug = { warm: false };
  let alert = { until: -1, hive: 0, pending: false };

  // Late October, after rain: at most two thirds of the usual coming and
  // going, and nothing once the lanterns are lit.
  const activity = () =>
    debug.warm ? 1 : max(0, min(1, 1 - lampPower.value * 1.6)) * 0.66;

  const bees = [];
  HIVES.forEach((h, hi) => {
    const slot = hivePoint(h, 0, SLOT.y, SLOT.z),
      edge = hivePoint(h, 0, BOARD.y, BOARD.z);
    const add1 = (role, extra = {}) =>
      bees.push({
        hive: h,
        hi,
        slot,
        edge,
        role,
        i: bees.length,
        k: r(),
        phase: r() * pi * 2,
        pos: slot.clone(),
        vel: new T.Vector3(),
        heading: h.yaw,
        pitch: 0,
        roll: 0,
        fold: 1.2,
        flap: 0,
        hidden: true,
        pollen: false,
        state: "home",
        t0: 0,
        next: r(0, 12),
        last: -1,
        B: new T.Matrix4(),
        ...extra,
      });
    for (let j = 0; j < 3; j++)
      add1("guard", { gx: r(-0.12, 0.12), gz: r(0.27, 0.3), j });
    for (let j = 0; j < 3; j++) add1("orient", { j });
    for (let j = 0; j < 10; j++) {
      const b = {
        lane: [
          r(-0.4, 0.4),
          r(-1.6, 1.6),
          r(-3.5, 3.5),
          r(-1, 1.5),
          r(-1, 1.5),
        ],
        dur: r(3.6, 5.2),
      };
      // Some start the afternoon already out.
      if (r() < 0.5) Object.assign(b, { state: "away", next: r(0, 14) });
      add1("forage", b);
    }
    add1("drink", { spot: [SAUCER.x - 0.04 + hi * 0.07, -0.02 + hi * 0.05] });
  });

  const tmpV = new T.Vector3(),
    prev = new T.Vector3(),
    E = new T.Euler(),
    Ry = new T.Matrix4(),
    Rz = new T.Matrix4();

  function lane(b) {
    const [a, l1, l2, dy, dz] = b.lane,
      e = b.edge;
    return [
      tmpV.set(e.x, e.y + 0.03, e.z + 0.02).clone(),
      new T.Vector3(e.x + a, 1.75, -5.6),
      new T.Vector3(e.x + l1, 3.0, -1.0),
      new T.Vector3(e.x + l2, -3 + dy, 7.5 + dz),
    ];
  }

  function face(b, dir, pitchK = 0.6) {
    if (dir.lengthSq() < 1e-12) return;
    b.heading = atan2(dir.x, dir.z);
    b.pitch = -atan2(dir.y, hypot(dir.x, dir.z)) * pitchK;
  }

  function walkTo(b, target, dt, speed = 0.025) {
    tmpV.subVectors(target, b.pos);
    const d = tmpV.length();
    if (d > 1e-4) {
      const step = min(d, speed * dt);
      b.heading = atan2(tmpV.x, tmpV.z);
      b.pos.addScaledVector(tmpV, step / d);
    }
    b.pitch = 0;
    b.roll = 0;
    b.fold = 1.2;
    b.flap = 0;
    return d < 0.002;
  }

  function hoverTo(b, target, dt, rate = 5, look) {
    prev.copy(b.pos);
    b.pos.lerp(target, 1 - exp(-dt * rate));
    tmpV.subVectors(b.pos, prev);
    if (look) face(b, look, 0.4);
    else if (dt > 0) face(b, tmpV);
    b.roll = 0;
    b.fold = 0.25;
  }

  // Where a guard comes out to: between the hive and your face, no more
  // than half a metre out, each guard a little to one side.
  const eyeLocal = () => toLocal(eye.position);

  function think(b, time) {
    if (time === b.last) return;
    const dt = b.last < 0 ? 0 : min(0.1, max(0, time - b.last));
    b.last = time;
    // A touch has no clock of its own, so the first bee to move after it
    // opens the six seconds the guards stay out.
    if (alert.pending) {
      alert.until = time + 6;
      alert.pending = false;
    }
    const act = activity();
    const h = b.hive;
    const fwdYaw = h.yaw;
    b.flap = 0;

    if (b.role === "guard") {
      const alerted = time < alert.until && alert.hive === b.hi;
      if (alerted) {
        const me = eyeLocal();
        tmpV.subVectors(me, b.slot);
        const d = tmpV.length();
        const out = min(0.5, d * 0.5);
        const target = b.slot
          .clone()
          .addScaledVector(tmpV.normalize(), out)
          .add(
            new T.Vector3(
              (b.j - 1) * 0.07 + 0.012 * sin(time * 5 + b.phase),
              0.05 + 0.02 * sin(time * 3.3 + b.phase) + b.j * 0.02,
              0.01 * cos(time * 4.1 + b.phase),
            ),
          );
        b.hidden = false;
        b.state = "up";
        hoverTo(b, target, dt, 4, me.clone().sub(b.pos));
        b.flap = 0.8 * sin(time * 97 + b.phase);
        return;
      }
      const onDuty = act > 0.02 && b.j < 2;
      if (b.state === "up") {
        // Back down to the board before walking in or resuming the watch.
        const home = hivePoint(h, b.gx, BOARD.y + FEET, b.gz);
        hoverTo(b, home, dt, 4);
        b.flap = 0.8 * sin(time * 97 + b.phase);
        if (b.pos.distanceTo(home) < 0.01) b.state = onDuty ? "watch" : "in";
        return;
      }
      if (onDuty) {
        if (b.hidden) {
          b.hidden = false;
          b.pos.set(b.slot.x, BOARD.y + FEET, b.slot.z);
          b.state = "watch";
        }
        // Pace the board; the second guard stands facing the slot and fans.
        if (b.j === 1 && sin(time * 0.21 + b.phase) > 0.2) {
          const spot = hivePoint(h, b.gx * 0.5, BOARD.y + FEET, 0.285);
          walkTo(b, spot, dt, 0.02);
          b.heading = fwdYaw + pi;
          b.pitch = 0.15;
          b.fold = 0.45;
          b.flap = 0.55 * sin(time * 71 + b.phase);
        } else {
          const gx = 0.12 * sin(time * 0.37 + b.phase),
            gz = 0.284 + 0.018 * sin(time * 0.53 + b.phase * 2);
          walkTo(b, hivePoint(h, gx, BOARD.y + FEET, gz), dt, 0.018);
        }
      } else if (!b.hidden) {
        if (
          walkTo(
            b,
            tmpV.set(b.slot.x, BOARD.y + FEET, b.slot.z).clone(),
            dt,
            0.03,
          )
        )
          b.hidden = true;
      }
      return;
    }

    if (b.role === "orient") {
      // Young bees learning the front of the box: loops in the air facing it.
      const on = act > 0.3 && sin(time * 0.05 + b.phase) > -0.4;
      const w = 1.1 + 0.25 * b.j;
      const t = time * w + b.phase;
      const target = on
        ? hivePoint(
            h,
            0.32 * sin(t),
            0.42 + 0.14 * sin(2 * t + b.j) + 0.06 * b.j,
            0.45 + 0.18 * sin(2 * t) + 0.12 * b.j,
          )
        : b.slot;
      if (on && b.hidden) {
        b.hidden = false;
        b.pos.copy(b.slot);
      }
      if (b.hidden) return;
      prev.copy(b.pos);
      b.pos.lerp(target, 1 - exp(-dt * 2.4));
      tmpV.subVectors(b.slot, b.pos);
      face(b, on ? tmpV : prev.sub(b.pos).negate(), 0.3);
      b.roll = 0.3 * cos(t);
      b.fold = 0.25;
      b.flap = 0.8 * sin(time * 97 + b.phase);
      if (!on && b.pos.distanceTo(b.slot) < 0.02) b.hidden = true;
      return;
    }

    if (b.role === "forage") {
      const L = () => lane(b);
      if (b.state === "home") {
        b.hidden = true;
        b.pos.copy(b.slot);
        if (time > b.next && b.k < act * 1.3) {
          b.state = "walkOut";
          b.hidden = false;
          b.pos.set(b.slot.x, BOARD.y + FEET, b.slot.z);
          b.t0 = time;
        }
      } else if (b.state === "walkOut") {
        const e = tmpV
          .set(b.edge.x + 0.03 * (b.k - 0.5), BOARD.y + FEET, b.edge.z)
          .clone();
        if (walkTo(b, e, dt, 0.035)) {
          b.state = "out";
          b.t0 = time;
        }
      } else if (b.state === "out" || b.state === "in") {
        const u = (time - b.t0) / b.dur;
        const [p0, p1, p2, p3] = L();
        const s = b.state === "out" ? smooth(u) : 1 - smooth(u);
        prev.copy(b.pos);
        bezier(p0, p1, p2, p3, s, b.pos);
        b.pos.x += 0.03 * sin(time * 6 + b.phase);
        b.pos.y += 0.02 * sin(time * 9 + b.phase);
        if (dt > 0) face(b, tmpV.subVectors(b.pos, prev));
        b.roll = 0.25 * sin(time * 2 + b.phase);
        b.fold = 0.2;
        b.flap = 0.8 * sin(time * 97 + b.phase);
        // Too far to see by the time it is over the street.
        b.hidden = s > 0.88;
        if (u >= 1) {
          if (b.state === "out") {
            b.state = "away";
            b.next = time + r(8, 26);
            b.hidden = true;
          } else {
            b.state = "land";
            b.t0 = time;
          }
        }
      } else if (b.state === "away") {
        b.hidden = true;
        if (time > b.next) {
          b.state = "in";
          b.t0 = time;
          b.pollen = r() < 0.6;
        }
      } else if (b.state === "land") {
        const spot = tmpV
          .set(b.edge.x + 0.03 * (b.k - 0.5), BOARD.y + FEET, b.edge.z)
          .clone();
        hoverTo(b, spot, dt, 6);
        b.flap = 0.8 * sin(time * 97 + b.phase);
        if (b.pos.distanceTo(spot) < 0.004) b.state = "walkIn";
      } else if (b.state === "walkIn") {
        if (
          walkTo(
            b,
            tmpV.set(b.slot.x, BOARD.y + FEET, b.slot.z).clone(),
            dt,
            0.03,
          )
        ) {
          b.state = "home";
          b.hidden = true;
          b.pollen = false;
          b.next = time + r(5, 18) / max(0.2, act);
        }
      }
      return;
    }

    if (b.role === "drink") {
      const spot = new T.Vector3(
        b.spot[0],
        0.024 + 0.008 + FEET,
        SAUCER.z + b.spot[1],
      );
      const on = act > 0.2;
      if (b.state === "home") {
        b.hidden = true;
        b.pos.copy(b.slot);
        if (on && time > b.next) {
          b.state = "go";
          b.t0 = time;
          b.from = b.edge.clone().setY(BOARD.y + FEET);
        }
      } else if (b.state === "go" || b.state === "back") {
        const u = smooth((time - b.t0) / 1.8);
        const a = b.state === "go" ? b.from : spot,
          c = b.state === "go" ? spot : b.from;
        prev.copy(b.pos);
        b.pos.lerpVectors(a, c, u);
        b.pos.y += 0.35 * sin(pi * u);
        b.hidden = false;
        if (dt > 0) face(b, tmpV.subVectors(b.pos, prev));
        b.fold = 0.2;
        b.flap = 0.8 * sin(time * 97 + b.phase);
        if (u >= 1) {
          if (b.state === "go") {
            b.state = "drink";
            b.until = time + r(12, 30);
          } else {
            b.state = "home";
            b.hidden = true;
            b.next = time + r(6, 20);
          }
          b.t0 = time;
        }
      } else if (b.state === "drink") {
        // Head down to the water's edge, the abdomen pumping.
        b.pos.copy(spot);
        b.pos.y += 0.0004 * sin(time * 7 + b.phase);
        b.heading = b.phase;
        b.pitch = 0.25;
        b.fold = 1.2;
        if (time > b.until || !on) {
          b.state = "back";
          b.t0 = time;
        }
      }
    }
  }

  const pose = (b, part, pivot) => (mat, time) => {
    think(b, time);
    if (b.hidden || (part === "pollen" && !b.pollen)) {
      mat
        .makeScale(1e-4, 1e-4, 1e-4)
        .setPosition(b.slot.x - pivot.x, b.slot.y, b.slot.z - pivot.z);
      return false;
    }
    mat
      .makeRotationFromEuler(E.set(b.pitch, b.heading, b.roll, "YXZ"))
      .setPosition(b.pos.x - pivot.x, b.pos.y, b.pos.z - pivot.z);
    if (part === 1 || part === -1)
      mat
        .multiply(Ry.makeRotationY(part * b.fold))
        .multiply(Rz.makeRotationZ(part * b.flap));
    return false;
  };

  const R = 30;
  group(ROOF.x, ROOF.y, ROOF.z, ROOF.yaw, () => {
    HIVES.forEach(hive);
    kit();
    saucer();
    jar();
    for (const b of bees) {
      const pivot = b.hive;
      group(pivot.x, 0, pivot.z, 0, () => {
        animateParts(0, 0, 0, pose(b, 0, pivot), beeBody, R);
        animateParts(0, 0, 0, pose(b, 1, pivot), () => beeWing(-1), R);
        animateParts(0, 0, 0, pose(b, -1, pivot), () => beeWing(1), R);
        animateParts(0, 0, 0, pose(b, "pollen", pivot), beePollen, R);
      });
    }

    HIVES.forEach((h, hi) => {
      const p = hivePoint(h, 0, 0.36, 0.27);
      let heard = false;
      touch(p.x, p.y, p.z, 0.2, 0.9, "Listen at the hive", (audio) => {
        alert = { until: -1, hive: hi, pending: true };
        audio?.toy?.("whirr");
        if (!heard) {
          heard = true;
          worked.listen?.("egg", {
            id: "beehives",
            name: "Dot and Madame",
            line: "Listened at Celeste’s hives on the roof of 48. Two jars went to Imani for the cake; the third is on the wall, under gingham.",
          });
        }
      });
    });
  });

  if (typeof window !== "undefined")
    window.__duetBees = {
      warm: (on = true) => (debug.warm = on),
      listen: (hi = 0) => (alert = { until: -1, hive: hi, pending: true }),
    };
}
