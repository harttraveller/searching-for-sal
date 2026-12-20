import { renderView, roofSpan } from './visibility.js';
import { tileSampling } from './sunlight.js';
import { focused, opticsPass } from './lens.js';
import * as T from 'three';
import { hourFilm } from './weather.js';

// Use the URL as an initial setting. Changing it in play needs only a
// uniform update, so both views share the same world and camera.
const pixelOption = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('pixel');
export const pixelArt = { enabled: pixelOption !== null && !/^(0|false|off)$/i.test(pixelOption) };

// Use the camera depth buffer in metres. Reconstruct the normal from the
// nearer of two neighbours at silhouettes to avoid a halo on thin railings.
const vert = `
 varying vec2 v;
 void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
const sampling = `
 uniform sampler2D frame,depth;
 uniform vec2 planes,extent,pixel;
 uniform float reversed;
 varying vec2 v;
 // Metres from a stored depth. The camera's own picture keeps a reversed
 // floating-point depth where the browser allows it (1 at the near plane).
 float metres(float d){
   return reversed>.5?planes.x*planes.y/(d*(planes.y-planes.x)+planes.x):planes.x/(1.-d*(1.-planes.x/planes.y));
 }
 float zAt(vec2 uv){return metres(texture2D(depth,uv).x);}
 // The lighting pass is smaller than the depth texture. Reconstruct
 // each point at the centre of the texel whose depth we actually read.
 // Otherwise a grazing plane occludes itself at regular pixel intervals.
 vec3 texelAt(ivec2 p){
   ivec2 s=textureSize(depth,0);
   ivec2 i=clamp(p,ivec2(0),s-ivec2(1));
   float z=metres(texelFetch(depth,i,0).x);
   vec2 centre=(vec2(i)+.5)/vec2(s);
   return vec3((centre-.5)*extent,-1.)*z;
 }
 vec3 pos(vec2 uv){return texelAt(ivec2(uv*vec2(textureSize(depth,0))));}
 vec3 tangent(ivec2 c,ivec2 stepBy,vec3 p){
  vec3 a=texelAt(c+stepBy)-p,b=p-texelAt(c-stepBy);
  float da=dot(a,a),db=dot(b,b);
  if(da<1.e-24)return b;
  if(db<1.e-24)return a;
  return abs(a.z)<abs(b.z)?a:b;
 }
 // How sharply one surface turns through a pixel along one axis of the
 // screen: above zero where two faces meet in an outward edge, below where
 // they meet in a crease, zero on a flat face and at an outline (a step
 // longer than 'reach' squared is a jump to something behind).
 float turnAlong(ivec2 c,ivec2 stepBy,vec3 p,float reach){
  vec3 a=texelAt(c+stepBy)-p,b=p-texelAt(c-stepBy);
  float da=dot(a,a),db=dot(b,b);
  float longer=max(da,db),shorter=min(da,db);
  if(shorter<1.e-24||longer>16.*shorter||longer>reach)return 0.;
  float turn=length(cross(a,b))*inversesqrt(da*db);
  return sign(dot(a-b,p))*smoothstep(.5,.9,turn);
 }
 float random(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00583715))));}
`;
// Evaluate contact shading and light scattering at reduced resolution.
// Sampling the same shadow map along each ray keeps shafts fixed in space.
const lighting =
  sampling +
  `
 uniform mat4 toLight[2];
 uniform sampler2D shadowMapTex;
 ${tileSampling}
 uniform vec3 source;
 void main(){
  vec3 p=pos(v);
  float noise=random(gl_FragCoord.xy);
  float occ=0.;
  if(-p.z<26.){
    ivec2 anchor=ivec2(v*vec2(textureSize(depth,0)));
    vec3 n=normalize(cross(tangent(anchor,ivec2(1,0),p),tangent(anchor,ivec2(0,1),p)));
    float radius=clamp(-p.z*.116,.0008,.69);
    vec2 stepUV=radius/(-p.z*extent);
    float a=noise*6.2831853;
    vec2 disk=vec2(cos(a),sin(a));
    for(int i=0;i<15;i++){
      float r=(float(i)+1.)/15.;
      disk=mat2(-.737,.675,-.675,-.737)*disk;
      // A clamped sample beyond the screen repeats the border texel.
      // At silhouettes this painted a dashed dark band along the frame.
      vec2 tap=v+disk*stepUV*(.023+r*r);
      if(any(lessThan(tap,vec2(0.)))||any(greaterThan(tap,vec2(1.))))continue;
      vec3 diff=pos(tap)-p;
      float d=length(diff)+.00001;
      occ+=max(0.,dot(n,diff)/d-.067)*(1.-smoothstep(.0,radius,d));
    }
    occ=min(.68,occ*(.211+.065*(1.-smoothstep(2.4,4.8,-p.z))))*(1.-smoothstep(14.,26.,-p.z));
  }
  float inscatter=0.;
  vec3 ray=normalize(p);
  float toward=max(0.,dot(source,ray));
  if(toward>.39){
    float distanceTo=min(length(p),23.);
    for(int i=0;i<2;i++){
      float weight=shareOfSun(i);
      if(weight==0.)continue;
      vec3 start=toLight[i][3].xyz*.5+.5;
      vec3 stepDir=(toLight[i]*vec4(ray*distanceTo/16.,0.)).xyz*.5;
      vec3 point=start+stepDir*noise;
      for(int j=0;j<16;j++){
        vec2 s=abs(point.xy-.5);
        if(max(s.x,s.y)<.496)inscatter+=weight*step(point.z,texture2D(shadowMapTex,sunUV(point.xy,i)).r);
        point+=stepDir;
      }
    }
    inscatter*=distanceTo*.00068*(.22*pow(toward,4.)+.78*pow(toward,16.));
  }
  vec3 bright=texture2D(frame,v).rgb;
  float bloom=smoothstep(.715,1.,dot(bright,vec3(.32,.56,.12)));
  gl_FragColor=vec4(occ,inscatter,bloom,1.);
 }
`;
const develop =
  sampling +
  focused +
  `
 uniform sampler2D light;
 uniform vec2 edges;
 uniform float shafts;
 uniform float cellSize;
 void main(){
  // Sample the entire exposure at the centre of the same square. If
  // even one of focus, shadows or edges uses v, detail leaks between cells.
  vec2 cell=floor(gl_FragCoord.xy/cellSize);
  vec2 uv=cellSize>1. ? (cell+.5)*cellSize*pixel : v;
  vec3 base=texture2D(frame,uv).rgb;
  if(cellSize>2.){
    // Prefilter wider cells so thin rails and wires survive a slow pan.
    vec2 q=pixel*(cellSize*.25);
    base=.25*(texture2D(frame,uv-q).rgb+texture2D(frame,uv+q).rgb+
              texture2D(frame,uv+vec2(q.x,-q.y)).rgb+texture2D(frame,uv+vec2(-q.x,q.y)).rgb);
  }
  base=developLens(base,uv);
  vec3 lightSum=texture2D(light,uv).rgb*2.;
  float halo=0.;
  vec2 axis=vec2(1.,0.);
  for(int i=0;i<10;i++){
    axis=mat2(-.737,.675,-.675,-.737)*axis;
    lightSum+=texture2D(light,uv+axis*pixel*(1.15+float(i)*.166)).rgb;
    halo+=texture2D(light,uv+axis*pixel*(3.+1.51*float(i))).b;
  }
  vec3 masks=lightSum/12.;
  vec3 warm=vec3(1.,.695,.377);
  vec3 col=base*(1.-masks.r*vec3(.88,.95,.989));
  // A box drawn with hard corners has no bevel to catch the light. A worn
  // edge is a little lighter than its faces, and a corner where dust
  // gathers a little darker. Far off, or out of focus, there is no edge
  // to see.
  ivec2 here=ivec2(cellSize>1. ? (cell+.5)*cellSize : gl_FragCoord.xy);
  vec3 p=texelAt(here);
  if(-p.z<22.&&lensBlur<.98){
    float reach=-p.z*extent.y*pixel.y*4.5;
    reach*=reach;
    float edge=clamp(turnAlong(here,ivec2(1,0),p,reach)+turnAlong(here,ivec2(0,1),p,reach),-1.,1.);
    edge*=(1.-smoothstep(9.,22.,-p.z))*(1.-lensBlur);
    col*=1.+edges.x*max(edge,0.)+edges.y*min(edge,0.);
  }
  col+=warm*(masks.g*shafts+.067*masks.b+halo*.01)*(1.-.49*col);
  // Curve the mid-tones and keep a hint of cool skylight in the shadows.
  col=clamp(col,0.,1.);
  col=mix(col,col*col*(3.-2.*col),vec3(.25,.24,.2));
  col+=vec3(.006,.017,.031)*(1.-col)*(1.-col);
  if(cellSize>1.){
    // Ordered dither in the pixel grid. Use more tones in the shadows.
    vec2 b=mod(cell,2.);
    float dither=(2.*abs(b.x-b.y)+b.y-1.5)*.165;
    vec3 tone=floor(sqrt(clamp(col,0.,1.))*24.+.5+dither)/24.;
    col=tone*tone;
  }else col+=.011*(random(gl_FragCoord.xy)-.5);
  gl_FragColor=vec4(col,1.);
 }
`;
// How bright the picture is, taken down to eight cells by eight.
const metering = `
 uniform sampler2D frame;
 varying vec2 v;
 void main(){
   float sum=0.;
   for(int i=0;i<4;i++)for(int j=0;j<4;j++){
     vec3 c=texture2D(frame,v+(vec2(float(i),float(j))-1.5)/32.).rgb;
     sum+=dot(min(c,vec3(1.)),vec3(.251,.666,.083));
   }
   gl_FragColor=vec4(vec3(sqrt(sum/16.)),1.);
 }
`;
// The mean brightness of the picture as last measured (the middle counts
// double), the eye's opening it was drawn under, and a count of readings.
// It is read back a few times a second without making the card wait, and
// render.js lets a small visitor's eye open to the dark by it.
export const seen = { mean: 0.3, under: 1, gain: 1, stamp: 0 };
// Where the far plane lies in clip space while the sky is drawn.
export const farZ = { value: 1 };
// 1 while the camera's own picture is drawn with reversed depth. Only then
// is there precision to let the thinner of two faces in one plane win.
export const skinFirst = { value: 0 };
export function cameraPass(renderer, eye, sun, shadow, sunMatrix, sunBlend) {
  // A visitor 8 mm tall has a near plane under a millimetre and a street
  // 300 m long in view: more than a 24-bit depth buffer can hold apart, and
  // far surfaces flickered through one another. The camera's own picture
  // is therefore drawn with depth reversed (1 near, 0 far) into 32-bit
  // floats, which spreads the precision evenly. Every other pass (sun and
  // lamp shadows, daylight, mirrors) keeps the usual depth, so the switch
  // is made here and undone before anything else is drawn.
  const reverse = renderer.extensions.has('EXT_clip_control'),
    depthState = renderer.state.buffers.depth;
  const image = new T.WebGLRenderTarget(1, 1, { samples: 2 });
  image.depthTexture = new T.DepthTexture(1, 1, reverse ? T.FloatType : T.UnsignedIntType);
  const light = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const quad = new T.PlaneGeometry(2, 2),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const common = {
    planes: { value: new T.Vector2() },
    reversed: { value: reverse ? 1 : 0 },
    extent: { value: new T.Vector2() },
    pixel: { value: new T.Vector2() },
    cellSize: { value: 1 },
    toLight: { value: [new T.Matrix4(), new T.Matrix4()] },
    sunBlend,
    source: { value: new T.Vector3() },
    shadowMapTex: { value: shadow.depthTexture },
    frame: { value: image.texture },
    depth: { value: image.depthTexture },
    light: { value: light.texture },
    // How much lighter an outward edge is drawn, and how much darker a crease.
    // (hours.js eases both a little after dark, where a lamp-lit edge
    // would otherwise read as drawn.)
    edges: hourFilm.edges,
    shafts: hourFilm.shafts,
  };
  function pass(fragmentShader) {
    const m = new T.Mesh(
      quad,
      new T.ShaderMaterial({
        vertexShader: vert,
        fragmentShader,
        uniforms: common,
        depthTest: false,
        depthWrite: false,
      }),
    );
    m.frustumCulled = false;
    return m;
  }
  const focus = opticsPass(renderer, pass, common, cam, sampling);
  const ambient = pass(lighting),
    final = pass(develop);
  const meter = new T.WebGLRenderTarget(8, 8, { depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter }),
    gauge = pass(metering),
    cells = new Uint8Array(256);
  let metered = 0,
    waiting = false;
  return (scene, { x: w, y: h }) => {
    image.setSize(w, h);
    light.setSize(Math.ceil(w * 0.55), Math.ceil(h * 0.55));
    const range = 2 * Math.tan((eye.fov * Math.PI) / 360);
    common.planes.value.set(eye.near, eye.far);
    common.pixel.value.set(1 / w, 1 / h);
    common.cellSize.value = pixelArt.enabled ? Math.max(2, Math.round(h / 300)) : 1;
    common.extent.value.set(range * eye.aspect, range);
    for (let i = 0; i < 2; i++) common.toLight.value[i].multiplyMatrices(sunMatrix[i], eye.matrixWorld);
    common.source.value.copy(sun).transformDirection(eye.matrixWorldInverse);
    const turn = (on) => {
      depthState.setReversed(on);
      eye._reversedDepth = on;
      eye.updateProjectionMatrix();
      farZ.value = on ? 0 : 1;
      skinFirst.value = on ? 1 : 0;
    };
    renderer.setRenderTarget(image);
    if (reverse) turn(true);
    try {
      renderView(renderer, scene, eye, roofSpan(eye, h));
    } finally {
      if (reverse) turn(false);
    }
    renderer.setRenderTarget(light);
    renderer.render(ambient, cam);
    focus(w, h, eye);
    renderer.setRenderTarget(null);
    renderer.render(final, cam);
    const now = performance.now();
    if (!waiting && now - metered > 90) {
      metered = now;
      waiting = true;
      const under = seen.gain;
      renderer.setRenderTarget(meter);
      renderer.render(gauge, cam);
      renderer.setRenderTarget(null);
      renderer.readRenderTargetPixelsAsync(meter, 0, 0, 8, 8, cells).then(
        () => {
          let sum = 0,
            weight = 0;
          for (let k = 0; k < 64; k++) {
            const column = k & 7,
              row = k >> 3,
              middle = column > 1 && column < 6 && row > 1 && row < 6 ? 2 : 1;
            sum += middle * (cells[4 * k] / 255) ** 2;
            weight += middle;
          }
          seen.mean = sum / weight;
          seen.under = under;
          seen.stamp++;
          waiting = false;
        },
        () => {
          waiting = false;
        },
      );
    }
  };
}
