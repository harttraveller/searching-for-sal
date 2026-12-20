// First bind of a fixed-size, single-sample shadow atlas. Only the depth
// texture is ever read. Keep Three's normal R8 target as the fallback.
export function bindDepthMap(renderer, target) {
  if (renderer.setRenderTargetFramebuffer && !renderer.properties.has(target)) {
    attachDepth(renderer, target);
  }
  renderer.setRenderTarget(target);
}

function attachDepth(renderer, target) {
  const gl = renderer.getContext();
  const depth = target.depthTexture;
  depth.needsUpdate = true;
  renderer.initTexture(depth);
  const texture = renderer.properties.get(depth).__webglTexture;
  if (!texture) return;
  const frame = gl.createFramebuffer();
  if (!frame) return;

  renderer.state.bindFramebuffer(gl.FRAMEBUFFER, frame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, texture, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    renderer.state.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(frame);
    return;
  }

  // Three r187 leaves the draw buffers of an external framebuffer alone,
  // but still applies the target's viewport and scissor on every bind.
  renderer.setRenderTargetFramebuffer(target, frame);
  target.addEventListener('dispose', function dispose() {
    target.removeEventListener('dispose', dispose);
    gl.deleteFramebuffer(frame);
    renderer.properties.remove(target);
    depth.dispose();
  });
}
