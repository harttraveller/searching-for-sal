import { createSunBundles } from './sun-bundles.js';
import { BackSide, DoubleSide, Frustum, Matrix4 } from 'three';
import { sunHeight, sunWidth } from '../sunlight.js';
import { stops, slot, end } from '../conduit.js';
import { grates } from '../survey.js';

// Match the eight silhouettes in footfalls.js. The proxy matrices already
// project each joint into the right part of the strip with depth in [-w,w].
const people = 8,
  tileHeight = (2 * sunHeight) / people,
  actorWidth = tileHeight / 2;

// Four independent 4 m grids share a vec4u at each index. The end
// cells extend to infinity so actors outside the block still cast.
// Twelve cells keep Feet within the studio's 1 KiB uniform buffer.
const cells = 12;
function shadowCell(x) {
  return Math.max(0, Math.min(cells - 1, Math.floor(x * 0.25 + cells / 2)));
}

// Receivers in the main view and all reflections use a 2-layer depth16unorm
// array with hardware 2x2 bilinear PCF comparison (lampSampler).
export const nativeSunWGSL = `
struct Feet {
  counts: vec4f,
  movingView: mat3x3f,
  centre: array<vec4f,${people}>,
  base: array<vec4f,${people}>,
  heel: array<vec4f,${2 * people}>,
  axis: array<vec4f,${2 * people}>,
  masks: array<vec4u,${cells}>,
}
@group(0) @binding(20) var actorDepth: texture_depth_2d;
@group(0) @binding(21) var<uniform> feet: Feet;
fn shadowCells(p:vec2f) -> vec2u {
  return vec2u(clamp(p*.25+${cells / 2}.,vec2f(0.),vec2f(${cells - 1}.)));
}
fn soleLight(p:vec3f,n:vec3f) -> f32 {
  if (reflectionPass || n.y<.52 || feet.counts.x<=0.) { return 1.; }
  let cell=shadowCells(p.xz);
  let candidates=feet.masks[cell.x].x & feet.masks[cell.y].y;
  var occlusion=0.;
  // Consume the lowest set bit first to retain the original order.
  for (var bits=candidates; bits!=0u; bits&=bits-1u) {
    let i=i32(firstTrailingBit(bits));
    let base=feet.base[i];
    let q=(p-base.xyz)*base.w;
    if (q.y< -.049 || q.y>.065 || dot(q.xz,q.xz)>.94) { continue; }
    var shade=0.;
    for (var j=0; j<2; j++) {
      let heel=feet.heel[2*i+j].xyz;
      let axis=feet.axis[2*i+j];
      let t=saturate(dot(p.xz-heel.xz,axis.xz)*axis.w);
      let d=(heel+axis.xyz*t-p)*base.w;
      let lift=max(0.,d.y);
      let r=length(d.xz);
      let contact=1.-smoothstep(.025,.109+lift*.38,r);
      let penumbra=1.-smoothstep(.029,.282+lift*.47,r);
      let receiver=1.-smoothstep(.008,.027,-d.y);
      shade=max(shade,(.69*contact+.27*penumbra)*exp(-lift*18.)*receiver);
    }
    occlusion=max(occlusion,shade*(1.-smoothstep(.025,.049,abs(q.y-.016))));
  }
  return 1.-occlusion*smoothstep(.52,.88,n.y);
}
fn movingTap(tileY:f32,texel:vec2f,z:f32) -> f32 {
  let total=vec2f(${actorWidth}.,${2 * sunHeight}.);
  let lo=vec2f(.5,tileY+.5)/total;
  let hi=vec2f(${actorWidth}.-.5,tileY+${tileHeight}.-.5)/total;
  let uv=clamp((vec2f(0.,tileY)+texel+.5)/total,lo,hi);
  return textureSampleCompareLevel(actorDepth,lampSampler,uv,z);
}
fn movingSun(p:vec3f) -> f32 {
  let light=feet.movingView*p;
  let cell=shadowCells(light.xy);
  let candidates=feet.masks[cell.x].z & feet.masks[cell.y].w;
  var visibility=1.;
  let size=vec2f(${actorWidth}.,${tileHeight}.);
  for (var bits=candidates; bits!=0u; bits&=bits-1u) {
    let i=i32(firstTrailingBit(bits));
    let centre=feet.centre[i];
    let q=(light-centre.xyz)*centre.w;
    if (q.z>1. || abs(q.x)>.69 || abs(q.y)>.96) { continue; }
    let texel=(.5+.5*q.xy)*size-.5;
    let tileY=f32(i)*size.y;
    let z=clamp(.5-.5*q.z-.003,0.,.999);
    if (reflectionPass) {
      visibility=min(visibility,movingTap(tileY,texel,z));
      continue;
    }
    let radius=.62+.76*smoothstep(.35,3.,-q.z);
    let a=vec2f(1.,.74)*radius;
    let b=vec2f(-.37,2.)*radius;
    let lightHere=movingTap(tileY,texel+a,z)+movingTap(tileY,texel-a,z)
                 +movingTap(tileY,texel+b,z)+movingTap(tileY,texel-b,z);
    visibility=min(visibility,.25*lightHere);
  }
  return visibility;
}
fn filteredSun(uvw:vec3f,tile:i32,footprint:f32,frag:vec2f) -> f32 {
  let edge=max(abs(uvw.x-.5),abs(uvw.y-.5));
  if (edge>.5) { return 1.; }
  let z=clamp(uvw.z-.00061,0.,1.);
  if (reflectionPass) {
    let v=textureSampleCompareLevel(sunDepth,lampSampler,uvw.xy,tile,z);
    return mix(v,1.,smoothstep(.47,.5,edge));
  }
  let inv=vec2f(1./${sunWidth}.,1./${sunHeight}.);
  var value=0.;
  if (footprint<.005) {
    value+=textureSampleCompareLevel(sunDepth,lampSampler,uvw.xy+vec2f(-.75,-.75)*inv,tile,z);
    value+=textureSampleCompareLevel(sunDepth,lampSampler,uvw.xy+vec2f(.75,-.75)*inv,tile,z);
    value+=textureSampleCompareLevel(sunDepth,lampSampler,uvw.xy+vec2f(.75,.75)*inv,tile,z);
    value+=textureSampleCompareLevel(sunDepth,lampSampler,uvw.xy+vec2f(-.75,.75)*inv,tile,z);
    return mix(value*.25,1.,smoothstep(.47,.5,edge));
  }
  let glFrag=vec2f(frag.x,camera.screen.y-frag.y);
  let t=6.283185*fract(52.982*fract(dot(glFrag,vec2f(.06711,.00583715))));
  let cs=vec2f(cos(t),sin(t));
  let rot=mat2x2f(cs.x,cs.y,-cs.y,cs.x);
  // Four rotated hardware 2x2 PCF taps = 16 filtered depth comparisons.
  let r=vec2f(1.55,.95)*inv;
  value+=textureSampleCompareLevel(sunDepth,lampSampler,uvw.xy+(rot*vec2f(.35,.20))*r,tile,z);
  value+=textureSampleCompareLevel(sunDepth,lampSampler,uvw.xy+(rot*vec2f(-.55,.45))*r,tile,z);
  value+=textureSampleCompareLevel(sunDepth,lampSampler,uvw.xy+(rot*vec2f(-.30,-.75))*r,tile,z);
  value+=textureSampleCompareLevel(sunDepth,lampSampler,uvw.xy+(rot*vec2f(.75,-.45))*r,tile,z);
  return mix(value*.25,1.,smoothstep(.47,.5,edge));
}
fn sunlight(p:vec3f,n:vec3f,frag:vec2f,footprint:f32) -> f32 {
  if (camera.sun.w<=0.) { return 0.; }
  let direct=max(0.,dot(n,camera.sun.xyz));
  let point=vec4f(p+n*(.014+.021*(1.-direct)),1.);
  let blend=camera.flags.x;
  var shade=0.;
  if (blend<1.) { shade+=(1.-blend)*filteredSun((camera.lightA*point).xyz*.5+.5,0,footprint,frag); }
  if (blend>0.) { shade+=blend*filteredSun((camera.lightB*point).xyz*.5+.5,1,footprint,frag); }
  if (shade>0. && feet.counts.y>0.) { shade*=movingSun(p); }
  return shade;
}
`;

// All readers address row zero as the bottom of the light map. Reflect Y
// once on output, including winding. Sun depth increases away from light,
// independent of the reversed depth convention used by the eye.
const sunClip = `
fn sunClip(q:vec4f) -> vec4f {
  return vec4f(q.x,-q.y,.5*(q.z+q.w),q.w);
}`;

const proxyShader =
  sunClip +
  `
@vertex fn vertex(@location(0) pos:vec3f, @location(1) a:vec4f, @location(2) b:vec4f,
                  @location(3) c:vec4f, @location(4) d:vec4f) -> @builtin(position) vec4f {
  return sunClip(mat4x4f(a,b,c,d)*vec4f(pos,1.));
}`;

const depthStencil = { format: 'depth16unorm', depthWriteEnabled: true, depthCompare: 'less-equal' };
function depthPass(encoder, view, clear) {
  return encoder.beginRenderPass({
    colorAttachments: [],
    depthStencilAttachment: {
      view,
      depthLoadOp: clear ? 'clear' : 'load',
      depthClearValue: 1,
      depthStoreOp: 'store',
    },
  });
}

function movingPipeline(device) {
  return device.createRenderPipelineAsync({
    label: 'Moving shadows',
    layout: 'auto',
    vertex: {
      module: device.createShaderModule({ label: 'Moving shadows', code: proxyShader }),
      entryPoint: 'vertex',
      buffers: [
        { arrayStride: 12, attributes: [{ shaderLocation: 0, format: 'float32x3', offset: 0 }] },
        {
          arrayStride: 64,
          stepMode: 'instance',
          attributes: Array.from({ length: 4 }, (_, i) => ({
            shaderLocation: i + 1,
            format: 'float32x4',
            offset: 16 * i,
          })),
        },
      ],
    },
    primitive: { frontFace: 'cw', cullMode: 'back' },
    depthStencil,
  });
}

function movingShadows(device, buffer, texture, pipeline) {
  const words = 16 + 24 * people;
  const info = new Float32Array(words + 4 * cells);
  const masks = new Uint32Array(info.buffer, 4 * words);
  function mark(axis, center, radius, bit) {
    const last = shadowCell(center + radius);
    for (let i = shadowCell(center - radius); i <= last; i++) masks[4 * i + axis] |= bit;
  }
  const actorBuffer = buffer('Sole contacts and sun views', info.byteLength, GPUBufferUsage.UNIFORM);
  const actorView = texture(
    'Moving silhouettes',
    [actorWidth, 2 * sunHeight],
    'depth16unorm',
    GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
  ).createView();
  let vertices,
    indices,
    matrices,
    n,
    count = 0;
  function prepare(proxies) {
    const position = proxies.geometry.attributes.position.array,
      index = proxies.geometry.index.array;
    n = index.length;
    vertices = buffer('Ellipsoid vertices', position.byteLength, GPUBufferUsage.VERTEX);
    indices = buffer('Ellipsoid triangles', index.byteLength, GPUBufferUsage.INDEX);
    matrices = buffer('Silhouette transforms', proxies.instanceMatrix.array.byteLength, GPUBufferUsage.VERTEX);
    device.queue.writeBuffer(vertices, 0, position);
    device.queue.writeBuffer(indices, 0, index);
  }
  function actors(proxies, uniforms) {
    const { soleCount, movingCount, movingView, movingCentre, soleBase, soleHeel, soleAxis } = uniforms;
    info[0] = soleCount.value;
    info[1] = movingCount.value;
    // Each column of a WGSL uniform mat3x3f occupies a full 16 bytes.
    const m = movingView.value.elements;
    for (let i = 0; i < 9; i++) info[4 + i + Math.floor(i / 3)] = m[i];
    // Use the same float32 centres and scales the GPU will read. Both
    // sqrt(.94) for contacts and the silhouette limits .69 and .96 lie
    // inside one scaled unit. Keep the exact tests in the shader.
    masks.fill(0);
    for (let i = 0; i < info[1]; i++) {
      const at = 16 + 4 * i;
      movingCentre.value[i].toArray(info, at);
      const radius = info[at + 3] > 0 ? 1 / info[at + 3] + 0.001 : Infinity;
      mark(2, info[at], radius, 1 << i);
      mark(3, info[at + 1], radius, 1 << i);
    }
    for (let i = 0; i < info[0]; i++) {
      const at = 16 + 4 * (people + i);
      soleBase.value[i].toArray(info, at);
      const radius = info[at + 3] > 0 ? 1 / info[at + 3] + 0.001 : Infinity;
      mark(0, info[at], radius, 1 << i);
      mark(1, info[at + 2], radius, 1 << i);
      for (let k = 2 * i; k < 2 * i + 2; k++) {
        soleHeel.value[k].toArray(info, 16 + 4 * (2 * people + k));
        soleAxis.value[k].toArray(info, 16 + 4 * (4 * people + k));
      }
    }
    device.queue.writeBuffer(actorBuffer, 0, info);
    count = proxies.count;
    if (!count) return;
    if (!matrices) prepare(proxies);
    device.queue.writeBuffer(matrices, 0, proxies.instanceMatrix.array, 0, count * 16);
  }
  function encodeActors(encoder) {
    if (!count) return;
    const pass = depthPass(encoder, actorView, true);
    pass.setPipeline(pipeline);
    pass.setVertexBuffer(0, vertices);
    pass.setVertexBuffer(1, matrices);
    pass.setIndexBuffer(indices, 'uint16');
    pass.drawIndexed(n, count);
    pass.end();
    // Multiple probes and the eye can share a pose. Each call to actors()
    // supplies the next pose, including zero silhouettes after dark.
    count = 0;
  }
  return { actorView, actorBuffer, actors, encodeActors };
}

// Only material properties that can alter depth survive the bake. Uniform
// groups are shared by recipe, including across differently coloured signs.
const LEAF = 1,
  SPRIG = 2,
  LINEN = 4,
  SLAB = 8,
  ROAD = 16,
  FRONT = 32,
  BACK = 64,
  CHALK = 128,
  MAP = 256,
  INK = 512,
  NEGATIVE = 1024,
  EDITION = 2048,
  SILVER = 4096,
  SCATTER = 8192,
  PILE = 16384;
const holes = grates.map(([x, z]) => `all(abs(p.xz-vec2f(${x},${z}))<vec2f(.231,.313))`).join(' || ');
const casterShader = `
diagnostic(off, derivative_uniformity);
${sunClip}
struct Instance { r0:vec4f, r1:vec4f, r2:vec4f, color:vec4f }
fn instanceWorld(item:Instance) -> mat4x4f {
  return mat4x4f(
    vec4f(item.r0.x,item.r1.x,item.r2.x,0.),
    vec4f(item.r0.y,item.r1.y,item.r2.y,0.),
    vec4f(item.r0.z,item.r1.z,item.r2.z,0.),
    vec4f(item.r0.w,item.r1.w,item.r2.w,1.),
  );
}
struct Light { vp:mat4x4f, eyeTime:vec4f }
@group(0) @binding(0) var<uniform> light: Light;
@group(0) @binding(1) var<storage,read> items: array<Instance>;
@group(0) @binding(2) var<uniform> recipe: vec4f;
@group(1) @binding(0) var paint: texture_2d<f32>;
@group(1) @binding(1) var brush: sampler;
@group(2) @binding(0) var grain: texture_2d<f32>;
@group(2) @binding(1) var repeatTap: sampler;
struct Varyings {
  @builtin(position) clip: vec4f,
  @location(0) point: vec3f,
  @location(1) uv: vec2f,
  @location(2) @interpolate(flat) page: f32,
  @location(3) normal: vec3f,
}
fn has(flag:u32) -> bool { return (u32(recipe.x)&flag)!=0u; }
@vertex fn vertex(@location(0) pos:vec3f, @location(1) normal:vec3f,
                  @location(2) uv:vec2f, @builtin(instance_index) id:u32) -> Varyings {
  let item=items[id];
  let m=instanceWorld(item);
  let time=light.eyeTime.w;
  var p=(m*vec4f(pos,1.)).xyz;
  var st=uv;
  if (has(${SCATTER}u)) {
    let r=length(m[3].xz-light.eyeTime.xz);
    p=m[3].xyz+(p-m[3].xyz)*(1.-smoothstep(.136,.196,r));
  } else if (has(${PILE}u)) {
    let offset=m[3].xz-light.eyeTime.xz;
    let r=length(offset);
    let bend=1.-smoothstep(.004,.018,r);
    let shift=offset*bend*.494*pos.y;
    p+=vec3f(shift.x,-bend*(p.y-m[3].y)*.98,shift.y);
    p=m[3].xyz+(p-m[3].xyz)*(1.-smoothstep(.031,.051,r));
    st=item.color.rg;
  }
  if (has(${LINEN}u)) {
    let sway=1.-uv.y;
    let ripple=sin(time*1.833+p.x*.982+p.z*.956)+.35*sin(p.y*5.+time*4.+uv.x*2.);
    p+=normalize(m[2].xyz)*sway*(.067*ripple+.026*sin(uv.x*19.+time*1.24));
    p.y+=sway*.011*abs(ripple);
  } else if (has(${SPRIG}u)) {
    p.x+=.048*length(m[2].xyz)*sin(time*1.856+p.z*2.8+p.x*1.712)*uv.y*uv.y;
  } else if (has(${LEAF}u)) {
    p.x+=.045*sin(time*1.7+p.z*2.+p.x*.6)*uv.y;
  }
  var n=normal;
  if (recipe.z>0.) {
    let a=m[0].xyz; let b=m[1].xyz; let c=m[2].xyz;
    n=normalize(mat3x3f(cross(b,c),cross(c,a),cross(a,b))*normal);
  }
  let clip=sunClip(light.vp*vec4f(p,1.));
  return Varyings(clip,p,st,floor(item.color.b*255.+.5),n);
}
@fragment fn fragment(v:Varyings,@builtin(front_facing) front:bool) {
  let p=v.point;
  if (abs(p.z+3.)>21.91 || (has(${FRONT}u)&&!front) || (has(${BACK}u)&&front)) { discard; }
  if (has(${ROAD}u)) {
    if (p.y< -.11 && (${holes})) { discard; }
    if (p.y< -.28 && abs(p.z+3.46)<.022 &&
        (abs(p.x-3.324)<.014 || abs(p.x-1.62)<.011 || abs(p.x-9.68)<.011)) { discard; }
  }
  if (has(${SLAB}u)) {
    let d=max(-4.-p.x,p.x-15.35);
    let k=2*i32(clamp(floor((17.-p.z)/10.),0.,3.))+select(0,1,p.x>10.);
    let holes=array<f32,8>(${stops.join(',')});
    if (d>${slot} && d<${end} &&
        abs(p.z-holes[k])<.026+.18*max(0.,7.293-d)+.187*max(0.,d-7.417)) { discard; }
  }
  var alpha=1.;
  if (has(${MAP}u)) {
    var st=v.uv;
    if (recipe.z>0.) {
      let a=abs(normalize(v.normal));
      st=select(select(p.xy,vec2f(-p.z,p.y),a.x>a.z),p.xz,a.y>.72)*recipe.z;
    }
    if (has(${EDITION}u)) {
      let sheet=vec2f(v.page%10.,recipe.y-1.-floor(v.page*.1));
      st=(sheet+.013+.974*st)/vec2f(10.,recipe.y);
    } else if (has(${SILVER}u)) {
      let sheet=vec2f(v.page%4.,3.-floor(v.page*.25));
      st=(sheet+.039+.922*st)*.25;
    }
    let tex=textureSample(paint,brush,st);
    alpha=tex.a;
    if (has(${INK}u)) {
      let texel=st*vec2f(textureDimensions(paint));
      let zoom=1./max(max(length(dpdx(texel)),length(dpdy(texel))),1e-4);
      let edge=smoothstep(.06,.24,fwidth(tex.r)*zoom);
      let coverage=saturate((tex.r-.5)*mix(1.,clamp(zoom,1.,6.),edge)+.5);
      alpha=select(coverage,1.-coverage,has(${NEGATIVE}u));
    }
  }
  if (has(${CHALK}u)) {
    let slab=fract(vec2f((p.x-26.344)*11./7.01,(p.z-7.)*1.6));
    if (max(abs(slab.x-.5),abs(slab.y-.5))>.495) { discard; }
    let powder=textureSample(grain,repeatTap,p.xz*16.).g;
    if (alpha+powder*.46<.689) { discard; }
  }
  if (alpha<recipe.w) { discard; }
}`;

const excluded = [
  'GLOW',
  'CITY',
  'LEDGE',
  'CROWN',
  'TENEMENT',
  'CURTAINWALL',
  'FARLAND',
  'VITRINE',
  'FRONTAGE',
  'WIRED',
  'GLAZE',
  'AUTO',
  'ENGINEOIL',
  'GEAROIL',
  'SCAR',
  'POWDER',
  'WARMPOOL',
  'LIGHTGAP',
  'TRAIN',
];

export async function createNativeSun(device, world, textures, checkpoint) {
  const resources = [];
  function texture(label, size, format, usage) {
    const t = device.createTexture({ label, size, format, usage });
    resources.push(t);
    return t;
  }
  function buffer(label, size, usage) {
    const b = device.createBuffer({ label, size, usage: usage | GPUBufferUsage.COPY_DST });
    resources.push(b);
    return b;
  }
  if (checkpoint) await checkpoint('Shadow casters');
  const values = new Float32Array(20);
  const { VERTEX: V, FRAGMENT: F } = GPUShaderStage;
  const layout = device.createBindGroupLayout({
    entries: [
      { binding: 0, visibility: V, buffer: { hasDynamicOffset: true, minBindingSize: values.byteLength } },
      { binding: 1, visibility: V, buffer: { type: 'read-only-storage' } },
      { binding: 2, visibility: V | F, buffer: {} },
    ],
  });
  const module = device.createShaderModule({ label: 'Shadow casters', code: casterShader });
  const pipeline = await device.createRenderPipelineAsync({
    label: 'Shadow casters',
    layout: device.createPipelineLayout({ bindGroupLayouts: [layout, textures.layout, textures.layout] }),
    vertex: {
      module,
      entryPoint: 'vertex',
      buffers: [
        {
          arrayStride: 32,
          attributes: [
            { shaderLocation: 0, offset: 0, format: 'float32x3' },
            { shaderLocation: 1, offset: 12, format: 'float32x3' },
            { shaderLocation: 2, offset: 24, format: 'float32x2' },
          ],
        },
      ],
    },
    fragment: { module, entryPoint: 'fragment', targets: [] },
    primitive: { frontFace: 'cw' },
    depthStencil,
  });
  if (checkpoint) await checkpoint('Moving shadows');
  const actorPipeline = await movingPipeline(device);
  if (checkpoint) await checkpoint('Shadow maps');
  // Render each sun tile directly into its own depth16unorm array layer.
  // Only the inactive layer is written while baking, so readers never see
  // an incomplete tile and no staging buffer or range reduction is needed.
  const atlas = texture(
    'Sunlight',
    [sunWidth, sunHeight, 2],
    'depth16unorm',
    GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
  );
  const targets = [0, 1].map((layer) =>
    atlas.createView({ dimension: '2d', baseArrayLayer: layer, arrayLayerCount: 1 }),
  );
  const atlasView = atlas.createView({ dimension: '2d-array' });
  // The one-time lamp bake visits hundreds of cameras. One small ring of
  // aligned light records lets each batch share a pass and the same caster
  // recipes. A sun list subsequently uses only the first record.
  const batchSize = 64;
  const alignment = device.limits.minUniformBufferOffsetAlignment ?? 256;
  const stride = Math.ceil(values.byteLength / alignment) * alignment;
  const light = buffer('Shadow cameras', batchSize * stride, GPUBufferUsage.UNIFORM);
  const groups = new Map();
  function recipe(flags, rows, tiling, alpha) {
    const key = flags + '/' + rows + '/' + tiling + '/' + alpha;
    let group = groups.get(key);
    if (!group) {
      const settings = buffer('Caster recipe', 16, GPUBufferUsage.UNIFORM);
      device.queue.writeBuffer(settings, 0, new Float32Array([flags, rows, tiling, alpha]));
      group = device.createBindGroup({
        layout,
        entries: [
          { binding: 0, resource: { buffer: light, size: values.byteLength } },
          { binding: 1, resource: { buffer: world.instances } },
          { binding: 2, resource: { buffer: settings } },
        ],
      });
      groups.set(key, group);
    }
    return group;
  }
  const vp = new Matrix4(),
    volume = new Frustum();
  let frame = 0,
    pending = -1;
  const sunBundles = createSunBundles(device, world, pipeline);
  function casterPass(pass, skipDecals = false, cached) {
    const white = textures.get(null, frame);
    if (!cached) {
      pass.setPipeline(pipeline);
      pass.setVertexBuffer(0, world.vertices);
      pass.setIndexBuffer(world.indices, world.indexFormat ?? 'uint32');
      pass.setBindGroup(2, white);
    }
    const offset = new Uint32Array(1);
    let lastRecipe,
      lastPaint,
      grain;
    function select(index) {
      offset[0] = index * stride;
      lastRecipe = undefined;
    }
    function draw(mesh) {
      const m = mesh.material;
      if (!m?.visible || !m.depthWrite || !m.colorWrite || (!mesh.count && mesh.isInstancedMesh)) return;
      const d = m.defines ?? {},
        u = m.uniforms;
      if (u?.portrait || excluded.some((key) => d[key])) return;
      if (mesh.frustumCulled && !volume.intersectsObject(mesh)) return;
      // allDetail restores the complete caster batch before baking. Visit
      // physical slots directly, independent of the eye's sorted prefix.
      // Negative stamps cannot hide an update from the next camera frame.
      const {
        row,
        draw: { shape },
      } = world.enter(mesh, frame);
      const range = mesh.geometry.drawRange;
      const n = Math.min(range.count, shape.nIndices - range.start);
      if (n < 3) return;
      const count = mesh.isInstancedMesh ? mesh.count : 1;
      if (count > row.capacity) throw Error('Shadow caster exceeds scene slots');
      let flags = d.LEAF ? LEAF : d.SPRIG ? SPRIG : d.LINEN ? LINEN : d.SCATTER ? SCATTER : d.PILE ? PILE : 0;
      if (d.SLAB) flags |= SLAB;
      if (d.GROUND || d.STRIPING) flags |= ROAD;
      if (d.CHALK) {
        flags |= CHALK;
        if (!grain) {
          grain = textures.get(u.grain.value, frame);
          if (!cached) pass.setBindGroup(2, grain);
        }
      }
      const front = d.SIGN || d.NEON || d.RELAY || d.SILVERPRINT || d.EDITION;
      if (front || m.side !== DoubleSide) {
        const flip = mesh.matrixWorld.determinant() < 0;
        flags |= (m.side === BackSide) !== flip ? BACK : FRONT;
      }
      const ink = u?.ink?.value;
      const image = u?.diffuseTex?.value ?? m.map;
      const masked = ink && (ink[0].w < 0.5 || ink[1].w < 0.5);
      // Flat lettering on an interior surface shares the backing's shadow.
      // Keep this independent of whether the eye has painted the sheet yet.
      if (masked && (skipDecals || image?.userData?.interiorDecal)) return;
      // Opaque diffuse maps, opaque inks, timber and test strips always produce alpha 1.
      const sample =
        image &&
        image.name !== 'white' &&
        (!image.userData?.opaque || d.CHALK) &&
        !d.TIMBER &&
        !d.TESTSTRIP &&
        (ink ? masked : !!u?.diffuseTex || m.alphaTest > 0);
      if (sample) {
        flags |= MAP;
        if (ink) flags |= INK | (ink[0].w >= 0.5 ? NEGATIVE : 0);
        if (d.EDITION) flags |= EDITION;
        if (d.SILVERPRINT) flags |= SILVER;
      }
      const group = recipe(
        flags,
        d.EDITION ? u.editionRows.value : 0,
        sample ? (u?.tiling?.value ?? 0) : 0,
        ink ? 0.018 : m.alphaTest || 0.47,
      );
      const paint = sample ? textures.get(image, frame) : white;
      if (cached) {
        cached.draw(group, paint, grain ?? white, n, count, shape.indexBase + range.start, shape.vertexBase, row.instanceBase);
        return n * count;
      }
      if (lastRecipe !== group) pass.setBindGroup(0, (lastRecipe = group), offset);
      if (lastPaint !== paint) pass.setBindGroup(1, (lastPaint = paint));
      pass.drawIndexed(n, count, shape.indexBase + range.start, shape.vertexBase, row.instanceBase);
      return n * count;
    }
    return { draw, select };
  }

  // Project every tile directly into its final D16 atlas. One viewport is
  // active per camera, in the same bottom-row-first order the receiver
  // samples. The shader's Y flip and depth conversion are shared with sun.
  async function bakeViews(view, views, time, skipDecals = false, checkpoint) {
    --frame;
    const cameras = new Float32Array(batchSize * stride / 4);
    // A window can see thousands of casters, while a lamp may see just a
    // handful. Guarded startup also splits *within* a camera. Continue its
    // viewport with load, the same frame stamp and the original draw order.
    // Stop at a mesh boundary, so a single instanced draw can exceed the
    // triangle target. Count rejected meshes as well to bound CPU work.
    const cameraLimit = checkpoint ? 16 : batchSize;
    let camera = 0, cursor = 0;
    while (camera < views.length) {
      const encoder = device.createCommandEncoder({ label: 'Static light maps' });
      const pass = depthPass(encoder, view, camera === 0 && cursor === 0);
      const { draw, select } = casterPass(pass, skipDecals);
      let count = 0, candidates = 0, indices = 0, full = false;
      while (camera < views.length && count < cameraLimit && !full) {
        const { viewport, vp, eye, meshes } = views[camera];
        const index = count * stride / 4;
        vp.toArray(cameras, index);
        eye.toArray(cameras, index + 16);
        cameras[index + 19] = time;
        volume.setFromProjectionMatrix(vp);
        pass.setViewport(...viewport, 0, 1);
        pass.setScissorRect(...viewport);
        select(count++);
        while (cursor < meshes.length) {
          const n = draw(meshes[cursor++]);
          if (checkpoint) {
            indices += n ?? 0;
            full = ++candidates >= 4096 || indices >= 3 * 2_000_000;
            if (full) break;
          }
        }
        if (cursor === meshes.length) {
          cursor = 0;
          camera++;
        }
      }
      pass.end();
      device.queue.writeBuffer(light, 0, cameras, 0, count * stride / 4);
      world.flush();
      if (checkpoint) await textures.flushStartup(checkpoint);
      else textures.flush();
      device.queue.submit([encoder.finish()]);
      if (checkpoint) {
        const name = skipDecals ? 'Lamp shadows' : 'Window shadows';
        await checkpoint(`${name} ${camera + (cursor ? 1 : 0)}/${views.length}`, true);
      }
    }
  }
  function recordBake(list, camera, tile, first, last, time, sectionCasters, incremental = false) {
    // A seek can abandon any partially rendered tile. Clear scratch depth
    // on a new first list. Publish only a complete tile, in queue order.
    if (first) pending = tile;
    if ((tile !== 0 && tile !== 1) || pending !== tile) throw Error('Incomplete sun bake');
    --frame;
    list.updateMatrixWorld();
    if (camera.parent === null) camera.updateMatrixWorld();
    vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).toArray(values);
    volume.setFromProjectionMatrix(vp);
    camera.position.toArray(values, 16);
    values[19] = time;
    device.queue.writeBuffer(light, 0, values);
    const encoder = device.createCommandEncoder({ label: 'Sun bake' });
    const pass = depthPass(encoder, targets[tile], first);
    const cached = incremental ? sunBundles(list) : null;
    const { draw } = casterPass(pass, false, cached);
    function visit(o) {
      if (!o.visible && !sectionCasters?.has(o)) return;
      if (o.isMesh && o.layers.test(camera.layers)) draw(o);
      for (const child of o.children) visit(child);
    }
    for (let i = 0; i < list.children.length; i++) {
      if (cached && i && i % 64 === 0) cached.endPage();
      visit(list.children[i]);
    }
    const draws = cached?.finish(pass);
    pass.end();
    if (last) pending = -1;
    return { draws, uploaded: world.flush(), commands: encoder.finish() };
  }
  function bake(...args) {
    const { draws, uploaded, commands } = recordBake(...args);
    const mipPasses = textures.flush();
    device.queue.submit([commands]);
    return { draws, uploaded, mipPasses };
  }
  async function bakeStartup(...args) {
    const { uploaded, commands } = recordBake(...args);
    const mipPasses = await textures.flushStartup(checkpoint);
    device.queue.submit([commands]);
    return { uploaded, mipPasses };
  }
  function destroy() {
    for (const resource of resources) resource.destroy();
  }
  return { view: atlasView, bake, bakeStartup, bakeViews, ...movingShadows(device, buffer, texture, actorPipeline), destroy };
}
