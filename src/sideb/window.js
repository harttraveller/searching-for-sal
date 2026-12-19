import { loft } from '../assets/profiles.js';
import { add } from '../render.js';
// What Side B shows the street, and the tabs on June's notice. Each window
// has a painted riser with sleeves on wire easels facing out: the estate
// lot from Bank Street on the left with Theo's card, the Owl's October
// bill and the Park Row Trio on the right. A clip lamp in each. On the
// notice wall the bass player's tabs tear off. Built in the shop frame.
import { box, group, line, pi, pole, solid } from '../render.js';
import { slide } from '../works.js';
import { plate } from '../printshop.js';
import { hangOn } from '../art/hanging.js';
import { brass } from '../block.js';
import { slip, tag } from './sheet.js';
import './words.js';

const record = 'LPjackets',
  riser = 0x2e4a5c,
  backs = [0x43261b, 0xe6dabb, 0x181b21, 0x94918b, 0x553336];

// A sleeve on a wire easel, its face to the street.
function easel(i, x, y, z, yaw = 0, size = 0.31) {
  group(x, y, z, yaw, () => {
    group(
      0,
      size / 2,
      0,
      0,
      () => {
        box(0, 0, 0, size, size, 0.006, backs[i % 5]);
        plate(record, i, 0, 0, 0.0035, size * 0.99, size * 0.99);
      },
      1,
      -0.17,
    );
    const wire = (a, b) => line(...a, ...b, 0.0018, 0x2a2826, 'pole', 'white', 'metal');
    const top = size * 0.66,
      back = -(top - size / 2) * Math.tan(0.17) - 0.003,
      lip = (size / 2) * Math.sin(0.17);
    for (const s of [-1, 1]) {
      const foot = [s * 0.09, 0.002, -0.074],
        toe = [s * 0.09, 0.002, lip + 0.009];
      wire(foot, [s * 0.061, top, back]);
      wire(foot, toe);
      wire(toe, [s * 0.09, 0.019, lip + 0.005]);
    }
    wire([-0.061, top, back], [0.061, top, back]);
    wire([-0.09, 0.002, lip], [0.09, 0.002, lip]);
  });
}
function lamp(x, h, z) {
  // A clip spot on the riser's edge, turned up at the sleeves.
  group(x, h, z, pi, () => {
    box(0, 0.012, 0, 0.04, 0.024, 0.05, 0x1d1c1a, 'white', 0, 0, 0, 'metal');
    line(0, 0.024, 0, 0, 0.2, 0.03, 0.004, brass, 'pole', 'white', 'metal');
    group(
      0,
      0.22,
      0.04,
      0,
      () => {
        const shade = loft(
          'clipSpot',
          [
            [-0.044, 0.044],
            [-0.041, 0.046],
            [0.011, 0.043],
            [0.025, 0.036],
            [0.036, 0.02],
            [0.046, 0.018],
            [0.046, 0],
          ],
          32,
        );
        add(shade, 0, 0, 0, 1, 1, 1, 0x1d1c1a, 'white', 0, 0, 0, 'metal');
        pole(0, -0.038, 0, 0.042, 0.007, 0xffe2a8, 'white', 'glow');
      },
      1,
      0.9,
    );
  });
}

export function windows() {
  const h = 0.42;
  // Left bay: the Bank Street estate lot, mostly jazz.
  group(-2.17, 0, -0.3, 0, () => {
    box(0, h / 2, 0, 2.3, h, 0.42, riser, 'wood');
    solid(0, h / 2, 0, 2.3, h, 0.42);
    box(0, h + 0.005, 0, 2.32, 0.01, 0.44, 0x7a6248, 'wood');
    box(-0.45, h + 0.09, -0.08, 0.5, 0.18, 0.24, 0x3a3a38, 'wood');
    [
      [-0.95, h, 0.05, 0.12, 33],
      [-0.6, h, 0.1, -0.08, 35],
      [-0.45, h + 0.18, -0.06, 0.03, 86],
      [-0.2, h, 0.1, 0.1, 89],
      [0.25, h, 0.04, -0.15, 93],
      [0.6, h, 0.1, 0.05, 97],
      [0.95, h, 0.0, -0.1, 51],
    ].forEach(([x, y, z, yaw, i]) => easel(i, x, y, z, yaw));
    // Theo's card, propped against a sleeve, read from the street.
    group(0.05, h + 0.005, 0.14, 0.05, () => slip('sbWindow', 0, 0.065, 0, 0.18, 0xfbf3de), 1, -0.3);
    lamp(1.05, h, 0.18);
  });
  // Right bay: the October bill and the trio's record.
  group(2.65, 0, -0.3, 0, () => {
    box(0, h / 2, 0, 2.6, h, 0.42, riser, 'wood');
    solid(0, h / 2, 0, 2.6, h, 0.42);
    box(0, h + 0.005, 0, 2.62, 0.01, 0.44, 0x7a6248, 'wood');
    // A board on two blocks, the bill pinned to its front.
    box(-0.9, h + 0.42, -0.05, 0.62, 0.84, 0.018, 0x3b3530, 'wood');
    hangOn('sideb:window', -0.9, h + 0.46, -0.04, 0, 0.5, 0.72);
    [
      [-0.3, h, 0.06, 0.1, 0],
      [0.08, h, 0.12, -0.05, 25],
      [0.42, h, 0.05, 0.12, 57],
      [0.78, h, 0.1, -0.1, 65],
      [1.12, h, 0.02, 0.06, 21],
    ].forEach(([x, y, z, yaw, i]) => easel(i, x, y, z, yaw));
    lamp(-0.25, h, 0.18);
  });
}

// The bass player's notice: four of five tabs left, each torn off by hand.
export function tearOffs() {
  for (const j of [-2, -1, 0, 2]) {
    const x = 3.543 + j * 0.062;
    slide(
      x,
      1.652,
      -7.657,
      [0.02, -4, 0.4],
      {
        title: ['Tear off a number', 'Tear off a number'],
        sound: 'none',
        kind: 'tab',
        time: 0.12,
        reach: 1.65,
        then: (open, audio, notify) => {
          audio.sideB?.('tab');
          notify('June  ·  212 555 0124', 3600);
        },
      },
      () => {
        box(x, 1.652, -7.657, 0.057, 0.112, 0.002, 0xe6d6b3);
        tag('sbTab', x, 1.652, -7.6555, 0.1, 0, 0, pi / 2);
      },
    );
  }
}
