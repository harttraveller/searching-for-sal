import { cameraPipeline, screenCenterWGSL } from './sampling.js';
// life.js particleLayer places emission points directly in world space.
// A lamp's halo and each of a vent's 22 wisps face the current camera.
const shader = `
struct Settings {
  projection: mat4x4f,
  view: mat4x4f,
  eyeTime: vec4f,
  tonePower: vec4f,
}
struct Particle {
  @builtin(position) clip: vec4f,
  @location(2) @interpolate(flat) dx: f32,
  @location(0) uv: vec2f,
  @location(1) strength: f32,
}
@group(0) @binding(0) var<uniform> s: Settings;
@group(1) @binding(0) var diffuse: texture_2d<f32>;
@group(1) @binding(1) var tap: sampler;
override steam: u32 = 0u;

${screenCenterWGSL}
@vertex fn vertex(@builtin(vertex_index) vertexID: u32,
    @location(0) source: vec4f, @location(1) extent: vec2f) -> Particle {
  // Three's unit plane, in triangle-strip order with the original diagonal.
  let corner = vertexID & 3u;
  let uv = vec2f(f32(corner >> 1u), 1. - f32(corner & 1u));
  var st = uv;
  var size = extent;
  var p = source.xyz;
  let i = source.w;
  let time = s.eyeTime.w;
  var strength = .29;
  if (steam != 0u) {
    let f = fract(i/22. + time*.21);
    let angle = 7.*i + 3.*time;
    p += extent.x*vec3f(.238*f+.14*sin(angle)*f+.085*sin(i*21.-time),
                         f*2.28, .135*cos(angle)-f*.36);
    size *= .412+1.25*f;
    let a = angle*.19;
    st = mat2x2f(cos(a),-sin(a),sin(a),cos(a))*(uv-.5)+.5;
    strength = .31*min(f*8.,1.)*(1.-f);
  } else {
    let delta = s.eyeTime.xyz-p;
    if (dot(delta,delta)>0.) {
      p += normalize(delta)*select(min(size.x*.07,.025),size.x*.17,i<0.);
    }
    if (i<0.) {
      // The street lamps switch on in sequence along the block (moment.js).
      let trigger = clamp((4.-source.z)*.028,0.,.714);
      let power = smoothstep(trigger,trigger+.227,s.tonePower.w);
      strength = (.29+.029*sin(6.*time+p.x))*power;
    }
  }
  let centre = s.view*vec4f(p,1.);
  let pos = vec4f(centre.xy+(uv-.5)*size,centre.zw);
  return Particle(s.projection*pos, centerShift(vertexID), st, strength);
}

@fragment fn fragment(v: Particle) -> @location(0) vec4f {
  var spread = textureSample(diffuse,tap,centerUV(v.uv,v.dx)).a;
  if (steam == 0u) { spread *= 1.+1.84*spread*spread; }
  return vec4f(s.tonePower.rgb,v.strength*spread);
}`;

export async function createBillboards(device, format, textures, checkpoint) {
  const module = device.createShaderModule({ label: 'Steam and glints', code: shader });
  const settings = device.createBindGroupLayout({
    entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: {} }],
  });
  const layout = device.createPipelineLayout({ bindGroupLayouts: [settings, textures.layout] });
  const pipelines = [];
  for (const steam of [0, 1]) {
    const dstFactor = steam ? 'one-minus-src-alpha' : 'one';
    const blend = { color: { srcFactor: 'src-alpha', dstFactor }, alpha: { srcFactor: 'one', dstFactor } };
    pipelines.push(await cameraPipeline(device, {
      label: steam ? 'Steam' : 'Glints',
      layout,
      vertex: {
        module,
        entryPoint: 'vertex',
        constants: { steam },
        buffers: [
          {
            arrayStride: 16,
            stepMode: 'instance',
            attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x4' }],
          },
          {
            arrayStride: 8,
            stepMode: 'instance',
            attributes: [{ shaderLocation: 1, offset: 0, format: 'float32x2' }],
          },
        ],
      },
      fragment: { module, entryPoint: 'fragment', constants: { steam }, targets: [{ format, blend }] },
      primitive: { topology: 'triangle-strip' },
      depthStencil: { format: 'depth32float', depthCompare: 'greater-equal', depthWriteEnabled: false },
    }, checkpoint));
  }
  // All cameras share the same world positions and sizes. Switching lamps
  // only changes the extent attribute, independently of the source buffer.
  const attributes = new Map(),
    views = new Map();
  function upload(attribute) {
    let item = attributes.get(attribute);
    if (!item) {
      const buffer = device.createBuffer({
        size: attribute.array.byteLength,
        usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
      });
      item = { buffer, version: -1 };
      attributes.set(attribute, item);
    }
    if (item.version !== attribute.version) {
      device.queue.writeBuffer(item.buffer, 0, attribute.array);
      item.version = attribute.version;
    }
    return item.buffer;
  }
  function begin(id) {
    let view = views.get(id);
    if (!view) {
      view = { entries: new Map(), layers: [[], []] };
      views.set(id, view);
    }
    for (const layer of view.layers) layer.length = 0;
    return view;
  }
  function prepare(id, camera, mesh, frame) {
    const { source, extent } = mesh.geometry.attributes;
    const count = Math.min(mesh.geometry.instanceCount, source.count, extent.count);
    if (!count) return;
    const view = views.get(id) ?? begin(id);
    let entry = view.entries.get(mesh);
    if (!entry) {
      const data = new Float32Array(40);
      const buffer = device.createBuffer({
        size: data.byteLength,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
      });
      const group = device.createBindGroup({ layout: settings, entries: [{ binding: 0, resource: { buffer } }] });
      entry = { data, buffer, group };
      view.entries.set(mesh, entry);
    }
    const u = mesh.material.uniforms,
      data = entry.data;
    // Capture each cropped mirror immediately. The next view can reuse
    // the very same Three camera with a different oblique projection.
    const p = camera.projectionMatrix.elements;
    data.set(p);
    if (id === 'eye') {
      data[10] = camera.near / (camera.far - camera.near);
      data[14] = (camera.near * camera.far) / (camera.far - camera.near);
    } else {
      for (let j = 2; j < 16; j += 4) data[j] = (p[j + 1] - p[j]) * 0.5;
    }
    camera.matrixWorldInverse.toArray(data, 16);
    camera.position.toArray(data, 32);
    data[35] = u.time.value;
    u.tone.value.toArray(data, 36);
    data[39] = u.lampPower.value;
    device.queue.writeBuffer(entry.buffer, 0, data);
    entry.source = upload(source);
    entry.extent = upload(extent);
    entry.texture = textures.get(u.diffuse.value, frame);
    entry.count = count;
    view.layers[mesh.material.defines?.STEAM ? 1 : 0].push(entry);
  }
  function draw(pass, id, firstVertex = 0) {
    const view = views.get(id);
    if (!view) return;
    // renderOrder 2 (additive glints) precedes 3 (alpha steam).
    for (let i = 0; i < 2; i++) {
      const layer = view.layers[i];
      if (!layer.length) continue;
      pass.setPipeline(pipelines[i](id));
      for (const entry of layer) {
        pass.setBindGroup(0, entry.group);
        pass.setBindGroup(1, entry.texture);
        pass.setVertexBuffer(0, entry.source);
        pass.setVertexBuffer(1, entry.extent);
        pass.draw(4, entry.count, firstVertex);
      }
    }
  }
  function destroy() {
    for (const { buffer } of attributes.values()) buffer.destroy();
    for (const view of views.values()) for (const entry of view.entries.values()) entry.buffer.destroy();
    attributes.clear();
    views.clear();
  }
  return { begin, prepare, draw, destroy };
}
