import { msaaEye, pairedEye, pairLayoutWGSL } from './paired.js';
import { createInstrument } from './instruments.js';
import { Matrix4, Vector3 } from 'three';
import { hourFilm } from '../weather.js';
import { lens } from '../lens.js';

// Keep the original film and lens passes in their bottom-left coordinate
// system, including the pixel grid, depth tangents and noise pattern. Flip
// only when addressing native WebGPU images. The sun atlas is already in
// GL row order (native-sun.js), so its integer reads need no flip.
const shader = `
struct Settings {
  toLight: array<mat4x4f,2>,
  planes: vec2f, extent: vec2f,
  pixel: vec2f, lightSize: vec2f,
  source: vec3f, blend: f32,
  edges: vec2f, shafts: f32, cellSize: f32,
  aperture: vec3f, ease: f32,
  subject: vec4f,
  displayPixel: vec2f,
}
@group(0) @binding(0) var<uniform> s: Settings;
@group(0) @binding(1) var image: texture_2d<f32>;
@group(0) @binding(2) var depth: ${msaaEye ? 'texture_depth_multisampled_2d' : 'texture_depth_2d'};
@group(0) @binding(3) var tap: sampler;
@group(0) @binding(4) var sunDepth: texture_depth_2d_array;
@group(0) @binding(5) var light: texture_2d<f32>;
@group(0) @binding(6) var focus: texture_2d<f32>;
@group(0) @binding(7) var defocused: texture_2d<f32>;

@vertex fn vs(@builtin(vertex_index) i:u32) -> @builtin(position) vec4f {
  return vec4f(select(-1.,3.,i==1u), select(-1.,3.,i==2u), 0., 1.);
}
fn flip(uv:vec2f) -> vec2f { return vec2f(uv.x, 1.-uv.y); }
fn color(uv:vec2f) -> vec3f { return textureSampleLevel(image,tap,flip(uv),0.).rgb; }
fn noise(p:vec2f) -> f32 { return fract(52.982*fract(dot(p,vec2f(.06711,.00583715)))); }
fn rotate(axis:vec2f) -> vec2f { return mat2x2f(-.737,.675,-.675,-.737)*axis; }

${pairedEye ? pairLayoutWGSL : ''}
fn eyeSize() -> vec2u {
  return ${pairedEye ? 'pairSize(textureDimensions(depth))' : 'textureDimensions(depth)'};
}
fn depthAt(i:vec2i) -> f32 {
  // WebGL resolves depth at (.75,.25) in top-down pixels. Read the
  // first fractional viewport or its nearest four-sample equivalent.
  let p = vec2i(i.x,i32(eyeSize().y)-1-i.y);
  let d = ${pairedEye ? 'textureLoad(depth,p+vec2i(2),0)' : msaaEye ? 'textureLoad(depth,p,1)' : 'textureLoad(depth,p,0)'};
  return s.planes.x*s.planes.y/(d*(s.planes.y-s.planes.x)+s.planes.x);
}
fn anchor(uv:vec2f) -> vec2i {
  let size = vec2i(eyeSize());
  return clamp(vec2i(uv*vec2f(size)),vec2i(0),size-1);
}
fn texelAt(at:vec2i) -> vec3f {
  let size = vec2i(eyeSize());
  let i = clamp(at,vec2i(0),size-1);
  // Reconstruct at the centre of the texel actually read. The reduced
  // lighting grid would otherwise cause self-shadowing on grazing planes.
  let centre = (vec2f(i)+.5)/vec2f(size);
  return vec3f((centre-.5)*s.extent,-1.)*depthAt(i);
}
fn tangent(c:vec2i, axis:vec2i, p:vec3f) -> vec3f {
  let a = texelAt(c+axis)-p;
  let b = p-texelAt(c-axis);
  if (dot(a,a)<1e-24) { return b; }
  if (dot(b,b)<1e-24) { return a; }
  return select(b,a,abs(a.z)<abs(b.z));
}
fn turnAlong(c:vec2i, axis:vec2i, p:vec3f, reach:f32) -> f32 {
  let a = texelAt(c+axis)-p;
  let b = p-texelAt(c-axis);
  let da = dot(a,a);
  let db = dot(b,b);
  let longer = max(da,db);
  let shorter = min(da,db);
  if (shorter<1e-24 || longer>16.*shorter || longer>reach) { return 0.; }
  let turn = length(cross(a,b))*inverseSqrt(da*db);
  return sign(dot(a-b,p))*smoothstep(.5,.9,turn);
}

// Match photography.js's PlaneGeometry and its interpolated UVs. At
// 55% resolution some light pixels sit on a full-resolution texel
// boundary. Even a one-ulp difference can select a different normal.
struct LightVertex {
  @builtin(position) clip:vec4f,
  @location(0) uv:vec2f,
}
@vertex fn lightVertex(@builtin(vertex_index) i:u32) -> LightVertex {
  let uv = vec2f(select(0.,1.,i==2u || i>=4u),select(0.,1.,i==0u || i==2u || i==5u));
  return LightVertex(vec4f(uv*2.-1.,0.,1.),uv);
}
@fragment fn lighting(@builtin(position) coord:vec4f, @location(0) uv:vec2f) -> @location(0) vec4f {
  let frag = vec2f(coord.x,s.lightSize.y-coord.y);
  let c = anchor(uv);
  let p = texelAt(c);
  let jitter = noise(frag);
  var occ = 0.;
  if (-p.z<26.) {
    let normal = cross(tangent(c,vec2i(1,0),p),tangent(c,vec2i(0,1),p));
    let n = normal*inverseSqrt(max(dot(normal,normal),1e-36));
    let radius = clamp(-p.z*.116,.0008,.69);
    let stepUV = radius/(-p.z*s.extent);
    let a = jitter*6.2831853;
    var disk = vec2f(cos(a),sin(a));
    for (var i=0; i<10; i++) {
      let r = (f32(i)+1.)/10.;
      disk = rotate(disk);
      let at = uv+disk*stepUV*(.023+r*r);
      if (any(at<vec2f(0.)) || any(at>vec2f(1.))) { continue; }
      let diff = texelAt(anchor(at))-p;
      let d = length(diff)+.00001;
      occ += max(0.,dot(n,diff)/d-.067)*(1.-smoothstep(0.,radius,d));
    }
    occ = min(.68,occ*1.5*(.211+.065*(1.-smoothstep(2.4,4.8,-p.z))))*(1.-smoothstep(14.,26.,-p.z));
  }
  var scatter = 0.;
  let ray = normalize(p);
  let toward = max(0.,dot(s.source,ray));
  if (toward>.39 && s.shafts>0.) {
    let limit = min(length(p),23.);
    let tile = vec2i(textureDimensions(sunDepth));
    for (var i=0; i<2; i++) {
      let weight = select(1.-s.blend,s.blend,i==1);
      if (weight==0.) { continue; }
      let start = s.toLight[i][3].xyz*.5+.5;
      let delta = (s.toLight[i]*vec4f(ray*limit/12.,0.)).xyz*.5;
      var point = start+delta*jitter;
      for (var j=0; j<12; j++) {
        if (all(abs(point.xy-.5)<vec2f(.496))) {
          let cell = vec2i(point.xy*vec2f(tile));
          let z = textureLoad(sunDepth,cell,i,0);
          scatter += weight*step(point.z,z);
        }
        point += delta;
      }
    }
    scatter *= limit*.0009067*(.22*pow(toward,4.)+.78*pow(toward,16.));
  }
  let bloom = smoothstep(.715,1.,dot(color(uv),vec3f(.32,.56,.12)));
  return vec4f(occ,scatter,bloom,1.);
}

// The close-focus history is a pair of 1x1 RGBA8 targets with the same
// two-channel logarithmic distance as the WebGL camera.
fn lastFocus() -> f32 { return dot(textureLoad(focus,vec2i(0),0).rg,vec2f(1.,1./255.)); }
fn zAt(uv:vec2f) -> f32 { return depthAt(anchor(uv)); }
@fragment fn measure() -> @location(0) vec4f {
  let dx = vec2f(.007*s.extent.y/s.extent.x,0.);
  let dy = vec2f(0.,.007);
  let p = vec2f(.5);
  var z = array<f32,5>(zAt(p-dx),zAt(p+dx),zAt(p),zAt(p-dy),zAt(p+dy));
  for (var i=0; i<3; i++) {
    for (var j=i+1; j<5; j++) {
      let a = z[i];
      z[i] = min(a,z[j]);
      z[j] = max(a,z[j]);
    }
  }
  var centre = z[2];
  if (s.subject.w>0.) {
    let d = zAt(s.subject.xy);
    if (abs(d-s.subject.z)<s.subject.w*.246 && centre>s.subject.z-s.subject.w*.34) { centre=d; }
  }
  let wanted = clamp((log2(max(.0006,centre))+11.)/20.,0.,.999);
  let f = mix(lastFocus(),wanted,s.ease);
  let lo = fract(f*255.);
  return vec4f(f-lo/255.,lo,0.,1.);
}
fn coc(z:f32) -> f32 {
  let centre = exp2(lastFocus()*20.-11.);
  let diff = 1.-centre/z;
  let gate = 1.-.59*smoothstep(2.8,27.,centre/s.aperture.y);
  return s.aperture.x*gate*clamp(diff/(1.+.57*max(0.,-diff)),-1.34,1.);
}
@fragment fn gather(@builtin(position) coord:vec4f) -> @location(0) vec4f {
  let size = ceil(vec2f(textureDimensions(image))*.5);
  let frag = vec2f(coord.x,size.y-coord.y);
  let uv = frag/size;
  let z = zAt(uv);
  let signedRadius = coc(z);
  let r = abs(signedRadius);
  let orig = color(uv);
  if (r<.36) { return vec4f(orig,0.); }
  let a = noise(frag)*6.283185;
  var axis = vec2f(cos(a),sin(a));
  var sum = orig*orig;
  var total = 1.;
  let offset = noise(frag.yx+vec2f(383.16,73.3));
  for (var i=0; i<20; i++) {
    axis = mat2x2f(-.737369,.67549,-.67549,-.737369)*axis;
    let radius = r*sqrt((f32(i)+.024+.952*fract(offset+.447*f32(i)))/20.);
    let at = uv+axis*s.pixel*radius;
    let nearer = smoothstep(0.,.22,(z-zAt(at))/max(z,.0001));
    let allowed = select(1.,1.-.986*nearer,signedRadius>0.);
    let tone = color(at);
    let bright = dot(tone,vec3f(.26,.61,.13));
    let weight = allowed*(1.+2.82*smoothstep(.68,.994,bright));
    sum += tone*tone*weight;
    total += weight;
  }
  return vec4f(sqrt(sum/total),min(1.,r*.13));
}
fn blur(uv:vec2f) -> vec4f { return textureSampleLevel(defocused,tap,flip(uv),0.); }
@fragment fn settle(@builtin(position) coord:vec4f) -> @location(0) vec4f {
  let uv = flip(coord.xy/vec2f(textureDimensions(defocused)));
  let reach = s.pixel*2.*saturate(blur(uv).a*2.);
  var sum = vec4f(0.);
  var total = 0.;
  for (var y=-1; y<=1; y++) {
    for (var x=-1; x<=1; x++) {
      let value = blur(uv+vec2f(f32(x),f32(y))*reach);
      let weight = .002+value.a;
      sum += value*weight;
      total += weight;
    }
  }
  return sum/total;
}

@fragment fn blurH(@builtin(position) coord:vec4f) -> @location(0) vec4f {
  let step = vec2f(1./s.lightSize.x,0.);
  let uv = coord.xy/s.lightSize;
  let c = textureSampleLevel(light,tap,uv,0.).rgb;
  let tight = c*.42+(textureSampleLevel(light,tap,uv-step*1.2,0.).rgb+textureSampleLevel(light,tap,uv+step*1.2,0.).rgb)*.29;
  let halo = c.b*.24
    +(textureSampleLevel(light,tap,uv-step*2.4,0.).b+textureSampleLevel(light,tap,uv+step*2.4,0.).b)*.23
    +(textureSampleLevel(light,tap,uv-step*5.6,0.).b+textureSampleLevel(light,tap,uv+step*5.6,0.).b)*.15;
  return vec4f(tight,halo);
}
@fragment fn blurV(@builtin(position) coord:vec4f) -> @location(0) vec4f {
  let step = vec2f(0.,1./s.lightSize.y);
  let uv = coord.xy/s.lightSize;
  let c = textureSampleLevel(light,tap,uv,0.);
  let tight = c.rgb*.42+(textureSampleLevel(light,tap,uv-step*1.2,0.).rgb+textureSampleLevel(light,tap,uv+step*1.2,0.).rgb)*.29;
  let halo = c.a*.24
    +(textureSampleLevel(light,tap,uv-step*2.4,0.).a+textureSampleLevel(light,tap,uv+step*2.4,0.).a)*.23
    +(textureSampleLevel(light,tap,uv-step*5.6,0.).a+textureSampleLevel(light,tap,uv+step*5.6,0.).a)*.15;
  return vec4f(tight,halo);
}
${!msaaEye && !pairedEye ? `
fn luma(c:vec3f) -> f32 { return dot(c,vec3f(.299,.587,.114)); }
fn fxaa(uv:vec2f) -> vec3f {
  let px = s.pixel;
  let cM = color(uv);
  let lM = luma(cM);
  let lN = luma(color(uv+vec2f(0.,px.y)));
  let lS = luma(color(uv-vec2f(0.,px.y)));
  let east = color(uv+vec2f(px.x,0.));
  let west = color(uv-vec2f(px.x,0.));
  let lE = luma(east);
  let lW = luma(west);
  // The three horizontal linear samples share the same fractional phase.
  // Their second difference gives the Catmull-Rom correction without
  // more texture reads. Limit overshoot and fade it on FXAA edges.
  var detail = vec3f(0.);
  if (s.displayPixel.x != px.x) {
    let f = fract(uv.x*f32(textureDimensions(image).x)-.5);
    detail = clamp((2.*cM-east-west)*(.5*f*(1.-f)),vec3f(-.04),vec3f(.04));
  }
  let lMin = min(lM,min(min(lN,lS),min(lE,lW)));
  let lMax = max(lM,max(max(lN,lS),max(lE,lW)));
  let lRange = lMax-lMin;
  if (lRange<max(.0312,lMax*.125)) { return cM+detail; }
  let lNW = luma(color(uv+vec2f(-px.x,px.y)));
  let lNE = luma(color(uv+vec2f(px.x,px.y)));
  let lSW = luma(color(uv+vec2f(-px.x,-px.y)));
  let lSE = luma(color(uv+vec2f(px.x,-px.y)));
  let lNS = lN+lS;
  let lEW = lE+lW;
  // Compare curvature across each edge, then search along the edge.
  let acrossX = abs(lNW+lNE-2.*lN)+2.*abs(lEW-2.*lM)+abs(lSW+lSE-2.*lS);
  let acrossY = abs(lNW+lSW-2.*lW)+2.*abs(lNS-2.*lM)+abs(lNE+lSE-2.*lE);
  let horiz = acrossY>=acrossX;
  let l1 = select(lW,lS,horiz);
  let l2 = select(lE,lN,horiz);
  let g1 = abs(l1-lM);
  let g2 = abs(l2-lM);
  let steep1 = g1>=g2;
  let stepLen = select(select(px.x,px.y,horiz),-select(px.x,px.y,horiz),steep1);
  let grad = .25*max(g1,g2);
  let lLocal = .5*(select(l2,l1,steep1)+lM);
  var cur = uv;
  if (horiz) { cur.y += stepLen*.5; } else { cur.x += stepLen*.5; }
  let off = select(vec2f(0.,px.y),vec2f(px.x,0.),horiz);
  var uv1 = cur-off;
  var uv2 = cur+off;
  var e1 = luma(color(uv1))-lLocal;
  var e2 = luma(color(uv2))-lLocal;
  var d1 = abs(e1)>=grad;
  var d2 = abs(e2)>=grad;
  let steps = array<f32,4>(1.5,2.,2.,4.);
  for (var i=0; i<4; i++) {
    if (d1 && d2) { break; }
    if (!d1) { uv1 -= off*steps[i]; e1 = luma(color(uv1))-lLocal; d1 = abs(e1)>=grad; }
    if (!d2) { uv2 += off*steps[i]; e2 = luma(color(uv2))-lLocal; d2 = abs(e2)>=grad; }
  }
  let dist1 = select(uv.y-uv1.y,uv.x-uv1.x,horiz);
  let dist2 = select(uv2.y-uv.y,uv2.x-uv.x,horiz);
  let closer1 = dist1<dist2;
  let distMin = min(dist1,dist2);
  let span = max(dist1+dist2,1e-6);
  let goodSpan = (select(e2,e1,closer1)<0.)!=(lM<lLocal);
  let edgeBlend = select(0.,.5-distMin/span,goodSpan);
  let avg = (2.*(lNS+lEW)+lNW+lNE+lSW+lSE)/12.;
  let sub = saturate(abs(avg-lM)/lRange);
  let subBlend = smoothstep(0.,1.,sub);
  let finalOff = max(edgeBlend,subBlend*subBlend*.55);
  var sampleUV = uv;
  if (horiz) { sampleUV.y += finalOff*stepLen; } else { sampleUV.x += finalOff*stepLen; }
  let result = color(sampleUV);
  if (s.displayPixel.x == px.x) { return result; }
  return result+detail*max(0.,1.-2.*finalOff);
}
` : ''}
fn masksAt(uv:vec2f) -> vec4f { return textureSampleLevel(light,tap,flip(uv),0.); }
@fragment fn develop(@builtin(position) coord:vec4f) -> @location(0) vec4f {
  let size = vec2f(textureDimensions(image));
  let frag = vec2f(coord.x,size.y-coord.y);
  let cell = floor(frag/s.cellSize);
  let here = select(frag,(cell+.5)*s.cellSize,s.cellSize>1.);
  let uv = here*s.displayPixel;
  var base = ${!msaaEye && !pairedEye ? 'select(fxaa(uv),color(uv),s.cellSize>1.)' : 'color(uv)'};
  if (s.cellSize>2.) {
    let q = s.pixel*(s.cellSize*.25);
    base = .25*(color(uv-q)+color(uv+q)+color(uv+vec2f(q.x,-q.y))+color(uv+vec2f(-q.x,q.y)));
  }
  var lensBlur = 0.;
  if (s.aperture.x>0.) {
    lensBlur = smoothstep(.38,1.9,abs(coc(zAt(uv)))/max(.64,s.aperture.z));
    base = mix(base,blur(uv).rgb,lensBlur);
  }
  let masks = masksAt(uv);
  var col = base*(1.-masks.r*vec3f(.88,.95,.989));
  let c = select(vec2i(here),anchor(uv),s.displayPixel.x != s.pixel.x);
  let p = texelAt(c);
  if (-p.z<22. && lensBlur<.98) {
    let span = -p.z*s.extent.y*s.pixel.y*4.5;
    let reach = span*span;
    var edge = clamp(turnAlong(c,vec2i(1,0),p,reach)+turnAlong(c,vec2i(0,1),p,reach),-1.,1.);
    edge *= (1.-smoothstep(9.,22.,-p.z))*(1.-lensBlur);
    col *= 1.+s.edges.x*max(edge,0.)+s.edges.y*min(edge,0.);
  }
  col += vec3f(1.,.695,.377)*(masks.g*s.shafts+.067*masks.b+masks.a*.1)*(1.-.49*col);
  col = saturate(col);
  col = mix(col,col*col*(3.-2.*col),vec3f(.25,.24,.2));
  col += vec3f(.006,.017,.031)*(1.-col)*(1.-col);
  if (s.cellSize>1.) {
    let b = cell%vec2f(2.);
    let dither = (2.*abs(b.x-b.y)+b.y-1.5)*.165;
    let tone = floor(sqrt(saturate(col))*24.+.5+dither)/24.;
    col = tone*tone;
  } else {
    col += .011*(noise(frag)-.5);
  }
  return vec4f(col,1.);
}`;

export async function createPost(device, outputFormat, sampler, sunView, textures, checkpoint) {
  const module = device.createShaderModule({ label: 'Camera', code: shader });
  async function pipeline(entryPoint, format = 'rgba8unorm') {
    await checkpoint?.('Camera · ' + entryPoint);
    return device.createRenderPipelineAsync({
      label: entryPoint,
      layout: 'auto',
      vertex: { module, entryPoint: entryPoint === 'lighting' ? 'lightVertex' : 'vs' },
      fragment: { module, entryPoint, targets: [{ format }] },
    });
  }
  const lighting = await pipeline('lighting'),
    blurH = await pipeline('blurH'),
    blurV = await pipeline('blurV'),
    develop = await pipeline('develop', outputFormat);
  const measure = await pipeline('measure'),
    gather = await pipeline('gather'),
    settle = await pipeline('settle');
  const params = new Float32Array(60),
    matrix = new Matrix4(),
    centre = new Vector3();
  const uniform = {
    buffer: device.createBuffer({
      label: 'Camera settings',
      size: params.byteLength,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    }),
  };
  function target(width, height, label, format = 'rgba8unorm') {
    const texture = device.createTexture({
      label,
      size: [width, height],
      format,
      usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
    });
    return { texture, view: texture.createView() };
  }
  function bind(pipeline, bindings) {
    return device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: Object.entries(bindings).map(([i, resource]) => ({ binding: +i, resource })),
    });
  }
  function draw(encoder, pipeline, group, view) {
    const pass = encoder.beginRenderPass({
      label: pipeline.label,
      colorAttachments: [{ view, loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0] }],
    });
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, group);
    pass.draw(pipeline === lighting ? 6 : 3);
    pass.end();
  }
  const grids = new Map();
  let owner,
    instrument,
    developed,
    history,
    optics,
    index = 0,
    last = 0;
  function releaseFrame() {
    for (const { mask, maskBlur } of grids.values()) {
      mask.texture.destroy();
      maskBlur.texture.destroy();
    }
    grids.clear();
    developed?.texture.destroy();
    optics?.blur.texture.destroy();
    optics?.settled.texture.destroy();
    owner = optics = developed = null;
  }
  function prepare(view, active) {
    if (owner !== view) {
      releaseFrame();
      owner = view;
    }
    const { image, color, depth, width, height } = view;
    params[38] = Math.ceil(image.width * 0.55);
    params[39] = Math.ceil(height * 0.55);
    let grid = grids.get(color);
    if (!grid) {
      const mask = target(params[38], params[39], 'Camera light');
      const maskBlur = target(params[38], params[39], 'Camera light blur');
      const frame = { 0: uniform, 1: color, 2: depth, 3: sampler };
      grid = {
        mask, maskBlur, frame,
        ambient: bind(lighting, { ...frame, 4: sunView }),
        blurGroupH: bind(blurH, { 0: uniform, 3: sampler, 5: mask.view }),
        blurGroupV: bind(blurV, { 0: uniform, 3: sampler, 5: maskBlur.view }),
        plain: bind(develop, { ...frame, 5: mask.view, 6: color, 7: color }),
      };
      grids.set(color, grid);
    }
    // The close-focus lens always uses the original grid.
    if (active && !optics) {
      const { frame, mask } = grid;
      history ??= [target(1, 1, 'Focus A'), target(1, 1, 'Focus B')];
      const w = Math.ceil(width / 2),
        h = Math.ceil(height / 2);
      const blur = target(w, h, 'Bokeh'),
        settled = target(w, h, 'Settled bokeh');
      optics = {
        blur,
        settled,
        resolve: bind(settle, { 0: uniform, 3: sampler, 7: blur.view }),
        phases: history.map(({ view }, i) => ({
          read: bind(measure, { 0: uniform, 2: depth, 6: history[1 - i].view }),
          gather: bind(gather, { ...frame, 6: view }),
          final: bind(develop, { ...frame, 5: mask.view, 6: view, 7: settled.view }),
        })),
      };
    }
    return grid;
  }
  function aperture(camera, h) {
    // Follow lens.js, including Sal's chest as a preferred focus point
    // only when the aiming point and the actual depth support it.
    const {
      height,
      soft: [at7, at8],
      subject,
    } = lens;
    const strength =
      height > 0.34
        ? (1.93 * (0.69 - height)) / 0.35
        : height > 0.07
          ? 1.93 + ((at7 - 1.93) * (0.34 - height)) / 0.27
          : at7 + ((at8 - at7) * (0.07 - height)) / 0.062;
    const scale = Math.min(h / 760, 1.6);
    const now = performance.now() * 0.001;
    const ease = last && !lens.cut ? 1 - Math.exp(-Math.min(2, now - last) / 0.203) : 1;
    params.set([strength * scale, height, scale, ease], 48);
    params[55] = 0;
    if (subject?.visible) {
      const size = subject.scale.y;
      centre.copy(subject.position);
      centre.y += size * 0.21;
      centre.applyMatrix4(camera.matrixWorldInverse);
      const z = -centre.z;
      if (z > size * 0.164 && z < 9.7 * size + 0.307) {
        centre.applyMatrix4(camera.projectionMatrix);
        if (Math.hypot(centre.x * camera.aspect, centre.y) < 0.286)
          params.set([centre.x * 0.5 + 0.5, centre.y * 0.5 + 0.5, z, size], 52);
      }
    }
    last = now;
    lens.cut = false;
  }
  function encode(encoder, view, context, camera, common, pixelArt, number) {
    const { width, height } = view;
    const active = lens.enabled && lens.quality > 0.8 && lens.height < 0.69;
    const { mask, maskBlur, ambient, blurGroupH, blurGroupV, plain } = prepare(view, active);
    const range = 2 * Math.tan((camera.fov * Math.PI) / 360);
    for (let i = 0; i < 2; i++) {
      matrix.multiplyMatrices(common.sunMatrix.value[i], camera.matrixWorld).toArray(params, i * 16);
    }
    params.set([camera.near, camera.far, range * camera.aspect, range, 1 / view.image.width, 1 / height], 32);
    params[56] = 1 / width;
    params[57] = 1 / height;
    centre.copy(common.sun.value).transformDirection(camera.matrixWorldInverse).toArray(params, 40);
    params[43] = common.sunBlend.value;
    params.set(hourFilm.edges.value, 44);
    params[46] = hourFilm.shafts.value;
    params[47] = pixelArt ? Math.max(2, Math.round(height / 300)) : 1;
    if (active) aperture(camera, height);
    else params[48] = last = 0;
    device.queue.writeBuffer(uniform.buffer, 0, params);
    draw(encoder, lighting, ambient, mask.view);
    draw(encoder, blurH, blurGroupH, maskBlur.view);
    draw(encoder, blurV, blurGroupV, mask.view);
    let final = plain;
    if (active) {
      index ^= 1;
      const phase = optics.phases[index];
      draw(encoder, measure, phase.read, history[index].view);
      draw(encoder, gather, phase.gather, optics.blur.view);
      draw(encoder, settle, optics.resolve, optics.settled.view);
      final = phase.final;
    }
    const destination = context.getCurrentTexture().createView();
    if (!lens.instrument) {
      developed?.texture.destroy();
      developed = null;
      draw(encoder, develop, final, destination);
      return;
    }
    instrument ??= createInstrument(device, outputFormat, sampler, textures);
    if (!lens.instrument.slide) {
      developed ??= target(width, height, 'Instrument image', outputFormat);
      draw(encoder, develop, final, developed.view);
    }
    const group = instrument.prepare(lens.instrument, width, height, number, developed?.view);
    draw(encoder, instrument.pipeline, group, destination);
  }
  function destroy() {
    releaseFrame();
    instrument?.destroy();
    for (const item of history ?? []) item.texture.destroy();
    uniform.buffer.destroy();
  }
  return { encode, destroy };
}
