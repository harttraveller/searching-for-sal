import * as T from 'three';
import { sunWidth, sunHeight } from '../sunlight.js';

// WebGL cannot read the depth attachment directly. Each RGBA8 pixel holds
// two adjacent D16 texels, low byte first, ready to upload as r16uint.
// Read rows in GL order. The original sunMatrix and sunUV convention thus
// apply directly to textureLoad without a vertical flip or a Z reversal.
export const packDepth = `
  uniform highp sampler2D atlas;
  uniform int firstRow;
  void main() {
    ivec2 p = ivec2(gl_FragCoord.xy) * ivec2(2, 1) + ivec2(0, firstRow);
    uint a = uint(round(texelFetch(atlas, p, 0).r * 65535.0));
    uint b = uint(round(texelFetch(atlas, p + ivec2(1, 0), 0).r * 65535.0));
    gl_FragColor = vec4(uvec4(a & 255u, a >> 8u, b & 255u, b >> 8u)) / 255.0;
  }
`;

// Both static sun tiles, without the separate moving-actor strip on the
// right. In WGSL, f32(textureLoad(atlas, pixel, 0).r) / 65535.0 is depth.
export function createSun(device, renderer, shadow) {
  const width = sunWidth / 2;
  const texture = device.createTexture({
    label: 'Baked sunlight',
    size: [sunWidth, 2 * sunHeight],
    format: 'r16uint',
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
  });
  const bytes = new Uint8Array(2 * sunWidth * sunHeight);
  const target = new T.WebGLRenderTarget(width, sunHeight, {
    depthBuffer: false,
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter,
  });
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const material = new T.ShaderMaterial({
    uniforms: { atlas: { value: shadow.depthTexture }, firstRow: { value: 0 } },
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: packDepth,
    depthTest: false,
    depthWrite: false,
    blending: T.NoBlending,
    toneMapped: false,
  });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;

  // Blocking cross-API transfer, once per completed bake. Never run this
  // while building individual draw lists or merely fading between maps.
  function transfer(tile) {
    const y = tile * sunHeight;
    material.uniforms.firstRow.value = y;
    renderer.render(quad, camera);
    renderer.readRenderTargetPixels(target, 0, 0, width, sunHeight, bytes);
    device.queue.writeTexture({ texture, origin: [0, y] }, bytes, { bytesPerRow: 2 * sunWidth }, [
      sunWidth,
      sunHeight,
    ]);
  }
  let last;
  function update(bakesCount) {
    if (last === bakesCount) return;
    const previous = renderer.getRenderTarget(),
      face = renderer.getActiveCubeFace(),
      mip = renderer.getActiveMipmapLevel();
    const autoClear = renderer.autoClear,
      gl = renderer.getContext(),
      dither = gl.isEnabled(gl.DITHER);
    try {
      if (dither) gl.disable(gl.DITHER);
      renderer.autoClear = false;
      renderer.setRenderTarget(target);
      // render.drawSunList flips the tile and increments count together.
      // At count zero only tile zero has been baked. A late first update
      // or a missed bake may need both tiles to cover a crossfade.
      if (bakesCount === 0 || bakesCount === last + 1) transfer(bakesCount & 1);
      else {
        transfer(0);
        transfer(1);
      }
      last = bakesCount;
    } finally {
      if (dither) gl.enable(gl.DITHER);
      renderer.autoClear = autoClear;
      renderer.setRenderTarget(previous, face, mip);
    }
  }
  function destroy() {
    texture.destroy();
    target.dispose();
    material.dispose();
    quad.geometry.dispose();
  }
  return { view: texture.createView(), update, destroy };
}
