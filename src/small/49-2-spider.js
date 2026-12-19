// 49 Hudson, second floor, June Lee's: in the warm slot between the back of
// the radiator's ribs and the wall under the window, a cellar spider
// (Pholcus phalangioides) hangs upside down in a loose tangle of silk.
// Her old threads are grey with the dust the radiator lifts; one bundle
// near the hub is a gnat she wrapped last week, one a shed skin of her
// own, still with its legs. Touch the web and she does what cellar
// spiders do when something is too big to eat: she whirls in it until she
// is a blur, and stops. At eight millimetres her legs are longer than the
// visitor is tall.
import { add, ball, group, line, pi } from '../render.js';
import { mover } from '../works.js';
import { baysFor } from '../addresses.js';
import { found, thread } from './kit-49-51.js';

const silk = 0xece6d6,
  dusty = 0xa9a294;
// A fixed scatter, the same every build.
const h = (k) => {
  const s = Math.sin(k * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function leg(x, y, z, a, reach, col) {
  // Femur up and out, tibia and tarsus down: the bent stilt of the kind.
  const kx = x + Math.cos(a) * reach * 0.42,
    kz = z + Math.sin(a) * reach * 0.42 * 0.7,
    ky = y + reach * 0.3;
  line(x, y, z, kx, ky, kz, 0.00028, col, 'pole', 'white', 'porcelain');
  const fx = x + Math.cos(a) * reach,
    fz = z + Math.sin(a) * reach * 0.7,
    fy = y - reach * 0.12;
  const ankle = [fx + (kx - fx) * 0.13, fy + (ky - fy) * 0.19, fz + (kz - fz) * 0.16];
  line(kx, ky, kz, ...ankle, 0.00019, col, 'pole', 'white', 'porcelain');
  line(...ankle, fx, fy, fz, 0.00013, 0x634739, 'pole', 'white', 'porcelain');
  line(
    fx,
    fy,
    fz,
    fx + 0.0012 * Math.cos(a),
    fy + 0.0002,
    fz + 0.0012 * Math.sin(a),
    0.000085,
    col,
    'pole',
    'white',
    'porcelain',
  );
  ball(kx, ky, kz, 0.00052, 0.00068, 0.00053, 0x594434, 'white', 'porcelain');
}

export function cellarSpider() {
  const rx = baysFor(5, 1)[2];
  // Back of the ribs at z -0.252, the wall's face at -0.131.
  const zb = -0.248,
    zw = -0.134;
  // The tangle: threads from wall to rib, from rib to floor, from wall to
  // floor, every one a little slack.
  for (let k = 0; k < 34; k++) {
    const x0 = rx - 0.16 + h(k) * 0.32,
      x1 = x0 + (h(k + 50) - 0.5) * 0.12;
    const y0 = 0.012 + h(k + 90) * 0.17,
      y1 = k % 3 ? 0.0006 : 0.02 + h(k + 130) * 0.16;
    const old = k % 4 === 0;
    const [za, zc] = k % 2 ? [zw, zb] : [zb + h(k + 7) * 0.06, zw];
    thread(
      x0,
      y0,
      za,
      x1,
      y1,
      k % 3 ? zw - 0.01 - h(k + 3) * 0.09 : zc,
      old ? dusty : silk,
      old ? 0.00022 : 0.00012,
      'gossamer',
    );
    if (old)
      for (let j = 1; j < 4; j++) {
        const t = j / 4;
        ball(
          x0 + (x1 - x0) * t,
          y0 + (y1 - y0) * t,
          za + ((k % 3 ? zw - 0.05 : zc) - za) * t,
          0.0016,
          0.0012,
          0.0016,
          0x9c958a,
          'white',
          'petal',
        );
      }
  }
  // The larder: a gnat wrapped near the hub, and her own shed skin.
  ball(rx + 0.05, 0.085, -0.19, 0.0035, 0.007, 0.0035, 0xe4dccb, 'white', 'petal');
  group(rx - 0.07, 0.05, -0.2, 0.6, () => {
    ball(0, 0, 0, 0.0055, 0.0022, 0.0022, 0xd6c9a8, 'white', 'petal');
    for (let j = 0; j < 8; j++) {
      const a = (j / 8) * 2 * pi + 0.2;
      const knee = [Math.cos(a) * 0.009, -0.003 - 0.002 * (j % 2), Math.sin(a) * 0.007];
      line(0, 0, 0, ...knee, 0.00014, 0xd6c9a8, 'pole', 'white', 'petal');
      line(
        ...knee,
        Math.cos(a + 0.51) * 0.006,
        -0.011,
        Math.sin(a + 0.51) * 0.005,
        0.00011,
        0xd6c9a8,
        'pole',
        'white',
        'petal',
      );
    }
  });
  // Her, hanging under the hub, and the whirl when the web is touched.
  const sx = rx + 0.005,
    sy = 0.078,
    sz = -0.19;
  mover(
    sx,
    sy,
    sz,
    (m, s) => {
      const fade = 1 - s;
      const a = 0.007 * Math.sin(s * pi) * (0.4 + fade);
      m.makeTranslation(a * Math.sin(s * pi * 22), 0, a * Math.cos(s * pi * 22));
    },
    { title: ['Touch the web', 'Touch the web'], sound: 'cloth', time: 2.2, reach: 0.5, kind: 'web' },
    () => {
      ball(sx, sy, sz, 0.0026, 0.0022, 0.003, 0x9a8466, 'white', 'porcelain');
      ball(sx, sy - 0.0005, sz + 0.0042, 0.0022, 0.0019, 0.0064, 0xb8a888, 'white', 'porcelain');
      ball(sx, sy - 0.0012, sz + 0.0042, 0.0012, 0.0008, 0.004, 0x5a4636, 'white', 'porcelain');
      for (let j = 0; j < 4; j++)
        for (const side of [-1, 1]) {
          const a = side > 0 ? -0.9 + j * 0.62 : pi + 0.9 - j * 0.62;
          leg(sx, sy, sz, a, 0.026 + 0.006 * (j === 0 || j === 3), 0xa58c6a);
        }
      // The anchor line she hangs from.
      add('pole', sx, sy + 0.04, sz, 0.00024, 0.08, 0.00024, silk, 'white', 0, 0, 0, 'gossamer');
    },
  );
  found(
    rx,
    0,
    -0.19,
    0.16,
    0.009,
    'small-49-2-spider',
    'Behind June’s radiator',
    'Walked in behind June Lee’s radiator at eight millimetres, under a cellar spider whose legs were longer than you were tall.',
  );
}
