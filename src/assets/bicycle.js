import { onBicycle } from '../curios.js';
import * as T from 'three';
import { add, box, ball, ring, pole, solid, line, group, pi } from '../render.js';
import { brass, iron, cream, red, glow } from '../props.js';
const black = 0x1a1a19;
const nickel = 0xb5b1aa;

export function bicycle(x, z) {
  group(x, 0, z, 1.34, () => {
    const frame = 0x257779,
      leather = 0x8e4423,
      enamel = 0xffc657,
      steel = 0x9b9487;
    const tube = (a, b, r, c = frame) => line(...a, ...b, r, c, 'rod');
    function cable(points, r, c) {
      const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))).getPoints(23);
      for (let i = 1; i < path.length; i++) tube(path[i - 1].toArray(), path[i].toArray(), r, c);
    }
    const stem = [0.327, 0.831, 0],
      fork = [0.351, 0.743, 0],
      seat = [-0.18, 0.865, 0],
      shell = [0.037, 0.332, 0];
    for (const s of [-1, 1]) {
      let X = 0.561 * s;
      ring(X, 0.36, 0, 0.333, 0.028, black);
      ring(X, 0.36, 0, 0.305, 0.011, nickel);
      ring(X, 0.36, 0, 0.317, 0.004, cream);
      for (let i = 0; i < 28; i++) {
        let a = (pi * i) / 14,
          t = i % 2 === 0 ? -1 : 1;
        tube(
          [X + 0.027 * Math.sin(a + t * 0.45), 0.36 + 0.027 * Math.cos(a + t * 0.45), 0.034 * t],
          [X + 0.301 * Math.sin(a), 0.36 + 0.301 * Math.cos(a), 0],
          0.0015,
          nickel,
        );
      }
      for (const d of [-1, 1]) {
        add('nut', X, 0.36, 0.069 * d, 0.028, 0.032, 0.028, brass, 'white', pi / 2, 0, 0, 'metal');
        add('hub', X, 0.36, 0.036 * d, 0.054, 0.006, 0.054, steel, 'white', pi / 2, 0, 0, 'metal');
      }
      add('pole', X, 0.36, 0, 0.034, 0.123, 0.034, steel, 'white', pi / 2);
      add('seed', X + 0.103 * s, 0.196, 0, 0.054, 0.04, 0.021, enamel);
      tube([X + 0.163, 0.618, 0], [X + 0.15, 0.595, 0], 0.0045, iron);
      // The stays and fork reach both dropouts, leaving room for the tires.
      const back = [-0.561, 0.36, 0.053 * s],
        front = [0.561, 0.36, 0.052 * s];
      tube(back, seat, 0.0125);
      tube(back, [...shell.slice(0, 2), 0.044 * s], 0.0125);
      tube(front, [0.396, 0.59, 0.051 * s], 0.014);
      tube([0.396, 0.59, 0.051 * s], [0.351, 0.743, 0.036 * s], 0.018);
      tube([0.351, 0.743, 0.036 * s], fork, 0.019);
      // Crank, pedals and reflectors.
      const pedal = [shell[0] + 0.121 * s, shell[1] + 0.109 * s, 0.082 * s];
      tube([shell[0], shell[1], 0.063 * s], pedal, 0.015, nickel);
      tube(pedal, [pedal[0], pedal[1], 0.183 * s], 0.009, iron);
      for (let d of [-1, 1]) {
        box(pedal[0] + 0.032 * d, pedal[1], 0.136 * s, 0.019, 0.023, 0.098, black);
        box(pedal[0] + 0.042 * d, pedal[1], 0.136 * s, 0.002, 0.013, 0.086, enamel);
        box(pedal[0], pedal[1], 0.135 * s + d * 0.043, 0.07, 0.021, 0.008, nickel);
      }
      // Saddle springs, brake levers, cables and leather grips.
      tube([-0.272, 0.926, 0.049 * s], [-0.097, 0.968, 0.016 * s], 0.006, steel);
      tube([-0.27, 0.935, 0.048 * s], [-0.27, 0.978, 0.048 * s], 0.009, steel);
      for (let j = 0; j < 5; j++)
        add('chain', -0.27, 0.931 + j * 0.01, 0.048 * s, 0.016, 0.016, 0.016, iron, 'white', pi / 2);
      cable(
        [
          [0.32, 1.052, 0],
          [0.347, 1.062, 0.18 * s],
          [0.294, 1.077, 0.245 * s],
          [0.167, 1.075, 0.259 * s],
        ],
        0.014,
        nickel,
      );
      tube([0.275, 1.075, 0.249 * s], [0.132, 1.075, 0.26 * s], 0.024, leather);
      for (let j = 0; j < 13; j++)
        tube(
          [0.261 - 0.01 * j, 1.075, (0.249 + j * 0.00083) * s],
          [0.26 - 0.01 * j, 1.075, (0.249 + j * 0.00083) * s],
          0.0245,
          0x5f3324,
        );
      ball(0.135, 1.075, 0.26 * s, 0.04, 0.045, 0.045, leather);
      tube([0.279, 1.075, 0.245 * s], [0.281, 1.044, 0.194 * s], 0.014, steel);
      tube([0.281, 1.044, 0.194 * s], [0.154, 1.039, 0.193 * s], 0.007, steel);
      cable(
        [
          [0.28, 1.046, 0.193 * s],
          [0.43, 0.979, 0.209 * s],
          [0.434, 0.826, 0.126 * s],
          [0.364, 0.683, 0.045 * s],
        ],
        0.0036,
        black,
      );
      // Twin rear rack rails.
      tube([-0.785, 0.754, 0.077 * s], [-0.209, 0.754, 0.077 * s], 0.009, steel);
      tube(back, [-0.733, 0.754, 0.077 * s], 0.008, steel);
      tube(back, [-0.434, 0.754, 0.077 * s], 0.008, steel);
      tube([-0.213, 0.754, 0.077 * s], seat, 0.007, steel);
      tube([0.037, 0.332 + s * 0.092, -0.054], [-0.561, 0.36 + s * 0.053, -0.054], 0.005, iron);
    }
    for (let i = 0; i < 7; i++)
      tube([-0.785 + 0.075 * i, 0.754, -0.078], [-0.785 + 0.075 * i, 0.754, 0.078], 0.006, steel);
    box(-0.784, 0.735, 0, 0.028, 0.044, 0.118, black);
    box(-0.802, 0.736, 0, 0.012, 0.037, 0.103, red, 'white', 0, 0, 0, 'glow');
    tube(stem, seat, 0.019);
    tube(fork, shell, 0.023);
    tube(shell, seat, 0.019);
    tube(fork, [0.312, 0.901, 0], 0.027);
    tube([0.319, 0.897, 0], [0.28, 1.052, 0], 0.014, nickel);
    tube([0.28, 1.052, 0], [0.319, 1.052, 0], 0.015, nickel);
    tube(seat, [-0.218, 0.948, 0], 0.015, nickel);
    tube([-0.274, 0.933, 0], [-0.101, 0.963, 0], 0.009, steel);
    tube([-0.005, 0.42, 0], [0.037, 0.358, 0], 0.0045, iron);
    tube([-0.005, 0.42, 0], [-0.23, 0.811, 0], 0.0035, iron);
    tube([-0.23, 0.811, 0], [0.321, 0.818, 0], 0.0035, iron);
    tube([0.327, 0.832, 0], [0.315, 0.885, 0], 0.0275, enamel);
    tube([-0.157, 0.864, 0], [-0.127, 0.861, 0], 0.02, enamel);
    tube([0.265, 0.836, 0], [0.292, 0.834, 0], 0.02, enamel);
    ball(-0.253, 0.986, 0, 0.186, 0.063, 0.168, leather);
    ball(-0.168, 0.98, 0, 0.243, 0.058, 0.098, leather);
    for (let s of [-1, 1])
      for (let i = 0; i < 3; i++)
        add('seed', -0.278 + i * 0.018, 0.985, 0.081 * s, 0.008, 0.008, 0.009, brass);
    for (let i = 0; i < 9; i++) {
      const a = (2 * pi * i) / 9;
      tube(
        [0.037, 0.332, -0.055],
        [0.037 + 0.09 * Math.sin(a), 0.332 + 0.09 * Math.cos(a), -0.055],
        0.007,
        nickel,
      );
    }
    ring(0.037, 0.332, -0.055, 0.086, 0.008, steel);
    add('pole', 0.037, 0.332, 0, 0.068, 0.128, 0.068, steel, 'white', pi / 2);
    for (let i = 0; i < 4; i++)
      add(
        'pole',
        -0.561,
        0.36,
        -0.044 - 0.005 * i,
        0.101 - i * 0.012,
        0.006,
        0.101 - i * 0.012,
        nickel,
        'white',
        pi / 2,
      );
    // Front wire basket with the late edition and a parcel tied with string.
    for (let s of [-1, 1]) {
      tube([0.506, 0.758, 0.096 * s], [0.561, 0.36, 0.051 * s], 0.006, nickel);
      for (let i = 0; i < 6; i++) {
        const t = i * 0.2,
          w = 0.11 + 0.033 * t,
          d = 0.144 + 0.04 * t,
          y = 0.761 + 0.244 * t;
        tube([0.569 + w * s, y, -d], [0.569 + w * s, y, d], i === 5 ? 0.007 : 0.004, 0x524333);
        tube([0.569 - w, y, d * s], [0.569 + w, y, d * s], i === 5 ? 0.007 : 0.004, 0x524333);
      }
      for (let i = -4; i <= 4; i++) {
        tube([0.569 + 0.11 * s, 0.759, i * 0.036], [0.569 + 0.143 * s, 1.005, i * 0.046], 0.004, 0x524333);
        tube(
          [0.569 + i * 0.0275, 0.759, 0.144 * s],
          [0.569 + i * 0.03575, 1.005, 0.184 * s],
          0.004,
          0x524333,
        );
      }
    }
    box(0.564, 0.763, 0, 0.231, 0.012, 0.296, 0x553720);
    onBicycle();
    for (let i = 0; i < 2; i++) {
      const x = 0.514 + i * 0.102;
      add(
        'pole',
        x,
        0.919,
        -0.092,
        0.082,
        0.316,
        0.082,
        0xffffff,
        'edition' + i,
        0.047,
        0,
        0.162 - i * 0.347,
      );
      add(
        'pole',
        x,
        0.963,
        -0.092,
        0.087,
        0.012,
        0.087,
        i ? red : iron,
        'white',
        0.047,
        0,
        0.162 - i * 0.347,
      );
    }
    ball(0.398, 0.857, 0, 0.109, 0.092, 0.086, steel, 'white', 'metal');
    add('pole', 0.449, 0.857, 0, 0.068, 0.016, 0.068, cream, 'white', 0, 0, pi / 2, 'glow');
    // Cable lock loops behind the lamppost and wraps below the top tube.
    cable(
      [
        [0.067, 0.874, 0],
        [0.191, 0.841, 0.171],
        [0.314, 0.709, 0.492],
        [0.202, 0.676, 0.692],
        [-0.076, 0.681, 0.612],
        [-0.079, 0.723, 0.254],
        [0.036, 0.762, -0.066],
        [0.067, 0.874, 0],
      ],
      0.012,
      black,
    );
    box(0.062, 0.795, -0.057, 0.061, 0.081, 0.044, enamel, 'white', -0.41, 0.42);
    for (let j = -2; j <= 2; j++) solid(j * 0.342, 0.506, 0, 0.324, 0.89, 0.133);
  });
}
