import { spring } from './profiles.js';
import * as T from 'three';
import { add, box, pole, ball, group, solid, pi, ring, line, shapes } from '../render.js';
import { iron, brass, cream } from '../props.js';
import { flat, paperOnWall as sign, plate } from '../printshop.js';
import { eased } from '../edges.js';
import { kit } from '../owl/stage.js';
const { sin, cos } = Math;
const silver = 0xbdc0bd;
const black = 0x1d1a21;

// From the drummer's stool the paper is the right way up. One singer
// has crossed out a song on both copies, here and upstairs at June's.
export function traps() {
  const half = pi / 2,
    twopi = 2 * pi,
    shell = 0x852c25;
  function stand(x, z, h, r, swing = 0) {
    pole(x, h * 0.5, z, 0.008, h, silver, 'white', 'metal');
    pole(x, h * 0.289, z, 0.014, h * 0.572, iron);
    for (let t of [0.141, 0.2, h * 0.56, h - 0.022]) {
      pole(x, t, z, 0.019, 0.023, silver);
      line(x, t, z, x + 0.024, t, z + 0.024, 0.004, brass);
      box(x + 0.026, t, z + 0.027, 0.017, 0.009, 0.005, iron, 'white', 0.441);
    }
    for (let k = 0; k < 3; k++) {
      let a = (k * twopi) / 3 + swing,
        X = r * cos(a),
        Z = r * sin(a);
      line(x, 0.151, z, x + X, 0.016, z + Z, 0.009, silver);
      line(x, 0.211, z, x + X * 0.671, 0.061, z + Z * 0.671, 0.004, iron);
      pole(x + X, 0.011, z + Z, 0.013, 0.022, black);
    }
  }
  function drum(x, y, z, r, d, k) {
    group(
      x,
      y,
      z,
      0,
      () => {
        pole(0, 0, 0, r, d, k === 1 ? 0xa98668 : shell, k === 1 ? 'white' : 'wood');
        for (let j of [-1, 1]) {
          const h = (j * d) / 2;
          pole(0, h, 0, r, 0.009, k === 2 ? 0x342421 : cream);
          ring(0, h, 0, r + 0.006, 0.007, silver, half, 0, 'metal');
          ring(0, h - j * 0.013, 0, r + 0.007, 0.0034, black, half);
          for (let i = 0; i < 10; i++) {
            let a = (i * twopi) / 10,
              X = (r + 0.012) * sin(a),
              Z = (r + 0.012) * cos(a);
            pole(X, h - j * d * 0.178, Z, 0.0037, d * 0.446, silver);
            pole(X, h + j * 0.009, Z, 0.006, 0.009, iron);
            eased(X, h - j * d * 0.373, Z, 0.016, 0.033, 0.016, silver, a);
          }
        }
        if (k === 1) {
          for (let j = 0; j < 15; j++)
            line(
              -r + 0.002,
              -d / 2 - 0.006,
              (j - 7) * 0.0035,
              r - 0.002,
              -d / 2 - 0.006,
              (j - 7) * 0.0035,
              0.00074,
              silver,
            );
          for (let t of [-1, 1]) box((r - 0.013) * t, -d / 2 - 0.006, 0, 0.018, 0.004, 0.054, brass);
          line(-0.121, d * 0.5 + 0.012, -0.113, 0.121, d * 0.5 + 0.012, 0.11, 0.0056, 0xcfac64);
          line(-0.137, d * 0.5 + 0.021, -0.064, 0.119, d * 0.5 + 0.024, 0.063, 0.0058, pineStick);
        }
      },
      1,
      k === 3 ? half : 0,
    );
  }
  const pineStick = 0xd7b282;
  // The kick sits on two angled spurs. Leave an air gap to the floor.
  drum(0, 0.301, 0, 0.278, 0.341, 3);
  sign('owlDrum', 'NIGHT  OWL', 0, 0.321, 0.177, 0.351, 0.078, '#ecdebd', '#32253a', 'Georgia');
  line(0.127, 0.221, 0.172, 0.127, 0.221, 0.179, 0.049, black);
  ring(0.127, 0.221, 0.179, 0.046, 0.004, silver);
  solid(0, 0.422, 0, 0.414, 0.364, 0.299);
  for (let s of [-1, 1]) {
    line(0.231 * s, 0.171, 0.12, 0.322 * s, 0.014, 0.211, 0.011, silver);
    pole(0.322 * s, 0.012, 0.211, 0.014, 0.025, black);
  }
  // Heel plate, chain, return spring and felt beater.
  box(0, 0.011, -0.318, 0.103, 0.017, 0.262, iron);
  box(0, 0.042, -0.306, 0.069, 0.013, 0.189, silver, 'white', 0, -0.204);
  for (let j = 0; j < 6; j++) box(0, 0.062 - 0.006 * j, -0.237 - j * 0.028, 0.052, 0.004, 0.004, black);
  for (let s of [-1, 1]) line(0.043 * s, 0.018, -0.218, 0.042 * s, 0.14, -0.218, 0.01, black);
  line(-0.061, 0.141, -0.218, 0.061, 0.141, -0.218, 0.006, silver);
  add(spring('kickSpring', 11, 0.0067, 0.0011, 0.078), 0.058, 0.041, -0.218, 1, 1, 1, brass);
  line(0.043, 0.025, -0.218, 0.058, 0.041, -0.218, 0.0025, silver);
  line(0.058, 0.119, -0.218, 0.058, 0.14, -0.218, 0.0025, silver);
  add('pole', 0, 0.141, -0.218, 0.036, 0.022, 0.036, iron, 'white', 0, 0, half);
  for (let k = 0; k < 10; k++) {
    const y = 0.064 + k * 0.008;
    for (const s of [-1, 1]) box(s * (k % 2 ? 0.005 : 0.003), y, -0.235, 0.002, 0.011, 0.005, black);
    line(-0.007, y + 0.004, -0.235, 0.007, y + 0.004, -0.235, 0.0018, silver);
  }
  line(0.013, 0.122, -0.221, 0.013, 0.319, -0.281, 0.003, silver);
  ball(0.013, 0.319, -0.281, 0.044, 0.046, 0.058, 0xf2e2c7, 'velvet');
  // Birch toms sit at different angles, a floor tom and a wire snare.
  line(0, 0.514, 0.018, 0, 0.722, 0.018, 0.014, silver);
  line(-0.212, 0.684, 0, 0.186, 0.649, 0, 0.012, silver);
  drum(0.063, 0.704, 0.016, 0.149, 0.204, 0);
  drum(-0.451, 0.433, -0.189, 0.19, 0.362, 0);
  for (let j = 0; j < 3; j++) {
    let a = (twopi * j) / 3;
    line(
      -0.451 + 0.193 * cos(a),
      0.397,
      -0.189 + 0.193 * sin(a),
      -0.451 + 0.221 * cos(a),
      0.007,
      -0.189 + 0.221 * sin(a),
      0.009,
      silver,
    );
    pole(-0.451 + 0.221 * cos(a), 0.012, -0.189 + 0.221 * sin(a), 0.015, 0.024, black);
  }
  stand(0.354, -0.25, 0.53, 0.177);
  drum(0.354, 0.616, -0.25, 0.169, 0.132, 1);
  // Spun bell, bow, edge, felt washer and wing nut.
  function cymbal(x, y, z, r, a, up = 1) {
    group(
      x,
      y,
      z,
      0,
      () => {
        if (!shapes.ride) {
          const profile = [
            [0.022, 0.14],
            [0.11, 0.14],
            [0.169, 0.127],
            [0.225, 0.087],
            [0.282, 0.053],
            [0.51, 0.04],
            [0.835, 0.017],
            [1, 0],
          ].map(([x, y]) => new T.Vector2(x, y));
          shapes.ride = new T.LatheGeometry(profile, 48);
        }
        add('ride', 0, 0, 0, r, r * up, r, 0xc29b4e, 'white', 0, 0, 0, 'metal');
        for (let j = 0; j < 38; j++) {
          let t = 0.295 + 0.019 * j;
          ring(0, r * 0.073 * (1 - t) * up, 0, t * r, 0.00059, j % 4 ? 0xd9ab5f : 0x916635, half, 0, 'metal');
        }
        pole(0, 0.041, 0, 0.018, 0.018, black);
        box(0, 0.057, 0, 0.053, 0.019, 0.009, silver);
      },
      1,
      0,
      a,
    );
  }
  stand(-0.617, 0.214, 1.114, 0.201, 0.33);
  cymbal(-0.617, 1.035, 0.214, 0.258, -0.145);
  stand(0.465, 0.274, 1.216, 0.167, 0.73);
  cymbal(0.465, 1.14, 0.274, 0.214, 0.19);
  stand(0.704, -0.379, 0.937, 0.16, 0.023);
  cymbal(0.704, 0.811, -0.379, 0.164, 0, -1);
  cymbal(0.704, 0.844, -0.379, 0.164, -0.031);
  box(0.677, 0.033, -0.498, 0.063, 0.022, 0.23, black, 'white', 0.19, -0.22);
  stand(-0.036, -0.7, 0.428, 0.168);
  pole(-0.036, 0.496, -0.7, 0.179, 0.102, black);
  ring(-0.036, 0.531, -0.7, 0.18, 0.004, brass, half);
  solid(-0.036, 0.48, -0.7, 0.297, 0.119, 0.29);
  // A strip of gaffer tape and the drummer's own tuning key.
  for (let [x, z] of [
    [-0.457, -0.205],
    [0.351, -0.254],
    [0.711, -0.37],
    [-0.15, 0.215],
  ]) {
    box(x, 0.00041, z, 0.135, 0.00072, 0.022, 0xc2a684);
    box(x, 0.00045, z, 0.02, 0.00077, 0.145, 0xbaad93);
  }
  line(0.461, 0.004, -0.54, 0.509, 0.004, -0.549, 0.003, silver);
  line(0.486, 0.004, -0.545, 0.489, 0.005, -0.571, 0.004, silver);
  box(0.491, 0.006, -0.577, 0.011, 0.011, 0.012, 0x9899a1);
  flat(
    'owlSet',
    'JUNE LEE TRIO   /   TWO SETS|1     SUNDAY COAT    Bb|2    THE NEXT TRAIN   F|3     BLUE HOUR    Ab|4     THREE DOWN   C|       June on piano',
    -0.313,
    0.0012,
    -0.514,
    0.211,
    0.239,
    '#e8cc90',
    '#251b17',
    'hand:night owl drummer:felt',
    2.842,
  );
  for (let k of [-1, 1])
    box(-0.313 + 0.028 * k, 0.0014, -0.514 - 0.107 * k, 0.049, 0.00074, 0.022, 0x766a59, 'white', 0.157 * k);
  kit();
}
