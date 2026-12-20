import { pairLayoutWGSL } from './paired.js';

// Current-frame reversed Z, one or four samples. Clear the opaque depth pass to
// zero and STORE it. A hole in any covered pixel must defeat occlusion, so
// each level stores the minimum (farthest) of the nearest opaque depths.
// Start directly at the first minimum. The full-resolution depth
// already exists as the render attachment. Copying it duplicates a
// texture per camera and spends a dispatch on every pixel.
// Each dimension halves with a floor. For 7 -> 3, each destination
// footprint overlaps THREE inputs (0..2, 2..4, 4..6). Do this on both
// axes, including the shared corner. A dimension already at 1 stays at 1.
// https://miketuritzin.com/post/hierarchical-depth-buffers/
const reduce = (depth, multi = false, paired = false) => `
${paired ? pairLayoutWGSL : ''}
@group(0) @binding(0) var source: ${multi ? 'texture_depth_multisampled_2d' : depth ? 'texture_depth_2d' : 'texture_2d<f32>'};
@group(0) @binding(1) var dest: texture_storage_2d<r32float, write>;
@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) id: vec3u) {
  if (any(id.xy >= textureDimensions(dest))) { return; }
  ${paired ? `let size = pairSize(textureDimensions(source));
  let stride = pairStride(textureDimensions(source));` : 'let size = textureDimensions(source);'}
  if (any(max(size / 2u, vec2u(1u)) != textureDimensions(dest))) {
    textureStore(dest, id.xy, vec4f(0.));
    return;
  }
  let start = id.xy * 2u;
  let end = min(start + vec2u(2u) + (size & vec2u(1u)), size);
  var z = 1.0;
  for (var y = start.y; y < end.y; y++) {
    for (var x = start.x; x < end.x; x++) {
      ${paired ? `let p = vec2u(x,y)+vec2u(2u);
      // Either of the subpixel locations can see through a gap.
      z = min(z, textureLoad(source,p,0));
      z = min(z, textureLoad(source,p+vec2u(stride,0u),0));` :
      `z = min(z, textureLoad(source, vec2u(x, y), 0)${depth ? '' : '.x'});`}
      ${multi ? `// Even one uncovered sample must keep an object behind this pixel.
      z = min(z, textureLoad(source, vec2u(x, y), 1));
      z = min(z, textureLoad(source, vec2u(x, y), 2));
      z = min(z, textureLoad(source, vec2u(x, y), 3));` : ''}
    }
  }
  textureStore(dest, id.xy, vec4f(z));
}`;

// Share pipelines between views and resizes. textureLoad needs no sampler
// or float32-filterable feature (auto layout infers unfilterable-float).
const pipelines = new WeakMap();
function forDevice(device, samples) {
  if (!pipelines.has(device)) {
    const make = (label, code) =>
      device.createComputePipeline({
        label,
        layout: 'auto',
        compute: { module: device.createShaderModule({ label, code }), entryPoint: 'main' },
      });
    pipelines.set(device, { make, first: make('Hi-Z depth', reduce(true)), next: make('Hi-Z minimum', reduce(false)) });
  }
  const cached = pipelines.get(device);
  if (samples === 1) return cached;
  if (samples === 2) {
    cached.pair ??= cached.make('Hi-Z eye pair', reduce(true, false, true));
    return { first: cached.pair, next: cached.next };
  }
  if (samples !== 4) throw Error('Expected 1, 2 or 4 samples');
  cached.eye ??= cached.make('Hi-Z eye depth', reduce(true, true));
  return { first: cached.eye, next: cached.next };
}

// Recreate on resize. encode() goes after the current camera's depth pass
// and before its culling pass, on the same encoder. depthView must be a 2D
// depth32float view with TEXTURE_BINDING and a full-target viewport.
export function createHiZ(device, width, height, samples = 1) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
    throw new RangeError('Hi-Z requires positive integer dimensions');
  }
  const { first, next } = forDevice(device, samples);
  width = Math.max(1, width >> 1);
  height = Math.max(1, height >> 1);
  const mipLevelCount = 1 + Math.floor(Math.log2(Math.max(width, height)));
  const texture = device.createTexture({
    label: 'Hi-Z',
    size: [width, height],
    format: 'r32float',
    mipLevelCount,
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.STORAGE_BINDING,
  });
  // One dispatch per WebGPU usage scope. Read and write disjoint
  // single-mip views, then make that output the next dispatch's source.
  const levels = Array.from({ length: mipLevelCount }, (_, i) =>
    texture.createView({ baseMipLevel: i, mipLevelCount: 1 }),
  );
  const bind = (pipeline, source, dest) =>
    device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: source },
        { binding: 1, resource: dest },
      ],
    });
  const groups = levels.map((view, i) => (i ? bind(next, levels[i - 1], view) : null));
  let previous;
  return {
    view: texture.createView(),
    encode(encoder, depthView) {
      if (previous !== depthView) {
        groups[0] = bind(first, depthView, levels[0]);
        previous = depthView;
      }
      const pass = encoder.beginComputePass({ label: 'Hi-Z' });
      pass.setPipeline(first);
      for (let i = 0; i < mipLevelCount; i++) {
        if (i === 1) pass.setPipeline(next);
        pass.setBindGroup(0, groups[i]);
        pass.dispatchWorkgroups(Math.ceil(Math.max(1, width >> i) / 8), Math.ceil(Math.max(1, height >> i) / 8));
      }
      pass.end();
    },
    destroy() {
      texture.destroy();
    },
  };
}

// The caller declares var hiz: texture_2d<f32> with all mips visible.
// Supply finite, conservative full-target UV bounds (top left is zero)
// and an upper bound on reversed depth, including motion and depth bias.
// Bypass the query for near-plane crossings or uncertain projections.
export const hizWGSL = `
fn occluded(lo: vec2f, hi: vec2f, nearest: f32) -> bool {
  if (!(all(lo >= vec2f(0.0)) && all(hi <= vec2f(1.0)) && all(lo < hi) &&
        nearest >= 0.0 && nearest < 1.0)) { return false; }
  // Round outwards by one full pixel to cover rasterization and UV rounding.
  let size = vec2u(camera.screen.xy);
  let a = max(vec2u(lo * vec2f(size)), vec2u(1u)) - vec2u(1u);
  let b = min(vec2u(hi * vec2f(size)) + vec2u(1u), size - vec2u(1u));
  // At this level the distance between endpoints is at most two cells
  // per axis. Integer shifts avoid log2 rounding at power-of-two edges.
  let distancePx = max(1u, max(b.x - a.x, b.y - a.y));
  // Stored mip zero spans two source pixels. Force at least one
  // reduction even for a single pixel on the border. The extra area
  // can only lower the minimum depth, keeping the test conservative.
  let shift = clamp(31u - countLeadingZeros(max(1u, distancePx - 1u)), 1u, textureNumLevels(hiz));
  let level = shift - 1u;
  // Every child i contributes to min(i >> 1, parentSize - 1), including
  // the odd trailing texel. That mapping composes through all the levels.
  let last = textureDimensions(hiz, level) - vec2u(1u);
  let p = min(a >> vec2u(shift), last);
  let q = min(b >> vec2u(shift), last);
  let upper = min(textureLoad(hiz, p, level).x, textureLoad(hiz, vec2u(q.x, p.y), level).x);
  let lower = min(textureLoad(hiz, vec2u(p.x, q.y), level).x, textureLoad(hiz, q, level).x);
  // Keep ties and depths within a small absolute or relative error.
  // Test corners first. Only a three-cell span needs the middle taps.
  let threshold = nearest + max(1e-6, nearest * 1e-5);
  if (min(upper, lower) <= threshold) { return false; }
  let gap = q - p;
  if (gap.x > 1u && min(textureLoad(hiz, p + vec2u(1,0), level).x,
                        textureLoad(hiz, vec2u(p.x+1, q.y), level).x) <= threshold) { return false; }
  if (gap.y > 1u && min(textureLoad(hiz, p + vec2u(0,1), level).x,
                        textureLoad(hiz, vec2u(q.x, p.y+1), level).x) <= threshold) { return false; }
  return !all(gap > vec2u(1)) || textureLoad(hiz, p + vec2u(1), level).x > threshold;
}`;
