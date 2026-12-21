// Optional GL 2x coverage probe for adapters with 1x and 4x only.
// Use ?paired when opening the experimental game, or ?msaa for 4x eye MSAA.
// This selection is fixed at startup because it changes pipeline layouts and texture dimensions.
export const pairedEye = new URLSearchParams(globalThis.location?.search).has('paired');
export const msaaEye = !pairedEye && new URLSearchParams(globalThis.location?.search).has('msaa');

// A guard on each side keeps subpixel-shifted viewports in bounds. Start
// each viewport on an even pixel so the GPU's derivative quads align,
// including for odd widths. All three shaders use the same layout below.
export function pairLayout(width, height) {
  const stride = width + (width & 1);
  return {
    size: [width + stride + 4, height + 4],
    set(pass, index) {
      const x = 2 + index * stride;
      const shift = index ? 0.25 : -0.25;
      pass.setViewport(x + shift, 2 - shift, width, height, 0, 1);
      pass.setScissorRect(x, 2, width, height);
    },
  };
}

// textureDimensions() includes padding and the second viewport. Floor the
// width for the image and round up for the stride. They differ for odd sizes.
export const pairLayoutWGSL = `
fn pairSize(size:vec2u) -> vec2u {return vec2u((size.x-4u)/2u,size.y-4u);}
fn pairStride(size:vec2u) -> u32 {return (size.x-3u)/2u;}
`;

// The fractional viewport moves coverage and depth to (.75,.25) and
// (.25,.75) in top-down pixels. Geometry shading uses centre interpolation.
// Interpolate affine numerator and reciprocal w to recover each varying
// at that centre. Never extrapolate through the eye plane.
export const centerWGSL = pairedEye ? `
fn atCenter(q:vec4f, w:f32, dx:f32, dw:f32, inv:f32) -> vec4f {
  let num=q*w;
  return q+((dpdxFine(num)-dpdyFine(num))*dx-q*dw)*inv;
}
fn eyeCenter(raw:Varyings) -> Varyings {
  if (camera.eye.w!=0. || camera.controls.w!=0u) {return raw;}
  let stride=2.*ceil(camera.screen.x*.5);
  let right=raw.clip.x>=stride+2.;
  var v=raw;
  v.clip.x-=select(2.,2.+stride,right);
  v.clip.y-=2.;
  let dx=select(-.25,.25,right);
  let w=raw.clip.w;
  let dw=(dpdxFine(w)-dpdyFine(w))*dx;
  let inv=select(0.,1./max(w+dw,1.e-20),w+dw>0.);
  v.point=atCenter(vec4f(raw.point,0.),w,dx,dw,inv).xyz;
  v.normal=atCenter(vec4f(raw.normal,0.),w,dx,dw,inv).xyz;
  v.uv=atCenter(vec4f(raw.uv,0.,0.),w,dx,dw,inv).xy;
  v.tint=atCenter(raw.tint,w,dx,dw,inv);
  v.local=atCenter(vec4f(raw.local,0.),w,dx,dw,inv).xyz;
  v.style=atCenter(vec4f(raw.style,0.),w,dx,dw,inv).xyz;
  return v;
}
` : 'fn eyeCenter(raw:Varyings) -> Varyings {return raw;}\n';

const code = pairLayoutWGSL + `
@group(0) @binding(0) var pair: texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) i:u32) -> @builtin(position) vec4f {
  return vec4f(select(-1.,3.,i==1u), select(-1.,3.,i==2u), 0., 1.);
}
@fragment fn fs(@builtin(position) coord:vec4f) -> @location(0) vec4f {
  let p=vec2u(coord.xy)+vec2u(2u);
  let stride=pairStride(textureDimensions(pair));
  return .5*(textureLoad(pair,p,0)+textureLoad(pair,p+vec2u(stride,0u),0));
}
`;

// An ordinary RGBA8 target lets the existing exposure meter and lens
// consume the resolved pair exactly as they consume the hardware resolve.
const pipelines = new WeakMap();
const label = 'Eye pair resolve';
function forDevice(device) {
  if (!pipelines.has(device)) pipelines.set(device, new Map());
  return pipelines.get(device);
}
function descriptor(device, format) {
  const module = device.createShaderModule({ label, code });
  return {
    label, layout: 'auto',
    vertex: { module, entryPoint: 'vs' },
    fragment: { module, entryPoint: 'fs', targets: [{ format }] },
  };
}

export async function preparePairedResolve(device, format, checkpoint) {
  const cache = forDevice(device);
  if (cache.has(format)) return;
  if (checkpoint) await checkpoint(label);
  cache.set(format, await device.createRenderPipelineAsync(descriptor(device, format)));
}

export function pairedResolve(device, format, source, view) {
  const cache = forDevice(device);
  if (!cache.has(format)) cache.set(format, device.createRenderPipeline(descriptor(device, format)));
  const pipeline = cache.get(format);
  const group = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: source }],
  });
  return (encoder) => {
    const pass = encoder.beginRenderPass({
      label,
      colorAttachments: [{ view, loadOp: 'clear', storeOp: 'store' }],
    });
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, group);
    pass.draw(3);
    pass.end();
  };
}
