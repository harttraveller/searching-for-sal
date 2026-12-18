import * as T from 'three';
import { add, animateParts, group, line, pi, shapes, eye } from './render.js';
import { lens } from './lens.js';
import { worked } from './works.js';
let flown = false;

// The birds walk about their crumbs, and a visitor of full size or cat
// height who comes close puts them up: they clatter off and settle at
// another spot along the street, the roof pair round the parapet and back.
// Each bird's body is one moving part; its head and wings follow it.
// Wing beats waiting for the street's sound (sound.js reads and empties it).
export const takeoffs = [];
const spots = [
  [-1.072, 0, 1.362],
  [-0.664, 0, 1.537],
  [11.726, 0, -3.101],
  [10.381, 1.29, 14.054],
  [-2.35, 0, 4.4],
  [12.7, 0, 4.3],
  [-1.55, 0, -1.6],
  [12.35, 0, -6.4],
  [-0.4, 0, 11.6],
  [0.2, 0, -16.1],
];
const taken = new Set([0, 1, 2]);
const { atan2, hypot, min, max } = Math;
const ease = (s) => s * s * (3 - 2 * s);
const B = new T.Matrix4(),
  M = new T.Matrix4(),
  E = new T.Euler();
// A spot to go to: away from the visitor, not too far, not held by another.
function nextSpot(from, p) {
  let best = -1,
    score = -Infinity;
  spots.forEach((q, k) => {
    if (taken.has(k)) return;
    const away = hypot(q[0] - p.x, q[2] - p.z),
      far = hypot(q[0] - from[0], q[2] - from[2]);
    if (away < 3.2 || far > 19) return;
    const v = min(away, 8) - 0.12 * far + (q[1] > 0 ? 0.6 : 0);
    if (v > score) ((score = v), (best = k));
  });
  return best;
}

const ink = 0x27272e,
  rose = 0xc65e63;
const { sin, cos, exp } = Math;
function bird(x, z, yaw, seed, scale, home = null) {
  // Where the bird is, which way it faces, and its flight if it has one,
  // all in the frame the bird was built in.
  const me = {
    at: [0, 0, 0],
    heading: yaw,
    flight: null,
    spot: home,
    pitch: 0,
    flap: 0,
    still: 0,
  };
  let body = null;
  // The body's move in world terms, for the parts that follow it.
  const follow = (part, m, R) => {
    if (!body) return m.copy(R);
    M.multiplyMatrices(body.pivot, B).multiply(body.inverse);
    m.copy(part.inverse).multiply(M).multiply(part.pivot).multiply(R);
  };
  const place = (t) => {
    const p = eye.position,
      o = body.origin,
      h = lens.height;
    const wx = o.x + me.at[0],
      wz = o.z + me.at[2];
    if (!me.flight) {
      const near = hypot(p.x - wx, p.z - wz),
        feet = p.y - 0.923 * h;
      if ((h > 1 && near < 1.45) || (h > 0.3 && h < 1 && near < 0.75 && Math.abs(feet - o.y - me.at[1]) < 1)) {
        // Off: to another spot, or for a turn round and back.
        const from = [...me.at];
        let to = from;
        if (me.spot !== null) {
          const k = nextSpot([wx, o.y + from[1], wz], p);
          if (k >= 0) {
            taken.delete(me.spot);
            taken.add(k);
            me.spot = k;
            to = [spots[k][0] - o.x, spots[k][1] - o.y, spots[k][2] - o.z];
          }
        }
        const d = hypot(to[0] - from[0], to[2] - from[2]);
        me.flight = { t0: t, from, to, d, time: 1.4 + d / 3.4, loop: d < 0.5 };
        takeoffs.push([wx, o.y + from[1] + 0.2, wz]);
        if (!flown) {
          flown = true;
          worked.listen?.('egg', {
            id: 'pigeons-up',
            name: 'Put up',
            line: 'Walked into the pigeons on Hudson Street and watched them settle somewhere else.',
          });
        }
      } else {
        // Walking: a few steps, a stop to peck, a few more, round its crumbs.
        const u = t * 0.45 + seed * 1.9,
          g = u + 0.35 * Math.sin(u * 2.7);
        const r = 0.16 + 0.05 * seed,
          base =
            me.spot !== null ? [spots[me.spot][0] - o.x, spots[me.spot][1] - o.y, spots[me.spot][2] - o.z] : [0, 0, 0];
        const g0 = seed * 1.9;
        me.at = [base[0] + r * (Math.sin(g) - Math.sin(g0)), base[1], base[2] + r * (Math.cos(g) - Math.cos(g0))];
        if (base[1] > 0) me.at = [...base];
        const step = Math.cos(u * 2.7) * 0.35 + 1;
        me.heading = base[1] > 0 ? yaw + 0.6 * Math.sin(t * 0.3) : g + pi / 2;
        me.pitch = 0;
        me.flap = 0;
        me.bob = 0.004 * Math.max(0, Math.sin(t * 9)) * step;
        return;
      }
    }
    const f = me.flight,
      s = min(1, (t - f.t0) / f.time),
      e = ease(s);
    if (f.loop) {
      // Up, a turn about the roof, and down where it was.
      const a = 2 * pi * e;
      me.at = [f.from[0] + 1.6 * Math.sin(a), f.from[1] + 2.2 * Math.sin(pi * s), f.from[2] + 1.6 * (1 - Math.cos(a))];
      me.heading = a + pi / 2;
    } else {
      me.at = f.from.map((v, k) => v + (f.to[k] - v) * e);
      me.at[1] += (0.9 + 0.22 * f.d) * Math.sin(pi * s);
      me.heading = atan2(f.to[0] - f.from[0], f.to[2] - f.from[2]);
    }
    me.pitch = 0.5 * Math.sin(pi * s) * (s < 0.5 ? 1 : -0.4);
    me.flap = s < 0.92 ? 1 : 0;
    me.bob = 0;
    if (s >= 1) me.flight = null;
  };
  const ash = [0xaab2bb, 0x74778b, 0xd8d4cc][seed],
    slate = [0x5e6677, 0x404055, 0x89858a][seed];
  const ell = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0, mode) =>
    add('ball', x, y, z, w, h, d, c, 'white', rx, ry, rz, mode);
  const quill = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) => add('plume', x, y, z, w, h, d, c, 'white', rx, ry, rz);
  const crumbs = () =>
    group(
      x,
      0,
      z,
      yaw,
      () => {
        for (let j = 0; j < 21; j++) {
          let r = 0.005 + j * 0.0034,
            d = 0.003 + 0.004 * (0.5 + 0.5 * sin(j));
          add(
            'pebble',
            r * cos(j * 5),
            d * 0.36,
            0.12 + r * sin(j * 5),
            d * 1.7,
            d,
            d,
            j % 3 ? 0xd8994e : 0xffdf9c,
            'white',
            j,
            j,
          );
        }
      },
      scale,
    );
  crumbs();
  // Wings: the folded primaries and coverts of one side, about the shoulder.
  const wing = (s, build) => {
    const part = animateParts(
      s * 0.04,
      0.125,
      -0.02,
      (m, t) => {
        const a = me.flap ? 1.15 * Math.sin(t * 44 + seed) + 0.35 : 0;
        follow(part, m, M.clone().makeRotationZ(-s * a));
      },
      build,
      40,
    );
  };
  body = animateParts(
    x,
    0,
    z,
    (m, t) => {
      place(t);
      E.set(-me.pitch, me.heading, 0, 'YXZ');
      B.makeRotationFromEuler(E).multiply(M.makeRotationY(-yaw));
      B.setPosition(me.at[0], me.at[1] + (me.bob ?? 0), me.at[2]);
      m.copy(B);
    },
    () =>
      group(
        0,
        0,
        0,
        yaw,
        () => {
          for (let s of [-1, 1]) {
            const a = s * 0.019,
              b = s * 0.012;
            line(a, 0.081, b, a, 0.033, b - 0.017, 0.0046, rose, 'twig');
            line(a, 0.033, b - 0.017, a, 0.006, b, 0.0036, rose, 'twig');
            ell(a, 0.033, b - 0.017, 0.009, 0.012, 0.009, rose);
            for (let j = -1; j <= 1; j++) {
              const q = a + j * 0.014,
                r = b + (j ? 0.026 : 0.033);
              line(a, 0.006, b, q, 0.003, r, 0.0022, rose, 'twig');
              line(q, 0.003, r, q + 0.002 * j, 0.001, r + 0.005, 0.0012, ink, 'twig');
            }
            line(a, 0.006, b, a, 0.003, b - 0.014, 0.0022, rose, 'twig');
          }
          // The primaries overshoot the folded wing and lie on top of the fan.
          for (let j = -3; j <= 3; j++) {
            quill(j * 0.008, 0.117, -0.133, 0.023, 0.008, 0.15, ink, 0.18, -0.049 * j);
            quill(j * 0.008, 0.119, -0.125, 0.023, 0.008, 0.127, slate, 0.18, -0.049 * j);
          }
          ell(0, 0.106, -0.008, 0.108, 0.115, 0.199, slate, -0.14);
          ell(0, 0.114, 0.032, 0.097, 0.112, 0.123, slate, -0.25);
          for (let s of [-1, 1])
            wing(s, () => {
              ell(s * 0.034, 0.116, -0.034, 0.053, 0.092, 0.163, ash, 0.055);
              for (let j = 0; j < 7; j++) {
                const a = j / 6;
                quill(
                  s * (0.038 + 0.012 * sin(pi * a)),
                  0.094 + a * 0.044,
                  -0.092,
                  0.015,
                  0.018,
                  0.157 - a * 0.037,
                  j % 2 ? slate : ink,
                  0.24 - a * 0.14,
                  s * 0.148,
                );
              }
              for (let j = 0; j < 3; j++)
                for (let k = 0; k < 6; k++) {
                  const u = k / 5;
                  quill(
                    s * (0.047 + 0.011 * sin(pi * u) - j * 0.002),
                    0.084 + 0.062 * u + 0.003 * j,
                    -0.061 + j * 0.022 + 0.011 * sin(pi * u),
                    0.008,
                    0.021,
                    0.069,
                    j === 0 && k < 5 ? ink : ash,
                    0.234 - u * 0.26,
                    -s * 0.159,
                  );
                }
            });
          const phase = seed * 2.068;
          const R = new T.Matrix4();
          const peck = (m, t) => {
            const u = (t * (1 + seed * 0.047) + phase) % 5.74;
            // Two quick dips, a glance over the shoulder and a longer pause.
            const dip = exp(-((u - 1.17) ** 2) / 0.059) + exp(-((u - 1.85) ** 2) / 0.031);
            const turn = (1 - dip) * (0.149 * sin(t * 1.72 + phase) + 0.63 * exp(-((u - 3.65) ** 2) / 0.56));
            m.makeRotationFromEuler(euler.set(0.04 * sin(t * 3 + phase) * (1 - dip) + 1.306 * dip, turn, 0, 'YXZ'));
          };
          const euler = new T.Euler();
          const head = animateParts(
            0,
            0.099,
            0.015,
            (m, t) => {
              peck(R, t);
              follow(head, m, R);
            },
            () => {
              // Feathered throat, with alternating cool and warm specular layers.
              ell(0, 0.148, 0.052, 0.079, 0.123, 0.081, 0x4b475b, 0.61);
              ell(0, 0.157, 0.058, 0.076, 0.082, 0.079, 0x396e68, 0.62, 0, 0, 'metal');
              ell(0, 0.172, 0.068, 0.07, 0.064, 0.071, 0x305360, 0.64, 0, 0, 'metal');
              for (let s of [-1, 1]) {
                for (let j = 0; j < 8; j++) {
                  const angle = (j - 3.5) * 0.277;
                  quill(
                    s * 0.038 * cos(angle),
                    0.143 + 0.022 * sin(angle),
                    0.061 + 0.028 * sin(angle),
                    0.009,
                    0.014,
                    0.033,
                    [0x356266, 0x763f69, 0x417e70, 0x3a6e80][j % 4],
                    0.7,
                    s * 0.135,
                    s * 0.28,
                  );
                }
              }
              ell(0, 0.187, 0.076, 0.066, 0.067, 0.077, 0x414b59, -0.025);
              ell(0, 0.198, 0.078, 0.061, 0.047, 0.068, 0x4e596b);
              for (let s of [-1, 1]) {
                ell(0.029 * s, 0.189, 0.089, 0.008, 0.015, 0.015, 0xb89889);
                ell(0.032 * s, 0.189, 0.089, 0.006, 0.011, 0.011, 0xea9b46);
                ell(0.034 * s, 0.189, 0.089, 0.005, 0.007, 0.007, 0x100f13);
                ell(0.036 * s, 0.191, 0.091, 0.002, 0.002, 0.002, 0xffefff, 0, 0, 0, 'glow');
              }
              add('bill', 0, 0.179, 0.117, 0.018, 0.037, 0.02, ink, 'white', 1.81);
              ell(0, 0.185, 0.111, 0.018, 0.014, 0.021, 0xdbd8d3, 0.32);
            },
            40,
          );
        },
        scale,
      ),
    40,
  );
}
export function pigeons() {
  shapes.bill = new T.CylinderGeometry(0.045, 0.5, 1, 9);
  const shape = (shapes.plume = new T.SphereGeometry(0.5, 8, 5));
  const p = shape.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const q = 0.87 + 0.56 * p.getZ(i);
    p.setXYZ(i, p.getX(i) * q, p.getY(i) * q, p.getZ(i));
  }
  shape.computeVertexNormals();
  bird(-1.072, 1.362, 0.96, 0, 1, 0);
  bird(-0.664, 1.537, -2.315, 1, 0.886, 1);
  bird(11.726, -3.101, -0.94, 2, 1.041, 2);
  group(-6.53, 13.55, 4.67, 1.571, () => {
    bird(0.04, 0.04, 1.194, 0, 0.972);
    bird(0.319, -0.578, -2.314, 2, 1.087);
  });
}
