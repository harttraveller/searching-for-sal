import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { createSun } from '../src/gpu/sun.js';
import { sunWidth, sunHeight } from '../src/sunlight.js';

test('two normalized RGBA8 channels preserve every D16 code including both endpoints', () => {
  const byte = (x) => Math.round(Math.fround(x / 255) * 255);
  for (let i = 0; i <= 65535; i++) {
    const d = Math.fround(i / 65535);
    const encoded = Math.round(Math.fround(d * 65535));
    assert.equal(byte(encoded & 255) + 256 * byte(encoded >>> 8), i);
  }
});

test('only completed sun tiles transfer, and a failed read restores state and allows retry', (t) => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, 'GPUTextureUsage');
  Object.defineProperty(globalThis, 'GPUTextureUsage', {
    value: { TEXTURE_BINDING: 4, COPY_DST: 2 },
    configurable: true,
  });
  t.after(() => {
    if (prior) Object.defineProperty(globalThis, 'GPUTextureUsage', prior);
    else delete globalThis.GPUTextureUsage;
  });
  const shadow = new T.WebGLRenderTarget(sunWidth + 180, 2 * sunHeight);
  shadow.depthTexture = new T.DepthTexture(shadow.width, shadow.height, T.UnsignedShortType);
  const original = new T.WebGLCubeRenderTarget(16);
  const uploads = [],
    disposed = [];
  let current = original,
    face = 1,
    mip = 2,
    dither = true,
    fail = false,
    row;
  const gl = {
    DITHER: 1,
    isEnabled: () => dither,
    disable() {
      dither = false;
    },
    enable() {
      dither = true;
    },
  };
  const renderer = {
    autoClear: true,
    getContext: () => gl,
    getRenderTarget: () => current,
    getActiveCubeFace: () => face,
    getActiveMipmapLevel: () => mip,
    setRenderTarget(target, f = 0, m = 0) {
      current = target;
      face = f;
      mip = m;
    },
    render({ geometry, material }) {
      assert.equal(material.uniforms.atlas.value, shadow.depthTexture);
      assert.equal(dither, false);
      assert.equal(this.autoClear, false);
      if (row === undefined) {
        for (const object of [geometry, material, current])
          object.addEventListener('dispose', () => disposed.push(object));
      }
      row = material.uniforms.firstRow.value;
    },
    readRenderTargetPixels(target, x, y, w, h, bytes) {
      assert.equal(target, current);
      assert.deepEqual([x, y, w, h], [0, 0, sunWidth / 2, sunHeight]);
      assert.equal(bytes.byteLength, w * h * 4);
      if (fail) throw Error('read failed');
      bytes.set([255, 0, 0, 255]);
    },
  };
  const texture = {
    createView: () => ({}),
    destroy() {
      disposed.push(texture);
    },
  };
  const device = {
    createTexture({ size, format, usage }) {
      assert.deepEqual(size, [sunWidth, 2 * sunHeight]);
      assert.equal(format, 'r16uint');
      assert.equal(usage, 6);
      return texture;
    },
    queue: {
      writeTexture(dest, bytes, layout, size) {
        assert.equal(dest.texture, texture);
        assert.deepEqual(dest.origin, [0, row]);
        assert.deepEqual(size, [sunWidth, sunHeight]);
        assert.equal(layout.bytesPerRow, 2 * sunWidth);
        assert.deepEqual([...bytes.subarray(0, 4)], [255, 0, 0, 255]);
        uploads.push(row / sunHeight);
      },
    },
  };
  function restored() {
    assert.equal(current, original);
    assert.deepEqual([face, mip, dither, renderer.autoClear], [1, 2, true, true]);
  }
  const sun = createSun(device, renderer, shadow);
  for (const count of [0, 0, 1, 1, 2, 6, 6]) {
    sun.update(count);
    restored();
  }
  assert.deepEqual(uploads, [0, 1, 0, 0, 1]);
  fail = true;
  assert.throws(() => sun.update(7), /read failed/);
  restored();
  fail = false;
  sun.update(7);
  assert.deepEqual(uploads, [0, 1, 0, 0, 1, 1]);
  sun.destroy();
  assert.equal(new Set(disposed).size, 4);
});
