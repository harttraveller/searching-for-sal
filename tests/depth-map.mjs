import test from 'node:test';
import assert from 'node:assert/strict';
import { DepthTexture, RedFormat, UnsignedShortType, WebGLRenderTarget } from 'three';
import { WebGLProperties } from 'three/src/renderers/webgl/WebGLProperties.js';
import { bindDepthMap } from '../src/depth-map.js';

// Keep Three's real target lifetime and property cache. Stub only the GL work.
function atlas(complete = true) {
  const target = new WebGLRenderTarget(16, 8, { format: RedFormat });
  const depth = target.depthTexture = new DepthTexture(16, 8, UnsignedShortType);
  const properties = WebGLProperties(), events = [];
  depth.addEventListener('dispose', () => events.push('dispose depth'));
  const gl = {
    FRAMEBUFFER: 1, DEPTH_ATTACHMENT: 2, TEXTURE_2D: 3, FRAMEBUFFER_COMPLETE: 4, NONE: 0,
    createFramebuffer() { events.push('create'); return 'frame'; },
    framebufferTexture2D(...args) { events.push(args); },
    drawBuffers(buffers) { events.push(['draw', ...buffers]); },
    readBuffer(buffer) { events.push(['read', buffer]); },
    checkFramebufferStatus() { return complete ? this.FRAMEBUFFER_COMPLETE : -1; },
    deleteFramebuffer(frame) { events.push(['delete', frame]); },
  };
  const renderer = {
    properties,
    getContext: () => gl,
    state: { bindFramebuffer(type, frame) { events.push(['bind', type, frame]); } },
    initTexture(texture) {
      assert.equal(texture, depth);
      assert.ok(texture.version > 0);
      properties.get(texture).__webglTexture = 'depth';
    },
    setRenderTargetFramebuffer(t, frame) { properties.get(t).__webglFramebuffer = frame; },
    setRenderTarget(t) {
      assert.equal(t, target);
      events.push(properties.get(t).__webglFramebuffer ??= 'regular');
    },
  };
  return { target, properties, events, bind: () => bindDepthMap(renderer, target) };
}

test('a shadow atlas attaches only depth and uses the same framebuffer for later tiles', () => {
  const { bind, events } = atlas();
  bind();
  bind();
  assert.deepEqual(events, [
    'create', ['bind', 1, 'frame'], [1, 2, 3, 'depth', 0], ['draw', 0], ['read', 0], 'frame', 'frame',
  ]);
});

test('disposing the atlas releases its framebuffer and depth texture exactly once', () => {
  const { bind, target, events, properties } = atlas();
  bind();
  events.length = 0;
  target.dispose();
  target.dispose();
  assert.deepEqual(events, [['delete', 'frame'], 'dispose depth']);
  assert.equal(properties.has(target), false);
});

test('an incomplete framebuffer is unbound and deleted before falling back to Three', () => {
  const { bind, events, target } = atlas(false);
  bind();
  bind();
  target.dispose();
  assert.deepEqual(events.slice(-4), [['bind', 1, null], ['delete', 'frame'], 'regular', 'regular']);
});
