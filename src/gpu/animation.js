// Compute world-space displacement once for all views. The low 30 bits
// of windBase address floats, not vertices. Only linen needs XYZ storage.
const NONE = 0xffffffff,
  LINEN = 0x80000000,
  SPRIG = 0x40000000;
const LANES = 128,
  GROUPS_PER_PAGE = 4,
  PAGE = LANES * GROUPS_PER_PAGE;

export function windMode(material) {
  const flags = material?.defines;
  return flags?.LINEN ? LINEN : flags?.SPRIG ? SPRIG : flags?.LEAF ? 0 : NONE;
}

// Inline wind evaluation in the vertex shader using the draw's wind mode
// flags (NONE, LEAF=0, SPRIG=0x40000000, LINEN=0x80000000). Eliminates the
// 32 MiB wind offset buffer and compute pass while matching exact equations.
export const windVertexWGSL = `
fn applyWind(base: u32, p: vec3f, uv: vec2f, m: mat4x4f, time: f32) -> vec3f {
  if (base == 0xffffffffu) { return vec3f(0.0); }
  if ((base & 0x80000000u) != 0u) {
    let sway = 1.0 - uv.y;
    let ripple = sin(time * 1.833 + p.x * 0.982 + p.z * 0.956) +
                 0.35 * sin(p.y * 5.0 + time * 4.0 + uv.x * 2.0);
    let z = m[2].xyz;
    var delta = vec3f(0.0);
    if (length(z) > 0.0) {
      delta = normalize(z) * sway * (0.067 * ripple + 0.026 * sin(uv.x * 19.0 + time * 1.24));
    }
    return vec3f(delta.x, delta.y + sway * 0.011 * abs(ripple), delta.z);
  }
  if ((base & 0x40000000u) != 0u) {
    return vec3f(0.048 * length(m[2].xyz) *
      sin(time * 1.856 + p.z * 2.8 + p.x * 1.712) * uv.y * uv.y, 0.0, 0.0);
  }
  return vec3f(0.045 * sin(time * 1.7 + p.z * 2.0 + p.x * 0.6) * uv.y, 0.0, 0.0);
}`;

// World-space radius to add before frustum and Hi-Z tests. For the game's
// UV.y in [0,1], linen travels at most (.067 + .011) * 1.35 + .026.
export const windBoundsWGSL = `
fn windRadius(base: u32, axisZ: vec3f) -> f32 {
  if (base == 0xffffffffu) { return 0.0; }
  if ((base & 0x80000000u) != 0u) { return 0.133; }
  if ((base & 0x40000000u) != 0u) { return 0.049 * length(axisZ); }
  return 0.046;
}`;

// Same equations and world matrix as the LINEN, SPRIG and LEAF branches
// of render.js. Wind affects position only, leaving the normal untouched.
const animation = `
struct Instance { model: mat4x4f, tint: vec4f }
struct Job { base: u32, vertexBase: u32, instanceBase: u32, stride: u32, firstPage: u32, count: u32 }
struct Frame { time: f32, pages: u32, owner: array<u32> }
@group(0) @binding(0) var<storage, read> frame: Frame;
@group(0) @binding(1) var<storage, read> jobs: array<Job>;
@group(0) @binding(2) var<storage, read> vertices: array<f32>;
@group(0) @binding(3) var<storage, read> instances: array<Instance>;
@group(0) @binding(4) var<storage, read_write> offsets: array<f32>;
@group(0) @binding(5) var<storage,read> order: array<u32>;

@compute @workgroup_size(${LANES})
fn animate(@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) groups: vec3u) {
  let lane = id.x + id.y * groups.x * ${LANES}u;
  let page = lane / ${PAGE}u;
  if (page >= frame.pages) { return; }
  let job = jobs[frame.owner[page]];
  let i = lane - job.firstPage * ${PAGE}u;
  if (i >= job.count) { return; }
  let at = (job.vertexBase + i % job.stride) * 8u;
  let model = instances[job.instanceBase + order[job.instanceBase + i / job.stride]].model;
  let p = (model * vec4f(vertices[at], vertices[at + 1u], vertices[at + 2u], 1.0)).xyz;
  let uv = vec2f(vertices[at + 6u], vertices[at + 7u]);
  let time = frame.time;
  let start = job.base & 0x3fffffffu;
  if ((job.base & 0x80000000u) != 0u) {
    let sway = 1.0 - uv.y;
    let ripple = sin(time * 1.833 + p.x * 0.982 + p.z * 0.956) +
                 0.35 * sin(p.y * 5.0 + time * 4.0 + uv.x * 2.0);
    let z = model[2].xyz;
    var delta = vec3f(0.0);
    if (length(z) > 0.0) {
      delta = normalize(z) * sway * (0.067 * ripple + 0.026 * sin(uv.x * 19.0 + time * 1.24));
    }
    let outAt = start + 3u * i;
    offsets[outAt] = delta.x;
    offsets[outAt + 1u] = delta.y + sway * 0.011 * abs(ripple);
    offsets[outAt + 2u] = delta.z;
  } else if ((job.base & 0x40000000u) != 0u) {
    offsets[start + i] = 0.048 * length(model[2].xyz) *
      sin(time * 1.856 + p.z * 2.8 + p.x * 1.712) * uv.y * uv.y;
  } else {
    offsets[start + i] = 0.045 * sin(time * 1.7 + p.z * 2.0 + p.x * 0.6) * uv.y;
  }
}`;

export function createWind(device, vertexBuffer, instanceBuffer, order) {
  const pipeline = device.createComputePipeline({
    label: 'Leaves, sprigs and washing',
    layout: 'auto',
    compute: { module: device.createShaderModule({ code: animation }), entryPoint: 'animate' },
  });
  const limit = Math.min(device.limits.maxStorageBufferBindingSize, device.limits.maxBufferSize, 2 ** 32);
  function grow(buffer, label, bytes, flags) {
    if (buffer && bytes <= buffer.size) return buffer;
    if (bytes > limit) throw new RangeError(label + ' exceeds WebGPU storage limit');
    const size = Math.min(2 ** Math.ceil(Math.log2(bytes)), limit);
    buffer?.destroy();
    return device.createBuffer({ label, size, usage: GPUBufferUsage.STORAGE | flags });
  }
  const jobs = new Map(),
    ranges = new Map();
  let slots = 0,
    maxPages = 0,
    bindings,
    params,
    frame,
    words,
    schedule,
    seconds;
  let output = grow(null, 'Wind offsets', 4, GPUBufferUsage.COPY_SRC);

  // Append newly encountered LODs before encoding the frame. Existing
  // offsets stay valid. Only a true return requires rebinding outputBuffer.
  function prepare(draws) {
    for (const draw of draws) {
      const { mesh, geometry, vertexBase, instanceBase, capacity } = draw;
      const flags = mesh.material.defines;
      const mode = flags?.LINEN ? LINEN : flags?.SPRIG ? SPRIG : flags?.LEAF ? 0 : NONE;
      const stride = geometry.attributes.position.count;
      if (mode === NONE || !capacity || !stride) {
        draw.windBase = NONE;
        continue;
      }
      const key = [mode, vertexBase, instanceBase, stride, capacity].join('/');
      if (!ranges.has(key)) {
        const windBase = mode + slots;
        slots += capacity * stride * (mode === LINEN ? 3 : 1);
        maxPages += Math.ceil((capacity * stride) / PAGE);
        ranges.set(key, windBase);
        jobs.set(windBase, { windBase, vertexBase, instanceBase, stride, capacity, count: 0 });
      }
      draw.windBase = ranges.get(key);
    }
    if (!jobs.size) return false;
    const prior = output;
    output = grow(output, 'Wind offsets', slots * 4, GPUBufferUsage.COPY_SRC);
    if (prior !== output || !params || params.size < jobs.size * 24 || frame.size < (maxPages + 2) * 4) {
      params = grow(params, 'Wind draws', jobs.size * 24, GPUBufferUsage.COPY_DST);
      frame = grow(frame, 'Wind pages', (maxPages + 2) * 4, GPUBufferUsage.COPY_DST);
      words = new Uint32Array(params.size / 4);
      schedule = new Uint32Array(frame.size / 4);
      seconds = new Float32Array(schedule.buffer, 0, 1);
      bindings = device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [frame, params, vertexBuffer, instanceBuffer, output, order].map((buffer, binding) => ({
          binding,
          resource: { buffer },
        })),
      });
    }
    return prior !== output;
  }

  // All views share one dispatch. Each page points at a draw, so even
  // wildly different batch sizes cost just one extra word per 512 vertices.
  function encode(encoder, time, activeDraws = jobs.values()) {
    for (const draw of activeDraws) {
      if (draw.windBase === NONE) continue;
      const job = jobs.get(draw.windBase);
      const n = draw.windCount ?? draw.capacity;
      if (!job || !Number.isInteger(n) || n < 0 || n > job.capacity) throw new RangeError('Invalid wind draw');
      job.count = Math.max(job.count, n);
    }
    let pages = 0,
      count = 0,
      total = 0;
    for (const job of jobs.values()) {
      if (!job.count) continue;
      const n = job.count * job.stride,
        k = count * 6;
      job.count = 0;
      words[k] = job.windBase;
      words[k + 1] = job.vertexBase;
      words[k + 2] = job.instanceBase;
      words[k + 3] = job.stride;
      words[k + 4] = pages;
      words[k + 5] = n;
      const next = pages + Math.ceil(n / PAGE);
      schedule.fill(count++, 2 + pages, 2 + next);
      pages = next;
      total += n;
    }
    if (!total) return 0;
    seconds[0] = time;
    schedule[1] = pages;
    device.queue.writeBuffer(frame, 0, schedule, 0, pages + 2);
    device.queue.writeBuffer(params, 0, words, 0, count * 6);
    const pass = encoder.beginComputePass({ label: 'Wind' });
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, bindings);
    const groups = pages * GROUPS_PER_PAGE;
    const rows = Math.ceil(groups / device.limits.maxComputeWorkgroupsPerDimension);
    pass.dispatchWorkgroups(Math.ceil(groups / rows), rows);
    pass.end();
    return total;
  }

  function destroy() {
    output.destroy();
    params?.destroy();
    frame?.destroy();
  }
  return {
    prepare,
    encode,
    get outputBuffer() {
      return output;
    },
    destroy,
  };
}
