// The Hudson 68. +Z faces the cashier. Shops fit their own moving drawers.
import * as T from 'three';
import { add, box, group, pi, plane, pole, shapes } from '../render.js';
import { eased } from '../edges.js';
import { keys, keyPitch, registerPrint } from './register-print.js';

const brass = 0xd5a05b,
  gold = 0xf2c982,
  rubber = 0x1a1a1a,
  shadow = 0x101918;
const width = 0.452;

// A die casting with a low front lip, sloping keyboard and rolled shoulders.
// The section is drawn from the side, with the cashier to the right.
function casting() {
  const s = new T.Shape();
  s.moveTo(-0.202, 0.106);
  s.lineTo(0.202, 0.106);
  s.quadraticCurveTo(0.203, 0.123, 0.179, 0.131);
  s.lineTo(-0.038, 0.203);
  s.bezierCurveTo(-0.066, 0.212, -0.057, 0.244, -0.095, 0.244);
  s.lineTo(-0.163, 0.244);
  s.quadraticCurveTo(-0.202, 0.244, -0.202, 0.201);
  s.closePath();
  return new T.ExtrudeGeometry(s, {
    depth: 0.4,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 4,
    curveSegments: 20,
  })
    .rotateY(-pi / 2)
    .translate(0.2, 0, 0);
}

function cabinet(tint) {
  // Leave an actual opening for the tray, with a runner down either side.
  eased(0, 0.005, -0.004, width, 0.01, 0.419, rubber);
  eased(0, 0.05, -0.203, width, 0.085, 0.022, tint, 0, 0, 0, 'porcelain');
  for (const side of [-1, 1]) {
    eased(side * 0.219, 0.05, 0, 0.014, 0.086, 0.416, tint, 0, 0, 0, 'porcelain');
    box(side * 0.212, 0.016, 0.006, 0.003, 0.009, 0.392, brass, 'white', 0, 0, 0, 'metal');
  }
  eased(0, 0.094, 0, width, 0.009, 0.429, brass, 0, 0, 0, 'metal');
  eased(0, 0.103, 0, width + 0.002, 0.013, 0.431, tint, 0, 0, 0, 'porcelain');
  shapes.hudsonCasting ??= casting();
  add('hudsonCasting', 0, 0, 0, 1, 1, 1, tint, 'white', 0, 0, 0, 'porcelain');
  for (const side of [-1, 1]) {
    // Narrow polished edges follow the same curve as the casting.
    add('hudsonCasting', side * 0.202, 0.001, 0, 0.012, 1, 1, brass, 'white', 0, 0, 0, 'metal');
    for (let j = 0; j < 3; j++) {
      const length = 0.205 - 0.028 * j;
      box(
        side * 0.206,
        0.119 + j * 0.009,
        -0.16 + length / 2,
        0.002,
        length * 0.014,
        length,
        brass,
        'white',
        0,
        0,
        0,
        'metal',
      );
    }
    // A paper advance wheel and a recessed screw in each end.
    group(side * 0.206, 0.183, -0.138, (side * pi) / 2, () => {
      for (const [z, r, d, color] of [
        [0.002, 0.041, 0.006, brass],
        [0.007, 0.034, 0.009, shadow],
        [0.013, 0.027, 0.008, brass],
        [0.018, 0.02, 0.004, rubber],
        [0.021, 0.008, 0.004, gold],
      ])
        add('round', 0, 0, z, r * 2, d, r * 2, color, 'white', pi / 2, 0, 0, 'metal');
      box(0, 0, 0.0232, 0.011, 0.0018, 0.0006, shadow, 'white', 0, 0, 0.52);
    });
  }
  // Ventilation slots on the customer's side.
  for (let i = 0; i < 14; i++) box((i - 6.5) * 0.018, 0.162, -0.2085, 0.006, 0.045, 0.0017, shadow);
}

function keyboard() {
  const center = 0.066,
    cols = keys[0].length,
    rows = keys.length;
  eased(center, 0.005, 0, 0.257, 0.008, 0.216, brass, 0, 0, 0, 'metal');
  eased(center, 0.009, 0, 0.251, 0.008, 0.21, shadow);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = center + (col - (cols - 1) / 2) * keyPitch,
        z = (row - (rows - 1) / 2) * keyPitch;
      // Deep black sockets, brass collars and slightly inset enamel faces.
      pole(x, 0.015, z, 0.0188, 0.005, 0x080e0e);
      pole(x, 0.02, z, 0.0169, 0.009, brass, 'white', 'metal');
      pole(x, 0.025, z, 0.0161, 0.002, gold, 'white', 'metal');
    }
  }
  // The print shader keeps small strokes legible directly under a counter lamp.
  plane(center, 0.0267, 0, cols * keyPitch, rows * keyPitch, 0xffffff, 'registerKeys', 0, -pi / 2, 0, 'sign');
}

function roll(back = false) {
  const geo = new T.PlaneGeometry(0.087, 0.123, 24, 24);
  const { position, uv } = geo.attributes;
  for (let i = 0; i < position.count; i++) {
    const t = uv.getY(i);
    // Bend the free end away from the cashier and leave a torn edge.
    const a = 1.37 * t;
    position.setY(i, 0.09 * Math.sin(a) + (t === 1 && i % 2 ? 0.0014 : 0));
    position.setZ(i, 0.09 * (Math.cos(a) - 1));
  }
  // A mirrored mesh reverses the winding, leaving the customer side blank.
  if (back) geo.scale(-1, 1, 1);
  geo.computeVertexNormals();
  return geo;
}

function printer(tint, paper) {
  const x = -0.133;
  eased(x, 0.226, -0.124, 0.128, 0.081, 0.153, tint, 0, 0, 0, 'porcelain', 'white', 0.22);
  eased(x, 0.266, -0.083, 0.112, 0.006, 0.039, brass, 0, 0, 0, 'metal');
  box(x, 0.269, -0.083, 0.102, 0.003, 0.019, shadow);
  add('round', x, 0.27, -0.077, 0.009, 0.101, 0.009, rubber, 'white', 0, 0, pi / 2);
  shapes.hudsonReceipt ??= roll();
  shapes.hudsonReceiptBack ??= roll(true);
  add('hudsonReceipt', x, 0.269, -0.084, 1, 1, 1, 0xffffff, paper, 0, 0, 0, 'sign');
  add('hudsonReceiptBack', x, 0.269, -0.084, 1, 1, 1, 0xfff6dd, 'white', 0, 0, 0, 'sign');
  // The printer cover shares the pitch of the keypad.
  group(
    x,
    0.171,
    0.073,
    0,
    () => {
      eased(0, 0.012, 0, 0.121, 0.021, 0.213, tint, 0, 0, 0, 'porcelain', 'white', 0.19);
      plane(0, 0.0232, -0.012, 0.104, 0.084, 0xffffff, 'hudsonBadge', 0, -pi / 2, 0, 'sign');
      for (const z of [-0.081, -0.073, 0.061, 0.069, 0.077])
        eased(0, 0.023, z, 0.093, 0.004, 0.0035, brass, 0, 0, 0, 'metal');
    },
    1,
    0.32,
  );
}

function total(tint, display) {
  // A two-sided vacuum fluorescent display in a brass-rimmed hood.
  eased(0.066, 0.249, -0.126, 0.208, 0.036, 0.093, shadow);
  group(
    0.066,
    0.306,
    -0.125,
    0,
    () => {
      eased(0, 0, 0, 0.254, 0.107, 0.092, tint, 0, 0, 0, 'porcelain', 'white', 0.2);
      for (const side of [-1, 1]) {
        group(0, 0, 0, side === 1 ? 0 : pi, () => {
          eased(0, 0, 0.044, 0.235, 0.084, 0.012, brass, 0, 0, 0, 'metal');
          eased(0, 0, 0.051, 0.228, 0.077, 0.008, shadow);
          plane(0, 0, 0.0553, 0.215, 0.058, 0xffffff, display, 0, 0, 0, 'display');
          for (const x of [-0.119, 0.119])
            add('pole', x, 0, 0.045, 0.005, 0.005, 0.005, gold, 'white', pi / 2, 0, 0, 'metal');
        });
      }
    },
    1,
    -0.23,
  );
}

export function till(x, y, z, scale = 1, tint = 0xe7dbc4, sale = '15.25', shop = 'HUDSON') {
  const { display, paper } = registerPrint(sale, shop);
  group(
    x,
    y,
    z,
    0,
    () => {
      cabinet(tint);
      group(0, 0.171, 0.073, 0, keyboard, 1, 0.32);
      printer(tint, paper);
      total(tint, display);
    },
    scale,
  );
}
