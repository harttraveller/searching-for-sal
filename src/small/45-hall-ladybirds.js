// 45, the stair hall on the fourth floor, at 8 mm: Asian lady beetles
// (Harmonia axyridis) come in at the first cold nights and gather to sit
// out the winter in a crack, and this lot have found the angle of the
// hall's dead end, by the lift, where the boards have shrunk from the
// wall. They are as big as cars to a visitor of 8 mm. Most are the orange
// form with their spots; two are black with two red spots each; one has
// died on its back with its legs folded. A few have strayed up the wall.
// Built in the hall's frame, the corner at (x, z), turned by yaw so that
// one wall is behind local -x and the other behind local -z.
import { ball, box, group, line } from '../render.js';
import { found, pi, region } from './kit-45-47.js';

const black = 0x121010,
  cream = 0xeee6d2;

// One beetle at (x, y, z), facing yaw; pitch or roll stands it on a wall.
function beetle(x, y, z, yaw, form, pitch = 0, roll = 0) {
  group(
    x,
    y,
    z,
    yaw,
    () => {
      const L = 0.0068,
        Wd = 0.0055,
        Hh = 0.0034;
      const shell = form === 'black' ? 0x16100e : form === 'pale' ? 0xe8a040 : 0xd8641a;
      ball(0, Hh * 0.5, 0, Wd, Hh, L * 0.78, shell);
      // The seam between the wing cases, and their spots.
      box(0, Hh * 0.99, 0, 0.00025, 0.0002, L * 0.7, black);
      const spots =
        form === 'black'
          ? [[0.0015, 0.0005, 0.0075, 0xc0281a]]
          : [
              [0.0012, 0.0018, 0.0016],
              [0.0019, 0.0, 0.0013],
              [0.0013, -0.0017, 0.0014],
              [0.0024, 0.0011, 0.001],
            ];
      for (const [sx, sz, r, c = black] of spots)
        for (const s of [-1, 1]) {
          const e = Math.min(1, (sx / (Wd / 2)) ** 2 + (sz / (L * 0.39)) ** 2);
          ball(s * sx, Hh * 0.5 + Hh * 0.5 * Math.sqrt(1 - e) + 0.00005, sz, r, 0.0003, r, c);
        }
      // The shield behind the head, white with its black M, and the head.
      ball(0, Hh * 0.55, L * 0.42, Wd * 0.72, Hh * 0.55, L * 0.22, cream);
      ball(0, Hh * 0.75, L * 0.42, Wd * 0.3, Hh * 0.3, L * 0.16, black);
      ball(0, Hh * 0.4, L * 0.54, Wd * 0.42, Hh * 0.38, L * 0.12, black);
      if (form === 'dead') return;
      // Legs tucked, just showing at the edge; feelers short and clubbed.
      for (const s of [-1, 1]) for (const k of [-1, 0, 1]) line(s * Wd * 0.4, Hh * 0.15, k * 0.0015, s * Wd * 0.55, 0.0001, k * 0.0018, 0.00018, 0x5a2a12);
      for (const s of [-1, 1]) line(s * 0.0006, Hh * 0.45, L * 0.58, s * 0.0011, Hh * 0.5, L * 0.66, 0.00009, 0x3a1a0a);
    },
    1,
    pitch,
    roll,
  );
}
// The dead one, on its back, the legs folded over its belly.
function dead(x, z, yaw) {
  group(x, 0, z, yaw, () => {
    ball(0, 0.0017, 0, 0.0055, 0.0034, 0.0053, 0xc85a1a);
    ball(0, 0.0034, 0, 0.0036, 0.0006, 0.004, 0x1a120e);
    for (const s of [-1, 1]) for (const k of [-1, 0, 1]) line(s * 0.0012, 0.0036, k * 0.0012, s * 0.0005, 0.0046, k * 0.0016, 0.00016, 0x6a3a1a);
  });
}

export function ladybirds45(x, z, yaw) {
  group(x, 0, z, yaw, () => {
    // The crack where the boards stop short of the end wall: dark, with
    // the dust that collects in it.
    box(0.004, 0.0003, 0.07, 0.006, 0.0006, 0.14, 0x0e0b08);
    box(0.06, 0.0003, 0.004, 0.12, 0.0006, 0.006, 0x0e0b08);
    // The cluster, packed into the angle, heads mostly into the corner.
    const sat = [
      [0.009, 0.01, 2.4, 'orange'],
      [0.016, 0.006, 2.0, 'orange'],
      [0.007, 0.018, 2.9, 'pale'],
      [0.015, 0.015, 2.5, 'black'],
      [0.024, 0.008, 1.7, 'orange'],
      [0.022, 0.017, 2.2, 'orange'],
      [0.008, 0.027, 3.1, 'orange'],
      [0.016, 0.025, 2.7, 'pale'],
      [0.031, 0.012, 1.9, 'orange'],
      [0.026, 0.026, 2.4, 'black'],
      [0.009, 0.037, 3.0, 'orange'],
      [0.035, 0.022, 2.0, 'orange'],
    ];
    for (const [bx, bz, yaw, form] of sat) beetle(bx, 0, bz, yaw + pi, form);
    // Two have climbed: one on the end wall, one on the flats' wall.
    beetle(-0.011, 0.05, 0.07, 0, 'orange', 0, -pi / 2);
    beetle(0.08, 0.09, -0.011, 0, 'pale', pi / 2, 0);
    // The dead one, out in the open where it fell.
    dead(0.052, 0.046, 0.7);
    // A shed wing case, and the dark spots of what they leave.
    ball(0.04, 0.0006, 0.034, 0.0028, 0.0009, 0.0045, 0xd06a20, 'white', 'petal');
    for (let k = 0; k < 9; k++) ball(0.006 + (k % 3) * 0.011, 0.0002, 0.004 + Math.floor(k / 3) * 0.013, 0.0008, 0.0003, 0.0009, 0x2a1a0e);
    found(region([0, 0], [0.06, 0.06], [0.008], 0.03), '45-hall-ladybirds', 'Overwintering', 'Found the lady beetles packed into the corner of the fourth-floor hall to sleep through the winter.');
  });
}
