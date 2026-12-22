import test from 'node:test';
import assert from 'node:assert/strict';
import { Frustum, Matrix4, PerspectiveCamera, Vector4 } from 'three';
import { reflectedViews, reflectionSizes } from '../src/mirrors.js';
import { reflectionHistory, reflectionMatrix } from '../src/gpu/temporal.js';

// Use the game's actual oblique clip planes and GL viewport crops. The
// camera is reused between reflections, so snapshot it during collection.
function capture(turn, walk) {
  const eye = new PerspectiveCamera(66, 16 / 9, 0.01, 460);
  eye.position.set(-0.474 + (walk ? 0.03 : 0), 1.621, 9.43 - (walk ? 0.04 : 0));
  eye.rotation.set(turn ? -0.22 : -0.23, turn ? 0.012 : 0, 0, 'YXZ');
  eye.updateMatrixWorld();
  const frustum = new Frustum().setFromProjectionMatrix(
    new Matrix4().multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse),
  );
  const views = {};
  reflectedViews(eye).refresh(frustum, false, (id, camera, viewport) => {
    const [width, height] = reflectionSizes[id];
    const crop = viewport.clone();
    const gl = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const out = new Matrix4();
    const vp = turn
      ? reflectionMatrix(camera, viewport, width, height, out)
      : reflectionMatrix(camera, viewport, width, height);
    if (turn) assert.equal(vp, out);
    assert.deepEqual(viewport, crop);
    assert.deepEqual(new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), gl);
    views[id] = { gl, crop, width, height, vp };
  });
  return views;
}

// Reference projection through the original GL camera and bottom-up
// viewport, converted to full-target NDC and a reversed hardware depth.
function project(point, { gl, crop, width, height }) {
  const p = point.clone().applyMatrix4(gl);
  if (Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) >= p.w) return;
  const x = crop.x + (1 + p.x / p.w) * 0.5 * crop.z;
  const y = crop.y + (1 + p.y / p.w) * 0.5 * crop.w;
  return new Vector4(2 * x / width - 1, 2 * y / height - 1, (1 - p.z / p.w) * 0.5, 1);
}

function pixelError(p, reference, view) {
  return Math.hypot((p.x / p.w - reference.x) * view.width / 2, (p.y / p.w - reference.y) * view.height / 2);
}

function checkReprojection(walk) {
  const before = capture(false, false);
  const after = capture(true, walk);
  for (const id of ['west', 'east', 'wet']) {
    const prev = before[id], curr = after[id];
    assert.notDeepEqual(prev.crop, curr.crop);
    const h = prev.vp.clone().multiply(curr.vp.clone().invert());
    h.fromArray(Float32Array.from(h.elements));
    const b = new Vector4().fromArray(h.elements, 8);
    let checked = 0, worstRotationOnly = 0;
    for (const x of [-3.75, 0, 6, 13])
      for (const y of [0, 1, 3, 9])
        for (const z of [-24, -16, -5, 4]) {
          const point = new Vector4(x, y, z, 1);
          const old = project(point, prev), now = project(point, curr);
          if (!old || !now) continue;
          const clip = point.clone().applyMatrix4(curr.vp);
          assert.ok(pixelError(clip, now, curr) < 0.001, id);
          assert.ok(Math.abs(clip.z / clip.w - now.z) < 1e-6, id);
          // For a pure turn every depth along a ray projects to one pixel.
          const a = new Vector4(now.x, now.y, 0, 1).applyMatrix4(h);
          worstRotationOnly = Math.max(worstRotationOnly, pixelError(a, old, prev));
          if (walk) {
            // Solve old.z = (a.z + b.z * depth) / (a.w + b.w * depth)
            // using the previous frame's depth at the corresponding point.
            const d = Math.fround(old.z);
            const depth = (d * a.w - a.z) / (b.z - d * b.w);
            assert.ok(Math.abs(depth - now.z) < 1e-5, id);
            a.addScaledVector(b, depth);
          }
          assert.ok(pixelError(a, old, prev) < 0.001, id);
          checked++;
        }
    assert.ok(checked > 20, id);
    if (walk) assert.ok(worstRotationOnly > 0.1, id);
  }
}

test('window and wet reflections stay registered under rotation and changing crops', () => checkReprojection(false));
test('sampled reversed depth recovers parallax after a turn and a 5 cm step', () => checkReprojection(true));

test('denser window pixels keep the same walking and parallax cutoffs', () => {
  function reuse(width, height, dx) {
    const h = reflectionHistory('west', width, height);
    const camera = new PerspectiveCamera(66, 16 / 9, 0.01, 460);
    const rect = new Vector4(0, 0, width, height);
    camera.position.set(3.5, 1.62, 0);
    camera.updateMatrixWorld();
    h.update(camera, rect, 2, 0, 0, true);
    camera.position.z += dx;
    camera.updateMatrixWorld();
    return !!h.update(camera, rect, 3, 1 / 60, 0, true);
  }
  for (const [width, height] of [[512, 288], [716, 416]]) {
    assert.equal(reuse(width, height, 0.06), true);
    assert.equal(reuse(width, height, 0.09), false);
  }
});

function sequence(id, x = 9, y = 1.6) {
  const history = reflectionHistory(id, 716, 416);
  const eye = new PerspectiveCamera(66, 16 / 9, 0.01, 460);
  const rect = new Vector4(12, 16, 690, 370);
  function step(frame, { dx = 0, yaw = 0, time = frame / 60, plane = 0, allow = true } = {}) {
    eye.position.set(x + dx, y, 1);
    eye.rotation.y = yaw;
    eye.updateMatrixWorld();
    return history.update(eye, rect, frame, time, plane, allow);
  }
  return { step, history, rect };
}

test('alternate glass and pavement and clamp taps inside the source crop in top-down coordinates', () => {
  const glass = sequence('east'), wet = sequence('wet');
  assert.equal(glass.step(2), null);
  assert.equal(wet.step(2), null);
  glass.rect.x += 4;
  const data = glass.step(3, { dx: 0.04 });
  assert.deepEqual(Array.from(data.slice(16)), [12.5, 30.5, 701.5, 399.5]);
  assert.equal(wet.step(3), null);
  assert.equal(glass.step(4), null);
  assert.ok(wet.step(4, { dx: 0.04 }));
  assert.equal(glass.step(7), null);
  glass.step(8);
  glass.history.invalidate();
  assert.equal(glass.step(9), null);
});

test('reject time jumps, plane changes, rapid turns, large parallax, close glass and tiny ground views', () => {
  for (const change of [{ time: 0 }, { time: 0.35 }, { plane: 1 }, { yaw: 0.08 }, { dx: 0.16 }, { allow: false }]) {
    const { step } = sequence('west');
    step(2);
    assert.equal(step(3, change), null, JSON.stringify(change));
  }
  const close = sequence('west', 2.5);
  close.step(2);
  assert.equal(close.step(3), null);
  const parallax = sequence('east', 5);
  parallax.step(2);
  assert.equal(parallax.step(3, { dx: 0.12 }), null);
  const tiny = sequence('wet', 4, 0.04);
  tiny.step(1);
  assert.equal(tiny.step(2), null);
});

test('refresh a borrowed view immediately on stopping and disallow reuse while zoomed', () => {
  const eye = new PerspectiveCamera(66, 16 / 9, 0.01, 460);
  const mirrors = reflectedViews(eye);
  const calls = new Map();
  function collect(id, camera, rect, pass, plane, allow) {
    calls.set(id, allow);
    return id === 'east' && allow;
  }
  function draw(z, fov = 66) {
    calls.clear();
    eye.position.set(-0.47, 1.62, z);
    eye.fov = fov;
    eye.updateProjectionMatrix();
    eye.updateMatrixWorld();
    const frustum = new Frustum().setFromProjectionMatrix(
      new Matrix4().multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse),
    );
    mirrors.refresh(frustum, false, collect);
  }
  draw(9.43);
  assert.equal(calls.get('east'), false);
  draw(9.4);
  assert.equal(calls.get('east'), true);
  draw(9.4); // stationary cycle 0 would normally skip east
  assert.equal(calls.get('east'), false);
  draw(9.36, 25);
  draw(9.32, 25);
  assert.ok(calls.size > 0);
  assert.ok([...calls.values()].every(allow => !allow));
});
