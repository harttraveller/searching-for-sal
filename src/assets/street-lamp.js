import {loft} from '../assets/profiles.js';
import { lampPedestal, bulletin } from '../municipal.js';
import { add, ball, line, group, pi } from '../render.js';
import { iron, glow } from '../props.js';

export function lamp(x, z, flyer) {
  group(x, 0, z, 0, () => {
    lampPedestal(flyer);
    add('lanternGlass', 0, 4.181, 0, 0.556, 0.616, 0.556, 0xffffff, 'white', pi, 0, 0, 'lantern');
    for (let i = 0; i < 6; i++) {
      let dx = Math.sin((i * pi) / 3),
        dz = Math.cos((i * pi) / 3);
      line(dx * 0.16, 3.841, dz * 0.16, dx * 0.278, 4.5, dz * 0.278, 0.02, iron);
    }
    add(
      loft(
        'castLanternCap',
        [
          [0, 0],
          [0, 0.325],
          [0.012, 0.353],
          [0.032, 0.353],
          [0.048, 0.297],
          [0.075, 0.271],
          [0.115, 0.249],
          [0.16, 0.198],
          [0.196, 0.131],
          [0.211, 0.076],
          [0.235, 0.061],
          [0.253, 0.07],
          [0.268, 0.065],
          [0.268, 0],
        ],
        36,
      ),
      0,
      4.486,
      0,
      1,
      1,
      1,
      iron,
    );
    add(
      loft('lampSeat', [
        [0, 0.127],
        [0.035, 0.177],
        [0.051, 0.182],
        [0.065, 0.166],
        [0.065, 0],
      ]),
      0,
      3.799,
      0,
      1,
      1,
      1,
      iron,
    );
    ball(0, 4.166, 0, 0.164, 0.291, 0.164, 0xeee5c8);
    line(0, 4.49, 0, 0, 4.281, 0, 0.046, iron);
    ball(0, 4.81, 0, 0.118, 0.168, 0.118, iron);
    glow(0, 4.19, 0, 1.86, 1.86, true);
    bulletin(x, z, flyer);
  });
}
