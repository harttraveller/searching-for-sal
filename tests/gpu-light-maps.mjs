import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { createLightMaps } from '../src/gpu/light-maps.js';

function fixture(t) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'GPUTextureUsage');
  Object.defineProperty(globalThis, 'GPUTextureUsage', {
    configurable: true,
    value: { COPY_DST: 2, TEXTURE_BINDING: 4 },
  });
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'GPUTextureUsage', descriptor);
    else delete globalThis.GPUTextureUsage;
  });
  const lamp = new T.DepthTexture(16, 32, T.UnsignedShortType);
  lamp.compareFunction = T.LessEqualCompare;
  const window = new T.DepthTexture(2304, 1600, T.UnsignedShortType);
  const common = { lampShade: { value: lamp }, daylight: { value: window } };
  for (const [layer, key] of ['upperAO', 'thirdAO', 'fourthAO', 'rooftopAO'].entries()) {
    const bytes = new Uint8Array(1024 * 1024);
    bytes[0] = layer + 1;
    bytes[1024 * 1023] = 180 + layer;
    common[key] = { value: new T.DataTexture(bytes, 1024, 1024, T.RedFormat) };
  }
  const original = new T.WebGLCubeRenderTarget(8);
  const priorSampler = {};
  let bound = priorSampler, active = 7, dither = true;
  let current = original, face = 3, mip = 1, disposed = 0;
  const gl = {
    ACTIVE_TEXTURE: 1, DITHER: 2, SAMPLER_BINDING: 3, TEXTURE0: 4,
    getParameter(name) {
      if (name === this.ACTIVE_TEXTURE) return active;
      assert.equal(active, this.TEXTURE0);
      assert.equal(name, this.SAMPLER_BINDING);
      return bound;
    },
    activeTexture(unit) { active = unit; },
    bindSampler(unit, sampler) {
      assert.equal(unit, 0);
      bound = sampler;
    },
    createSampler: () => ({}),
    deleteSampler() { disposed++; },
    samplerParameteri() {},
    isEnabled: () => dither,
    disable() { dither = false; },
    enable() { dither = true; },
  };
  const rendered = [], uploads = [], destroyed = [];
  const renderer = {
    autoClear: true,
    getContext: () => gl,
    getRenderTarget: () => current,
    getActiveCubeFace: () => face,
    getActiveMipmapLevel: () => mip,
    setRenderTarget(target, f, l) {
      current = target;
      face = f;
      mip = l;
    },
    render({ geometry, material }) {
      assert.notEqual(bound, priorSampler);
      assert.equal(dither, false);
      assert.equal(this.autoClear, false);
      rendered.push(material.uniforms.atlas.value);
      for (const object of [current, material, geometry]) object.addEventListener('dispose', () => disposed++);
    },
    readRenderTargetPixels(target, x, y, w, h, data) {
      assert.equal(current, target);
      const image = rendered.at(-1).image;
      assert.deepEqual([x, y, w * 2, h], [0, 0, image.width, image.height]);
      data.set([0x01, 0x02, 0xfe, 0xff]);
    },
  };
  const device = {
    createTexture(spec) {
      assert.equal(spec.usage, 6);
      return { ...spec, createView: () => spec, destroy: () => destroyed.push(spec.format) };
    },
    createSampler: (config) => config,
    queue: {
      writeTexture({ texture, origin }, bytes, { bytesPerRow }, [w, h]) {
        assert.deepEqual([w, h], texture.size.slice(0, 2));
        assert.equal(bytes.byteLength, bytesPerRow * h);
        assert.equal(bytesPerRow, w * (origin ? 1 : 2));
        uploads.push(origin
          ? [origin[2], bytes[0], bytes[1024 * 1023]]
          : [texture.format, ...bytes.slice(0, 4)]);
      },
    },
  };
  function restored() {
    assert.equal(current, original);
    assert.equal(bound, priorSampler);
    assert.deepEqual([dither, active, face, mip, renderer.autoClear], [true, 7, 3, 1, true]);
    assert.equal(lamp.compareFunction, T.LessEqualCompare);
    assert.equal(disposed, rendered.length * 4);
  }
  return { device, renderer, common, lamp, window, rendered, uploads, destroyed, restored };
}

test('lamp comparisons use the original D16 pairs, window taps stay raw, and only the AO canvases flip', (t) => {
  const f = fixture(t);
  const maps = createLightMaps(f.device, f.renderer, f.common);
  f.restored();
  assert.deepEqual(f.rendered, [f.lamp, f.window]);
  assert.deepEqual(maps.sampler, { compare: 'less-equal', minFilter: 'linear', magFilter: 'linear' });
  assert.deepEqual(f.uploads, [
    ['depth16unorm', 1, 2, 254, 255], ['r16uint', 1, 2, 254, 255],
    [0, 180, 1], [1, 181, 2], [2, 182, 3], [3, 183, 4],
  ]);
  assert.equal(f.common.upperAO.value.image.data[0], 1);
  maps.destroy();
  assert.deepEqual(f.destroyed, ['depth16unorm', 'r16uint', 'r8unorm']);
});

test('a failed depth transfer restores the GL sampler, cube target, mip level and dither for fallback', (t) => {
  const f = fixture(t);
  f.renderer.readRenderTargetPixels = () => { throw Error('failed depth read'); };
  assert.throws(() => createLightMaps(f.device, f.renderer, f.common), /failed depth read/);
  f.restored();
});
