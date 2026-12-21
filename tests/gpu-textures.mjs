import test from 'node:test';
import assert from 'node:assert/strict';
import { Texture, LinearMipmapLinearFilter, NearestFilter, RedFormat, RGBAFormat, UnsignedByteType } from 'three';
import { createTextures } from '../src/gpu/textures.js';

test('two new prints bind real thumbnails together and retain close-first reading detail', async (t) => {
  function createElement() {
    const ctx = {
      font: '12px Arial',
      scale(a) { this.a = a; },
      getTransform() { return { a: this.a, b: 0 }; },
      measureText(text) { return { width: text.length * 4 }; },
      fillRect() {}, fillText() {}, strokeText() {},
    };
    return { getContext: () => ctx };
  }
  for (const [key, value] of Object.entries({
    document: { createElement },
    GPUShaderStage: { FRAGMENT: 1 },
    GPUTextureUsage: { TEXTURE_BINDING: 1, COPY_DST: 2, RENDER_ATTACHMENT: 4 },
  })) {
    const saved = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => (saved ? Object.defineProperty(globalThis, key, saved) : delete globalThis[key]));
  }
  const { lettering, plane, assemble, textures, V } = await import('../src/render.js');
  const { readNearby } = await import('../src/prints.js');
  for (const [name, x] of [['far', 2], ['next', 3], ['near', 12]]) {
    lettering(name, 360, 360, 0xffffff, 0x000000, (c) => c.fillText('Hello', 0, 12), 360 * 360, true);
    plane(x, 1, 0, 0.1, 0.1, 0xffffff, name);
    textures[name].generateMipmaps = false;
  }
  assemble();
  const uploads = [], same = (x) => x;
  const cache = createTextures({
    createBindGroupLayout: same, createBindGroup: same, createSampler: same,
    createTexture: ({ label }) => ({ createView: () => label, destroy() {} }),
    queue: {
      copyExternalImageToTexture({ source }) { uploads.push([source, source.width]); },
    },
  });
  t.after(() => cache.destroy());
  const { far, next, near } = textures;
  assert.equal(far.image.width, 1);
  cache.get(far, 42);
  cache.get(next, 42);
  assert.deepEqual(uploads, [[far.image, 90], [next.image, 90]]);
  // Promote one print per frame. The four-texel lettering should grow to twelve,
  // regardless of whether the camera requested a thumbnail first.
  readNearby(V(2, 1, 0), null);
  assert.equal(next.image.width, 90);
  readNearby(V(12, 1, 0), null);
  assert.equal(near.image.width, 1080);
  assert.equal(far.image.width, near.image.width);
  assert.equal(far.userData.print, 12);
});

test('flipped AO uploads preserve every texel across strips, row padding and a partial last strip', (t) => {
  for (const [key, value] of Object.entries({
    GPUShaderStage: { FRAGMENT: 1 },
    GPUTextureUsage: { TEXTURE_BINDING: 1, COPY_DST: 2, RENDER_ATTACHMENT: 4 },
  })) {
    const saved = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => (saved ? Object.defineProperty(globalThis, key, saved) : delete globalThis[key]));
  }
  const width = 1023, height = 517, stride = 1024;
  const data = new Uint8Array(stride * height + 12).subarray(13);
  for (let i = 0; i < data.length; i++) data[i] = i % 251;
  const before = data.slice();
  let written = 0;
  const same = (x) => x;
  const textures = createTextures({
    createBindGroupLayout: same, createSampler: same, createBindGroup: same,
    createTexture: () => ({ createView: () => ({}), destroy() {} }),
    queue: {
      writeTexture({ origin }, bytes, { bytesPerRow }, [w, count]) {
        assert.deepEqual(origin, [0, written]);
        assert.equal(w, width);
        assert.equal(bytesPerRow, stride);
        assert.ok(bytes.buffer.byteLength <= 256 << 10);
        for (let i = 0; i < count; i++) {
          const start = (height - 1 - written++) * stride;
          assert.deepEqual(bytes.subarray(i * stride, i * stride + width), before.subarray(start, start + width));
        }
      },
    },
  });
  t.after(() => textures.destroy());
  textures.get({ image: { data, width, height }, flipY: true, unpackAlignment: 4, format: RedFormat, type: UnsignedByteType });
  assert.equal(written, height);
  assert.deepEqual(data, before);
});

test('startup waits between mip formats, honours cancellation and reuses each finished pipeline', async (t) => {
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'GPUShaderStage');
  Object.defineProperty(globalThis, 'GPUShaderStage', { value: { FRAGMENT: 1 }, configurable: true });
  t.after(() => saved ? Object.defineProperty(globalThis, 'GPUShaderStage', saved) : delete globalThis.GPUShaderStage);
  const same = (x) => x;
  const events = [];
  const textures = createTextures({
    createBindGroupLayout: same, createPipelineLayout: same, createShaderModule: same, createSampler: same,
    async createRenderPipelineAsync({ fragment }) {
      const { format } = fragment.targets[0];
      events.push('begin ' + format);
      await Promise.resolve();
      events.push('end ' + format);
      return { format };
    },
    createRenderPipeline() { assert.fail('unexpected synchronous compilation'); },
  });
  t.after(() => textures.destroy());
  await assert.rejects(textures.prepare(async (step) => {
    events.push(step);
    if (step.endsWith(' r8unorm')) throw Error('cancelled');
  }), /cancelled/);
  assert.deepEqual(events, ['Diffuse mipmaps rgba8unorm', 'begin rgba8unorm', 'end rgba8unorm', 'Diffuse mipmaps r8unorm']);
  events.length = 0;
  await textures.prepare();
  await textures.prepare();
  for (const format of ['rgba8unorm', 'r8unorm']) {
    textures.mipChain({ format, mipLevelCount: 1, createView: same });
  }
  assert.deepEqual(events, ['begin r8unorm', 'end r8unorm']);
});

function streetUploads(t, count = 400, external) {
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
      copyExternalImageToTexture({ source }, { texture }, size) {
        assert.deepEqual(size, [source.width, source.height]);
        external.push(texture.label);
      },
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
  const textures = createTextures(device, undefined, !!external);
  t.after(() => textures.destroy());
  const image = { width: 256, height: 1, data: new Uint8Array(1024) };
  const inputs = Array.from({ length: count }, (_, i) => ({
    name: 'asset-' + i,
    version: 1,
    image,
    format: RGBAFormat,
    type: UnsignedByteType,
    minFilter: LinearMipmapLinearFilter,
    generateMipmaps: true,
  }));
  for (const x of inputs) textures.get(x, 0);
  return { textures, inputs, batches };
}

test('startup bounds artwork copies and returns to immediate uploads after the first view', async (t) => {
  const copies = [], sizes = [];
  const { textures, batches } = streetUploads(t, 0, copies);
  const images = [1024,1024,1024,2048, ...Array(33).fill(16)].map((width, i) => {
    const texture = new Texture({ width, height: width });
    texture.name = String(i);
    textures.get(texture, 0);
    return texture;
  });
  assert.deepEqual(copies, []);
  await textures.flushStartup(async (name, drain) => {
    assert.ok(drain);
    if (name.startsWith('Artwork')) {
      assert.equal(batches.length, 0);
      sizes.push(copies.length);
    } else assert.equal(copies.length, images.length);
  }, true);
  assert.deepEqual(sizes, [2, 3, 4, 36, 37]);
  assert.deepEqual(copies, images.map((x) => x.name));
  images[0].needsUpdate = true;
  textures.get(images[0], 1);
  assert.equal(copies.length, 38);
});

test('a street-sized mip upload submits bounded batches, in order, without waiting', (t) => {
  const { textures, inputs, batches } = streetUploads(t);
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
});

test('startup drains every mip batch before submitting another, including the last batch', async (t) => {
  const { textures, inputs, batches } = streetUploads(t, 401);
  let checkpoints = 0;
  const total = await textures.flushStartup(async (name, drain) => {
    checkpoints++;
    assert.equal(drain, true);
    assert.equal(name, `Texture details ${Math.min(checkpoints * 16, 401)}/401`);
    assert.equal(batches.length, checkpoints);
    const current = batches.length;
    await Promise.resolve();
    assert.equal(batches.length, current);
  });
  assert.equal(total, 3208);
  assert.equal(checkpoints, 26);
  assert.ok(batches.slice(0, -1).every((batch) => batch.length === 128));
  assert.equal(batches.at(-1).length, 8);
  assert.deepEqual(
    batches.flat(),
    inputs.flatMap(({ name }) => Array.from({ length: 8 }, (_, i) => ({ image: name, level: i + 1 }))),
  );
  assert.equal(await textures.flushStartup(() => assert.fail('empty checkpoint')), 0);
  assert.equal(textures.flush(), 0);
});

test('cancelling a startup mip upload leaves only unsubmitted images pending', async (t) => {
  const { textures, batches } = streetUploads(t);
  await assert.rejects(textures.flushStartup(async () => {
    throw Error('cancelled');
  }), /cancelled/);
  assert.equal(batches.length, 1);
  assert.equal(textures.flush(), 3200 - 128);
  assert.equal(batches[1][0].image, 'asset-16');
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

function evictionFixture(t) {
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
  const make = (name, width = 512, height = 512) => {
    const tex = new Texture({ width, height });
    tex.name = name;
    tex.generateMipmaps = false;
    return tex;
  };
  return { cache, make, destroyed, get revisions() { return revisions; } };
}

test('LRU eviction retires old unpinned textures and triggers bundle invalidation without immediate destroy', (t) => {
  const fixture = evictionFixture(t);
  const { cache, make, destroyed } = fixture;
  const pinned = make('pinned'),
    stale = make('stale'),
    fresh = make('fresh');
  cache.pin(pinned);
  cache.get(pinned, 1);
  const first = cache.get(stale, 1);
  stale.magFilter = NearestFilter;
  stale.needsUpdate = true;
  const second = cache.get(stale, 2);
  assert.notEqual(first, second);
  const recent = cache.get(fresh, 390);
  assert.equal(cache.evict(400, 1 << 20), 1);
  assert.equal(first.lifetime.retired, true);
  assert.equal(second.lifetime.retired, true);
  assert.equal(recent.lifetime.retired, false);
  assert.equal(fixture.revisions, 1);
  assert.deepEqual(destroyed, []);
  const garbage = cache.drainRetired();
  assert.equal(garbage.length, 1);
  assert.equal(garbage[0].label, 'stale');
  for (const g of garbage) g.destroy();
  assert.deepEqual(destroyed, ['stale']);
  cache.destroy();
});

test('only recent small images share the extra eviction allowance and they eventually expire', (t) => {
  const fixture = evictionFixture(t);
  const { cache, make } = fixture;
  const pinned = make('pinned');
  cache.pin(pinned);
  const permanent = cache.get(pinned, 1);
  const stale = cache.get(make('large'), 3);
  const shadow = cache.get(make('shadow-only', 4, 4), -1);
  const small = cache.get(make('older', 64, 128), 1);
  const newer = cache.get(make('newer', 64, 128), 2);
  // A 1 MiB budget allows one extra 32 KiB label.
  assert.equal(cache.evict(400, 1 << 20), 3);
  for (const group of [stale, shadow, small]) assert.equal(group.lifetime.retired, true);
  assert.equal(newer.lifetime.retired, false);
  assert.equal(cache.evict(1442, 1 << 20), 0);
  assert.equal(fixture.revisions, 1);
  assert.equal(cache.evict(1443, 1 << 20), 1);
  assert.equal(fixture.revisions, 2);
  assert.equal(newer.lifetime.retired, true);
  assert.equal(permanent.lifetime.retired, false);
  cache.destroy();
});
