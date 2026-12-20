// Materials that return reflected colour or transmitted light before the
// ordinary film curve. Keep the source coverage for translucent surfaces.
export const coatingsWGSL = `
fn bottleGlass(p:vec3f, f:Finish, dir:vec3f) -> vec4f {
  let ray=reflect(dir,f.normal);
  let rim=pow(1.-saturate(abs(dot(f.normal,dir))),2.);
  let beam=smoothstep(.409,.753,ray.y);
  let bloom=pow(max(0.,dot(ray,normalize(vec3f(.544,.582,-.288)))),28.);
  let film=textureSample(grain,repeatTap,p.xz*1.31+p.xy*.73).r;
  let cloud=smoothstep(.521,.715,film+.211*f.pore.g);
  var shell=f.albedo*mix(.522,1.14,beam)+vec3f(.256,.214,.18)*rim;
  shell+=vec3f(.397,.382,.296)*bloom+.119*cloud*(.49+.48*cos(vec3f(0.,2.,4.)+21.*film+7.*rim));
  return vec4f(shell,.29+.331*rim+.19*cloud);
}
fn runningWater(p:vec3f, n:vec3f, dir:vec3f, light:vec3f) -> vec4f {
  let run=p.y*84.+camera.screen.z*17.;
  let waves=sin(run+3.*sin(run*.371+p.x*83.))+sin(p.z*147.+run*.73);
  let ray=reflect(dir,normalize(n+vec3f(.067,.114,.036)*waves));
  let rim=pow(1.-saturate(abs(dot(dir,n))),2.);
  let band=smoothstep(.75,.981,abs(ray.x*.79+ray.y*.61));
  let water=mix(vec3f(.21,.36,.42),vec3f(.89,.96,1.),.23+.64*band+.19*rim);
  let gain=min(1.6,camera.white.w*exposure.x);
  return vec4f(water*clamp(light,vec3f(.07),vec3f(1.))*gain,.27+.46*rim+.14*band+.029*waves);
}
fn porcelain(col:vec3f, n:vec3f, dir:vec3f, light:vec3f, practical:vec3f, shade:f32, inside:f32) -> vec3f {
  let ray=reflect(dir,n);
  let specular=.057+.52*pow(1.-saturate(abs(dot(n,dir))),4.);
  let bounce=mix(vec3f(.23,.17,.12),vec3f(.59,.65,.68),smoothstep(-.6,.75,ray.y));
  var glaze=mix(col,bounce*saturate(light+practical),specular*.52);
  glaze+=pow(max(0.,dot(ray,camera.sun.xyz)),131.)*shade*vec3f(.975,.734,.459)*(1.-inside);
  glaze+=.087*saturate(light)*smoothstep(.92,.998,dot(ray,normalize(vec3f(.528,.759,.026))));
  return glaze;
}

// A broken oil film on the road, with the same drop periods, diffraction
// bands and moving meniscus as clearcoat.js.
fn oilFilm(mode:u32, coords:vec2f, f:Finish, dir:vec3f) -> vec4f {
  let age=underPhase(camera.screen.z,select(4.73,5.8,mode==50u))-.124;
  let v=(coords-.5)*2.;
  let uv=mat2x2f(.84,.54,-.54,.84)*v;
  let oil=textureSample(grain,repeatTap,uv*.157).rgb;
  let warp=.079*sin(uv.yx*6.132+uv*3.53)+.026*cos(11.64*uv+.213);
  var d=length((uv+warp)*vec2f(1.,1.41)+vec2f(.093,.023))+.047*(oil.g-.5)+.015*f.fine;
  let bubble=length(uv+vec2f(.53,.38))+.063*f.detail;
  d=min(d,.641+bubble);
  if (d>.875) {discard;}
  let ringAge=length(v)-age*1.56;
  let envelope=(1.-smoothstep(0.,.358,abs(ringAge)))*(1.-smoothstep(.16,.84,age))*step(0.,age);
  let wave=envelope*cos(58.*ringAge);
  let film=2.3+.28*d+.107*oil.r+.063*wave+.005*f.fine;
  let n=normalize(vec3f((.016*oil.x-.008)+wave*.093*v.x,1.,(.019*oil.b-.009)+wave*.093*v.y));
  let facing=max(0.,-dot(dir,n));
  let tint=.5+.5*cos((film+.146*facing)*sqrt(.58+.42*facing*facing)*vec3f(14.1,17.8,20.3));
  let reflected=reflect(dir,n);
  var col=vec3f(.052,.042,.039)+tint*vec3f(.102,.087,.113)*(.59+.368*oil.b);
  let sky=smoothstep(.666,.928,abs(reflected.x));
  col+=vec3f(.16,.22,.25)*sky+.224*max(0.,wave);
  col*=.88+.18*oil.g;
  return vec4f(col,(1.-smoothstep(.48,.867,d))*.87);
}
`;
