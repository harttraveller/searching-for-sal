import { Matrix4, Quaternion, Vector3 } from 'three';

// mirrors.js crops projection and viewport together. Undo just the crop,
// leaving the oblique clipping plane intact, then match view.js's reversed Z.
// The matrix maps a world point to the entire texture, including its padding.
export function reflectionMatrix(camera, viewport, width, height, out = new Matrix4()) {
  const { x, y, z: w, w: h } = viewport;
  const p = out.copy(camera.projectionMatrix).elements;
  p[0] *= w / width;
  p[5] *= h / height;
  p[8] = (w * p[8] - (2 * x + w - width)) / width;
  p[9] = (h * p[9] - (2 * y + h - height)) / height;
  for (let j = 2; j < 16; j += 4) p[j] = (p[j + 1] - p[j]) * 0.5;
  return out.multiply(camera.matrixWorldInverse);
}

// A view may borrow only the last frame, and only from a real render.
// Window glass and wet pavement refresh on opposite frames.
export function reflectionHistory(id, width, height) {
  const wet = id === 'wet';
  // Measure parallax as a fraction of the full projected view. The
  // window limit was tuned at 512 columns. A denser target should
  // sharpen the image without changing which camera moves qualify.
  const maxShift = wet ? 16 : width * (4.5 / 512);
  const old = new Matrix4(), current = new Matrix4(), transform = new Matrix4();
  const origin = new Vector3(), orientation = new Quaternion();
  const data = new Float32Array(20);
  let last = -1, plane, time;
  return {
    invalidate() { last = -1; },
    update(camera, rect, frame, now, planePosition, canReproject) {
      reflectionMatrix(camera, rect, width, height, current);
      const distance = Math.abs((wet ? camera.position.y : camera.position.x) - planePosition);
      const translation = origin.distanceTo(camera.position);
      const focal = Math.abs(camera.projectionMatrix.elements[0]) * rect.z * 0.5;
      // Re-render nearby shop fronts fresh. Allow temporal reuse even on slower
      // frame intervals so integrated GPUs get more reuse rather than disabling it.
      if (canReproject && frame === last + 1 && (frame % 2 === 0) === wet &&
          plane === planePosition && now >= time && now - time <= 0.25 &&
          distance > (wet ? 0.35 : 2.8) && translation < 0.14 &&
          translation * focal < distance * maxShift &&
          orientation.angleTo(camera.quaternion) < 0.06) {
        transform.copy(current).invert().premultiply(old);
        transform.toArray(data);
        last = -1;
        return data;
      }
      origin.copy(camera.position);
      orientation.copy(camera.quaternion);
      old.copy(current);
      plane = planePosition;
      last = frame;
      time = now;
      data[16] = rect.x + 0.5;
      data[17] = height - rect.y - rect.w + 0.5;
      data[18] = rect.x + rect.z - 0.5;
      data[19] = height - rect.y - 0.5;
      return null;
    },
  };
}

const shader = `
struct History { toOld: mat4x4f, crop: vec4f }
@group(0) @binding(0) var<uniform> history: History;
@group(0) @binding(1) var image: texture_2d<f32>;
@group(0) @binding(2) var depth: texture_depth_2d;
@group(0) @binding(3) var tap: sampler;

@vertex fn vs(@builtin(vertex_index) i:u32) -> @builtin(position) vec4f {
  return vec4f(select(-1.,3.,i==1u), select(-1.,3.,i==2u), 0., 1.);
}
fn address(p:vec4f, size:vec2f) -> vec2f {
  let uv = vec2f(.5) + vec2f(.5,-.5)*p.xy/max(p.w,1e-6);
  return clamp(uv*size, history.crop.xy, history.crop.zw);
}
@fragment fn warp(@builtin(position) pixel:vec4f) -> @location(0) vec4f {
  let size = vec2f(textureDimensions(image));
  let ndc = (pixel.xy/size-.5)*vec2f(2.,-2.);
  // For a rotation, old XY/W is independent of current depth. For
  // translation, solve (a.z + b.z*z)/(a.w + b.w*z) = oldDepth.
  let a = history.toOld * vec4f(ndc,0.,1.);
  let b = history.toOld[2];
  let start = address(a,size);
  var at = start;
  if (dot(b.xy,b.xy) + b.w*b.w > 1e-12) {
    for (var i = 0; i < 2; i++) {
      let d = textureLoad(depth,vec2i(at),0);
      let denom = b.z - d*b.w;
      // Sky and closed pixels in the window mask have no surface.
      if (d <= 0. || d >= 1. || abs(denom) < 1e-6) { break; }
      let z = (d*a.w - a.z)/denom;
      let p = a + b*z;
      if (p.w <= 0. || z < 0. || z > 1.) { break; }
      let sample = address(p,size);
      if (any(abs(sample-start) > vec2f(16.))) { break; }
      at = sample;
    }
  }
  return textureSampleLevel(image,tap,at/size,0.);
}`;

// Keep the view's normal color binding stable for cached eye bundles.
// A single level of scratch color is shared by equal-sized windows.
// Its copy and render are ordered on the GPU. No readback in play.
export async function createReprojection(device, sampler, format) {
  const scratch = new Map(), records = new Map(), pending = [];
  const module = device.createShaderModule({ label: 'Reflection reprojection', code: shader });
  const pipeline = await device.createRenderPipelineAsync({
    layout: 'auto', vertex: { module, entryPoint: 'vs' },
    fragment: { module, entryPoint: 'warp', targets: [{ format }] },
  });
  function allocate(view) {
    const { image, width, height, depth } = view;
    const key = width + 'x' + height;
    if (!scratch.has(key)) scratch.set(key, device.createTexture({
      label: 'Previous reflection', size: [width, height], format: image.format,
      usage: GPUTextureUsage.COPY_DST | GPUTextureUsage.TEXTURE_BINDING,
    }));
    const source = scratch.get(key);
    const params = device.createBuffer({
      label: 'Reflection transform', size: 80, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    const group = device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: [{ buffer: params }, source.createView(), depth, sampler].map((resource, binding) => ({ binding, resource })),
    });
    return { source, params, group, target: image.createView({ mipLevelCount: 1 }) };
  }
  function stage(view, camera, rect, frame, now, plane, moving) {
    let record = records.get(view);
    if (!record) {
      record = { history: reflectionHistory(view.id, view.width, view.height) };
      records.set(view, record);
    }
    const data = record.history.update(camera, rect, frame, now, plane, moving);
    if (!data) return false;
    const resources = record.resources ??= allocate(view);
    device.queue.writeBuffer(resources.params, 0, data);
    pending.push({ view, resources });
    return true;
  }
  function encode(encoder, stats) {
    for (const { view, resources } of pending) {
      const { source, group, target } = resources;
      encoder.copyTextureToTexture({ texture: view.image }, { texture: source }, [view.width, view.height]);
      const pass = encoder.beginRenderPass({
        label: view.id + ' reproject',
        colorAttachments: [{ view: target, loadOp: 'clear', storeOp: 'store', clearValue: [0,0,0,1] }],
      });
      pass.setPipeline(pipeline);
      pass.setBindGroup(0, group);
      pass.draw(3);
      pass.end();
      view.finishColor(encoder);
      stats.reused.push(view.id);
    }
    pending.length = 0;
  }
  function invalidate() {
    for (const record of records.values()) record.history.invalidate();
    pending.length = 0;
  }
  function destroy() {
    for (const texture of scratch.values()) texture.destroy();
    for (const record of records.values()) record.resources?.params.destroy();
  }
  return { stage, encode, invalidate, destroy };
}
