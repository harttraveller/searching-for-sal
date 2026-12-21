// STRIPING already has mode 24 in belowModes so that its mesh is cut at
// the grates. Keep the other ground details in the same per-draw mode word.
export const tinyModes = {
  SCATTER: 26,
  PILE: 27,
  FORAGER: 28,
  BRYUM: 29,
  GOSSAMER: 30,
  DEW: 31,
  FILM: 32,
  RAINPOOL: 33,
  PRISM: 34,
};

export const tinyLightWGSL = `
// Broadening a highlight as the normal varies across a pixel preserves
// its energy. It keeps aggregate and fibres from flashing as the eye moves.
fn tinySpecular(n:vec3f, dir:vec3f, dist:f32) -> f32 {
  if (reflectionPass) {
    return pow(max(0.,dot(n,normalize(camera.sun.xyz-dir))),28.);
  }
  let change=fwidth(n);
  let spread=dot(change,change)*(1.-smoothstep(.3,.6,dist));
  let sharpness=28./(1.+28.*spread);
  return pow(max(0.,dot(n,normalize(camera.sun.xyz-dir))),sharpness)*(sharpness+2.)/30.;
}

// Ambient light in the little rooms. Skip in reflections and above 4 m where
// inverse-square falloff from ground-level mouseholes is below 0.5/255.
fn tinyAmbient(p:vec3f, n:vec3f, ao:ptr<function,f32>) -> vec3f {
  if (reflectionPass) { return vec3f(0.); }
  var fill=vec3f(0.);
  if (p.y<4.) {
    var m=p-vec3f(-11.31,.155,4.46);
    var light=.044/(.011+dot(m,m));
    m=p-vec3f(-2.93,.16,-6.5);
    light+=.045/(.012+dot(m,m));
    m=p-vec3f(12.9,.13,-1.);
    light+=.033/(.012+dot(m,m));
    for (var i=0;i<2;i++) {
      m=p-vec3f(-11.71,.106,4.46+(f32(i)-.5)*.82);
      light+=.014*(.4+.6*max(0.,dot(n,-normalize(m))))/(.004+dot(m,m));
    }
    fill=vec3f(1.,.656,.338)*light*.79*(1.-smoothstep(2.5,4.,p.y));
  } else if (p.y>=13.546 && p.y<13.79 && abs(p.x-18.205)<.52 && abs(p.z+14.146)<.463) {
    // Sun between the slats over the winter nest.
    let q=p-vec3f(18.205,13.55,-14.146);
    let slot=1.-smoothstep(.044,.064,abs(underPhase(q.x+.0695+.12*q.y,.139)-.0695));
    let spill=1.-smoothstep(.20,.48,abs(q.z-.109+.69*q.x));
    let band=smoothstep(-.14,.38,-q.x-.43*q.z);
    fill+=vec3f(.223,.309,.443)*(1.-slot)*.87;
    fill+=vec3f(1.,.612,.296)*spill*(.34+.71*band)*(.56+.49*dot(n,camera.sun.xyz));
    *ao=max(*ao,.582);
  }
  return fill;
}

// Tiny Town's four pendants and the ember in the neighbouring room.
fn tinyLamps(p:vec3f, n:vec3f) -> vec3f {
  if (reflectionPass || p.y<0. || p.y>=1.48) { return vec3f(0.); }
  var light=vec3f(0.);
  if (p.y<.836 && abs(p.x-21.213)<.327 && abs(p.z-10.339)<.571) {
    let level=clamp(floor((p.y-.0034)/.208),0.,3.);
    let track=select(select(select(-.062,-.251,level<2.5),-.191,level<1.5),-.115,level<.5);
    let beam=vec3f(21.213,.1475+level*.208,10.525+track)-p;
    let bulb=(.18+max(0.,dot(n,normalize(beam))))*(1.-smoothstep(-.016,.026,-beam.y));
    light+=vec3f(1.,.614,.282)*(.18+bulb*.034/(.004+dot(beam,beam)));
    if (level<.5 && p.y<.038 && abs(p.x-21.367)<.046 && abs(p.z-10.271)<.081) {
      let wheat=vec3f(21.367,.0285,10.271)-p;
      light+=vec3f(1.,.572,.261)*(.32+.00077/(.00014+dot(wheat,wheat)));
    }
  }
  if (p.x>20.81 && p.x<21.61 && p.y<.973 && abs(p.z+2.11)<.77) {
    let ember=vec3f(21.307,.09,-2.293)-p;
    light+=vec3f(.68,.344,.137)*(.154+.097/(.057+dot(ember,ember)));
  }
  if (p.x< -19.05 && p.x> -21.87 && p.z< -19. && p.z> -22.88) {
    for (var i=0;i<2;i++) {
      let bulb=select(vec3f(-20.62,.275,-19.54),vec3f(-20.89,.275,-21.17),i==1)-p;
      let fall=1.-smoothstep(.17,1.16,length(bulb));
      light+=vec3f(.69,.48,.223)*fall*(.32+.68*max(0.,dot(n,normalize(bulb))));
    }
  }
  return light;
}
`;

export const tinyWGSL = tinyLightWGSL + `
// ground-life.js packs a rug sample location into R/G and its yarn value
// into B. Bend from the root before tapering the outer ring of geometry.
struct Ankle { p:vec3f, uv:vec2f, tint:vec4f }
fn atAnkle(mode:u32, root:vec3f, y:f32, point:vec3f, uv:vec2f, tint:vec4f) -> Ankle {
  var a=Ankle(point,uv,tint);
  if (mode<26u || mode>28u) {return a;}
  let offset=root.xz-camera.eye.xz;
  let dist=length(offset);
  var radius=1.;
  if (mode==27u) {
    let bend=1.-smoothstep(.004,.018,dist);
    let shift=offset*bend*.494*y;
    a.p=vec3f(point.x+shift.x,point.y-bend*(point.y-root.y)*.98,point.z+shift.y);
    a.uv=tint.rg;
    a.tint=vec4f(vec3f(tint.b)*(.58+.68*y),tint.a);
    radius=1.-smoothstep(.031,.051,dist);
  } else if (mode==26u) {
    radius=1.-smoothstep(.136,.196,dist);
  }
  a.p=root+(a.p-root)*radius;
  return a;
}

// striping.js supplies the actual raised millimetre-grid mesh. The bead
// cells are in world space so moving the mesh never moves the pattern.
fn paintBeads(p:vec2f, f:Finish, light:vec3f) -> vec3f {
  var grit=p*1713.;
  grit+=.347*sin(grit.yx*1.047+grit.xy*.273)+.61*sin(grit.yx*.378);
  let cell=floor(grit);
  let seed=fract(sin(vec2f(dot(cell,vec2f(19.04,1.095)),dot(cell,vec2f(5.92,23.3))))*186.191);
  let pt=(fract(grit)-.191-.618*seed)*(.89+.881*seed.y);
  let visible=1.-smoothstep(.41,1.12,length(fwidth(grit)));
  let bead=(1.-smoothstep(.189,.297,length(pt)))*visible;
  let specular=(1.-smoothstep(.021,.129,length(pt+vec2f(.074,-.111))))*visible*(.29+.84*seed.x);
  let hole=step(.826,seed.x);
  let side=smoothstep(.17,.978,f.normal.y);
  let base=vec3f(.651,.635,.553)*light*(.523+.488*side)*(.911+.253*f.detail+.16*f.fine);
  return base*(1.-bead*(.173+hole*.448))+vec3f(1.,.97,.859)*specular*(1.-hole)*1.091;
}

fn tinyPrism(f:Finish, dir:vec3f) -> vec4f {
  let rim=pow(1.-saturate(abs(dot(dir,f.normal))),3.6);
  let wear=smoothstep(.7,.94,f.pore.r+.251*f.detail+.28*abs(f.fine));
  var image=vec3f(.28,.32,.59);
  if (captured()) {image=surroundings(reflect(dir,f.normal),1.+1.348*wear);}
  let front=mix(f.albedo*.82,image,.173+rim*.663)+wear*.211;
  return vec4f(front,.116+.488*rim+.159*wear+(1.-abs(f.normal.y))*.29);
}

fn tinyFinish(v:Varyings, mode:u32, f:Finish, color:vec3f, light:vec3f,
              dir:vec3f, dist:f32, shade:f32) -> vec3f {
  let p=v.point;
  let n=f.normal;
  if (mode==24u) {return paintBeads(p.xz,f,light);}
  if (f.kind==3u) {return color*(.863+.238*f.detail+.174*f.fine);}
  if (mode==29u) {
    let bud=textureSample(grain,repeatTap,f.xy*318.).g;
    let transmission=smoothstep(.324,.996,v.uv.y+.73*(bud-.5));
    let moss=color*(.64+.47*v.uv.y+.677*bud);
    return moss+vec3f(.439,.413,.37)*(.43+.48*shade+.21*(1.-abs(dot(dir,n))))*transmission;
  }
  if (mode==30u) {
    if (dist>3.5) {discard;}
    let glint=pow(max(0.,dot(dir,camera.sun.xyz)),7.);
    return mix(color*.79,vec3f(1.47,1.08,.54),.88*glint+.07);
  }
  if (mode==31u) {
    let ray=reflect(dir,n);
    let rim=pow(1.-saturate(abs(dot(dir,n))),3.);
    let daylight=smoothstep(.29,.78,ray.y);
    let wetness=pow(max(0.,dot(ray,normalize(vec3f(.322,1.,.482)))),82.);
    var dew=color;
    if (captured()) {dew=mix(dew,surroundings(ray,2.2),.064+.243*rim);}
    return dew+vec3f(.144,.132,.117)*(daylight*.39+.63*rim+wetness*1.8);
  }
  if (mode==32u) {
    let fresnel=.04+.96*pow(1.-saturate(abs(dot(dir,n))),5.);
    let pits=textureSample(grain,repeatTap,p.xz*900.).r;
    return color*(.46+.16*pits)*(1.-fresnel)+vec3f(.46,.25,.07)*(1.-camera.flags.w)*fresnel;
  }
  if (mode==33u) {
    let ringlets=sin(length(p.xz-vec2f(.759,-.643))*174.-camera.screen.z*3.61);
    let ripple=(textureSample(grain,repeatTap,p.xz*vec2f(2.29,5.37)).rb-.5)*.087+ringlets*.003;
    let edge=length(v.uv-.5)*2.;
    var sky=vec3f(.364,.412,.522);
    if (captured()) {
      let ray=reflect(dir,normalize(vec3f(ripple.x,1.,ripple.y)));
      sky=surroundings(ray,1.58);
    }
    if (camera.eye.w==0. && camera.reflection.z==1.) {
      let image=wetSample(v.clip.xy/camera.screen.xy,ripple,1.04+.732*edge);
      sky=mix(sky,image,.81);
    }
    let fresnel=pow(1.-abs(dir.y),2.);
    let sheen=textureSample(grain,repeatTap,p.xz*2.).r;
    let base=mix(color*.39+vec3f(.052,.033,.016),sky,.33+.59*fresnel-.18*edge*edge);
    return base+.064*(.55+.5*cos(sheen*19.+vec3f(0.,2.1,4.2)+8.*dir.y))*smoothstep(.413,.59,sheen);
  }
  return color;
}
`;
