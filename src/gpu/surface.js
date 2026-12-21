import { centerWGSL } from './paired.js';
import { horizonVertexWGSL } from './horizon-vertex.js';
import { horizonWGSL } from './horizon.js';
import { emissionWGSL } from './emission.js';
import { coatingsWGSL } from './coatings.js';
import { exteriorWGSL } from './exterior.js';
import { shadowTermsWGSL } from './shadow-terms.js';
import { lightMapsWGSL } from './light-maps.js';
import { streetscapeWGSL } from './streetscape.js';
import { nativeSunWGSL } from './native-sun.js';
import { tinyLightWGSL, tinyWGSL } from './tiny.js';
import { glassWGSL } from './glass.js';
import { deferFinish, finishesWGSL } from './finishes.js';
import { belowWGSL } from './below.js';
import { roadWGSL } from './road.js';
import { actorWGSL } from './actors.js';
import { flightWGSL } from './flight.js';
import { lampTableWGSL, lampsCoreWGSL, lampsWGSL } from './lamps.js';
import { types } from './visibility.js';
import { windVertexWGSL } from './animation.js';

const varyingsWGSL = `
struct Varyings {
  @builtin(position) clip: vec4f,
  @location(0) point: vec3f,
  @location(1) normal: vec3f,
  @location(2) tint: vec4f,
  @location(3) uv: vec2f,
  @location(4) @interpolate(flat) id: u32,
  @location(5) local: vec3f,
  @location(6) style: vec3f,
}
`;

const basicPaintWGSL = `
// Three MeshBasicMaterial draws directly to the linear eye or mirror
// target. These meshes have no scene fog or map colour conversion. Use
// the same face and alpha tests in the depth and colour passes.
fn basicPaint(v:Varyings,d:Draw,front:bool,transparent:bool) -> vec4f {
  let paintColor=textureSample(paint,brush,v.uv)*v.tint;
  if (d.ink.x*select(-1.,1.,front)<0. || paintColor.a<d.paper.a) {discard;}
  return vec4f(paintColor.rgb*d.paper.rgb,select(1.,paintColor.a,transparent));
}
`;

const sharedBindingsWGSL = `
@group(0) @binding(4) var<storage,read> exposure: vec4f;
@group(0) @binding(5) var sunDepth: texture_depth_2d_array;
@group(0) @binding(6) var west: texture_2d<f32>;
@group(0) @binding(7) var east: texture_2d<f32>;
@group(0) @binding(8) var wet: texture_2d<f32>;
@group(0) @binding(9) var silver: texture_2d<f32>;
@group(0) @binding(10) var linearTap: sampler;
@group(0) @binding(12) var grain: texture_2d<f32>;
@group(0) @binding(13) var repeatTap: sampler;
@group(0) @binding(14) var ao0: texture_2d<f32>;
@group(0) @binding(15) var upperAO: texture_2d_array<f32>;
@group(0) @binding(16) var detailAO: texture_2d<f32>;
@group(1) @binding(0) var paint: texture_2d<f32>;
@group(1) @binding(1) var brush: sampler;
`;

const floorFilmWGSL = `
fn floorAO(uv:vec2f, level:i32) -> f32 {
  if (level<0) {return textureSampleLevel(ao0,linearTap,uv,0.).r;}
  return textureSampleLevel(upperAO,linearTap,uv,level,0.).r;
}
fn floorLight(p:vec3f, level:i32, rise:f32) -> f32 {
  if (rise>=.66) {return 1.;}
  let uv=(p.xz+24.)/vec2f(59.,42.);
  var ao=mix(floorAO(uv,level),1.,smoothstep(0.,.66,rise));
  if (level<0 && rise<.064 && p.x< -2.2) {
    let offset=select(vec2f(4.,7.5),vec2f(12.1,-3.46),p.x< -6.);
    let q=(p.xz+offset)*.5;
    if (min(q.x,q.y)>=0. && max(q.x,q.y)<=1.) {
      let at=vec2f(.5*q.x+step(-6.,p.x)*.5,q.y);
      ao*=mix(textureSampleLevel(detailAO,linearTap,at,0.).r,1.,smoothstep(0.,.047,rise));
    }
  }
  return ao;
}
fn film(c:vec3f, inside:f32) -> vec3f {
  let v=max(vec3f(0.),c);
  let y=dot(v,vec3f(.251,.666,.083));
  let y1=select(.6+.4*tanh((y-.6)/.4),y,y<.6)*(1.-.1*(1.-smoothstep(0.,.45,y)));
  let curve=mix(v*(y1/max(.0001,y)),vec3f(y1),smoothstep(.7,1.,y1)*.5);
  let shoulder=max(vec3f(0.),v-.50);
  let roll=(v-shoulder+.5*(1.-exp(-2.*shoulder)))*(1.-.1*(1.-smoothstep(0.,.45,y)));
  return mix(curve,roll,inside);
}
`;

// Minimal position-only module for solidDepth, prime, and cutaway passes.
export const depthSurface =
  types +
  windVertexWGSL +
  `
@vertex fn cutawayVertex(@location(0) pos:vec3f, @location(3) pair:vec2u) -> @builtin(position) vec4f {
  let p = camera.vp * (instanceWorld(items[unpackVisible(pair).x]) * vec4f(pos,1.));
  return vec4f(p.xy,0.,p.w);
}
@vertex fn depthVertex(@location(0) pos:vec3f, @location(1) normal:vec3f, @location(2) uv:vec2f,
                       @location(3) pair:vec2u) -> @builtin(position) vec4f {
  let slot=unpackVisible(pair);
  let d = draws[slot.y];
  let item = items[slot.x];
  let m = instanceWorld(item);
  let local = slot.z;
  var p = (m * vec4f(pos,1.)).xyz;
  if (d.wind != 0xffffffffu) { p += applyWind(d.wind,p,uv,m,camera.screen.z); }
  var clip = camera.vp * vec4f(p,1.);
  if (camera.eye.w == 0. && camera.controls.w == 0u) {
    let a=m[0].xyz; let b=m[1].xyz; let c=m[2].xyz;
    let thick = length(select(select(c,b,abs(normal.y)>.5),a,abs(normal.x)>.5));
    let skin = saturate(.5-log2(max(thick,.0001))/16.) +
      .08*fract(f32(local)*.61803+dot(item.color.rgb,vec3f(3.1,5.3,7.7)));
    clip.z *= 1.+.00006*skin;
  }
  return clip;
}
@fragment fn prime() -> @location(0) vec4f {return vec4f(0.);}
`;

// Lean module for distant city, horizon, and skyline passes.
export const citySurface =
  'diagnostic(off, derivative_uniformity);\n' +
  types +
  `
@group(0) @binding(4) var<storage,read> exposure: vec4f;
@group(0) @binding(12) var grain: texture_2d<f32>;
@group(0) @binding(13) var repeatTap: sampler;
` +
  lampTableWGSL +
  varyingsWGSL +
  centerWGSL +
  horizonVertexWGSL +
  horizonWGSL +
  `
@vertex fn cityVertex(@location(0) pos:vec3f, @location(1) normal:vec3f, @location(2) uv:vec2f,
                      @location(3) pair:vec2u) -> Varyings {
  let slot=unpackVisible(pair);
  let d = draws[slot.y];
  let item = items[slot.x];
  let m = instanceWorld(item);
  let local = slot.z;
  var p = (m * vec4f(pos,1.)).xyz;
  let a=m[0].xyz; let b=m[1].xyz; let c=m[2].xyz;
  let cofactor = mat3x3f(cross(b,c),cross(c,a),cross(a,b));
  var n = normalize(cofactor*normal)*sign(dot(a,cofactor[0]));
  var clip = camera.vp * vec4f(p,1.);
  if (d.mode>=53u && d.mode<=56u) {clip=cityClip(d.mode,&p,&n);}
  if (camera.eye.w == 0. && camera.controls.w == 0u) {
    let thick = length(select(select(c,b,abs(normal.y)>.5),a,abs(normal.x)>.5));
    let skin = saturate(.5-log2(max(thick,.0001))/16.) +
      .08*fract(f32(local)*.61803+dot(item.color.rgb,vec3f(3.1,5.3,7.7)));
    clip.z *= 1.+.00006*skin;
  }
  return Varyings(clip,p,n,item.color,uv,slot.y,vec3f(0.),vec3f(0.));
}
@fragment fn city(sampled:Varyings, @builtin(front_facing) front:bool) -> @location(0) vec4f {
  let v=eyeCenter(sampled);
  return horizonFragment(v,draws[v.id],front);
}
`;

// Focused module for opaque figures, birds/planes, car compartment, and underground passage.
export const figuresSurface =
  'diagnostic(off, derivative_uniformity);\n' +
  'override reflectionPass: bool = false;\n' +
  types +
  `
@group(0) @binding(4) var<storage,read> exposure: vec4f;
@group(0) @binding(5) var sunDepth: texture_depth_2d_array;
@group(0) @binding(10) var linearTap: sampler;
@group(0) @binding(12) var grain: texture_2d<f32>;
@group(0) @binding(13) var repeatTap: sampler;
@group(1) @binding(0) var paint: texture_2d<f32>;
@group(1) @binding(1) var brush: sampler;
` +
  varyingsWGSL +
  centerWGSL +
  lightMapsWGSL +
  shadowTermsWGSL +
  lampsCoreWGSL +
  exteriorWGSL +
  actorWGSL +
  flightWGSL +
  belowWGSL +
  basicPaintWGSL +
  `
@vertex fn figureVertex(@location(0) pos:vec3f, @location(1) normal:vec3f, @location(2) uv:vec2f,
                        @location(3) pair:vec2u) -> Varyings {
  let slot=unpackVisible(pair);
  let d = draws[slot.y];
  let item = items[slot.x];
  let m = instanceWorld(item);
  if (d.mode==8u) {return actorVertex(pos,normal,uv,m,d,slot.y);}
  if (d.mode>=59u && d.mode<=62u) {return flightVertex(pos,normal,uv,m,item.color,d,slot.y);}
  let local = slot.z;
  let p = (m * vec4f(pos,1.)).xyz;
  if (d.mode==57u) {
    return Varyings(camera.vp*vec4f(p,1.),p,normal,item.color,uv,slot.y,vec3f(0.),vec3f(0.));
  }
  let a=m[0].xyz; let b=m[1].xyz; let c=m[2].xyz;
  let cofactor = mat3x3f(cross(b,c),cross(c,a),cross(a,b));
  let n = normalize(cofactor*normal)*sign(dot(a,cofactor[0]));
  var clip = camera.vp * vec4f(p,1.);
  if (camera.eye.w == 0. && camera.controls.w == 0u) {
    let thick = length(select(select(c,b,abs(normal.y)>.5),a,abs(normal.x)>.5));
    let skin = saturate(.5-log2(max(thick,.0001))/16.) +
      .08*fract(f32(local)*.61803+dot(item.color.rgb,vec3f(3.1,5.3,7.7)));
    clip.z *= 1.+.00006*skin;
  }
  return Varyings(clip,p,n,item.color,uv,slot.y,vec3f(0.),vec3f(0.));
}
fn compartment(v:Varyings,d:Draw,front:bool) -> vec4f {
  let n=normalize(v.normal)*select(-1.,1.,front);
  let eye=normalize(camera.eye.xyz-v.point);
  let lamp=vec3f(d.paper.x-.13,.33,d.paper.y-1.86)-v.point;
  let hatch=vec3f(d.paper.x,.018,d.paper.y-1.97)-v.point;
  let reach=1./(.42+12.*dot(lamp,lamp));
  let hit=max(0.,dot(n,normalize(lamp)));
  let cool=max(0.,dot(n,normalize(hatch)));
  let light=vec3f(.37,.32,.27)+vec3f(1.,.75,.42)*reach*(.19+.74*hit)+vec3f(.39,.45,.53)*cool;
  let tex=textureSample(paint,brush,v.uv);
  if(tex.a<.46){discard;}
  let tint=v.tint.rgb*tex.rgb;
  let rim=pow(1.-saturate(dot(eye,n)),3.);
  let grainy=textureSample(grain,repeatTap,v.uv*vec2f(1.93,.32)).r-.5;
  var color=tint*light*(.96+.16*grainy);
  if(d.paper.z>0.) {
    let pile=textureSample(grain,repeatTap,v.uv*vec2f(.94,2.28)).g-.5;
    color=color*(1.+.28*pile)+vec3f(.25,.165,.071)*rim;
  } else {
    let gleam=pow(max(0.,dot(reflect(-eye,n),normalize(lamp))),23.);
    color+=tint*(.55*gleam*reach+.12*rim);
  }
  color*=clamp(camera.white.w*exposure.x,.91,1.22);
  return vec4f(color/(1.+.18*color),1.);
}
@fragment fn figureOrPassage(sampled:Varyings, @builtin(front_facing) front:bool) -> @location(0) vec4f {
  let v=eyeCenter(sampled);
  let d=draws[v.id];
  if (d.mode==57u) {return basicPaint(v,d,front,false);}
  if (d.mode==58u) {return compartment(v,d,front);}
  if (d.mode>=59u && d.mode<=61u) {return flightColor(v,d);}
  if (d.mode==8u) {return actorFragment(v,d);}
  return passage(v,d,front);
}
`;

// Dedicated no-discard opaque shader for certified full-coverage street & interior geometry.
// Excludes glass, road, actors, flight, horizon, coatings, cutouts and tinyFinish.
export const coveredSurface =
  'diagnostic(off, derivative_uniformity);\n' +
  'override reflectionPass: bool = false;\n' +
  types +
  sharedBindingsWGSL +
  windVertexWGSL +
  varyingsWGSL +
  centerWGSL +
  lightMapsWGSL +
  shadowTermsWGSL +
  lampsWGSL +
  exteriorWGSL +
  belowWGSL +
  finishesWGSL +
  streetscapeWGSL +
  tinyLightWGSL +
  emissionWGSL +
  nativeSunWGSL +
  floorFilmWGSL +
  `
@vertex fn coveredVertex(@location(0) pos:vec3f, @location(1) normal:vec3f, @location(2) uv:vec2f,
                         @location(3) pair:vec2u) -> Varyings {
  let slot=unpackVisible(pair);
  let d = draws[slot.y];
  let item = items[slot.x];
  let m = instanceWorld(item);
  let local = slot.z;
  var p = (m * vec4f(pos,1.)).xyz;
  if (d.wind != 0xffffffffu) { p += applyWind(d.wind,p,uv,m,camera.screen.z); }
  let a=m[0].xyz; let b=m[1].xyz; let c=m[2].xyz;
  let cofactor = mat3x3f(cross(b,c),cross(c,a),cross(a,b));
  let n = normalize(cofactor*normal)*sign(dot(a,cofactor[0]));
  var clip = camera.vp * vec4f(p,1.);
  if (camera.eye.w == 0. && captured()) {
    let thick = length(select(select(c,b,abs(normal.y)>.5),a,abs(normal.x)>.5));
    let skin = saturate(.5-log2(max(thick,.0001))/16.) +
      .08*fract(f32(local)*.61803+dot(item.color.rgb,vec3f(3.1,5.3,7.7)));
    clip.z *= 1.+.00006*skin;
  }
  let board=finishBoard(pos,m,item.color.rgb,local,d);
  return Varyings(clip,p,n,item.color,uv,slot.y,board.xyz,vec3f(board.w,0.,0.));
}
@fragment fn fragment(sampled:Varyings, @builtin(front_facing) front:bool) -> @location(0) vec4f {
  let v=eyeCenter(sampled);
  let d=draws[v.id];
  let p=v.point;
  let ray=p-camera.eye.xyz;
  let dist=length(ray);
  let finish=readFinish(v,d,front,dist);
  let n=finish.normal;
  let a=abs(normalize(v.normal));
  let xy=finish.xy;
  let tex=finish.tex;
  var albedo=finish.albedo;
  let aim=normalize(ray);
  let alignment=max(0.,dot(aim,camera.sun.xyz));
  let up=n.y*.5+.5;
  let sunGain=camera.sun.w;
  let skyGain=camera.sky.w;
  let night=camera.flags.w;
  let sunSpec=camera.silverCenter.w;
  let depth=max(-4.-p.x,p.x-15.35);
  let yard=smoothstep(10.886,11.168,depth);
  let ground=select(0.,-.12,p.x>1.65 && p.x<9.65);
  let level=select(-1,clamp(i32(floor((p.y-4.065)/3.15)),0,3),p.y>4.07 && depth>0.);
  let deck=4.1+3.15*f32(level);
  let rise=p.y-select(ground,deck,level>=0 && depth<11.07);
  var ao=floorLight(p,level,rise);
  var inside=smoothstep(-.54,.91,depth)*(1.-smoothstep(13.42,13.58,p.y))*(1.-yard);
  if (p.y>13.3 && depth>7.6 && depth<11.3) {
    let q=p+n*.09;
    let dq=max(-4.-q.x,q.x-15.35);
    let uq=(fract((q.z+3.)/10.)*10.-5.)*select(1.,-1.,q.x<5.675);
    let hh=lamps.headhouse[shopAt(p)];
    if (dq>7.94 && dq<11. && uq>hh.x+.074 && uq<hh.y-.074 && q.y<13.6+hh.z) {
      inside=1.;
      if (abs(n.y)<.5) {ao=mix(ao,1.,.85);}
    }
  }
  if (!reflectionPass && inside>.5 && n.y>.6 && rise<.05 && depth<7.8) {
    let uv=(p.xz+24.)/vec2f(59.,42.);
    let glass=vec2f(select(-1.,1.,p.x<5.675)/59.,0.);
    let thrown=min(floorAO(uv+glass*.3,level),.4+.6*floorAO(uv+glass*.68,level));
    ao=min(ao,mix(1.,thrown,.9*exp(-max(0.,depth)*.22)));
  }
  let well=yard*(1.-smoothstep(11.8,15.33,p.y))*(1.-smoothstep(18.3,22.,depth));
  let footprint=length(fwidth(p));
  let shade=(1.-inside)*sunlight(p,n,v.clip.xy,footprint)*(1.-well*(1.-smoothstep(10.32,14.27,p.y)));
  let nearFloor=1.-smoothstep(0.,.5,rise);
  let key=max(0.,dot(n,camera.sun.xyz));
  var sky=mix(mix(vec3f(.373,.281,.231),vec3f(.30,.26,.25),camera.screen.w),
      mix(vec3f(.708,.768,.852),vec3f(.52,.63,.86),camera.screen.w),up)*skyGain*camera.sky.xyz;
  let eastBounce=smoothstep(.09,.75,-n.x)*smoothstep(1.5,13.,p.x)*(1.-smoothstep(15.2,15.6,p.x));
  sky+=vec3f(.24,.15,.075)*eastBounce*(1.-.38*smoothstep(2.,14.,p.y))*sunGain/1.75;
  sky+=vec3f(.052,.036,.031)*(1.-abs(n.y))*skyGain/.72;
  sky=yardLight(p,n,a.y,finish.g.g,depth,well,sky,&albedo,&ao);
  sky*=1.-.19*nearFloor*(1.-up);
  let direct=vec3f(1.29,.99,.59)*camera.tint.xyz*sunGain*shade*(.058+.99*key);
  sky+=streetAmbient(p,up)*(1.-inside);
  sky=mix(sky,(vec3f(.146,.119,.112)+vec3f(.137,.154,.185)*up)*camera.flags.y,inside);
  if (ground< -.1 && p.y<.24) {
    sky=max(sky,vec3f(.51,.466,.449));
    ao=max(ao,.57);
  }
  var outdoor=vec3f(0.);
  if (inside<1.) {outdoor=streetLights(p,n)*(1.-inside);}
  var room=RoomLighting();
  if (inside>0.) {
    room=roomLighting(v,d,finish,aim,inside,sky,outdoor,ao,footprint);
    sky=room.amb;
    ao=room.ao;
  } else {
    room.direct=outdoor;
  }
  let stairs=inside*smoothstep(7.77,8.2,depth)*(1.-smoothstep(.19,.67,abs(n.y)));
  let reflectedFloor=vec3f(.11,.075,.042)*nearFloor*max(0.,1.-dist*.4)*(1.-stairs);
  let ambient=sky+tinyAmbient(p,n,&ao)+reflectedFloor;
  var light=ambient+direct;
  var practical=room.direct;
  let opal=smoothstep(.45,.78,min(albedo.g,albedo.b));
  if (d.mode==4u) {
    let facing=max(0.,dot(n,-aim));
    let rim=min(1.,abs(v.uv.y-.4)*1.7);
    let lit=mix(vec3f(.46,.31,.17),vec3f(1.),pow(facing,.85))*(1.-.5*rim*rim);
    light=vec3f(1.32,1.15,.94)*mix(mix(vec3f(.6,.47,.33),vec3f(1.),pow(facing,.55)),lit,night);
    let glass=smoothstep(.135,.30,albedo.g-albedo.r);
    let edge=abs(dot(n,aim));
    light+=opal*vec3f(.47,.39,.202);
    light*=mix(1.,.26+.45*edge,glass);
    light+=glass*vec3f(.45,.31,.45)*pow(1.-min(1.,edge),3.);
    light*=glowPower(p,depth,room.quiet);
    practical=vec3f(0.);
    ao=1.;
  }
  if (d.mode>=9u && d.mode<=12u) {
    let skyScale=mix(1.,skyGain,.8)*(1.-.9*night);
    let keyScale=mix(1.,sunGain,.75)*sunGain/1.75*shade;
    if (d.mode==9u) {light=vec3f(.65,.55,.45)*skyScale+vec3f(.67,.57,.35)*keyScale;}
    if (d.mode==10u) {
      light=ambient*.771+vec3f(.17,.228,.143)*skyScale+vec3f(.831,.623,.358)*keyScale*(.35+abs(dot(n,camera.sun.xyz))*.647);
    }
    if (d.mode==11u) {
      light=vec3f(.75,.7,.58)*skyScale+vec3f(.59,.49,.33)*keyScale*(.4+abs(dot(n,camera.sun.xyz))*.6)
          +vec3f(1.,.656,.338)*.16*v.uv.y;
    }
    let transmit=max(0.,-dot(n,camera.sun.xyz));
    let rimLight=1.-smoothstep(0.,.322,min(min(v.uv.x,1.-v.uv.x),min(v.uv.y,1.-v.uv.y)));
    light+=vec3f(1.,.777,.287)*(mix(1.,sunGain,.7)*sunGain/1.75)*(.555+.243*rimLight+.249*tex.g)*transmit*(.154+.92*shade);
  }
  if (d.mode==13u) {
    let paper=mix(vec3f(.9,.82,.73),vec3f(1.17,1.04,.87),shade)*mix(1.,.16,night);
    let readLight=light+practical;
    light=mix(paper+outdoor,vec3f(.031)+readLight*1.48/(1.+.77*readLight),inside);
    practical=vec3f(0.);
  }
  if (d.mode==12u) {light+=vec3f(.137,.099,.062)*(.4+.6*shade);}
  light+=tinyLamps(p,n);
  if (!reflectionPass) {light+=television(p,n);}
  ao*=soleLight(p,n);
  let spec=finish.specScale*tinySpecular(n,aim,dist)*shade*sunSpec;
  var col=albedo*(light*mix(mix(.32,.1,inside),1.,ao)+practical*mix(.62,1.,ao))+spec*vec3f(.27,.205,.14);
  if (!reflectionPass && inside>0.) {col+=roomHighlights(v,d,finish,aim,room);}
  col*=finish.mottle;
  if (d.mode==37u) {col=enamel(p,aim,finish,light,outdoor,ao,shade,inside);}
  if (d.mode==14u) {col=kerbMetal(p,finish,aim,depth,inside,shade,sunSpec,dist,room.lamp,room.roomFill,col);}
  if (d.mode!=4u) {
    let burrow=p.y<.24 && p.x< -11.04 && p.x> -11.98 && abs(p.z-4.46)<1.52;
    col*=mix(1.,select(.716,.56,burrow),inside);
    if (!reflectionPass) {col=darkroom(p,finish,col);}
  }
  if (p.y<0. && d.mode!=4u) {col=belowLight(p,n,xy,albedo,aim,d.mode,col);}
  if (tubeHaze(p)) {
    col=mix(col,vec3f(.035,.019,.011),1.-exp(-.54*dist));
  } else {
    let fog=1.-exp(-max(0.,dist-5.)*(camera.fog.w+camera.tint.w*pow(alignment,2.5)));
    col=mix(col,mix(vec3f(.74,.66,.7),vec3f(1.22,.86,.52)*mix(vec3f(1.),camera.tint.xyz,.6),
        pow(alignment,2.5))*camera.fog.xyz,fog);
    col+=vec3f(1.,.62,.24)*pow(alignment,19.)*.15*smoothstep(0.,14.,dist)*(camera.sun.w/1.75);
  }
  let gain=camera.white.w*exposure.x;
  if (d.mode==13u) {
    let white=max(light.r,max(light.g,light.b))*gain;
    col*=mix(1.,min(1.,.855/max(.001,white)),inside*night);
  }
  col*=camera.white.xyz*gain;
  if (d.mode==4u) {
    let top=max(col.r,max(col.g,col.b));
    let open=max(night,inside);
    if (open>0. && top>.72) {
      let eased=.72+.26*tanh((top-.72)/.26);
      var soft=mix(col*(eased/top),eased*vec3f(1.,.94,.84),.3*smoothstep(1.,2.6,top));
      soft=mix(soft,eased*vec3f(1.,.965,.808),.46*smoothstep(1.,1.67,top)*opal);
      col=mix(col,soft,open);
    }
  } else {
    col=film(col,inside);
  }
  return vec4f(col,1.);
}
`;

// Full surface module for cutouts, road, glass, blended special materials and blocker pass.
export const surface =
  'diagnostic(off, derivative_uniformity);\n' +
  'override reflectionPass: bool = false;\n' +
  types +
  sharedBindingsWGSL +
  windVertexWGSL +
  varyingsWGSL +
  centerWGSL +
  lightMapsWGSL +
  shadowTermsWGSL +
  lampsWGSL +
  horizonVertexWGSL +
  exteriorWGSL +
  actorWGSL +
  flightWGSL +
  belowWGSL +
  finishesWGSL +
  streetscapeWGSL +
  glassWGSL +
  roadWGSL +
  tinyWGSL +
  emissionWGSL +
  coatingsWGSL +
  basicPaintWGSL +
  `
@vertex fn vertex(@location(0) pos:vec3f, @location(1) normal:vec3f, @location(2) uv:vec2f,
                  @location(3) pair:vec2u) -> Varyings {
  let slot=unpackVisible(pair);
  let d = draws[slot.y];
  let item = items[slot.x];
  let m = instanceWorld(item);
  if (d.mode==8u) {return actorVertex(pos,normal,uv,m,d,slot.y);}
  if (d.mode>=59u && d.mode<=62u) {return flightVertex(pos,normal,uv,m,item.color,d,slot.y);}
  let local = slot.z;
  var p = (m * vec4f(pos,1.)).xyz;
  if (d.mode==57u) {
    // The newspaper, falling leaves and birds bypass the skin offset.
    return Varyings(camera.vp*vec4f(p,1.),p,normal,item.color,uv,slot.y,vec3f(0.),vec3f(0.));
  }
  if (d.wind != 0xffffffffu) { p += applyWind(d.wind,p,uv,m,camera.screen.z); }
  let ankle=atAnkle(d.mode,m[3].xyz,pos.y,p,uv,item.color);
  p=ankle.p;
  let a=m[0].xyz; let b=m[1].xyz; let c=m[2].xyz;
  let cofactor = mat3x3f(cross(b,c),cross(c,a),cross(a,b));
  var n = normalize(cofactor*normal)*sign(dot(a,cofactor[0]));
  var clip = camera.vp * vec4f(p,1.);
  if (d.mode>=53u && d.mode<=56u) {clip=cityClip(d.mode,&p,&n);}
  if (camera.eye.w == 0. && captured()) {
    let thick = length(select(select(c,b,abs(normal.y)>.5),a,abs(normal.x)>.5));
    let skin = saturate(.5-log2(max(thick,.0001))/16.) +
      .08*fract(f32(local)*.61803+dot(ankle.tint.rgb,vec3f(3.1,5.3,7.7)));
    clip.z *= 1.+.00006*skin;
  }
  let board=finishBoard(pos,m,item.color.rgb,local,d);
  return Varyings(clip,p,n,ankle.tint,ankle.uv,slot.y,board.xyz,vec3f(board.w,0.,0.));
}
` +
  nativeSunWGSL +
  floorFilmWGSL +
  `
// Untiled frontage with an opaque paint map. Keep the real vertex transform,
// pane distortion and microscopic normals. Specializing the recipe lets
// the compiler remove the paint and lighting unused by glazing.
@fragment fn frontage(sampled:Varyings, @builtin(front_facing) front:bool) -> @location(0) vec4f {
  let v=eyeCenter(sampled);
  var pane:Draw;
  pane.mode=2u;
  let ray=v.point-camera.eye.xyz;
  let finish=readFinish(v,pane,front,length(ray));
  return glazing(v,2u,finish,normalize(ray),0.,vec3f(0.),vec3f(0.));
}

// The depth pyramid needs the same holes, alpha masks and back faces as
// the image. All lighting and reflections can wait until the depth exists.
@fragment fn blocker(sampled:Varyings, @builtin(front_facing) front:bool) {
  let v=eyeCenter(sampled);
  let d=draws[v.id];
  if (d.mode==5u || (d.mode>=52u && d.mode<=56u)) {
    let p=v.point;
    if (d.mode==56u && p.x> -22.1 && p.x<33.45 && p.z> -23.25 && p.z<17.25) {discard;}
    return;
  }
  if (d.mode==57u) { _=basicPaint(v,d,front,false); return; }
  if (d.mode==8u) { _=actorFragment(v,d); return; }
  if ((d.flags&4u)!=0u) { _=passage(v,d,front); return; }
  if (v.point.y<.001 || d.mode==23u) {checkOpenings(v.point,d.mode);}
  if ((camera.controls.z & 4u)!=0u && (d.flags & ${deferFinish}u)!=0u) {return;}
  let dist=length(v.point-camera.eye.xyz);
  let f=readFinish(v,d,front,dist);
  if (d.mode==30u && f.kind!=3u && f.kind!=8u && f.kind!=9u && dist>3.5) {discard;}
  if (d.mode==3u && !front) {discard;}
  if (d.mode==44u) { _=candle(v.uv); }
}
// render.material always submits glass, projected beams and painted pools
// through a blended pipeline. Let the compiler omit these paths on opaque
// fragments without making any assumptions about the ink on a solid mesh.
override blended: bool = false;
override roadPass: bool = false;
@fragment fn fragment(sampled:Varyings, @builtin(front_facing) front:bool) -> @location(0) vec4f {
  let v=eyeCenter(sampled);
  var d=draws[v.id];
  if (roadPass) {d.mode=1u;}
  if (!fullCoverage) {
    if (blended && d.mode==57u) {return basicPaint(v,d,front,true);}
    if (blended && d.mode==62u) {return contrail(v);}
    if (blended && d.mode==8u) {return actorFragment(v,d);}
    if (blended && (d.flags&4u)!=0u) {return passage(v,d,front);}
    if (blended && d.mode>=47u && d.mode<=49u) {return additiveLight(v,d.mode);}
    if (blended && d.mode==45u && (!front || camera.eye.w!=0.)) {discard;}
    if (blended && d.mode==41u && !front) {discard;}
    if (blended && d.mode==20u) {
      let soft=pow(max(0.,1.-abs(2.*v.uv.x-1.)),1.04)*(1.-smoothstep(.53,1.,1.-v.uv.y));
      return vec4f(v.tint.rgb,soft*.045);
    }
    if (v.point.y<.001 || d.mode==23u) {checkOpenings(v.point,d.mode);}
  }
  let p=v.point;
  let ray=p-camera.eye.xyz;
  let dist=length(ray);
  let finish=readFinish(v,d,front,dist);
  if (finish.kind==8u || finish.kind==9u) {return finish.tex;}
  let n=finish.normal;
  let a=abs(normalize(v.normal));
  let xy=finish.xy;
  let tex=finish.tex;
  let surfaceColor=tex;
  var albedo=finish.albedo;
  let aim=normalize(ray);
  if (!fullCoverage) {
    if (blended && d.mode==6u) {return bottleGlass(p,finish,aim);}
    if (d.mode==44u) {return candle(v.uv);}
    if (blended && (d.mode==50u || d.mode==51u)) {return oilFilm(d.mode,v.uv,finish,aim);}
    if ((blended && d.mode==35u) || d.mode==36u) {return autoGlass(v,d.mode,finish,aim,front);}
    if (blended && d.mode==34u) {return tinyPrism(finish,aim);}
    // These two planar images have already been exposed. Their glass and
    // silver still use the same normals and texture derivatives as before.
    if (d.mode==3u) {
      if (!front) {discard;}
      return glazing(v,3u,finish,aim,0.,vec3f(0.),vec3f(0.));
    }
    if (blended && d.mode==2u) {
      return glazing(v,2u,finish,aim,0.,vec3f(0.),vec3f(0.));
    }
  }
  let alignment=max(0.,dot(aim,camera.sun.xyz));
  let up=n.y*.5+.5;
  let sunGain=camera.sun.w;
  let skyGain=camera.sky.w;
  let night=camera.flags.w;
  let sunSpec=camera.silverCenter.w;
  let depth=max(-4.-p.x,p.x-15.35);
  let yard=smoothstep(10.886,11.168,depth);
  let ground=select(0.,-.12,p.x>1.65 && p.x<9.65);
  let level=select(-1,clamp(i32(floor((p.y-4.065)/3.15)),0,3),p.y>4.07 && depth>0.);
  let deck=4.1+3.15*f32(level);
  let rise=p.y-select(ground,deck,level>=0 && depth<11.07);
  var ao=floorLight(p,level,rise);
  var inside=smoothstep(-.54,.91,depth)*(1.-smoothstep(13.42,13.58,p.y))*(1.-yard);
  if (p.y>13.3 && depth>7.6 && depth<11.3) {
    let q=p+n*.09;
    let dq=max(-4.-q.x,q.x-15.35);
    let uq=(fract((q.z+3.)/10.)*10.-5.)*select(1.,-1.,q.x<5.675);
    let hh=lamps.headhouse[shopAt(p)];
    if (dq>7.94 && dq<11. && uq>hh.x+.074 && uq<hh.y-.074 && q.y<13.6+hh.z) {
      inside=1.;
      if (abs(n.y)<.5) {ao=mix(ao,1.,.85);}
    }
  }
  // Project floor contact shadows away from the window.
  if (!reflectionPass && inside>.5 && n.y>.6 && rise<.05 && depth<7.8) {
    let uv=(p.xz+24.)/vec2f(59.,42.);
    let glass=vec2f(select(-1.,1.,p.x<5.675)/59.,0.);
    let thrown=min(floorAO(uv+glass*.3,level),.4+.6*floorAO(uv+glass*.68,level));
    ao=min(ao,mix(1.,thrown,.9*exp(-max(0.,depth)*.22)));
  }
  let well=yard*(1.-smoothstep(11.8,15.33,p.y))*(1.-smoothstep(18.3,22.,depth));
  // Derivatives need the whole quad even when only one lane enters
  // the room or receives a beam through a window.
  let footprint=length(fwidth(p));
  let shade=(1.-inside)*sunlight(p,n,v.clip.xy,footprint)*(1.-well*(1.-smoothstep(10.32,14.27,p.y)));
  if (blended && (d.mode==39u || d.mode==40u)) {return roofGlass(v,d.mode,finish,aim,inside,shade);}
  let nearFloor=1.-smoothstep(0.,.5,rise);
  let key=max(0.,dot(n,camera.sun.xyz));
  var sky=mix(mix(vec3f(.373,.281,.231),vec3f(.30,.26,.25),camera.screen.w),
      mix(vec3f(.708,.768,.852),vec3f(.52,.63,.86),camera.screen.w),up)*skyGain*camera.sky.xyz;
  let eastBounce=smoothstep(.09,.75,-n.x)*smoothstep(1.5,13.,p.x)*(1.-smoothstep(15.2,15.6,p.x));
  sky+=vec3f(.24,.15,.075)*eastBounce*(1.-.38*smoothstep(2.,14.,p.y))*sunGain/1.75;
  sky+=vec3f(.052,.036,.031)*(1.-abs(n.y))*skyGain/.72;
  sky=yardLight(p,n,a.y,finish.g.g,depth,well,sky,&albedo,&ao);
  sky*=1.-.19*nearFloor*(1.-up);
  let direct=vec3f(1.29,.99,.59)*camera.tint.xyz*sunGain*shade*(.058+.99*key);
  sky+=streetAmbient(p,up)*(1.-inside);
  sky=mix(sky,(vec3f(.146,.119,.112)+vec3f(.137,.154,.185)*up)*camera.flags.y,inside);
  if (ground< -.1 && p.y<.24) {
    sky=max(sky,vec3f(.51,.466,.449));
    ao=max(ao,.57);
  }
  var outdoor=vec3f(0.);
  if (inside<1.) {outdoor=streetLights(p,n)*(1.-inside);}
  var room=RoomLighting();
  if (inside>0.) {
    room=roomLighting(v,d,finish,aim,inside,sky,outdoor,ao,footprint);
    sky=room.amb;
    ao=room.ao;
  } else {
    room.direct=outdoor;
  }
  let stairs=inside*smoothstep(7.77,8.2,depth)*(1.-smoothstep(.19,.67,abs(n.y)));
  let reflectedFloor=vec3f(.11,.075,.042)*nearFloor*max(0.,1.-dist*.4)*(1.-stairs);
  let ambient=sky+tinyAmbient(p,n,&ao)+reflectedFloor;
  var light=ambient+direct;
  var practical=room.direct;
  if (!fullCoverage) {
    if (finish.kind==10u || finish.kind==11u) {return neonSign(p,finish,light,outdoor);}
    if (blended && d.mode==45u) {return projection(p,aim,dist,room.quiet);}
    if (d.mode==46u) {return cinema(v.uv,room.quiet,albedo*(ambient+practical));}
    // Loose paper (relief.js) takes its ink density from the unmodified
    // face. Apply the fibres after the room has lit the original stock.
    // Rigid labels and signs have their own response in mode 13.
    if (finish.kind==1u) {
      let margin=min(.5-abs(v.uv.x-.5),.5-abs(v.uv.y-.5));
      let rim=1.-smoothstep(.0005,.006,margin);
      let pulp=steadyFinish(grain,xy*vec2f(47.,194.),footprint*358.*194.).rgb;
      let rough=.126*(pulp.r-.5)+.071*(pulp.g-.5);
      let ink=1.-dot(albedo,vec3f(.257,.658,.085));
      if (!front) {albedo=mix(vec3f(.952,.867,.737),albedo,.49);}
      let back=max(0.,dot(-n,camera.sun.xyz));
      let daylight=max(light,vec3f(.501,.412,.31))+vec3f(.29,.218,.14)*(.44+.68*back)*(1.-.67*ink);
      light=mix(daylight,.055+light,inside);
      albedo=mix(albedo,tex.rgb*v.tint.rgb,.8)*(1.+finish.macroWeight*rough-.325*rim);
      let white=max(light.r,max(light.g,light.b));
      let gain=camera.white.w*exposure.x;
      let limit=mix(1.21,.82,night)/max(.5,gain);
      light*=min(1.,limit/max(.001,white));
      practical*=mix(vec3f(1.-.84*night),1./(1.+.24*practical*gain),inside);
    }
    if (finish.kind==7u) {light+=vec3f(.202,.189,.16)*(.85+.47*(1.-abs(dot(aim,n))));}
    if (blended && d.mode==25u) {
      return glazing(v,25u,finish,aim,inside,light+practical,room.reflection);
    }
    if (finish.kind==14u) {
      let power=lanternPower(p.z);
      var glass=mix(vec3f(.31,.39,.42),vec3f(.097,.121,.114),abs(dot(n,aim)));
      glass+=vec3f(.22,.26,.29)*pow(max(0.,dot(reflect(aim,n),normalize(vec3f(.35,.13,.8)))),22.);
      let glow=vec3f(1.92,1.48,.793)*(.73+.27*sin(v.uv.y*3.14));
      return vec4f(mix(glass*(.84+.303*shade),glow,power),1.);
    }
  }
  let opal=smoothstep(.45,.78,min(albedo.g,albedo.b));
  if (d.mode==4u) {
    let facing=max(0.,dot(n,-aim));
    let rim=min(1.,abs(v.uv.y-.4)*1.7);
    let lit=mix(vec3f(.46,.31,.17),vec3f(1.),pow(facing,.85))*(1.-.5*rim*rim);
    light=vec3f(1.32,1.15,.94)*mix(mix(vec3f(.6,.47,.33),vec3f(1.),pow(facing,.55)),lit,night);
    let glass=smoothstep(.135,.30,albedo.g-albedo.r);
    let edge=abs(dot(n,aim));
    light+=opal*vec3f(.47,.39,.202);
    light*=mix(1.,.26+.45*edge,glass);
    light+=glass*vec3f(.45,.31,.45)*pow(1.-min(1.,edge),3.);
    light*=glowPower(p,depth,room.quiet);
    practical=vec3f(0.);
    ao=1.;
  }
  // Both opaque geometry and masked cards transmit the sun.
  if (d.mode>=9u && d.mode<=12u) {
    let skyScale=mix(1.,skyGain,.8)*(1.-.9*night);
    let keyScale=mix(1.,sunGain,.75)*sunGain/1.75*shade;
    if (d.mode==9u) {light=vec3f(.65,.55,.45)*skyScale+vec3f(.67,.57,.35)*keyScale;}
    if (d.mode==10u) {
      light=ambient*.771+vec3f(.17,.228,.143)*skyScale+vec3f(.831,.623,.358)*keyScale*(.35+abs(dot(n,camera.sun.xyz))*.647);
    }
    if (d.mode==11u) {
      light=vec3f(.75,.7,.58)*skyScale+vec3f(.59,.49,.33)*keyScale*(.4+abs(dot(n,camera.sun.xyz))*.6)
          +vec3f(1.,.656,.338)*.16*v.uv.y;
    }
    let transmit=max(0.,-dot(n,camera.sun.xyz));
    let rimLight=1.-smoothstep(0.,.322,min(min(v.uv.x,1.-v.uv.x),min(v.uv.y,1.-v.uv.y)));
    light+=vec3f(1.,.777,.287)*(mix(1.,sunGain,.7)*sunGain/1.75)*(.555+.243*rimLight+.249*tex.g)*transmit*(.154+.92*shade);
  }
  if (d.mode==13u) {
    let paper=mix(vec3f(.9,.82,.73),vec3f(1.17,1.04,.87),shade)*mix(1.,.16,night);
    let readLight=light+practical;
    light=mix(paper+outdoor,vec3f(.031)+readLight*1.48/(1.+.77*readLight),inside);
    practical=vec3f(0.);
  }
  if (d.mode==12u) {light+=vec3f(.137,.099,.062)*(.4+.6*shade);}
  light+=tinyLamps(p,n);
  if (!reflectionPass) {light+=television(p,n);}
  if (blended && d.mode==41u) {return runningWater(p,n,aim,light+practical);}
  ao*=soleLight(p,n);
  let spec=finish.specScale*tinySpecular(n,aim,dist)*shade*sunSpec;
  var col=albedo*(light*mix(mix(.32,.1,inside),1.,ao)+practical*mix(.62,1.,ao))+spec*vec3f(.27,.205,.14);
  if (!reflectionPass && inside>0.) {col+=roomHighlights(v,d,finish,aim,room);}
  col*=finish.mottle;
  if (!fullCoverage) {
    if (finish.kind==13u) {col=porcelain(col,n,aim,light,practical,shade,inside);}
    if (d.mode==42u) {
      let rim=pow(1.-saturate(abs(dot(aim,n))),3.82);
      let bloom=pow(max(dot(reflect(aim,n),normalize(vec3f(.533,1.,.31))),0.),11.);
      col=albedo*(vec3f(.355,.335,.309)+.6*light)*(.939+.119*finish.detail+.093*finish.fine);
      col+=vec3f(.073,.076,.079)*(.66*rim+.71*bloom+spec*1.79);
    }
    if (d.mode==43u) {
      let gloss=pow(1.-saturate(abs(dot(aim,n))),2.);
      col=albedo*mix(light,vec3f(.77,.756,.714),.57)*(.971+.071*finish.fine);
      col+=vec3f(.11,.104,.104)*gloss*(1.+.29*finish.fine)+vec3f(.26,.213,.171)*spec;
    }
  }
  if (d.mode==37u) {col=enamel(p,aim,finish,light,outdoor,ao,shade,inside);}
  if (blended && d.mode==38u) {
    let r=reflect(aim,n);
    col=mix(col,vec3f(.49,.53,.59),.16+.22*smoothstep(.34,.66,finish.g.r));
    col+=pow(max(0.,dot(r,camera.sun.xyz)),4.)*vec3f(1.,.656,.338)*.24*shade*sunSpec;
    if (captured() && depth<0.) {col=mix(col,surroundings(r,1.42),.29);}
  }
  if (d.mode==14u) {col=kerbMetal(p,finish,aim,depth,inside,shade,sunSpec,dist,room.lamp,room.roomFill,col);}
  if (!fullCoverage) {
    if (finish.kind==12u) {
      // Cast alloy, including the lettered coal-hole cover. Its broad sky
      // bands and filtered reflection replace the diffuse response.
      let reflected=reflect(aim,n);
      let edge=pow(1.-saturate(abs(dot(aim,n))),3.);
      let band=1.-smoothstep(.048,.185,abs(reflected.y-.177-.112*reflected.x));
      let arc=1.-smoothstep(.073,.189,abs(reflected.y+.283));
      let blank=smoothstep(-.29,.625,reflected.y);
      let skyColor=vec3f(.193,.237,.294)*blank+vec3f(.339,.32,.28)*band+vec3f(.175,.158,.144)*arc;
      let grit=smoothstep(.59,.859,finish.pore.r+.268*finish.detail);
      let image=alloyImage(p,reflected,grit,depth);
      col=albedo*(light*.216+vec3f(.086,.072,.061)+skyColor*.794+.173*edge+.27*spec+image)
          *(.975+.031*finish.detail+.024*finish.fine-.091*grit);
    }
    if (roadPass || (blended && d.mode==1u)) {col=roadFinish(v,d,finish,col,light,aim,dist,shade,ao,sunSpec);}
    col=tinyFinish(v,d.mode,finish,col,light,aim,dist,shade);
  }
  if (d.mode!=4u) {
    let burrow=p.y<.24 && p.x< -11.04 && p.x> -11.98 && abs(p.z-4.46)<1.52;
    col*=mix(1.,select(.716,.56,burrow),inside);
    if (!reflectionPass) {col=darkroom(p,finish,col);}
  }
  if (p.y<0. && d.mode!=4u) {col=belowLight(p,n,xy,albedo,aim,d.mode,col);}
  if (tubeHaze(p)) {
    col=mix(col,vec3f(.035,.019,.011),1.-exp(-.54*dist));
  } else {
  let fog=1.-exp(-max(0.,dist-5.)*(camera.fog.w+camera.tint.w*pow(alignment,2.5)));
  col=mix(col,mix(vec3f(.74,.66,.7),vec3f(1.22,.86,.52)*mix(vec3f(1.),camera.tint.xyz,.6),
      pow(alignment,2.5))*camera.fog.xyz,fog);
  col+=vec3f(1.,.62,.24)*pow(alignment,19.)*.15*smoothstep(0.,14.,dist)*(camera.sun.w/1.75);
  }

  let alpha=surfaceColor.a*v.tint.a;
  let gain=camera.white.w*exposure.x;
  if (d.mode==13u) {
    let white=max(light.r,max(light.g,light.b))*gain;
    col*=mix(1.,min(1.,.855/max(.001,white)),inside*night);
  }
  col*=camera.white.xyz*gain;
  if (d.mode==4u) {
    let top=max(col.r,max(col.g,col.b));
    let open=max(night,inside);
    if (open>0. && top>.72) {
      let eased=.72+.26*tanh((top-.72)/.26);
      var soft=mix(col*(eased/top),eased*vec3f(1.,.94,.84),.3*smoothstep(1.,2.6,top));
      soft=mix(soft,eased*vec3f(1.,.965,.808),.46*smoothstep(1.,1.67,top)*opal);
      col=mix(col,soft,open);
    }
  } else if (d.mode!=5u) {
    col=film(col,inside);
  }
  if (blended && finish.kind==2u) {col*=1.+.18*(textureSample(grain,repeatTap,xy*47.).g-.5);}
  return vec4f(col,alpha);
}`;
