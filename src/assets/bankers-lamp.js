import { loft, pipe } from './profiles.js';
import { shapes } from '../render.js';
import { add, box, capture, group, line, pi, plane, pole, ball, tintPart } from '../render.js';
import { worked } from '../works.js';
import { brass } from '../props.js';

// Long, softly squared glass with a turned-in edge and white opal liner.
function glass(name, sections) {
  if (!shapes[name]) {
    loft(name, sections, 48);
    const geo = shapes[name],
      p = geo.attributes.position;
    const corner = (t) => Math.sign(t) * Math.pow(Math.abs(t), 0.39);
    for (let i = 0; i < p.count; i++) {
      const a = (i * Math.PI) / 24,
        [, w, d] = sections[Math.floor(i / 48)];
      p.setXYZ(i, corner(Math.sin(a)) * w, p.getY(i), corner(Math.cos(a)) * d);
    }
    geo.computeVertexNormals();
  }
  return name;
}

export function emeraldLamp() {
  const bronze = 0x794615;
  const stem = loft(
    'bankFoot',
    [
      [0, 0],
      [0, 0.108],
      [0.005, 0.116],
      [0.012, 0.116],
      [0.017, 0.11],
      [0.021, 0.096],
      [0.029, 0.092],
      [0.04, 0.059],
      [0.043, 0.035],
      [0.048, 0.026],
      [0.058, 0.025],
      [0.06, 0.017],
      [0.078, 0.011],
      [0.187, 0.011],
      [0.192, 0.017],
      [0.206, 0.018],
      [0.216, 0.012],
      [0.227, 0.012],
      [0.233, 0.022],
      [0.25, 0.015],
      [0.258, 0],
    ],
    40,
  );
  add(stem, 0, 0, 0, 1, 1, 1, brass, 'white', 0, 0, 0, 'metal');
  for (const [y, r] of [
    [0.014, 0.116],
    [0.053, 0.026],
    [0.201, 0.019],
  ])
    pole(0, y, 0, r, 0.003, bronze);
  const harp = pipe(
    'bankHarp',
    [
      [-0.148, 0.351, 0.045],
      [-0.148, 0.301, 0.029],
      [-0.128, 0.267, 0.015],
      [-0.074, 0.254, 0.006],
      [0, 0.24, 0],
      [0.074, 0.254, 0.006],
      [0.128, 0.267, 0.015],
      [0.148, 0.301, 0.029],
      [0.148, 0.351, 0.045],
    ],
    0.0065,
    40,
  );
  add(harp, 0, 0, 0, 1, 1, 1, brass, 'white', 0, 0, 0, 'metal');
  let shade, bulb;
  group(
    0,
    0.351,
    0.045,
    0,
    () => {
      const cover = glass('bankGlass', [
        [-0.041, 0.13, 0.068],
        [-0.042, 0.136, 0.074],
        [-0.039, 0.139, 0.076],
        [-0.031, 0.139, 0.076],
        [0.006, 0.136, 0.069],
        [0.038, 0.129, 0.051],
        [0.053, 0.116, 0.034],
        [0.059, 0.095, 0.011],
        [0.06, 0, 0],
      ]);
      const liner = glass('bankLiner', [
        [0.052, 0, 0],
        [0.046, 0.109, 0.033],
        [0.032, 0.121, 0.048],
        [0, 0.13, 0.065],
        [-0.041, 0.131, 0.069],
      ]);
      shade = capture(() => add(cover, 0, 0, 0, 1, 1, 1, 0x14663e, 'white', 0, 0, 0, 'glow'));
      add(liner, 0, 0, 0, 1, 1, 1, 0xfbf2df);
      bulb = capture(() => ball(0, -0.019, 0, 0.211, 0.04, 0.041, 0xffe1aa, 'white', 'glow'));
      for (const s of [-1, 1]) {
        for (const [x, r, w, c] of [
          [0.119, 0.016, 0.045, bronze],
          [0.137, 0.023, 0.008, brass],
          [0.148, 0.012, 0.02, brass],
          [0.16, 0.009, 0.006, bronze],
        ])
          add('round', s * x, 0, 0, r * 2, w, r * 2, c, 'white', 0, 0, pi / 2, 'metal');
        ball(0.163 * s, 0, 0, 0.009, 0.013, 0.013, brass);
      }
    },
    1,
    -0.2,
  );
  line(0.112, 0.346, 0.051, 0.112, 0.2, 0.051, 0.0012, bronze);
  for (let i = 0; i < 23; i++) ball(0.112, 0.204 + 0.005 * i, 0.051, 0.0039, 0.0039, 0.0039, brass);
  ball(0.112, 0.195, 0.051, 0.01, 0.019, 0.01, brass, 'white', 'metal');
  return { bulb, shade };
}

// The green lamp, in the desk's frame where counter.js stood it.
export function bankersLamp(x, y, z, yaw) {
  let bulb, shade, pool;
  group(x, y, z, yaw, () => {
    ({ bulb, shade } = emeraldLamp());
    // Its light on the desk under the shade.
    pool = capture(() => {
      plane(0, 0.0035, 0.1, 0.62, 0.48, 0xffbf6a, 'white', 0, -pi / 2, 0, 'warmpool');
      plane(0, 0.004, 0.08, 0.36, 0.28, 0xffd08a, 'white', 0, -pi / 2, 0, 'warmpool');
    });
  });
  // The lamp is its own switch (works.js wire()): the shade's glow joins
  // the bulb's lamp, and the pool follows them out.
  worked.hear((kind, lamp) => {
    if (kind !== 'lamp' || !lamp?.glows) return;
    if (!lamp.glows.some((g) => bulb.includes(g) || shade.includes(g))) return;
    for (const p of pool) tintPart(p, lamp.on ? 1 : 0);
  });
}
