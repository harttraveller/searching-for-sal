import test from 'node:test';
import assert from 'node:assert/strict';
import { Texture, LinearMipmapLinearFilter, RGBAFormat, UnsignedByteType } from 'three';
import { createTextures } from '../src/gpu/textures.js';

test('a street-sized mip upload submits bounded batches, in order, without waiting', (t) => {
  for (const [key, value] of Object.entries({
    GPUShaderStage: { FRAGMENT: 1 },
    GPUTextureUsage: { TEXTURE_BINDING: 1, COPY_DST: 2, RENDER_ATTACHMENT: 4 },
  })) {
    const saved = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => (saved ? Object.defineProperty(globalThis, key, saved) : delete globalThis[key]));
  }
  const batches = [];
  const same = (x) => x;
  const device = {
    queue: {
      writeTexture() {},
      submit([commands]) {
        batches.push(commands);
      },
    },
    createTexture: (desc) => ({
      ...desc,
      createView: ({ baseMipLevel = 0 } = {}) => ({ image: desc.label, level: baseMipLevel }),
      destroy() {},
    }),
    createPipelineLayout: same,
    createBindGroupLayout: same,
    createShaderModule: same,
    createSampler: same,
    createBindGroup: same,
    createRenderPipeline: same,
    createCommandEncoder() {
      const commands = [];
      return {
        finish: () => commands,
        beginRenderPass({ colorAttachments: [{ view }] }) {
          return {
            setPipeline() {},
            setBindGroup(i, group) {
              const source = group.entries[0].resource;
              assert.equal(source.image, view.image);
              assert.equal(source.level + 1, view.level);
            },
            draw(n) {
              assert.equal(n, 3);
            },
            end() {
              commands.push(view);
            },
          };
        },
      };
    },
  };
  const textures = createTextures(device);
  const image = { width: 256, height: 1, data: new Uint8Array(1024) };
  const inputs = Array.from({ length: 400 }, (_, i) => ({
    name: 'asset-' + i,
    version: 1,
    image,
    format: RGBAFormat,
    type: UnsignedByteType,
    minFilter: LinearMipmapLinearFilter,
    generateMipmaps: true,
  }));
  for (const x of inputs) textures.get(x, 0);
  assert.equal(textures.flush(), 3200);
  assert.ok(batches.every((arr) => arr.length > 0 && arr.length <= 128));
  assert.deepEqual(
    batches.flat(),
    inputs.flatMap(({ name }) => Array.from({ length: 8 }, (_, i) => ({ image: name, level: i + 1 }))),
  );
  for (const x of inputs) textures.get(x, 1);
  assert.equal(textures.flush(), 0);
  inputs[5].version++;
  textures.get(inputs[5], 2);
  assert.equal(textures.flush(), 8);
  textures.destroy();
});

test('print transitions reuse two GPU images and upload current content without retaining stale dimensions', (t) => {
  for (const [key, value] of Object.entries({
    GPUShaderStage: { FRAGMENT: 1 },
    GPUTextureUsage: { TEXTURE_BINDING: 1, COPY_DST: 2, RENDER_ATTACHMENT: 4 },
  })) {
    const saved = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => (saved ? Object.defineProperty(globalThis, key, saved) : delete globalThis[key]));
  }
  const uploads = [], allocated = [], destroyed = [];
  const same = (x) => x;
  const cache = createTextures({
    createBindGroupLayout: same, createBindGroup: same, createSampler: same,
    createTexture(desc) {
      const id = allocated.push(desc);
      return { createView: () => ({ id }), destroy: () => destroyed.push(id) };
    },
    queue: {
      copyExternalImageToTexture({ source }, { texture }, size) {
        uploads.push([texture.createView().id, source.content, ...size]);
      },
    },
  });
  const image = { width: 4, height: 3, content: 0 };
  const input = new Texture(image);
  input.generateMipmaps = false;
  const small = cache.get(input, 0);
  let full;
  for (let i = 1; i <= 8; i++) {
    input.userData.switchingPrint = true;
    input.dispose();
    input.userData.switchingPrint = false;
    const dims = i % 2 ? [16, 12] : [4, 3];
    [image.width, image.height] = dims;
    image.content = i;
    input.needsUpdate = true;
    const group = cache.get(input, i);
    full ??= group;
    assert.notEqual(small, full);
    assert.equal(group, i % 2 ? full : small);
    assert.equal(cache.get(input, i), group);
    assert.deepEqual(uploads.at(-1), [i % 2 ? 2 : 1, i, ...dims]);
  }
  assert.equal(allocated.length, 2);
  assert.equal(uploads.length, 9);
  // Real disposal drops both lookups. Recorded bundles may still own
  // either image, so neither may be destroyed out from under a bundle.
  input.dispose();
  assert.notEqual(cache.get(input, 9), small);
  assert.deepEqual(destroyed, []);
  input.userData.switchingPrint = true;
  input.dispose();
  input.userData.switchingPrint = false;
  image.width = 16;
  image.height = 12;
  input.needsUpdate = true;
  assert.notEqual(cache.get(input, 10), full);
  cache.destroy();
  assert.deepEqual(destroyed.sort(), [3, 4]);
});

test('LRU eviction retires old unpinned textures and triggers bundle invalidation without immediate destroy', (t) => {
  for (const [key, value] of Object.entries({
    GPUShaderStage: { FRAGMENT: 1 },
    GPUTextureUsage: { TEXTURE_BINDING: 1, COPY_DST: 2, RENDER_ATTACHMENT: 4 },
  })) {
    const saved = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => (saved ? Object.defineProperty(globalThis, key, saved) : delete globalThis[key]));
  }
  let revisions = 0;
  const destroyed = [];
  const same = (x) => x;
  const cache = createTextures(
    {
      createBindGroupLayout: same,
      createBindGroup: same,
      createSampler: same,
      createTexture(desc) {
        return { label: desc.label, createView: () => ({}), destroy: () => destroyed.push(desc.label) };
      },
      queue: { copyExternalImageToTexture() {} },
    },
    () => revisions++,
  );
  const make = (name) => {
    const tex = new Texture({ width: 512, height: 512 });
    tex.name = name;
    tex.generateMipmaps = false;
    return tex;
  };
  const pinned = make('pinned'),
    stale = make('stale'),
    fresh = make('fresh');
  cache.pin(pinned);
  cache.get(pinned, 1);
  cache.get(stale, 1);
  cache.get(fresh, 390);
  assert.equal(cache.evict(400, 1 << 20), 1);
  assert.equal(revisions, 1);
  assert.deepEqual(destroyed, []);
  const garbage = cache.drainRetired();
  assert.equal(garbage.length, 1);
  assert.equal(garbage[0].label, 'stale');
  for (const g of garbage) g.destroy();
  assert.deepEqual(destroyed, ['stale']);
  cache.destroy();
});
