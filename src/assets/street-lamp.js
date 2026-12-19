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
    add('cap', 0, 4.62, 0, 0.706, 0.257, 0.706, iron);
    ball(0, 4.81, 0, 0.118, 0.168, 0.118, iron);
    glow(0, 4.19, 0, 1.86, 1.86, true);
    bulletin(x, z, flyer);
  });
}
