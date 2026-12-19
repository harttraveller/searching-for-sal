import { loft } from '../assets/profiles.js';
// 45, the stair hall on the fourth floor, at 7 cm and 8 mm: Asian lady
// beetles (Harmonia axyridis) come in at the first cold nights and gather
// to sit out the winter in a crack, and fifty-odd have found the gap where
// the boards have shrunk from the flats' wall, under the hall's lamp. To a
// visitor of 7 cm they are a flock of tortoises; at 8 mm, cars. Most are
// the orange form with their spots, some pale, a few black with two red
// spots; one has died on its back. Some have climbed the wall.
// Built in the hall's frame at (x, z), turned by yaw so that the wall is
// behind local -x; the cluster runs along local +z.
import { add, ball, box, group, line } from '../render.js';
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
      const shell = form === 'black' ? 0x16100e : form === 'pale' ? 0xe8a040 : 0xd8641a;
      const body = loft(
        'ladybirdShell',
        [
          [0.36, 0],
          [0.42, 1.74],
          [0.67, 2.39],
          [1.22, 2.72],
          [1.84, 2.61],
          [2.46, 2.16],
          [3, 1.48],
          [3.31, 0.82],
          [3.4, 0],
        ],
        20,
      );
      add(body, 0, 0, 0, 1, 1, 1.09, shell, 'white', 0, 0, 0, 'porcelain');
      ball(0, 0.535, 0.26, 4.48, 0.67, 4.99, black);
      // Seat markings tangent to the curved wing cases.
      for (const s of [-1, 1]) {
        const dark = form === 'black';
        const marks = dark
          ? [[1.2, 0.45, 1.34]]
          : [
              [1.11, 1.56, 0.94],
              [1.73, 0.06, 0.92],
              [1.21, -1.45, 0.83],
              [2.17, -0.86, 0.66],
            ];
        for (const [u, w, d] of marks) {
          const r = Math.hypot(u, w),
            h = Math.sqrt(2.72 ** 2 - r * r);
          add(
            'ball',
            u * s,
            0.81 + h * 0.97,
            w * 1.09,
            d,
            0.27,
            d,
            dark ? 0xd23715 : black,
            'white',
            Math.asin(r / 2.72),
            Math.atan2(u * s, w),
            0,
            'petal',
          );
        }
        ball(0.64 * s, 1.57, 2.44, 2.08, 1.47, 1.78, cream);
        ball(0.48 * s, 1.96, 2.48, 1.22, 0.97, 1.49, black);
        line(0.42 * s, 1.34, 3.32, 1.06 * s, 1.55, 4.1, 0.077, black);
        ball(s * 1.06, 1.55, 4.1, 0.24, 0.23, 0.34, black);
        for (const k of [-1, 0, 1]) {
          const knee = [s * 2.42, 0.83, k * 1.56];
          line(s * 1.37, 0.57, k * 1.22, ...knee, 0.146, black);
          const end = form === 'dead' ? [s * 1.3, -0.67, k * 1.52 + 0.4] : [s * 2.9, 0.125, k * 1.91];
          line(...knee, ...end, 0.111, 0x4d2a14);
          line(...end, end[0] + s * (form === 'dead' ? -0.7 : 0.26), end[1], end[2] + 0.31, 0.083, black);
        }
      }
      ball(0, 1.25, 3.29, 2.13, 1.32, 1.39, black);
      for (let k = -4; k < 4; k++) {
        const at = (i) => [0, 0.71 + 2.677 * Math.cos(i * 0.29), 2.79 * Math.sin(i * 0.29)];
        line(...at(k), ...at(k + 1), 0.052, 0x491f0c);
      }
    },
    0.001,
    pitch,
    roll,
  );
}
// The dead one, on its back, the legs folded over its belly.
function dead(x, z, yaw) {
  beetle(x, 0.0034, z, yaw, 'dead', 0, pi);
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
        u = 0.004 + ((k * 0.273 + 0.2) % 1) * (0.085 - 0.06 * deep);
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
