import { cameraPipeline, screenCenterWGSL } from './sampling.js';
import { roomProjectionWGSL } from './lamps.js';
import { Matrix4 } from 'three';

// WebGPU point primitives cannot set gl_PointSize. Expand one four-corner
// strip per point in clip space. Smoke is a world-sized plane instead.
const DUST = 0,
  GUIDE = 1,
  SMOKE = 2,
  AIR = 3,
  BEACON = 4,
  WINDOW = 5;
const sprites = `
struct Settings {
  projection: mat4x4f, modelView: mat4x4f,
  eyeTime: vec4f, sizeKind: vec4f, tint: vec4f,
  lightA: mat4x4f, lightB: mat4x4f,
}
@group(0) @binding(0) var<uniform> u: Settings;
@group(0) @binding(1) var sunlight: texture_depth_2d_array;
@group(0) @binding(2) var windows: texture_depth_2d;
@group(1) @binding(0) var image: texture_2d<f32>;
@group(1) @binding(1) var brush: sampler;
struct Sprite {
  @builtin(position) clip: vec4f,
  @location(2) @interpolate(flat) dx: f32,
  @location(0) uv: vec2f,
  @location(1) tint: vec4f,
}

${roomProjectionWGSL}
// Dust and nearby motes are lit by one nearest depth tap through the
// actual glass. Both use the same two facade projections as surfaces.
fn throughWindow(p:vec3f, depth:f32) -> f32 {
  let intercept=p.zy+depth*roomSlope(p)*vec2f(-1.,1.);
  let uv=(intercept+vec2f(23.,step(0.,p.x)*14.))/vec2f(40.,28.);
  let size=vec2i(textureDimensions(windows));
  let pixel=clamp(vec2i(uv*vec2f(size)),vec2i(0),size-1);
  return step((depth+2.4)/12.,textureLoad(windows,pixel,0));
}

fn lit(q: vec4f, tile: i32) -> f32 {
  let p = q.xyz*.5+.5;
  if (any(abs(p.xy-.5)>vec2f(.5))) { return 1.; }
  let px = vec2i(clamp(p.xy*vec2f(2560.,1440.),vec2f(.5),vec2f(2559.5,1439.5)));
  let depth = textureLoad(sunlight,px,tile,0);
  return step(p.z-.00021,depth);
}

${screenCenterWGSL}
@vertex fn vertex(@builtin(vertex_index) vertexID: u32, @builtin(instance_index) index: u32,
                  @location(0) data: vec4f, @location(1) tone: vec4f) -> Sprite {
  let corner = vertexID & 3u;
  let dx = centerShift(vertexID);
  let xy = vec2f(f32(corner&1u),f32(corner>>1u))-.5;
  let kind = u32(u.sizeKind.z);
  let clock = u.eyeTime.w;
  let scale = u.sizeKind.w;
  var p = data.xyz;
  if (kind==${SMOKE}u) {
    // Each puff remembers where the hand or mouth was at emission.
    let breath = index>=32u;
    let f = saturate((clock-data.w)/select(2.04,1.73,breath));
    let angle = clock*1.84-11.*f;
    p += vec3f((33.*sin(angle)+97.)*f,select(449.,274.,breath)*f,(24.*cos(angle)-53.)*f);
    if (breath) { p += vec3f(-125.,-31.,367.)*(1.-exp(-6.*f)); }
    let mv = u.modelView*vec4f(p,1.);
    let size = select(28.+141.*f,87.+301.*f,breath);
    let clip = u.projection*(mv+vec4f(xy*size*scale,0.,0.));
    let a = f32(index)*2.65+f*3.;
    let st = mat2x2f(cos(a),sin(a),-sin(a),cos(a))*xy+.5;
    let density = select(.46,.25,breath)*(1.-f)*(1.-f)*step(.5,data.y);
    return Sprite(clip,dx,st,vec4f(.82,.85,.9,density));
  }
  var tint = u.tint;
  var diameter = 1.;
  if (kind==${AIR}u) {
    // Close-air motes follow a moving window on the seeded world field.
    let s = fract(p);
    let t = clock*(.28+.229*s.z)+56.444*s.y;
    let span = scale*54.;
    let drift = vec3f(.076*cos(t),.06*sin(t)-clock*.006,.079*cos(t*.76+p.z));
    let delta = (fract(s+drift-u.eyeTime.xyz/span)-.5)*span;
    p = u.eyeTime.xyz+delta;
    let d = length(delta)/scale;
    var visible = 0.;
    let depth=max(-4.-p.x,p.x-15.35);
    if (depth>.01 && p.y<13.51) {
      visible=throughWindow(p,depth)*step(depth,7.91)*step(0.,p.y);
    } else {
      let blend = u.tint.w;
      if (blend<1.) { visible += (1.-blend)*lit(u.lightA*vec4f(p,1.),0); }
      if (blend>0.) { visible += blend*lit(u.lightB*vec4f(p,1.),1); }
    }
    let power = visible*(.18+.187*s.x+.081*sin(t*3.6))*smoothstep(.51,3.1,d)*(1.-smoothstep(13.,26.,d));
    tint = vec4f(1.,.871,.657,power);
    diameter = clamp(1.+(16.+22.*s.y)/max(d,.02),1.,6.);
  }
  if (kind==${WINDOW}u) {
    let t=clock*(.26+data.y*.21)+123.4*data.x;
    p=u.tint.xyz;
    p.x+=sign(p.x)*(.39+4.22*data.x+.19*sin(t*.64));
    p.z+=8.7*(data.z-.5)+.25*cos(t*.83);
    p.y+=.093+2.64*data.y+.119*sin(t);
    let light=throughWindow(p,max(-4.-p.x,p.x-15.35));
    tint=vec4f(1.,.853,.594,light*(.12+.09*cos(t*1.55)));
  }
  let mv = u.modelView*vec4f(p,1.);
  if (kind==${WINDOW}u) {
    tint.a*=1.-smoothstep(4.,7.9,-mv.z);
    diameter=clamp(1.+2.2/max(.14,-mv.z),1.,4.);
  } else if (kind==${DUST}u) {
    diameter = max(1.,scale/max(.0001,-mv.z));
  } else if (kind==${GUIDE}u) {
    diameter = clamp(scale/max(.0001,-mv.z),1.5,11.);
    tint = vec4f(1.,.582,.135,data.w);
  } else if (kind==${BEACON}u) {
    diameter = 2.+tone.a*1.5;
    tint = tone;
  }
  let clip = u.projection*mv;
  // Clip each point by its centre before expanding the raster footprint.
  if (any(abs(clip.xy)>vec2f(clip.w))) { return Sprite(vec4f(2.,2.,2.,1.),dx,xy,tint); }
  return Sprite(clip+vec4f(xy*diameter*u.sizeKind.xy*clip.w,0.,0.),dx,xy+.5,tint);
}

@fragment fn fragment(v: Sprite) -> @location(0) vec4f {
  let uv = centerUV(v.uv,v.dx);
  let kind = u32(u.sizeKind.z);
  if (kind==${DUST}u) { return v.tint*textureSample(image,brush,uv); }
  if (kind==${SMOKE}u) { return vec4f(v.tint.rgb,v.tint.a*textureSample(image,brush,uv).a); }
  let p = uv-.5;
  if (kind==${GUIDE}u) {
    let a = 1.-smoothstep(0.,.235,dot(p,p));
    return vec4f(1.,.582+.292*a,.135+.269*a,v.tint.a*a);
  }
  if (kind==${BEACON}u) {
    return vec4f(v.tint.rgb*v.tint.a*(1.-smoothstep(.15,.5,length(p))),1.);
  }
  if (kind==${WINDOW}u) {
    return vec4f(v.tint.rgb,v.tint.a*(1.-smoothstep(.01,.241,dot(p,p))));
  }
  return vec4f(v.tint.rgb,v.tint.a*(1.-smoothstep(.003,.224,dot(p,p))));
}`;

export async function createPoints(device, format, textures, sunView, windows, checkpoint) {
  const module = device.createShaderModule({ label: 'Street particles', code: sprites });
  const layout = device.createBindGroupLayout({
    entries: [
      { binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: {} },
      { binding: 1, visibility: GPUShaderStage.VERTEX, texture: { sampleType: 'depth', viewDimension: '2d-array' } },
      { binding: 2, visibility: GPUShaderStage.VERTEX, texture: { sampleType: 'depth' } },
    ],
  });
  const pipelineLayout = device.createPipelineLayout({ bindGroupLayouts: [layout, textures.layout] });
  const pipeline = (dstFactor) =>
    cameraPipeline(device, {
      layout: pipelineLayout,
      vertex: {
        module,
        entryPoint: 'vertex',
        buffers: [
          {
            arrayStride: 32,
            stepMode: 'instance',
            attributes: [
              { shaderLocation: 0, offset: 0, format: 'float32x4' },
              { shaderLocation: 1, offset: 16, format: 'float32x4' },
            ],
          },
        ],
      },
      primitive: { topology: 'triangle-strip' },
      depthStencil: { format: 'depth32float', depthCompare: 'greater-equal', depthWriteEnabled: false },
      fragment: {
        module,
        entryPoint: 'fragment',
        targets: [
          {
            format,
            blend: {
              color: { srcFactor: 'src-alpha', dstFactor },
              alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' },
            },
          },
        ],
      },
    }, checkpoint);
  const add = await pipeline('one'),
    smoke = await pipeline('one-minus-src-alpha');
  const views = new Map(),
    clouds = new Map(),
    mv = new Matrix4();
  function begin(id, width, height) {
    if (!views.has(id)) views.set(id, { draws: [], cache: new Map() });
    const view = views.get(id);
    view.draws.length = 0;
    view.width = width;
    view.height = height;
  }

  function vertices(g) {
    const { origin, position, hint, tone } = g.attributes;
    const source = origin ?? position;
    let cloud = clouds.get(g);
    if (!cloud) {
      const data = new Float32Array(source.count * 8);
      const buffer = device.createBuffer({
        label: 'Point seeds',
        size: data.byteLength,
        usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
      });
      cloud = { buffer, data };
      clouds.set(g, cloud);
    }
    if (cloud.pos !== source.version || cloud.hint !== hint?.version || cloud.tone !== tone?.version) {
      for (let i = 0; i < source.count; i++) {
        const k = i * 8;
        cloud.data[k] = source.getX(i);
        cloud.data[k + 1] = source.getY(i);
        cloud.data[k + 2] = source.getZ(i);
        cloud.data[k + 3] = origin?.getW(i) ?? hint?.getX(i) ?? 0;
        if (tone) cloud.data.set(tone.array.subarray(i * 4, i * 4 + 4), k + 4);
      }
      device.queue.writeBuffer(cloud.buffer, 0, cloud.data);
      cloud.pos = source.version;
      cloud.hint = hint?.version;
      cloud.tone = tone?.version;
    }
    return cloud.buffer;
  }

  function prepare(id, camera, mesh, frame) {
    const { geometry: g, material: m } = mesh;
    const u = m.uniforms;
    const { origin, hint, tone, position } = g.attributes;
    const kind = origin
      ? SMOKE
      : hint
        ? GUIDE
        : tone
          ? BEACON
          : m.isPointsMaterial
            ? DUST
            : u?.h && u.daylight
              ? AIR
              : u?.clock && u.daylight
                ? WINDOW
                : null;
    if (kind === null) return;
    const start = origin ? 0 : g.drawRange.start;
    const count = origin
      ? Math.min(origin.count, g.instanceCount)
      : Math.min(position.count - start, g.drawRange.count);
    if (count <= 0) return;
    const view = views.get(id);
    let draw = view.cache.get(mesh);
    if (!draw) {
      const data = new Float32Array(76);
      const buffer = device.createBuffer({
        label: 'Point camera',
        size: data.byteLength,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
      });
      const group = device.createBindGroup({
        layout,
        entries: [
          { binding: 0, resource: { buffer } },
          { binding: 1, resource: sunView },
          { binding: 2, resource: windows },
        ],
      });
      draw = { buffer, data, group };
      view.cache.set(mesh, draw);
    }
    const a = draw.data,
      projection = camera.projectionMatrix.elements;
    a.set(projection);
    if (id === 'eye') {
      a[10] = camera.near / (camera.far - camera.near);
      a[14] = (camera.near * camera.far) / (camera.far - camera.near);
    } else {
      for (let i = 2; i < 16; i += 4) a[i] = (projection[i + 1] - projection[i]) * 0.5;
    }
    // The window cloud's seeds are transformed into world positions in
    // the vertex shader. Reuse the colour lanes for its moving origin.
    if (kind === WINDOW) {
      camera.matrixWorldInverse.toArray(a, 16);
      const world = mesh.matrixWorld.elements;
      a[40] = world[12];
      a[41] = world[13];
      a[42] = world[14];
    } else mv.multiplyMatrices(camera.matrixWorldInverse, mesh.matrixWorld).toArray(a, 16);
    camera.position.toArray(a, 32);
    a[35] = u?.clock?.value ?? u?.time?.value ?? 0;
    a[36] = 2 / view.width;
    a[37] = 2 / view.height;
    a[38] = kind;
    if (kind === DUST) {
      a[39] = m.size * view.height * 0.5;
      m.color.toArray(a, 40);
      a[43] = m.opacity;
    } else if (kind === SMOKE) {
      const e = mesh.matrixWorld.elements;
      a[39] = Math.hypot(e[0], e[1], e[2]);
    } else if (kind === GUIDE) {
      a[39] = u.scale.value;
    } else if (kind === AIR) {
      a[39] = u.h.value;
      a[43] = u.sunBlend.value;
      u.sunMatrix.value[0].toArray(a, 44);
      u.sunMatrix.value[1].toArray(a, 60);
    }
    device.queue.writeBuffer(draw.buffer, 0, a);
    draw.vertex = vertices(g);
    draw.texture = textures.get(u?.mist?.value ?? m.map, frame);
    draw.pipeline = (kind === SMOKE ? smoke : add)(id);
    draw.order = mesh.renderOrder;
    draw.count = count;
    draw.start = start;
    view.draws.push(draw);
  }

  function draw(pass, id, firstVertex = 0) {
    const view = views.get(id);
    if (!view) return;
    // Smoke explicitly follows the additive motes and glints.
    view.draws.sort((a, b) => a.order - b.order);
    for (const sprite of view.draws) {
      pass.setPipeline(sprite.pipeline);
      pass.setBindGroup(0, sprite.group);
      pass.setBindGroup(1, sprite.texture);
      pass.setVertexBuffer(0, sprite.vertex);
      pass.draw(4, sprite.count, firstVertex, sprite.start);
    }
  }
  function destroy() {
    for (const view of views.values()) for (const sprite of view.cache.values()) sprite.buffer.destroy();
    for (const cloud of clouds.values()) cloud.buffer.destroy();
    views.clear();
    clouds.clear();
  }
  return { begin, prepare, draw, destroy };
}
