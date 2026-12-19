// A silvered glass ball on a cast concrete column behind 48 Hudson.
import * as T from 'three';
import { add, pi, pole, ring, canvas, shapes, point, scene } from '../render.js';
import { scope } from '../peephole.js';
import { on } from '../feats.js';
import { egg, generator } from './kit.js';
import { flyingFish } from './flying-fish.js';
import { silveredBall } from './silvered-glass.js';

// Yard coordinates, in metres. The eye is four radii from the centre,
// looking along the garden at 21 degrees to the back wall's normal.
const x = -1.5,
  y = 0.96,
  z = -15.6,
  radius = 0.15,
  wall = -17.865;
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
  // Warp the UVs of a flat decal. This keeps fine strokes sharp even
  // where the wall squeezes many scales into one course of brick.
  const { width, height } = muralSize;
  const sheet = (shapes.koi = new T.PlaneGeometry(width, height, 96, 36));
  const { position, uv } = sheet.attributes;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, ...paintUV(position.getX(i) + width / 2, muralY + position.getY(i)));
  }
  canvas('flyingFish', 1000, 1000, paint, false, 640000).userData.reflected = true;
  add('koi', x + width / 2, muralY, wall, 1, 1, 1, 0xffffff, 'flyingFish', 0, 0, 0, 'powder');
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
    rimSpot: rim,
    fill: 0.95,
    box: [0.3, 0.3, 0.3],
    reach: 1.5,
    id: 'egg-gazing-ball',
  });
  on('scope', (d) => {
    if (d?.id === 'egg-gazing-ball')
      egg('gazing-ball', 'The yard in a ball', 'Found the hidden painting in the glass behind 48 Hudson.');
  });
}
