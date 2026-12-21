import { Matrix4, Vector4 } from 'three';

const pipelines = new WeakMap();
const label = 'Window apertures';

function descriptor(device) {
  const module = device.createShaderModule({ label, code: `
@vertex fn vs(@location(0) r:vec4f, @builtin(vertex_index) i:u32) -> @builtin(position) vec4f {
  let p = select(r.xy, r.zw, (vec2u(i) & vec2u(1u,2u)) != vec2u(0u));
  return vec4f(p,0.,1.);
}` });
  return {
    label, layout: 'auto',
    vertex: {
      module, entryPoint: 'vs',
      buffers: [{ arrayStride: 16, stepMode: 'instance', attributes: [{ shaderLocation: 0, format: 'float32x4', offset: 0 }] }],
    },
    primitive: { topology: 'triangle-strip' },
    depthStencil: { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'always' },
  };
}

export async function prepareAperture(device, checkpoint) {
  if (pipelines.has(device)) return;
  if (checkpoint) await checkpoint(label);
  pipelines.set(device, await device.createRenderPipelineAsync(descriptor(device)));
}

// Clear reversed depth to near, then open only those rectangles that
// glass could read. The ordinary blockers, depth pyramid, shading and
// mip generation run unchanged, with the original viewport and camera.
export function createAperture(device, id, width, height, panes) {
  const boxes = [];
  for (const { geometry, base, motion } of panes ?? []) {
    if (!geometry.boundingBox) geometry.computeBoundingBox();
    const box = geometry.boundingBox.clone().applyMatrix4(base);
    if (motion) {
      // A slide is a translation interpolated between its two rests.
      // Any other moving window would require its own swept bounds.
      const { travel, pivot, inverse } = motion;
      if (!travel) return null;
      const end = new Matrix4().makeTranslation(...travel).premultiply(pivot).multiply(inverse).multiply(base);
      box.union(geometry.boundingBox.clone().applyMatrix4(end));
    }
    box.expandByScalar(0.002);
    const { min, max } = box;
    if (id === 'west' ? min.x <= 0 : max.x >= 0) boxes.push(box);
  }
  if (!boxes.length) return null;
  const rects = new Float32Array(4 * boxes.length);
  const buffer = device.createBuffer({
    label, size: rects.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
  });
  if (!pipelines.has(device)) pipelines.set(device, device.createRenderPipeline(descriptor(device)));
  const pipeline = pipelines.get(device);
  const point = new Vector4();
  let n;
  function project(vp, [ox, oy, w, h], eyeW, eyeH) {
    // At 716 x 416 the maximum displacement is under 2 texels. The
    // bilinear taps at mip 1 reach another 3. Include one eye pixel
    // for MSAA coverage and extra room for rounding and quad helpers.
    const dx = 8 + width / eyeW, dy = 8 + height / eyeH;
    n = 0;
    for (const { min, max } of boxes) {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      let outside = 15, crossesEye = false;
      for (let k = 0; k < 8; k++) {
        const { x, y, w } = point.set(k & 1 ? min.x : max.x, k & 2 ? min.y : max.y, k & 4 ? min.z : max.z, 1)
          .applyMatrix4(vp);
        // Reject an entire box only when every corner is outside
        // the same homogeneous eye plane. Never divide by a tiny w.
        outside &= (x < -w ? 1 : 0) | (x > w ? 2 : 0) | (y < -w ? 4 : 0) | (y > w ? 8 : 0);
        if (w <= 0.00001) {
          crossesEye = true;
          continue;
        }
        const u = (1 - x / w) * width * 0.5;
        const v = (1 - y / w) * height * 0.5;
        x0 = Math.min(x0, u);
        x1 = Math.max(x1, u);
        y0 = Math.min(y0, v);
        y1 = Math.max(y1, v);
      }
      if (outside) continue;
      if (crossesEye) return false;
      if (x0 > ox + w + dx || x1 < ox - dx || y0 > oy + h + dy || y1 < oy - dy) continue;
      rects[n++] = Math.max(-1, 2 * (x0 - dx - ox) / w - 1);
      rects[n++] = Math.max(-1, 1 - 2 * (y1 + dy - oy) / h);
      rects[n++] = Math.min(1, 2 * (x1 + dx - ox) / w - 1);
      rects[n++] = Math.min(1, 1 - 2 * (y0 - dy - oy) / h);
    }
    if (!n) return false;
    device.queue.writeBuffer(buffer, 0, rects, 0, n);
    return true;
  }
  return {
    project,
    draw(pass) {
      pass.setPipeline(pipeline);
      pass.setVertexBuffer(0, buffer);
      pass.draw(4, n / 4);
    },
    destroy() { buffer.destroy(); },
  };
}
