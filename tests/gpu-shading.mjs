import assert from 'node:assert/strict';
import test from 'node:test';
import { PerspectiveCamera } from 'three';
import { createShadingPolicy } from '../src/gpu/shading.js';

function street() {
  const reduce = createShadingPolicy();
  const camera = new PerspectiveCamera(66, 16 / 9);
  camera.position.set(0, 1.6, 9);
  camera.rotation.order = 'YXZ';
  const lens = { quality: 1, height: 1.75, zoom: 1 };
  return ({ yaw = 0, pitch = 0, walk = 0, pixel = false, w = 1920, h = 1080, enabled = true, ...options } = {}) => {
    camera.rotation.y += yaw;
    camera.rotation.x += pitch;
    camera.position.z -= walk;
    camera.updateMatrixWorld();
    return reduce(camera, { ...lens, ...options }, pixel, w, h, enabled);
  };
}

test('sustained pan or walking enters the grid, a slow look stays sharp, stopping restores immediately', () => {
  const frame = street();
  assert.deepEqual([0, 1, 2, 3, 3, 1, 0, 5, 5].map(p => frame({ yaw: p / 830 })),
    [false, false, false, false, true, false, false, false, true]);
  assert.equal(frame(), false);
  assert.equal(frame({ walk: 0.05 }), false);
  assert.equal(frame({ walk: 0.05 }), true);
  assert.equal(frame({ walk: 0.011 }), true);
  assert.equal(frame({ walk: 1 }), false);
  for (let i = 0; i < 20; i++) assert.equal(frame({ pitch: 0.04 }), false);
});

test('protected views clear motion history even mid-pan', () => {
  const frame = street(), pan = { yaw: 0.02 };
  for (const options of [
    { height: 0.34 }, { height: 0.07 }, { height: 0.008 }, { height: 1.73 },
    { resetId: 2 }, { zoom: 9 }, { instrument: {} }, { reading: {} }, { pixel: true },
    { w: 1280, h: 720 }, { quality: 0.86 }, { enabled: false },
  ]) {
    assert.equal(frame(pan), false);
    assert.equal(frame(pan), false);
    assert.equal(frame(pan), true);
    assert.equal(frame({ ...pan, ...options }), false);
  }
});
