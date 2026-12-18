// 47, the stair hall on the ground floor, at 8 mm: the flour that comes
// through Luca's back door on boots and sacks has sifted into the angle of
// the skirting beside it, a drift a few millimetres deep, and somebody has
// trodden in its edge: the chevrons of a work boot's sole stand in it like
// a row of dunes. Red flour beetles (Tribolium castaneum), reddish-brown
// and four millimetres long, live in such drifts; one is working along the
// foot of the drift, its clubbed feelers out, leaving its tracks. Among the
// flour, a few grains of the coarse semolina Luca throws on his peel.
// Built in the hall's frame at (x, z), the wall behind local -z.
import { animateParts, ball, box, group, line, plane } from '../render.js';
import { found, pi, region } from './kit-45-47.js';

const flour = 0xf2ece0,
  shade = 0xd8d0c0;

function tribolium(x, z, yaw) {
  group(x, 0, z, yaw, () => {
    const rust = 0x7a3014;
    ball(0, 0.0007, -0.0006, 0.0013, 0.0009, 0.0022, rust);
    ball(0, 0.0008, 0.0009, 0.0012, 0.0008, 0.001, 0x6a2810);
    ball(0, 0.0006, 0.0017, 0.0008, 0.0006, 0.0007, 0x5a200c);
    box(0, 0.00118, -0.0006, 0.00006, 0.00005, 0.0018, 0x3a1608);
    for (const s of [-1, 1]) {
      for (const k of [-1, 0, 1]) line(s * 0.0005, 0.0004, k * 0.0008, s * 0.0011, 0.00003, k * 0.001 + 0.0002, 0.00008, 0x5a2a12);
      // The feeler ends in a club of three wide joints.
      line(s * 0.0003, 0.0007, 0.0021, s * 0.0009, 0.0009, 0.0029, 0.00006, 0x6a3014);
      ball(s * 0.001, 0.00092, 0.003, 0.00022, 0.00018, 0.00032, 0x5a2410);
    }
  });
}

export function flour47(x, z, yaw) {
  group(x, 0, z, yaw, () => {
    // The drift: deepest in the angle, thinning out across the boards.
    // Overlapping mounds, so it reads as one bank and not a row of spots.
    for (let k = 0; k < 27; k++) {
      const u = -0.11 + k * 0.0085,
        deep = 0.0024 * (1 - Math.abs(k - 13) / 16) * (0.8 + 0.2 * Math.sin(k * 1.7));
      ball(u, 0, 0.009 + 0.003 * Math.sin(k * 0.9), 0.022, deep * 2, 0.026, k % 3 ? flour : 0xeee6d6);
      ball(u + 0.004, 0, 0.026, 0.02, deep * 0.9, 0.024, shade);
    }
    // A dusting further out, too thin to stand on, its edge ragged.
    plane(0, 0.00008, 0.045, 0.22, 0.03, 0xe4dccc, 'white', 0, -pi / 2, 0, 'petal');
    for (let k = 0; k < 10; k++) plane(-0.1 + k * 0.022, 0.00012, 0.062 + (k % 3) * 0.004, 0.02, 0.012, 0xe4dccc, 'white', k * 0.7, -pi / 2, 0, 'petal');
    // The boot's edge: chevrons pressed into the drift, the flour pushed
    // up between them in ridges.
    for (let k = 0; k < 6; k++) {
      const v = 0.026 + k * 0.008;
      for (const s of [-1, 1])
        box(0.03 + s * 0.007, 0.0014, v, 0.016, 0.0014, 0.0024, flour, 'white', s * 0.5);
    }
    box(0.03, 0.0009, 0.05, 0.004, 0.0008, 0.05, 0x8a7a66);
    // The semolina, coarse and yellow.
    for (let k = 0; k < 7; k++) ball(-0.05 + k * 0.013, 0.0024, 0.014 + (k % 3) * 0.006, 0.0011, 0.0008, 0.0009, 0xe0b850);
    // The beetle, working along the foot of the drift and back.
    animateParts(
      -0.06,
      0,
      0.043,
      (m) => {
        const t = performance.now() / 1000,
          s = Math.sin(t * 0.11),
          dir = Math.cos(t * 0.11) >= 0 ? 0 : pi;
        m.makeRotationY(dir + pi / 2);
        m.setPosition(0.05 * s, 0, 0.004 * Math.sin(t * 0.7));
      },
      () => tribolium(-0.06, 0.043, 0),
      0.6,
    );
    // Its tracks across the dusting: two rows of pricks.
    for (let k = 0; k < 22; k++) for (const s of [-1, 1]) box(-0.11 + k * 0.005, 0.00012, 0.043 + s * 0.0011 + (k % 2) * 0.0003, 0.0004, 0.0001, 0.0004, 0x9a8a74);
    found(region([-0.1, 0.01], [0.11, 0.07], [0.008], 0.03), '47-hall-flour', 'Flour', 'Found a red flour beetle working the drift of flour by Luca’s back door.');
  });
}
