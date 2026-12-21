// Optical instruments operate on the developed image, after camera blur,
// lighting, grain and pixel art. A held slide replaces that image entirely.
export const instrumentWGSL = `
struct Instrument {
  size: vec2f, tanV: f32, span: f32,
  reach: f32, opening: f32, back: f32, kind: f32,
  turn: f32, mirrors: f32, wide: f32, useInk: f32,
  rim: vec3f,
  paper: vec4f, ink: vec4f,
}
@group(0) @binding(0) var<uniform> s: Instrument;
@group(0) @binding(1) var image: texture_2d<f32>;
@group(0) @binding(2) var tap: sampler;
@vertex fn vs(@builtin(vertex_index) i:u32) -> @builtin(position) vec4f {
  return vec4f(select(-1.,3.,i==1u), select(-1.,3.,i==2u), 0., 1.);
}
fn landed(dir:vec2f, r:f32, aspect:f32) -> vec2f {
  return dir*(tan(min(r,1.)*s.span)/s.tanV)*vec2f(1./aspect,1.)*.5+.5;
}
fn frame(uv:vec2f) -> vec3f {
  return textureSampleLevel(image,tap,vec2f(uv.x,1.-uv.y),0.).rgb;
}
fn seen(uv:vec2f) -> vec3f {
  let c=frame(uv);
  if (s.back<.5) { return c; }
  // From the wrong end the entire room falls on just a few pixels.
  let px=5./s.size;
  return (c+frame(uv+px*vec2f(1.,.4))+frame(uv+px*vec2f(-.4,1.))
    +frame(uv+px*vec2f(-1.,-.4))+frame(uv+px*vec2f(.4,-1.))
    +frame(uv+px*vec2f(2.,-1.4))+frame(uv+px*vec2f(1.4,2.))
    +frame(uv+px*vec2f(-2.,1.4))+frame(uv+px*vec2f(-1.4,-2.)))/9.;
}
@fragment fn instrument(@builtin(position) coord:vec4f) -> @location(0) vec4f {
  let v=vec2f(coord.x,s.size.y-coord.y)/s.size;
  let aspect=s.size.x/s.size.y;
  let p=(v*2.-1.)*vec2f(aspect,1.);
  let radius=s.reach*min(1.,aspect)*(.55+.45*s.opening);
  let d=length(p);
  let r=d/radius;
  let dir=p/max(d,1e-5);
  var col=vec3f(0.);
  if (s.kind==4.) {
    // Mirror. The crop is already part of the camera projection.
    if (r<1.) { col=frame(v)*(1.-smoothstep(.965,1.,r)); }
  } else if (s.kind==3.) {
    // Uploaded slides already have their origin at the bottom left.
    if (r<1.) {
      let uv=p/radius*vec2f(1./s.wide,1.)*.5+.5;
      let lod=log2(max(1.,f32(textureDimensions(image).y)/(radius*s.size.y)));
      let t=textureSampleLevel(image,tap,uv,lod);
      let c=select(t.rgb,mix(s.paper.rgb,s.ink.rgb,t.r),s.useInk>.5);
      if (all(abs(uv-.5)<=vec2f(.5))) {
        col=c*mix(1.,.5,r*r*r)*(1.-smoothstep(.93,1.,r));
      }
    }
  } else if (s.kind==2.) {
    let k=p/radius*.62;
    let t=saturate((.3-k.y)/1.08);
    let hole=min(length(k-vec2f(0.,.3))-.34,max(abs(k.x)-mix(.13,.27,t),max(k.y-.3,-.78-k.y)));
    let mask=1.-smoothstep(-.035,.01,hole);
    if (mask>0.) { col=seen(landed(dir,r,aspect))*mask*mix(1.,.7,r*r); }
  } else if (s.kind==1.) {
    // Mirror the tube's wedges on either side of every seam.
    if (r<1.) {
      let seg=3.14159265/s.mirrors;
      let a=abs(fract((atan2(p.y,p.x)+s.turn)/(2.*seg))*2.*seg-seg);
      let q=r*vec2f(cos(a),sin(a));
      let c=frame((q*.78-vec2f(.33,.08))*vec2f(1./aspect,1.)*.5+.5);
      col=mix(vec3f(dot(c,vec3f(.299,.587,.114))),c,1.55)*mix(1.,.6,r*r)*(1.-smoothstep(.94,1.,r));
    }
  } else if (r<1.) {
    let fringe=.014*r*r;
    col=vec3f(seen(landed(dir,r*(1.-fringe),aspect)).r,seen(landed(dir,r,aspect)).g,
              seen(landed(dir,r*(1.+fringe),aspect)).b);
    col*=mix(1.,.44,r*r*r)*(1.-smoothstep(.92,1.,r));
    let speck=1.-smoothstep(.004,.02,distance(p,radius*vec2f(.31,.42)))+
              .7*(1.-smoothstep(.003,.013,distance(p,radius*vec2f(-.52,-.18))));
    let hair=(1.-smoothstep(0.,.003,abs(distance(p,radius*vec2f(1.5,-.9))-radius*1.62)))*step(p.y,.1*radius);
    col*=1.-.3*speck-.12*hair;
    if (s.back>.5) { col*=.9; }
  }
  col+=s.rim*smoothstep(.955,.985,r)*(1.-smoothstep(.985,1.03,r))*.22;
  return vec4f(col*s.opening,1.);
}`;

export function createInstrument(device, format, sampler, textures) {
  const module = device.createShaderModule({ label: 'Optical instruments', code: instrumentWGSL });
  const pipeline = device.createRenderPipeline({
    label: 'instrument',
    layout: 'auto',
    vertex: { module, entryPoint: 'vs' },
    fragment: { module, entryPoint: 'instrument', targets: [{ format }] },
  });
  const data = new Float32Array(24);
  const buffer = device.createBuffer({
    label: 'Instrument settings',
    size: data.byteLength,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  let source, group;
  function prepare({ view, open, turn, tanV, slide }, width, height, frame, developed) {
    const ink = slide?.userData?.ink;
    const wide = slide?.image ? slide.image.width / slide.image.height : 1;
    data.set([width, height, tanV, view.span, view.fill, open, view.back ? 1 : 0, view.kind,
      turn, view.mirrors ?? 6, wide, ink ? 1 : 0, ...view.rim]);
    if (ink) {
      ink[0].toArray(data, 16);
      ink[1].toArray(data, 20);
    }
    device.queue.writeBuffer(buffer, 0, data);
    const image = slide ? textures.view(slide, frame) : developed;
    // A slide like Saturn may first become resident after the scene passes
    // have prepared their textures. Submit its mips before sampling them.
    if (slide) textures.flush();
    if (image !== source) {
      source = image;
      group = device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: { buffer } },
          { binding: 1, resource: image },
          { binding: 2, resource: sampler },
        ],
      });
    }
    return group;
  }
  return { pipeline, prepare, destroy: () => buffer.destroy() };
}
