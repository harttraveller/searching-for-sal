import * as T from 'three';
import { packDepth } from './sun.js';

// warm() has already rendered every lamp, floor and window from its own
// viewpoint. Transfer those static D16 bakes once, before the first GPU
// camera. A sampler override lets texelFetch see raw depth without changing
// the lamp texture's comparison state (also needed on a return to WebGL).
function readDepth(renderer, texture) {
  const { width, height } = texture.image;
  if (texture.type !== T.UnsignedShortType || width % 2) throw Error('Expected paired D16 texels');
  const gl = renderer.getContext();
  const previous = renderer.getRenderTarget();
  const face = renderer.getActiveCubeFace(), mip = renderer.getActiveMipmapLevel();
  const dither = gl.isEnabled(gl.DITHER), clear = renderer.autoClear;
  const unit = gl.getParameter(gl.ACTIVE_TEXTURE);
  gl.activeTexture(gl.TEXTURE0);
  const saved = gl.getParameter(gl.SAMPLER_BINDING);
  gl.activeTexture(unit);
  const raw = gl.createSampler();
  gl.samplerParameteri(raw, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.samplerParameteri(raw, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  const target = new T.WebGLRenderTarget(width / 2, height, {
    depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter,
  });
  const material = new T.ShaderMaterial({
    uniforms: { atlas: { value: texture }, firstRow: { value: 0 } },
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: packDepth,
    depthTest: false, depthWrite: false, blending: T.NoBlending, toneMapped: false,
  });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  try {
    if (dither) gl.disable(gl.DITHER);
    renderer.autoClear = false;
    gl.bindSampler(0, raw);
    renderer.setRenderTarget(target);
    renderer.render(quad, new T.OrthographicCamera(-1, 1, 1, -1, 0, 1));
    const bytes = new Uint8Array(width * height * 2);
    renderer.readRenderTargetPixels(target, 0, 0, width / 2, height, bytes);
    return bytes;
  } finally {
    gl.bindSampler(0, saved);
    gl.deleteSampler(raw);
    if (dither) gl.enable(gl.DITHER);
    renderer.autoClear = clear;
    renderer.setRenderTarget(previous, face, mip);
    target.dispose();
    material.dispose();
    quad.geometry.dispose();
  }
}

export function createLightMaps(device, renderer, common) {
  const lamp = common.lampShade.value, daylight = common.daylight.value;
  const { width, height } = lamp.image;
  if (daylight.image.width !== 2304 || daylight.image.height !== 1600) throw Error('Unexpected daylight bake');
  const texture = device.createTexture({
    label: 'Static lamps, street lanterns and floor coverage',
    size: [width, height],
    format: 'depth16unorm',
    usage: GPUTextureUsage.COPY_DST | GPUTextureUsage.TEXTURE_BINDING,
  });
  device.queue.writeTexture({ texture }, readDepth(renderer, lamp), { bytesPerRow: width * 2 }, [width, height]);
  // Keep the four equal-sized upper storeys as layers. This leaves
  // texture slots for both window depth and the miniature contact map.
  const windows = device.createTexture({
    label: 'Window depth', size: [2304, 1600], format: 'r16uint',
    usage: GPUTextureUsage.COPY_DST | GPUTextureUsage.TEXTURE_BINDING,
  });
  device.queue.writeTexture({ texture: windows }, readDepth(renderer, daylight), { bytesPerRow: 4608 }, [2304, 1600]);
  const floors = device.createTexture({
    label: 'Upper floors and roof', size: [1024, 1024, 4], format: 'r8unorm',
    usage: GPUTextureUsage.COPY_DST | GPUTextureUsage.TEXTURE_BINDING,
  });
  const plane = new Uint8Array(1024 * 1024);
  for (const [z, key] of ['upperAO', 'thirdAO', 'fourthAO', 'rooftopAO'].entries()) {
    const { width, height, data } = common[key].value.image;
    if (width !== 1024 || height !== 1024 || data.length !== plane.length) throw Error('Unexpected floor shadow map');
    for (let i = 0; i < height; i++) plane.set(data.subarray(i*width, (i+1)*width), (height-1-i)*width);
    device.queue.writeTexture({ texture: floors, origin: [0, 0, z] }, plane, { bytesPerRow: width }, [width, height]);
  }
  return {
    view: texture.createView(),
    sampler: device.createSampler({ compare: 'less-equal', minFilter: 'linear', magFilter: 'linear' }),
    windows: windows.createView(),
    floors: floors.createView(),
    destroy() {
      texture.destroy();
      windows.destroy();
      floors.destroy();
    },
  };
}

export const lightMapsWGSL = `
@group(0) @binding(17) var lampShade: texture_depth_2d;
@group(0) @binding(25) var lampSampler: sampler_comparison;
@group(0) @binding(18) var windows: texture_2d<u32>;
fn lampCompare(uv: vec2f, reference: f32) -> f32 {
  return textureSampleCompareLevel(lampShade,lampSampler,uv,reference);
}
fn daylightDepth(pixel: vec2i) -> f32 {
  return f32(textureLoad(windows, pixel, 0).r) / 65535.;
}
`;
