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
const blendYaw = (a, b, u) => a + atan2(sin(b - a), cos(b - a)) * u;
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
    step: 0,
    drive: 0,
    bob: 0,
    startled: false,
    anchor: [0, 0, 0],
    landed: -seed * 1.33,
    bearing: yaw,
  };
  let body = null;
  const B = new T.Matrix4(), M = new T.Matrix4(), E = new T.Euler(), world = new T.Vector3();
  const forage = (t) => {
    // Walk a few strides, plant both feet, look around and peck. A full
    // stride advances 11 cm. Its phase drives the legs, neck and body.
    const elapsed = max(0, t - me.landed),
      period = 3.95 + seed * 0.41,
      progress = max(0, elapsed - 0.45) / period,
      lap = Math.floor(progress),
      u = min(1, (progress - lap) * period / 1.67),
      r = 0.125 * scale,
      start = me.bearing - pi / 2;
    const perched = me.anchor[1] > 0;
    me.step = perched ? 0 : 2 * (lap + ease(u));
    me.drive = perched ? 0 : 4 * u * (1 - u);
    const g = start + me.step * 0.11 * scale / r;
    me.at[0] = me.anchor[0] + r * (sin(g) - sin(start));
    me.at[1] = me.anchor[1];
    me.at[2] = me.anchor[2] + r * (cos(g) - cos(start));
    me.heading = g + pi / 2;
    me.pitch = 0;
    me.flap = 0;
    me.bob = 0.005 * me.drive * sin(2 * pi * me.step) ** 2;
  };
  // The body's move in world terms, for the parts that follow it.
  const follow = (part, m, R) => {
    if (!body) return m.copy(R);
    M.multiplyMatrices(body.pivot, B).multiply(body.inverse);
    m.copy(part.inverse).multiply(M).multiply(part.pivot).multiply(R);
  };
  const place = (t) => {
    const p = eye.position, o = body.origin, h = lens.height;
    if (!me.flight) {
      forage(t);
      // The rooftop pair were built in a frame turned 90 degrees from
      // street north. Startle only near the bird and on the same floor.
      world.fromArray(me.at).applyMatrix4(body.pivot);
      const near = hypot(p.x - world.x, p.z - world.z),
        feet = p.y - 0.923 * h;
      if (near > 1.8 || Math.abs(feet - world.y) > 1.5) me.startled = false;
      if (me.startled || h <= 0.3 || near >= (h > 1 ? 1.45 : 0.75) || Math.abs(feet - world.y) > 1.4) return;
      me.startled = true;
      const from = [...me.at];
      let to = from;
      if (me.spot !== null) {
        const k = nextSpot(world.toArray(), p);
        if (k >= 0) {
          taken.delete(me.spot);
          taken.add(k);
          me.spot = k;
          to = [spots[k][0] - o.x, spots[k][1] - o.y, spots[k][2] - o.z];
        }
      }
      const d = hypot(to[0] - from[0], to[2] - from[2]);
      me.flight = { t0: t, from, to, d, time: d < 0.5 ? 2.9 : 1.4 + d / 3.4, loop: d < 0.5, heading: me.heading };
      takeoffs.push([world.x, world.y + 0.2, world.z]);
      if (!flown) {
        flown = true;
        worked.listen?.('egg', {
          id: 'pigeons-up',
          name: 'Put up',
          line: 'Walked into the pigeons on Hudson Street and watched them settle somewhere else.',
        });
      }
    }
    const f = me.flight,
      s = t < f.t0 ? 1 : min(1, (t - f.t0) / f.time),
      e = ease(s);
    if (f.loop) {
      // The tangent is the bird's heading both on departure and return.
      const a = f.heading + 2 * pi * e;
      me.at[0] = f.from[0] + 1.31 * (cos(f.heading) - cos(a));
      me.at[1] = f.from[1] + 2.2 * sin(pi * s);
      me.at[2] = f.from[2] + 1.31 * (sin(a) - sin(f.heading));
      me.heading = a;
    } else {
      for (let k = 0; k < 3; k++) me.at[k] = f.from[k] + (f.to[k] - f.from[k]) * e;
      me.at[1] += (0.9 + 0.22 * f.d) * sin(pi * s);
      const direction = atan2(f.to[0] - f.from[0], f.to[2] - f.from[2]);
      me.heading = blendYaw(f.heading, direction, ease(min(1, s * f.time / 0.23)));
    }
    me.pitch = 0.38 * sin(2 * pi * s);
    me.flap = ease(min(1, min(s, 1 - s) * f.time / 0.21));
    me.bob = me.drive = 0;
    if (s >= 1) {
      me.flight = null;
      if (f.loop) {
        // Resume the same patch of crumbs. Repeated scares must not
        // gradually walk a rooftop bird over the parapet.
        me.landed += t - f.t0;
      } else {
        me.landed = t;
        me.anchor = [...me.at];
        me.bearing = me.heading;
      }
    }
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
    const spread = new T.Matrix4(), beat = new T.Matrix4();
    const part = animateParts(
      s * 0.04,
      0.125,
      -0.02,
      (m, t) => {
        const a = me.flap * (0.94 * sin(t * 39 + seed) + 0.23);
        // Unfold the primaries sideways from the tail before beating.
        spread.makeRotationY(-s * me.flap * 1.36);
        beat.makeRotationZ(s * a).multiply(spread);
        follow(part, m, beat);
      },
      build,
      40,
    );
  };
  const leg = (s, build) => {
    const stride = new T.Matrix4();
    const part = animateParts(s * 0.019, 0.081, 0, (m) => {
      const phase = (me.step + (s < 0 ? 0.5 : 0)) % 1,
        swing = max(0, 2 * phase - 1),
        advance = (0.25 - phase + ease(swing)) * 0.11 * me.drive,
        lift = 0.019 * sin(pi * swing) * me.drive - me.bob / scale;
      // The toe advances on the swing and trails on the planted step.
      // Shear about the hip so the top of the leg stays in the body.
      stride.makeRotationX(1.27 * me.flap);
      stride.elements[5] -= lift / 0.081;
      stride.elements[6] -= advance / 0.081;
      follow(part, m, stride);
    }, build, 40);
  };
  body = animateParts(
    x,
    0,
    z,
    (m, t) => {
      place(t);
      E.set(-me.pitch, me.heading, 0, 'YXZ');
      B.makeRotationFromEuler(E).multiply(M.makeRotationY(-yaw));
      B.setPosition(me.at[0], me.at[1] + me.bob, me.at[2]);
      m.copy(B);
    },
    () =>
      // animateParts declares a pivot; it does not translate the build.
      // Keep the geometry on it so turning never orbits the world origin.
      group(
        x,
        0,
        z,
        yaw,
        () => {
          for (let s of [-1, 1]) leg(s, () => {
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
          });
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
            const dip = me.flight ? 0 : (1 - me.drive) * (exp(-((u - 1.17) ** 2) / 0.059) + exp(-((u - 1.85) ** 2) / 0.031));
            const turn = (1 - dip) * (0.149 * sin(t * 1.72 + phase) + 0.63 * exp(-((u - 3.65) ** 2) / 0.56));
            m.makeRotationFromEuler(euler.set(0.04 * sin(t * 3 + phase) * (1 - dip) + 1.306 * dip, turn * (1 - me.flap), 0, 'YXZ'));
            m.setPosition(0, -dip * 0.003, 0.016 * sin(4 * pi * me.step) * me.drive + me.flap * 0.019);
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
function plumage() {
  shapes.bill = new T.CylinderGeometry(0.045, 0.5, 1, 9);
  const shape = (shapes.plume = new T.SphereGeometry(0.5, 8, 5));
  const p = shape.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const q = 0.87 + 0.56 * p.getZ(i);
    p.setXYZ(i, p.getX(i) * q, p.getY(i) * q, p.getZ(i));
  }
  shape.computeVertexNormals();
}

export function pigeons() {
  plumage();
  bird(-1.072, 1.362, 0.96, 0, 1, 0);
  bird(-0.664, 1.537, -2.315, 1, 0.886, 1);
  bird(11.726, -3.101, -0.94, 2, 1.041, 2);
  group(-6.53, 13.55, 4.67, 1.571, () => {
    bird(0.04, 0.04, 1.194, 0, 0.972);
    bird(0.319, -0.578, -2.314, 2, 1.087);
  });
}
