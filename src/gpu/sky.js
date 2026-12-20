import { cameraPipeline, screenCenterWGSL } from './sampling.js';
// The same four skies as weather.skyPaint and the city glow added by
// skyline.atmosphere. The original dome is centred on the eye. Interpolate
// the unnormalized world ray instead and keep the far-plane depth at zero.
const paint = `
struct Sky {
  rays: mat3x3f,
  sunTime: vec4f,
  moonCity: vec4f,
  weights: vec4f,
}
@group(0) @binding(0) var<uniform> sky: Sky;
@group(1) @binding(0) var grain: texture_2d<f32>;
@group(1) @binding(1) var brush: sampler;
struct Ray {
  @builtin(position) clip: vec4f,
  @location(2) @interpolate(flat) dx: f32,
  @location(0) direction: vec3f,
}
${screenCenterWGSL}
@vertex fn vertex(@builtin(vertex_index) id: u32) -> Ray {
  let xy = vec2f(f32(id & 1u) * 4. - 1., f32(id & 2u) * 2. - 1.);
  return Ray(vec4f(xy, 0., 1.), centerShift(id), sky.rays * vec3f(xy, 1.));
}
fn noise(uv: vec2f) -> f32 { return textureSample(grain, brush, uv).r; }

fn golden(d: vec3f, h: f32, a: f32, west: f32) -> vec3f {
  let peach = mix(vec3f(.91,.722,.696), vec3f(1.,.639,.334), west);
  let pale = mix(vec3f(.493,.657,.816), vec3f(.918,.794,.586), west);
  let blue = mix(vec3f(.132,.322,.552), vec3f(.311,.49,.719), west);
  var color = mix(peach,pale,smoothstep(0.,.214,h));
  color = mix(color,blue,smoothstep(.091,.726,h));
  let wind = vec2f(.000084,-.000051) * sky.sunTime.w;
  var p = 1.974*d.xz/(.419+h);
  p = mat2x2f(.838,.545,-.545,.838) * p;
  p.y *= 1.132;
  let drift = p*.096-wind;
  let rough = noise(drift*.64);
  let lay = noise(drift*.321+.243)*.6 + .4*rough;
  let uv = drift+.068*vec2f(rough,lay)-wind*.364;
  let cloud = .39*noise(uv)+.26*noise(uv*2.62)+.13*noise(uv*6.4)+.22*lay;
  let c = smoothstep(.471,.612,cloud+.092*(.54-west))*smoothstep(.027,.197,h)*(1.-.313*west);
  let edge = smoothstep(.448,.6,cloud)-smoothstep(.54,.693,cloud);
  let veil = mix(vec3f(.538,.536,.653),vec3f(1.,.722,.618),edge);
  color = mix(color,veil,c*.842);
  let high = drift*vec2f(.863,1.413)+wind*.5;
  let fine = noise(high)*.64+noise(high*2.285)*.36;
  color = mix(color,vec3f(1.,.895,.823),.39*smoothstep(.56,.738,fine)*smoothstep(.043,.245,h));
  color += vec3f(1.,.721,.363)*(.011/(.034+a*a*6.)+.089*exp(-a*4.));
  color += vec3f(1.,.8,.5)*.3*exp(-a*2.3);
  color += vec3f(1.,.74,.42)*.26*west*west*exp(-h*7.);
  color += vec3f(1.,.927,.679)*(.013/(.021+a*a*43.));
  color += vec3f(1.,.948,.71)*(1.-smoothstep(.012,.015,a));
  let q = d.xz/(max(.003,-d.y)+.017);
  let city = noise(q*.315)*.066+.044*noise(q*.036);
  let land = mix(vec3f(.291,.276,.32),vec3f(.611,.512,.433),west)+city;
  return mix(land,color,smoothstep(-.012,.027,d.y));
}

const stars = array<vec3f, 12>(
  vec3f(.31,.82,-.48), vec3f(-.42,.71,-.56), vec3f(.12,.93,.35), vec3f(-.63,.55,.55),
  vec3f(.71,.6,.36), vec3f(-.2,.62,-.76), vec3f(.52,.78,-.35), vec3f(-.78,.42,-.46),
  vec3f(.05,.74,-.67), vec3f(.37,.55,.75), vec3f(-.33,.9,.28), vec3f(.83,.41,-.38)
);
fn plain(d: vec3f, h: f32, a: f32, west: f32) -> vec3f {
  let moon = sky.moonCity.xyz;
  var blue = mix(vec3f(.46,.4,.46),vec3f(.075,.13,.29),smoothstep(0.,.5,h));
  blue += vec3f(.6,.3,.14)*west*west*exp(-h*6.)*.9;
  var night = mix(vec3f(.2,.135,.095),vec3f(.012,.016,.032),smoothstep(0.,.42,h));
  night += vec3f(.05,.03,.02)*exp(-h*14.);
  let twinkle = .75+.25*noise(vec2f(sky.sunTime.w*.013,d.x*3.));
  for (var i = 0; i < 12; i++) {
    let c = dot(d,normalize(stars[i]));
    night += vec3f(.9,.92,1.)*smoothstep(.9999986,.9999996,c)*(.5+.5*fract(f32(i)*.618))*twinkle;
  }
  let m = dot(d,moon);
  let disc = smoothstep(.999987,.999991,m);
  let side = normalize(cross(moon,vec3f(0.,1.,0.))+vec3f(0.,.001,0.));
  let lit = smoothstep(-.0012,.0016,dot(d-moon,side)+.0011);
  night += vec3f(1.,.96,.86)*1.35*disc*(.08+.92*lit);
  night += vec3f(.16,.16,.19)*exp(-acos(clamp(m,-1.,1.))*14.)*smoothstep(-.05,.1,moon.y);
  var noon = mix(vec3f(.74,.8,.87),vec3f(.3,.5,.8),smoothstep(0.,.62,h));
  noon += vec3f(1.,.93,.8)*(.012/(.03+a*a*8.)+.2*exp(-a*3.))+vec3f(1.,.98,.9)*(1.-smoothstep(.012,.015,a));
  let w = sky.weights;
  let total = max(.0001,w.y+w.z+w.w);
  let color = (blue*w.y+night*w.z+noon*w.w)/total;
  var land = mix(vec3f(.13,.12,.15),vec3f(.035,.03,.035),w.z/total);
  land = mix(land,vec3f(.4,.4,.43),w.w/total);
  return mix(land,color,smoothstep(-.012,.027,d.y));
}

@fragment fn fragment(v: Ray) -> @location(0) vec4f {
  let d = normalize(centerRay(v.direction,v.dx));
  let h = max(d.y,0.);
  let a = length(sky.sunTime.xyz-d);
  let west = saturate(.45+.62*dot(d,sky.sunTime.xyz));
  var color = vec3f(0.);
  if (sky.weights.x > 0.) { color += golden(d,h,a,west)*sky.weights.x; }
  if (sky.weights.x < 1.) { color += plain(d,h,a,west)*(1.-sky.weights.x); }
  color += vec3f(.2,.1,.045)*sky.moonCity.w*exp(-h*7.)*(.35+.65*pow(max(0.,-d.z*.8+.2),2.));
  return vec4f(color,1.);
}
`;

export function createSky(device, format, textures) {
  const module = device.createShaderModule({ label: 'City sky', code: paint });
  const layout = device.createBindGroupLayout({
    entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: {} }],
  });
  const pipeline = cameraPipeline(device, {
    label: 'City sky',
    layout: device.createPipelineLayout({ bindGroupLayouts: [layout, textures.layout] }),
    vertex: { module, entryPoint: 'vertex' },
    fragment: { module, entryPoint: 'fragment', targets: [{ format }] },
    depthStencil: { format: 'depth32float', depthCompare: 'greater-equal', depthWriteEnabled: false },
  });
  const views = new Map();
  function prepare(viewID, camera, skyMaterial, frame) {
    let view = views.get(viewID);
    if (!skyMaterial) {
      if (view) view.noise = null;
      return;
    }
    if (!view) {
      const data = new Float32Array(24);
      const buffer = device.createBuffer({
        size: data.byteLength,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
      });
      const group = device.createBindGroup({ layout, entries: [{ binding: 0, resource: { buffer } }] });
      view = { data, buffer, group };
      views.set(viewID, view);
    }
    // Mirrors reuse the same camera for several cropped views. Invert only
    // its X, Y and W projection rows. An oblique clip changes the Z row.
    const data = view.data,
      p = camera.projectionMatrix.elements,
      m = camera.matrixWorld.elements;
    for (let i = 0; i < 3; i++) {
      data[i] = m[i] / p[0];
      data[4 + i] = m[4 + i] / p[5];
      data[8 + i] = (m[i] * p[8]) / p[0] + (m[4 + i] * p[9]) / p[5] - m[8 + i];
    }
    const u = skyMaterial.uniforms;
    u.sun.value.toArray(data, 12);
    data[15] = u.time.value;
    u.moon.value.toArray(data, 16);
    data[19] = u.cityNight.value;
    data.set(u.skyMix.value, 20);
    device.queue.writeBuffer(view.buffer, 0, data);
    view.noise = textures.get(u.noiseTex.value, frame);
  }
  function draw(pass, viewID, firstVertex = 0) {
    const view = views.get(viewID);
    if (!view?.noise) return;
    pass.setPipeline(pipeline(viewID));
    pass.setBindGroup(0, view.group);
    pass.setBindGroup(1, view.noise);
    pass.draw(3, 1, firstVertex);
  }
  function destroy() {
    for (const view of views.values()) view.buffer.destroy();
    views.clear();
  }
  return { prepare, draw, destroy };
}
