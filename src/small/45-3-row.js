// 45, third floor, Sun and Joe Park's room: Sun's row of houses along the
// skirting, at 7 cm. Five houses of Forty-sixth Street in Sunset Park, the
// block the family left, built of card and balsa so that each first grader
// Sun ever photographed on her steps has a window in the right house. The
// stoop of the middle one can be climbed and its parlour door is open: the
// photographs are pasted in the windows facing the street, and from inside
// one reads their backs, in Sun's pen. One window has a picture of her
// thumb. Built in the storey's frame; the row's middle against a wall at
// (x, z), the street side of the houses toward local +z after 'yaw'.
import { ball, box, group, line, plane, point, pole } from '../render.js';
import { terrain } from '../perches.js';
import { photograph } from '../printshop.js';
import { cell, ink, pen, pi, found, region } from './kit-45-47.js';

const sun = pen('sun');
const backs = [
  ['row45a', 'Rosa Q. · 1st gr.|Sept. ’03|the new shoes'],
  ['row45b', 'me|(thumb)|third try'],
];
for (const [key, text] of backs)
  cell(key, 0.7, (c, w) => {
    sun(c, text.replaceAll('|', '\n'), 16, 56, 34, w - 24);
  });

const brick = [0x9a4a36, 0x7e3c2e, 0xa65a3e, 0x8a5440, 0x6e4232],
  trim = [0xe8dcc0, 0x3a3a34, 0xd8c8a0, 0x2a3a30, 0xe0d2b4];
const W = 0.19,
  D = 0.22,
  H = 0.33,
  P = 0.056; // the parlour floor

export function row45(x, z, yaw) {
  group(x, 0, z, yaw, () => {
    for (let i = 0; i < 5; i++) house(i, (i - 2) * 0.2);
    stoopTerrain(0);
  });
  const a = local(x, z, yaw, -0.09, 0.012),
    b = local(x, z, yaw, 0.09, D - 0.01);
  found(region(a, b, [0.07], 0.12), '45-3-row', 'Forty-sixth Street', 'You climbed the stoop of the middle house in Sun Park’s row at 7 cm and read the backs of the photographs.');
}
function local(x, z, yaw, u, v) {
  return [x + u * Math.cos(yaw) + v * Math.sin(yaw), z - u * Math.sin(yaw) + v * Math.cos(yaw)];
}

function house(i, cx) {
  const b = brick[i],
    t = trim[i],
    open = i === 2;
  // Party walls and the back, then the front in pieces round its openings.
  for (const s of [-1, 1]) box(cx + s * (W / 2 - 0.003), H / 2, D / 2, 0.006, H, D, b);
  box(cx, H / 2, 0.004, W, H, 0.006, b);
  // The front: the parlour door on the right, two windows to each floor.
  const door = cx + 0.05,
    dw = 0.045,
    dh = 0.09,
    f = D - 0.003;
  const floorsY = [P + 0.012, P + 0.125, P + 0.202];
  // Solid parts of the facade: columns between openings, the base, bands.
  const cols = [cx - W / 2, cx - 0.075, cx - 0.035, cx - 0.005, door - dw / 2, door + dw / 2, cx + W / 2];
  // The base, under the parlour floor, broken where the stoop meets the door.
  box((cx - W / 2 + door - dw / 2) / 2, P / 2, f, door - dw / 2 - cx + W / 2, P, 0.006, b);
  box((door + dw / 2 + cx + W / 2) / 2, P / 2, f, cx + W / 2 - door - dw / 2, P, 0.006, b);
  // Piers between the openings, full height above the parlour floor.
  for (const [a0, a1] of [
    [cols[0], cols[1]],
    [cols[2], cols[3]],
    [cols[3], cols[4]],
    [cols[5], cols[6]],
  ])
    box((a0 + a1) / 2, (P + H) / 2, f, a1 - a0, H - P, 0.006, b);
  // Over and under the windows of each floor, and over the door.
  for (const [k, y0] of floorsY.entries()) {
    const top = y0 + 0.062,
      next = floorsY[k + 1] ?? H;
    box(cx - 0.055, (next + top) / 2, f, 0.04, next - top, 0.006, b);
    // Upper floors have a window over the door too.
    if (k) {
      box(door, (next + top) / 2, f, dw, next - top, 0.006, b);
      box(door, top + 0.004, f + 0.004, dw + 0.008, 0.006, 0.01, t);
      box(door, y0 - 0.006, f + 0.004, dw + 0.008, 0.004, 0.01, t);
    }
    box(cx - 0.055, y0 - 0.004, f + 0.004, 0.048, 0.004, 0.012, t);
    box(cx - 0.055, top + 0.004, f + 0.004, 0.048, 0.006, 0.01, t);
  }
  box(door, (P + dh + floorsY[1]) / 2, f, dw, floorsY[1] - P - dh, 0.006, b);
  box(cx - 0.055, P + 0.006, f, 0.04, 0.012, 0.006, b);
  // Sashes: the photographs face the street; their backs face in.
  for (const [k, y0] of floorsY.entries())
    for (const wx of k ? [cx - 0.055, door] : [cx - 0.055]) {
      const n = (i * 7 + k * 3 + (wx > cx ? 1 : 0)) % 16;
      const thumb = open && k === 1 && wx > cx;
      const span = wx > cx ? dw : 0.04;
      for (const s of [-1, 1])
        box(wx + s * (span / 2 - 0.001), y0 + 0.031, f + 0.003, 0.002, 0.062, 0.003, t);
      box(wx, y0 + 0.031, f - 0.002, span, 0.062, 0.002, 0x2a2622);
      if (thumb) {
        plane(wx, y0 + 0.031, f + 0.0012, 0.032, 0.046, 0xd8987a);
        plane(wx + 0.006, y0 + 0.024, f + 0.0016, 0.016, 0.026, 0xe8b496);
      } else photograph(n, wx, y0 + 0.031, f + 0.0012, 0.034);
      box(wx, y0 + 0.031, f + 0.002, 0.002, 0.062, 0.002, t);
    }
  // The parlour window, from inside: the back of a photograph and its name.
  if (open) {
    plane(cx - 0.055, floorsY[0] + 0.031, f - 0.0035, 0.034, 0.034, 0xf2ead8, 'white', pi);
    ink('row45a', cx - 0.055, floorsY[0] + 0.031, f - 0.0039, 0.03, pi);
  }
  // Cornice, roof edge, and a bracket under each end.
  box(cx, H + 0.006, f + 0.008, W + 0.004, 0.012, 0.022, t);
  box(cx, H - 0.006, f + 0.004, W, 0.008, 0.012, t);
  box(cx, H + 0.001, D / 2, W, 0.002, D, 0x3a3634);
  for (const s of [-1, 1]) {
    box(cx + s * 0.081, H - 0.008, f + 0.01, 0.009, 0.021, 0.012, t);
    box(cx + s * 0.091, H + 0.006, D / 2, 0.007, 0.008, D, b);
  }
  const chimneyX = cx + (i % 2 ? -0.063 : 0.063);
  box(chimneyX, H + 0.016, 0.057, 0.023, 0.032, 0.04, b);
  box(chimneyX, H + 0.033, 0.057, 0.027, 0.004, 0.044, t);
  for (const z of [0.049, 0.065]) pole(chimneyX, H + 0.035, z, 0.006, 0.001, 0x2a2420);
  // Glued scraps of card make up the door case and transom.
  for (const s of [-1, 1])
    box(door + s * (dw / 2 + 0.0015), P + dh / 2, f + 0.004, 0.003, dh, 0.006, t);
  box(door, P + dh + 0.004, f + 0.005, dw + 0.014, 0.008, 0.013, t);
  // The stoop: treads and risers as planes, so they are not walls.
  const steps = 7,
    rise = P / steps,
    going = 0.013;
  for (let k = 0; k < steps; k++) {
    const y = rise * (k + 1),
      zt = f + going * (steps - k) - going / 2;
    plane(door, y, zt, dw + 0.01, going, 0xb8a890, 'white', 0, -pi / 2);
    plane(door, y - rise / 2, zt + going / 2, dw + 0.01, rise, 0x9a8a72);
  }
  for (const s of [-1, 1]) {
    // The stoop's cheek walls and iron rails.
    const railX = door + s * (dw / 2 + 0.005);
    for (let k = 0; k < steps; k++) {
      const height = P - k * rise, zt = f + (k + 0.5) * going;
      plane(railX, height / 2, zt, going, height, 0x8a7a64, 'white', (s * pi) / 2);
      if (k % 2 === 0) pole(railX, height + 0.019, zt, 0.00115, 0.04, 0x272729);
    }
    line(railX, P + 0.039, f + going / 2, railX, rise + 0.039, f + going * (steps - 0.5), 0.0016, 0x222222);
    ball(railX, rise + 0.04, f + going * (steps - 0.5), 0.005, 0.005, 0.005, 0x615344);
  }
  // The parlour door, open, and the parlour floor and ceiling beyond it.
  if (open) {
    box(door - dw / 2 + 0.002, P + dh / 2, f - 0.02, 0.003, dh, 0.04, t);
    plane(cx, P, D / 2, W - 0.012, D - 0.008, 0x8a6a48, 'wood', 0, -pi / 2);
    plane(cx, P + 0.115, D / 2, W - 0.012, D - 0.008, 0xf0e6d0, 'white', 0, pi / 2);
    // From inside, the other parlour window: her thumb's back.
    plane(door, floorsY[1] + 0.031, f - 0.0035, 0.032, 0.032, 0xf2ead8, 'white', pi);
    ink('row45b', door, floorsY[1] + 0.031, f - 0.0039, 0.028, pi);
    // A cardboard staircase going up, as in the real house.
    for (let k = 0; k < 8; k++) box(cx - 0.06, P + 0.006 + k * 0.012, 0.03 + k * 0.014, 0.03, 0.012, 0.014, 0xc8b49a);
  } else {
    box(door, P + dh / 2, f - 0.001, dw, dh, 0.004, t);
    box(door, P + 0.062, f + 0.0013, 0.033, 0.041, 0.0009, 0x273339);
    box(door, P + 0.062, f + 0.002, 0.002, 0.041, 0.001, t);
    box(door, P + 0.022, f + 0.002, 0.033, 0.025, 0.002, t);
    ball(door + 0.016, P + 0.038, f + 0.004, 0.006, 0.006, 0.006, 0xbd904e);
  }
}
// The middle stoop and the parlour floor, for a visitor of 7 cm or less.
function stoopTerrain(cx) {
  const door = cx + 0.05,
    steps = 7,
    going = 0.013,
    f = D - 0.003;
  terrain(point(cx, 0, D / 2 + 0.05), point(cx + 1, 0, D / 2 + 0.05), W, D + 0.1, (u, v, last, h) => {
    if (h > 0.071) return NaN;
    const x = cx + u,
      z = D / 2 + 0.05 + v;
    if (z < f) return P;
    const k = Math.floor((z - f) / going);
    if (Math.abs(x - door) < 0.03 && k < steps) return P - (P / steps) * k;
    return 0;
  });
}
