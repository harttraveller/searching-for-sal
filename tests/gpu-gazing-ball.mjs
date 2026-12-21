import assert from 'node:assert/strict';
import test from 'node:test';
import { Scene, Vector2, Vector3 } from 'three';
import { glass, silveredBall } from '../src/eggs/silvered-glass.js';
import { createGazingBall } from '../src/gpu/gazing-ball.js';

function yard() {
  const center = new Vector3(-19.6, .96, -6.5), wall = new Vector3(-21.12, .96, -6.5);
  silveredBall(new Scene(), center, .15, wall, new Vector2(6.45, 1.14), 1.493);
}

test('the paint capture preserves wall coordinates across the projecting piers', () => {
  yard();
  const { right, normal, midpoint, wallView, size } = glass;
  for (const x of [-.5, -.21, 0, .33, .5]) for (const y of [-.5, 0, .5]) {
    for (const depth of [0, .045]) {
      const point = midpoint.clone().addScaledVector(right, x * size.x).addScaledVector(normal, depth);
      point.y += y * size.y;
      const clip = point.project(wallView);
      assert.ok(Math.abs(clip.x - x * 2) < 1e-10);
      assert.ok(Math.abs(clip.y - y * 2) < 1e-10);
      assert.ok(Math.abs(clip.z) < 1);
    }
  }
});

test('six garden faces and one mural are cached across eye motion and released on shutdown', t => {
  yard();
  for (const key of ['GPUTextureUsage', 'GPUBufferUsage']) {
    if (!globalThis[key]) {
      globalThis[key] = {};
      t.after(() => delete globalThis[key]);
    }
  }
  let draws = 0, copies = 0, submissions = 0, groups = 0;
  const living = new Set(), stamps = [], cameras = [];
  function resource() {
    const item = { destroy: () => assert.ok(living.delete(item)) };
    living.add(item);
    return item;
  }
  const device = {
    createBuffer({ size }) {
      assert.equal(size % 4, 0);
      return Object.assign(resource(), { getMappedRange: () => new ArrayBuffer(size), unmap() {} });
    },
    createTexture: () => Object.assign(resource(), { createView() { return this; } }),
    createRenderPipeline(desc) {
      assert.equal(desc.multisample.count, 4);
      assert.ok(desc.depthStencil.depthWriteEnabled);
      return { getBindGroupLayout() {} };
    },
    createShaderModule() {},
    createSampler() {},
    createBindGroup({ entries }) {
      groups++;
      assert.ok(living.has(entries[2].resource) && living.has(entries[3].resource));
      return entries;
    },
    createCommandEncoder() {
      return {
        copyTextureToTexture(src, dst, size) {
          const span = 512 >> (copies % 10);
          assert.deepEqual(size, [span, span, 1]);
          assert.equal(dst.origin[2], Math.floor(copies / 10) % 6);
          copies++;
        },
        finish() {},
      };
    },
    queue: { submit: () => submissions++ },
  };
  const state = {
    device, world: { flush: () => 0, additions: [] }, textures: { flush: () => 0 },
    sun: { encodeActors() {} }, windy: [], wind: { encode: () => 0 },
  };
  function view(state, id, w, h) {
    assert.deepEqual([w, h], id === 'garden' ? [512, 512] : [2560, 704]);
    const image = device.createTexture();
    return {
      id, image,
      collect(camera, rect, pass, stamp) {
        stamps.push(stamp);
        cameras.push(camera);
      },
      encode() {},
      destroy(keepImage) { if (!keepImage) image.destroy(); },
    };
  }
  const renderer = createGazingBall(state, 'rgba8unorm', 'depth32float', view);
  const frame = (i, skyGain, eye = first) => {
    renderer.capture({ skyGain: { value: skyGain }, time: { value: 1 } }, 1, i);
    renderer.draw(pass, eye);
  };
  const first = {}, resized = {};
  const pass = {
    setPipeline() {}, setBindGroup() {}, setIndexBuffer() {}, setVertexBuffer() {},
    drawIndexed(count) { assert.equal(count, 128 * 79 * 6); draws++; },
  };
  frame(1, .5);
  assert.equal(living.size + draws, 0);
  glass.ball.visible = true;
  frame(2, .5);
  for (const camera of cameras.slice(0, 6)) {
    assert.ok(camera.position.equals(glass.bounds.center));
    assert.equal(camera.near, glass.bounds.radius);
  }
  assert.equal(cameras[6], glass.wallView);
  frame(3, .51);
  frame(4, .52, resized);
  assert.deepEqual([draws, submissions, copies, groups], [3, 7, 60, 2]);
  frame(5, .6, resized);
  assert.deepEqual([draws, submissions, copies, groups], [4, 14, 120, 3]);
  assert.equal(new Set(stamps).size, 14);
  glass.ball.visible = false;
  frame(6, .7);
  assert.equal(draws, 4);
  assert.equal(submissions, 14);
  renderer.destroy();
  assert.equal(living.size, 0);
});
