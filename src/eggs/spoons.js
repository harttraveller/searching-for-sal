import { loft } from '../assets/profiles.js';
// Behind 45, on a bracket by the yard door: five old plated spoons and a
// fork on strings from a wire coat hanger, hung there to keep pigeons off
// the bins. They turn a little in the draught off the yard; struck, they
// ring high and thin, each its own note. Yard frame of 45.
import { animateParts, add, group, ring, line, box, pi } from '../render.js';
import { touch } from '../touch.js';
import { egg } from './kit.js';

let struck = -99,
  times = 0;
export function spoons(id) {
  if (id !== 1) return;
  const x = 1.7,
    y = 2.05,
    z = -11.22,
    wire = 0x8d8f8c,
    plate = 0xc9c8c2;
  line(x, y + 0.1, z - 0.21, x, y + 0.066, z, 0.006, 0x2a2724);
  box(x, y + 0.12, z - 0.215, 0.05, 0.08, 0.012, 0x2a2724);
  animateParts(
    x,
    y,
    z,
    (m, time) => {
      const t = (performance.now() - struck) / 1000;
      const a = 0.03 * Math.sin(0.9 * time) + (t < 6 ? 0.22 * Math.exp(-t / 1.4) * Math.sin(5.5 * t) : 0);
      m.makeRotationZ(a).multiply(m.clone().makeRotationY(0.4 * Math.sin(0.23 * time)));
    },
    () =>
      group(x, y, z, 0, () => {
        line(-0.2, 0, 0, 0.2, 0, 0, 0.003, wire);
        line(-0.2, 0, 0, 0, 0.06, 0, 0.003, wire);
        line(0.2, 0, 0, 0, 0.06, 0, 0.003, wire);
        for (let k = 0; k < 6; k++) {
          const u = -0.17 + 0.068 * k,
            drop = 0.12 + 0.05 * ((k * 3) % 4);
          line(u, 0, 0, u, -drop, 0, 0.0012, 0xd8d0bc);
          // Handle, then bowl (or tines, for the fork).
          ring(u, -drop, 0, 0.005, 0.0014, plate);
          add(
            loft(
              'cutleryHandle',
              [
                [-0.143, 0.005, 0.002],
                [-0.12, 0.004, 0.0017],
                [-0.052, 0.005, 0.0016],
                [-0.024, 0.009, 0.002],
                [-0.01, 0.009, 0.002],
                [-0.004, 0.005, 0.002],
                [-0.003, 0],
              ],
              12,
            ),
            u,
            -drop,
            0,
            1,
            1,
            1,
            plate,
            'white',
            0,
            0,
            0,
            'alloy',
          );
          if (k === 4) {
            box(u, -drop - 0.144, 0, 0.03, 0.012, 0.003, plate, 'white', 0, 0, 0, 'alloy');
            for (let i = -1.5; i < 2; i++)
              box(u + i * 0.008, -drop - 0.174, 0, 0.003, 0.051, 0.002, plate, 'white', 0, -0.06, 0, 'alloy');
          } else {
            add(
              loft(
                'silverSpoon',
                [
                  [0, 0, 0],
                  [0.0008, 0.009, 0.014],
                  [0.004, 0.015, 0.024],
                  [0.01, 0.019, 0.033],
                  [0.011, 0.0185, 0.0325],
                  [0.006, 0.015, 0.024],
                  [0.002, 0.008, 0.013],
                  [0.001, 0],
                ],
                20,
              ),
              u,
              -drop - 0.17,
              -0.009,
              1,
              1,
              1,
              plate,
              'white',
              pi / 2,
              0,
              0,
              'alloy',
            );
          }
        }
      }),
    10,
  );
  touch(x, y - 0.2, z, 0.24, 1.5, 'Strike the spoons', (audio) => {
    struck = performance.now();
    audio.egg?.('spoons', times++);
    egg('spoons', 'Five spoons and a fork', 'Set the spoons ringing on the bracket behind 45.');
  });
}
