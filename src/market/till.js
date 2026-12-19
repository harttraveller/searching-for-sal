// The till on its cabinet at the south end of the deli case. Its drawer
// runs out on no sale: the float, a roll of quarters split, the
// lottery's pay-outs clipped under the tens. Beside it the house charge
// book open at October, and the morning's delivery sheet on the spike.
// Built in the frame of the cabinet's group in groceries.js restock():
// x across the cabinet, +z toward the street, the top at 0.915.
import { box, group, line, pi, pole } from '../render.js';
import { iron } from '../block.js';
import { slip } from './sheet.js';
import { drawer } from '../assets/market/till/drawer.js';

export function register() {
  group(-8.771, 0, 5.228, pi / 2, () => {
    drawer();
    // The charge book, open, a pencil in the gutter.
    group(-0.06, 0.917, -0.29, 0.1, () => {
      box(0, 0.001, 0, 0.19, 0.002, 0.13, 0x5a2a20);
      for (const side of [-1, 1]) {
        box(0.046 * side, 0.0054, 0, 0.089, 0.0068, 0.126, 0xe0cf9f);
        for (let i = 0; i < 3; i++) box(0.046 * side, 0.003 + i * 0.002, 0, 0.09, 0.00042, 0.127, 0xfff0ca);
      }
      slip('mkCharge', 0, 0.0095, 0, 0.17, 0xf3ecd6, 0, -pi / 2, 0, 1.04);
      line(-0.055, 0.013, -0.055, 0.07, 0.013, -0.05, 0.003, 0xd8a13a);
      line(-0.055, 0.013, -0.055, -0.065, 0.013, -0.055, 0.0021, 0xe3c490, 'twig');
      line(-0.064, 0.013, -0.055, -0.068, 0.013, -0.055, 0.00087, 0x27201d, 'twig');
      line(0.065, 0.013, -0.05, 0.069, 0.013, -0.05, 0.0031, 0xb7a479);
    });
    // The spike, with the morning's sheet on it and two under that.
    group(0.15, 0.915, -0.31, 0, () => {
      pole(0, 0.006, 0, 0.03, 0.012, iron, 'white', 'metal');
      line(0, 0.01, 0, 0, 0.12, 0, 0.0015, 0x9a9c9a, 'pole', 'white', 'metal');
      for (const k of [0, 1])
        box(0, 0.03 + k * 0.006, 0, 0.1, 0.001, 0.14, 0xf1e9d3, 'white', 0.5 * k - 0.4, 0.05, 0, 'petal');
      group(0, 0.044, 0, 0.15, () => slip('mkDelivery', 0, 0, 0, 0.13, 0xf6f0de, 0, -pi / 2 + 0.08, 0.03));
    });
  });
}
