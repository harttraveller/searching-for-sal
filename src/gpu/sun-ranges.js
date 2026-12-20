import { sunHeight, sunWidth } from '../sunlight.js';

// One packed D16 interval per 4x4 cell per tile. A cell starts at (4x-1,4y)
// so its padded left edge is aligned to a pair of D16 words. The bilinear
// pattern reaches at most two texels per axis. The rotated disk's radius
// is below (2.23,1.26) texels, including its eleven near-unit rotations.
// Add a (3,2) texel halo. Shift the full 10x8 box inward at map edges,
// where the original taps are clamped. No reads cross between sun views.
const width = sunWidth / 4,
  height = sunHeight / 4,
  tileBytes = 4 * width * height;

const reduce = `
@group(0) @binding(0) var<storage,read> words: array<u32>;
@group(0) @binding(1) var<storage,read_write> ranges: array<u32>;
@compute @workgroup_size(8,8)
fn main(@builtin(global_invocation_id) id:vec3u) {
  let start=clamp(vec2i(id.xy)*vec2i(2,4)-vec2i(2),vec2i(0),vec2i(${sunWidth / 2 - 5},${sunHeight - 8}));
  var lo=65535u;
  var hi=0u;
  for (var y=0; y<8; y++) {
    let row=u32((start.y+y)*${sunWidth / 2}+start.x);
    for (var x=0u; x<5u; x++) {
      let pair=words[row+x];
      let a=pair&65535u;
      let b=pair>>16u;
      lo=min(lo,min(a,b));
      hi=max(hi,max(a,b));
    }
  }
  ranges[id.y*${width}u+id.x]=lo|(hi<<16u);
}`;

export const sunRangeWGSL = `
@group(0) @binding(22) var<storage,read> sunRanges: array<u32>;
fn unanimousSun(texel:vec2f,tile:i32,z:f32) -> f32 {
  let cell=min(vec2u(texel+vec2f(1.,0.))/4u,vec2u(${width - 1},${height - 1}));
  let interval=sunRanges[u32(tile)*${width * height}u+cell.y*${width}u+cell.x];
  // Leave one whole D16 code on both sides. Near ties, retain the
  // original step(z, f32(d)/65535.) and all original interpolation.
  let code=z*65535.;
  if (code<f32(interval&65535u)-1.) { return 1.; }
  if (code>f32(interval>>16u)+1.) { return 0.; }
  return -1.;
}`;

// Read the staging words already copied from depth16unorm. Only completed
// tiles publish new bounds, in the same submission as the matching atlas.
export function createSunRanges(device, buffer, staging) {
  if (sunWidth % 32 || sunHeight % 32) throw Error('Sun range workgroups require 32-texel alignment');
  const ranges = buffer('Sun D16 intervals', 2 * tileBytes, GPUBufferUsage.STORAGE);
  const label = 'Sun D16 bounds';
  const pipeline = device.createComputePipeline({
    label,
    layout: 'auto',
    compute: { module: device.createShaderModule({ label, code: reduce }), entryPoint: 'main' },
  });
  const groups = [0, 1].map((tile) =>
    device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: staging } },
        { binding: 1, resource: { buffer: ranges, offset: tile * tileBytes, size: tileBytes } },
      ],
    }),
  );
  function encode(encoder, tile) {
    const pass = encoder.beginComputePass({ label });
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, groups[tile]);
    pass.dispatchWorkgroups(width / 8, height / 8);
    pass.end();
  }
  return { ranges, encode };
}
