// Match render.draw's order: open the eye using the last completed reading
// and this frame's settings before drawing any view. Meter the resolved
// image after drawing, under that exact gain, ahead of the lens and film.
const metering = `
@group(0) @binding(0) var frame: texture_2d<f32>;
@group(0) @binding(1) var linearTap: sampler;
@group(0) @binding(2) var<uniform> settings: vec4f;
@group(0) @binding(3) var<storage, read_write> eye: vec4f;
var<workgroup> cells: array<u32, 64>;

@compute @workgroup_size(1)
fn adapt() {
  let wanted = 0.2 / max(0.01, eye.y / eye.z);
  let goal = clamp(wanted * settings.y, 1.0, settings.x);
  let ease = select(settings.w, settings.z, eye.x < goal);
  eye.x += (goal - eye.x) * ease;
}

@compute @workgroup_size(8, 8)
fn meter(@builtin(local_invocation_id) cell: vec3u, @builtin(local_invocation_index) lane: u32) {
  var sum = 0.0;
  for (var i = 0u; i < 4u; i++) {
    for (var j = 0u; j < 4u; j++) {
      // Accumulate the original 4x4 taps in GL's bottom-to-top order.
      let uv = (vec2f(cell.xy * 4u + vec2u(i, j)) + 0.5) / 32.0;
      let c = textureSampleLevel(frame, linearTap, vec2f(uv.x, 1.0 - uv.y), 0.0).rgb;
      sum += dot(saturate(c), vec3f(0.251, 0.666, 0.083));
    }
  }
  // Keep the original 8-bit square-root encoding. Squaring and summing
  // the codes as integers makes the reduction independent of its order.
  let code = u32(round(255.0 * sqrt(sum / 16.0)));
  let middle = all(cell.xy >= vec2u(2)) && all(cell.xy < vec2u(6));
  cells[lane] = code * code * select(1u, 2u, middle);
  workgroupBarrier();
  if (lane != 0u) { return; }
  var total = 0u;
  for (var k = 0u; k < 64u; k++) { total += cells[k]; }
  eye = vec4f(eye.x, f32(total) / (80.0 * 255.0 * 255.0), eye.x, eye.w + 1.0);
}
`;

export async function createExposure(device, checkpoint) {
  const module = device.createShaderModule({ label: 'Eye adaptation', code: metering });
  async function pipeline(entryPoint) {
    await checkpoint?.('Exposure · ' + entryPoint);
    return device.createComputePipelineAsync({ label: entryPoint, layout: 'auto', compute: { module, entryPoint } });
  }
  const opening = await pipeline('adapt'),
    meter = await pipeline('meter');
  const sampler = device.createSampler({ minFilter: 'linear', magFilter: 'linear' });
  const buffer = device.createBuffer({
    label: 'Gain, mean, measured gain, reading count',
    size: 16,
    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(buffer, 0, new Float32Array([1, 0.3, 1, 0]));
  const params = new Float32Array(4);
  const settings = device.createBuffer({
    label: 'Eye settings',
    size: params.byteLength,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  const policy = device.createBindGroup({
    layout: opening.getBindGroupLayout(0),
    entries: [
      { binding: 2, resource: { buffer: settings } },
      { binding: 3, resource: { buffer } },
    ],
  });
  let view,
    bindings,
    last = 0,
    measured = 0;
  function dispatch(encoder, program, group) {
    const pass = encoder.beginComputePass({ label: program.label });
    pass.setPipeline(program);
    pass.setBindGroup(0, group);
    pass.dispatchWorkgroups(1);
    pass.end();
  }
  function adapt(encoder, { height = 1.75, night = 0, within = 1, now = performance.now(), jump = false } = {}) {
    // Keep the thresholds, night limits and time constants in JS as in
    // illumination.darkEye. Underground the house boost is already applied.
    const dt = Math.min(250, Math.max(0, now - last));
    const indoors = within > 1.6 ? 0 : Math.min(1, Math.max(0, (within - 1) * 4));
    params[0] = height < 0.1 ? 3.6 - 2.1 * night + 0.72 * indoors * night : 1 + indoors * (0.73 + 0.52 * night);
    params[1] = 1 - 0.38 * night * indoors;
    params[2] = jump ? 1 : 1 - Math.exp(-dt / 900);
    params[3] = jump ? 1 : 1 - Math.exp(-dt / 300);
    last = now;
    device.queue.writeBuffer(settings, 0, params);
    dispatch(encoder, opening, policy);
  }
  function encode(encoder, colorView, now = performance.now()) {
    // Jump settles adaptation immediately but does not trigger extra
    // meter readings during the five frames following a camera restore.
    if (now - measured <= 90) return;
    if (view !== colorView) {
      bindings = device.createBindGroup({
        layout: meter.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: colorView },
          { binding: 1, resource: sampler },
          { binding: 3, resource: { buffer } },
        ],
      });
      view = colorView;
    }
    measured = now;
    dispatch(encoder, meter, bindings);
  }
  function destroy() {
    settings.destroy();
    buffer.destroy();
    view = bindings = null;
  }
  return { buffer, adapt, encode, destroy };
}
