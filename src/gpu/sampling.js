import { msaaEye, pairedEye } from './paired.js';

// Single-sample eye by default (antialiased in post-processing); optional 4x MSAA via ?msaa.
export async function cameraPipeline(device, descriptor, checkpoint) {
  const name = descriptor.label ?? descriptor.vertex.module.label;
  await checkpoint?.(name);
  const single = await device.createRenderPipelineAsync(descriptor);
  if (!msaaEye) return () => single;
  await checkpoint?.(name);
  const eye = await device.createRenderPipelineAsync({ ...descriptor, multisample: { count: 4 } });
  return (id) => (id === 'eye' ? eye : single);
}

// These sky and sprite primitives have constant clip W. Their UVs and
// directions are affine, so the paired eye can shade at pixel centre by
// moving back along the screen derivatives. Ordinary views use offset 0.
// No per-vertex buffers are read for these draws. firstVertex can encode
// the viewport in its high bits without changing the instance range.
export const screenCenterWGSL = `
fn centerShift(index:u32) -> f32 {
  let slot=index>>2u;
  return select(0.,select(-.25,.25,slot==2u),slot!=0u);
}
fn centerUV(uv:vec2f, dx:f32) -> vec2f {
  return ${pairedEye ? 'uv+(dpdxFine(uv)-dpdyFine(uv))*dx' : 'uv'};
}
fn centerRay(ray:vec3f, dx:f32) -> vec3f {
  return ${pairedEye ? 'ray+(dpdxFine(ray)-dpdyFine(ray))*dx' : 'ray'};
}
`;
