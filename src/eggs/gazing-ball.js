// A silvered glass ball on a cast concrete column behind 48 Hudson.
import * as T from 'three';
import { add, pi, pole, ring, canvas, shapes, point, scene } from '../render.js';
import { scope } from '../peephole.js';
import { egg, generator } from './kit.js';
import { flyingFish } from './flying-fish.js';
import { silveredBall } from './silvered-glass.js';
import { yardWall } from '../geography.js';

// Yard coordinates, in metres. The eye is four radii from the centre,
// looking along the garden at 21 degrees to the back wall's normal.
const x = -1.5,
  y = 0.96,
  z = -15.6,
  radius = 0.15,
  wall = -yardWall.depth + yardWall.thickness / 2 + 0.006;
const yaw = (21 * pi) / 180,
  distance = 4;
// The upper right arc puts the paint just above the folded chairs.
const rim = { x: 0.875, y: 0.112, span: 0.136 };
const muralSize = new T.Vector2(6.45, 1.14),
  muralY = 1.493;
const angle = (-78 * pi) / 180,
  c = Math.cos(angle),
  s = Math.sin(angle);

// For a point on the wall find where its reflection falls on the apparent
// disk. Work in the plane of point, sphere centre and eye. The normal at
// the glint bisects the two rays. Newton's method finds its angle from
// the eye axis. Distances in this calculation are in sphere radii.
function paintUV(across, height) {
  const h = (across * Math.cos(yaw) + (z - wall) * Math.sin(yaw)) / radius;
  const depth = (across * Math.sin(yaw) - (z - wall) * Math.cos(yaw)) / radius;
  const v = (y - height) / radius,
    lateral = Math.hypot(h, v);
  const p = Math.hypot(lateral, depth);
  const phi = Math.atan2(lateral, depth);
  let a = phi / 2;
  for (let j = 0; j < 4; j++) {
    const b = phi - a,
      m = Math.cos(a),
      n = Math.cos(b);
    const error = 2 * a - phi + Math.atan2(Math.sin(a), distance - m) - Math.atan2(Math.sin(b), p - n);
    const slope =
      2 + (distance * m - 1) / (distance ** 2 - 2 * distance * m + 1) + (p * n - 1) / (p * p - 2 * p * n + 1);
    a -= error / slope;
  }
  const scale = (Math.sqrt(distance ** 2 - 1) * Math.sin(a)) / ((distance - Math.cos(a)) * lateral);
  // Mirror the drawing and turn it so the fish leaps up the rim.
  const u = (h * scale - rim.x) / 0.256,
    w = (v * scale + rim.y) / 0.256;
  return [0.5 - u * c - w * s, 0.5 + u * s - w * c];
}

function paint(ctx, w, h) {
  flyingFish(ctx);
  // Break the paint on the recessed joints of the buff brick. Project
  // each joint into the drawing so the wear stays level on the wall.
  ctx.globalCompositeOperation = 'destination-out';
  ctx.strokeStyle = '#0004';
  ctx.lineWidth = 2;
  for (let row = 14; row <= 30; row++) {
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const [u, v] = paintUV(i * muralSize.x / 100, row / 15);
      ctx.lineTo(u * w, (1 - v) * h);
    }
    ctx.stroke();
  }
  const random = generator(4807);
  ctx.fillStyle = '#0006';
  for (let i = 0; i < 8500; i++) ctx.fillRect(random() * w, random() * h, random() * 3, random() * 4);
}

function mural() {
  // Wrap the paint over the projecting piers. The ball samples an
  // orthographic wall image, so the two ends of each short return
  // share a drawing coordinate. No strip of the fish hides behind brick.
  const { width, height } = muralSize;
  const columns = [[0, 0]];
  function run(end, depth) {
    const start = columns.at(-1)[0];
    const count = Math.ceil((end - start) * 96 / width);
    for (let i = 1; i <= count; i++) columns.push([start + (end - start) * i / count, depth]);
  }
  const half = yardWall.pierWidth / 2 + 0.002;
  const rise = (yardWall.pierDepth - yardWall.thickness) / 2;
  for (const pier of yardWall.piers) {
    const at = pier - x;
    if (at <= 0 || at >= width) continue;
    run(at - half, 0);
    columns.push([at - half, rise]);
    run(at + half, rise);
    columns.push([at + half, 0]);
  }
  run(width, 0);
  const sheet = (shapes.koi = new T.PlaneGeometry(width, height, columns.length - 1, 36));
  const { position, uv } = sheet.attributes;
  for (let i = 0; i < position.count; i++) {
    const [across, depth] = columns[i % columns.length];
    position.setX(i, across - width / 2);
    position.setZ(i, depth);
    uv.setXY(i, ...paintUV(across, muralY + position.getY(i)));
  }
  canvas('flyingFish', 1000, 1000, paint, false, 640000).userData.reflected = true;
  add('koi', x + width / 2, muralY, wall, 1, 1, 1, 0xffffff, 'flyingFish', 0, 0, 0, 'powder');
}

// Follow a patch of silver around the equator. Horizontal movement carries
// the eye round the pedestal, vertical movement scans up and down the arc.
// Only lingering over the picture brings it close enough to fill the lens.
function orbit(center) {
  let bearing, tilt, still, focus, travel;
  const rimAngle = Math.atan2(rim.y, rim.x);
  const rimRadius = Math.hypot(rim.x, rim.y);
  return {
    reset() {
      // Start amongst the courtyard lights, away from the mural.
      bearing = -1.32;
      tilt = still = focus = travel = 0;
    },
    turn(dx, dy) {
      bearing = T.MathUtils.euclideanModulo(bearing + dx + pi, 2 * pi) - pi;
      tilt = T.MathUtils.clamp(tilt - dy * 0.45, -1.4, 1.4);
      // Ignore a few pixels of hand tremor when looking closely.
      travel += Math.hypot(dx, dy);
      if (travel > 0.024) still = travel = 0;
    },
    tick(dt, reduced) {
      // The fish crosses the middle of the wider view a little beyond
      // the angle where its proportions are true at the rim.
      const aligned = Math.hypot((bearing - 0.16) / 0.27, tilt / 0.115) < 1;
      still = aligned ? still + dt : 0;
      const close = still > 0.5;
      focus = reduced ? Number(close) : T.MathUtils.clamp(focus + dt * (close ? 2 : -4), 0, 1);
      if (!close) return;
      // Move the eye itself so a new drag picks up where it is now.
      const remaining = focus === 1 ? 0 : Math.exp(-dt * 12 * focus);
      bearing *= remaining;
      tilt *= remaining;
      if (still >= 1 && still - dt < 1)
        egg('gazing-ball', 'The yard in a ball', 'Found the hidden painting in the glass behind 48 Hudson.');
    },
    aim(eye, view) {
      const f = focus * focus * (3 - 2 * focus);
      const azimuth = view.yaw + bearing;
      eye.position.set(Math.sin(azimuth), 0, Math.cos(azimuth)).multiplyScalar(distance * radius).add(center);
      eye.rotation.set(0, azimuth, 0, 'YXZ');

      // A crop of the actual reflection. Keep the crop on the camera
      // because the depth pass rebuilds the projection matrix.
      const angle = rimAngle + tilt;
      const r = T.MathUtils.lerp(0.78, rimRadius, f);
      const span = T.MathUtils.lerp(0.22, rim.span, f) / view.fill;
      const w = eye.aspect, unit = Math.min(w, 1) * r;
      const left = (w * (1 - span) + Math.cos(angle) * unit) / 2;
      const top = (1 - span - Math.sin(angle) * unit) / 2;
      eye.setViewOffset(w, 1, left, top, w * span, span);
    },
  };
}

export function gazingBall(id) {
  if (id !== 4) return;
  const top = 0.82;
  pole(x, 0.04, z, 0.17, 0.08, 0x9a948a, 'stone');
  pole(x, top / 2, z, 0.075, top, 0xaaa398, 'stone');
  ring(x, top - 0.01, z, 0.09, 0.02, 0x9a948a, pi / 2, 0, 'stone');
  mural();
  silveredBall(scene, point(x, y, z), radius, point(x, y, wall), muralSize, muralY);
  const offset = distance * radius;
  scope(x, y, z, {
    title: ['Look into the gazing ball', 'Step back'],
    kind: 'mirror',
    at: [x + offset * Math.sin(yaw), y, z + offset * Math.cos(yaw)],
    toward: [x, y, z],
    fov: (2 * Math.asin(1 / distance) * 180) / pi,
    orbit: orbit(point(x, y, z)),
    fill: 0.95,
    box: [0.3, 0.3, 0.3],
    reach: 1.5,
    id: 'egg-gazing-ball',
  });
}
