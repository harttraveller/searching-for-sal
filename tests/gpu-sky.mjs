import test from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera, Vector3, Vector4 } from 'three';
import { createSky } from '../src/gpu/sky.js';

test('the sky captures off-axis rays, light and grain before reusing a mirror camera', async (t) => {
  for (const [name, value] of Object.entries({
    GPUShaderStage: { VERTEX: 1, FRAGMENT: 2 },
    GPUBufferUsage: { COPY_DST: 8, UNIFORM: 64 },
  })) {
    const prior = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { value, configurable: true });
    t.after(() => (prior ? Object.defineProperty(globalThis, name, prior) : delete globalThis[name]));
  }
  const material = {
    uniforms: {
      noiseTex: { value: {} },
      time: { value: 17 },
      cityNight: { value: 0.25 },
      sun: { value: new Vector3(1, 0, 0) },
      moon: { value: new Vector3(0, 0, 1) },
      skyMix: { value: [0, 0.25, 0.75, 0] },
    },
  };
  const buffers = [],
    draws = [];
  const textures = {
    layout: {},
    get(texture, frame) {
      return { texture, frame };
    },
  };
  const device = {
    createShaderModule: (desc) => desc,
    createBindGroupLayout: (desc) => desc,
    createPipelineLayout: (desc) => desc,
    createRenderPipelineAsync(desc) {
      assert.equal(desc.layout.bindGroupLayouts[1], textures.layout);
      assert.equal(desc.fragment.targets[0].format, 'rgba16float');
      assert.deepEqual(desc.depthStencil, {
        format: 'depth32float',
        depthCompare: 'greater-equal',
        depthWriteEnabled: false,
      });
      return desc;
    },
    createBuffer({ size }) {
      const buffer = {
        size,
        destroy() {
          this.destroyed = true;
        },
      };
      buffers.push(buffer);
      return buffer;
    },
    createBindGroup: (desc) => desc.entries[0].resource.buffer,
    queue: {
      writeBuffer(buffer, offset, data) {
        assert.equal(offset, 0);
        assert.equal(data.byteLength, buffer.size);
        buffer.values = data.slice();
      },
    },
  };
  const sky = await createSky(device, 'rgba16float', textures);
  const camera = new PerspectiveCamera(63, 1.6, 0.001, 404);
  camera.setViewOffset(1600, 1000, 523, 77, 730, 412);
  camera.position.set(-5, 2.4, 18);
  camera.rotation.set(0.63, -1.12, 0.28);
  camera.updateMatrixWorld();
  const first = camera.clone();
  // The oblique mirror clipping plane changes only the depth row.
  camera.projectionMatrix.elements[2] = 0.77;
  camera.projectionMatrix.elements[6] = -0.18;
  sky.prepare('mirror', camera, material, 27);
  camera.rotation.set(-0.1, 0.2, 0);
  camera.position.set(1, 0, 10);
  camera.clearViewOffset();
  camera.updateMatrixWorld();
  material.uniforms.time.value += 5;
  material.uniforms.skyMix.value.splice(0, 4, 1, 0, 0, 0);
  sky.prepare('eye', camera, material, 28);
  const pass = {
    setPipeline() {},
    setBindGroup(i, group) {
      this[i] = group;
    },
    draw(count, instances, firstVertex) {
      assert.equal(instances, 1);
      assert.equal(firstVertex, draws.length ? 8 : 0);
      assert.equal(count, 3);
      draws.push([this[0], this[1]]);
    },
  };
  sky.draw(pass, 'mirror');
  sky.draw(pass, 'eye', 8);
  assert.equal(draws.length, 2);
  for (const [i, view] of [first, camera].entries()) {
    const [buffer, noise] = draws[i],
      data = buffer.values;
    assert.equal(noise.texture, material.uniforms.noiseTex.value);
    assert.equal(noise.frame, 27 + i);
    assert.deepEqual([...data.slice(12, 20)], [1, 0, 0, 17 + 5 * i, 0, 0, 1, 0.25]);
    assert.deepEqual([...data.slice(20)], i ? [1, 0, 0, 0] : [0, 0.25, 0.75, 0]);
    for (const [x, y] of [
      [-1, -1],
      [0, 0],
      [1, 1],
      [-0.26, 0.7],
    ]) {
      const ray = new Vector3()
        .fromArray(data, 8)
        .addScaledVector(new Vector3().fromArray(data), x)
        .addScaledVector(new Vector3().fromArray(data, 4), y);
      const clip = new Vector4(...ray.toArray(), 0)
        .applyMatrix4(view.matrixWorldInverse)
        .applyMatrix4(view.projectionMatrix);
      assert.ok(Math.hypot(clip.x / clip.w - x, clip.y / clip.w - y) < 1e-6);
    }
  }
  sky.prepare('mirror', camera, material, 29);
  assert.equal(buffers.length, 2);
  sky.destroy();
  assert.ok(buffers.every((b) => b.destroyed));
});
