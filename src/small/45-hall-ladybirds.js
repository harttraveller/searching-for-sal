// 45, the stair hall on the fourth floor, at 7 cm and 8 mm: Asian lady
// beetles (Harmonia axyridis) come in at the first cold nights and gather
// to sit out the winter in a crack, and fifty-odd have found the gap where
// the boards have shrunk from the flats' wall, under the hall's lamp. To a
// visitor of 7 cm they are a flock of tortoises; at 8 mm, cars. Most are
// the orange form with their spots, some pale, a few black with two red
// spots; one has died on its back. Some have climbed the wall.
// Built in the hall's frame at (x, z), turned by yaw so that the wall is
// behind local -x; the cluster runs along local +z.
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
    // The gap where the boards have shrunk from the skirting, under the
    // hall's lamp: dark, with the dust that collects in it.
    box(0.004, 0.0003, 0.11, 0.006, 0.0006, 0.26, 0x0e0b08);
    // The cluster, packed along the gap and spilling out on the boards:
    // fifty-odd, heads mostly into the crack, a few turned about.
    for (let k = 0; k < 56; k++) {
      const v = 0.012 + ((k * 0.61803) % 1) * 0.2,
        deep = Math.abs(v - 0.11) / 0.1,
        u = 0.004 + ((k * 0.3819 + 0.2) % 1) * (0.085 - 0.06 * deep);
      const form = k % 9 === 4 ? 'black' : k % 5 === 2 ? 'pale' : 'orange';
      beetle(u, 0, v, pi / 2 + Math.sin(k * 2.3) * (u > 0.03 ? 2.5 : 0.7), form);
    }
    // Some have climbed the skirting and sit on its face in the light.
    for (let k = 0; k < 7; k++) beetle(0.002, 0.02 + ((k * 0.37) % 1) * 0.11, 0.03 + k * 0.026, Math.sin(k) * 0.8, k % 3 ? 'orange' : 'pale', 0, -pi / 2);
    // The dead one, on its back out in the open where it fell.
    dead(0.075, 0.09, 0.7);
    // A shed wing case, and the dark spots of what they leave.
    ball(0.062, 0.0006, 0.15, 0.0028, 0.0009, 0.0045, 0xd06a20, 'white', 'petal');
    for (let k = 0; k < 12; k++) ball(0.01 + (k % 3) * 0.013, 0.0002, 0.02 + Math.floor(k / 3) * 0.05, 0.0008, 0.0003, 0.0009, 0x2a1a0e);
    found(region([0, 0], [0.09, 0.24], [0.07, 0.008], 0.05), '45-hall-ladybirds', 'Overwintering', 'Found the lady beetles packed along the skirting of the fourth-floor hall to sleep through the winter.');
  });
}
