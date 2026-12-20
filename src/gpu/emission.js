// The luminous surfaces in render.js use their own exposure. Opaque
// emitters still cut the same holes in both depth and colour passes.
export const emissionWGSL = `
fn additiveLight(v:Varyings, mode:u32) -> vec4f {
  if (camera.eye.w!=0.) {discard;}
  if (mode==49u) {return textureSample(paint,brush,v.uv);}
  if (mode==47u) {
    let fall=1.-smoothstep(0.,1.,length(v.uv-.5)*2.);
    return vec4f(v.tint.rgb*lamps.poolGain,fall*fall);
  }
  // Light escaping below a door follows the switches in the room.
  let p=v.point;
  let lengthwise=abs(v.uv.x-.5);
  let fall=abs(v.uv.y-.5)*2.;
  let width=1.-smoothstep(.362,.498,lengthwise);
  let light=width*exp(-fall*3.76)*(1.-smoothstep(.78,1.,fall));
  let low=1.-smoothstep(.2,1.3,distance(p,camera.eye.xyz));
  let facing=abs(normalize(p-camera.eye.xyz).y);
  let weight=select(.049*low,.318-.283*low,abs(v.normal.y)>.58);
  let level=i32(clamp(1.+floor((p.y-4.065)/3.15),0.,3.));
  let power=lampAt(streetLot(p)+8*level,8).y;
  let spill=max(smoothstep(0.,.012,power),.42*lamps.hour.y);
  return vec4f(v.tint.rgb*(.887+.116*facing),light*weight*spill);
}

fn neonSign(p:vec3f, f:Finish, irradiance:vec3f, outdoor:vec3f) -> vec4f {
  let time=camera.screen.z;
  var tube=1.;
  if (f.kind==11u && underPhase(time,9.17)<.423) {tube=.19+.65*step(.23,sin(time*64.));}
  let lit=shopIsOpen(p);
  let bulb=f.albedo*tube*vec3f(1.71,1.33,1.17)*lit;
  return vec4f(bulb+(1.-lit)*f.albedo*(.06+irradiance*.25+outdoor*.3),1.);
}

fn candle(uv:vec2f) -> vec4f {
  let time=camera.screen.z;
  let flow=uv*vec2f(1.18,.46)-vec2f(.03,.75)*time;
  let gust=textureSample(grain,repeatTap,flow*.47).r;
  let x=uv.x+.061*(gust-.5)+.018*sin(15.*uv.y+5.*time);
  let tongue=textureSample(grain,repeatTap,vec2f(x*1.8,uv.y*.36-time*.85)).b;
  var intensity=.84*gust+.47*tongue+.28*abs(sin(x*21.))-.91*uv.y-.28;
  intensity-=pow(abs(2.*x-1.),3.)*.76;
  if (intensity<.06) {discard;}
  let flame=mix(vec3f(.86,.14,.019),vec3f(1.,.77,.12),smoothstep(.04,.44,intensity));
  return vec4f(mix(flame,vec3f(1.,1.,.82),smoothstep(.35,.68,intensity)),1.);
}

// Integrate dust between the projector and screen in world space.
fn projection(p:vec3f, dir:vec3f, dist:f32, quiet:f32) -> vec4f {
  let travel=min(dist,3.8);
  var weight=0.;
  for (var k=0;k<12;k++) {
    let pos=p-dir*(travel*(f32(k)+.5)/12.);
    let f=(-5.584-pos.x)/3.002;
    let aperture=vec2f(.046,.033)+f*vec2f(1.226,.717);
    let beam=(pos.zy-vec2f(15.734,5.386)-vec2f(-.676,.308)*f)/max(vec2f(.001),aperture);
    let fall=1.-smoothstep(.3,1.35,dot(beam,beam));
    weight+=fall*step(0.,f)*step(f,1.)/(.12+max(f,0.));
  }
  let time=camera.screen.z;
  let dust=textureSample(grain,repeatTap,p.zy*.24+time*.017).g;
  return vec4f(vec3f(.98,.84,.55),min(.35,weight*travel*.004)*(.74+.085*cos(113.*time)+.39*dust)*(1.-quiet));
}

// The projector's seven shots use six frames from the same contact
// sheet as the prints, then the hand-drawn taxi.
const filmFrames=array<f32,7>(0.,14.,1.,2.,7.,4.,8.);
fn cinema(uv:vec2f, quiet:f32, wall:vec3f) -> vec4f {
  let time=camera.screen.z;
  let frame=floor(time*24.);
  let shot=underPhase(frame/94.,7.);
  let run=fract(shot);
  let loc=uv-.5;
  let jump=(textureSample(grain,repeatTap,vec2f(frame*.0712,.571)).rg-.5)*.009;
  var picture=vec3f(0.);
  if (shot>=6.) {
    let x=uv.x+time*.087;
    let building=.18+.661*fract(sin(floor(x*10.)*3.671)*23.39);
    picture=mix(vec3f(.98,.763,.484),vec3f(.23,.148,.137),step(uv.y,building));
    if (fract(x*45.)>.53 && fract(uv.y*15.)>.4 && uv.y<building-.065) {picture*=2.7;}
    if (uv.y<.196) {picture=vec3f(.183,.149,.151);}
    if (uv.y<.109 && uv.y>.084 && fract(4.*uv.x+time*.922)>.62) {picture+=.47;}
    let taxi=vec2f((uv.x-.467-.174*sin(time))*2.3,uv.y-.245);
    if ((abs(taxi.x)<.36 && abs(taxi.y)<.084) || (abs(taxi.x+.05)<.2 && abs(taxi.y-.122)<.086)) {
      picture=vec3f(1.,.738,.183);
    }
    if (length(vec2f(abs(taxi.x)-.225,taxi.y+.087))<.073) {picture=vec3f(.09);}
  } else {
    let mount=loc*(1.02-.139*run)*vec2f(.904,.586)+vec2f(.472+.06*run,.511+.035*sin(1.3*shot))+jump;
    let photo=filmFrames[i32(shot)];
    let cell=vec2f(photo%4.,3.-floor(photo*.25));
    let clip=textureSample(paint,brush,(cell+mount)*.25).rgb;
    picture=clip*vec3f(1.07,.995,.887)+vec3f(.07,.055,.054);
  }
  let coarse=textureSample(grain,repeatTap,uv*vec2f(2.,1.)+vec2f(.123,.713)*frame).r;
  let scuff=fract(3.*(uv.x+jump.x+.003*cos(time*2.7)));
  let scratch=(1.-smoothstep(0.,.002,min(scuff,1.-scuff)))*coarse;
  picture*=(1.17-.69*dot(loc,loc))*(.961+.039*cos(time*70.));
  picture+=.133*(coarse-.5)+.24*scratch;
  if (run<.014) {picture+=.134;}
  return vec4f(mix(picture,wall*.6,quiet),1.);
}

fn television(p:vec3f, n:vec3f) -> vec3f {
  if (p.y<=10.4 || p.x<=15.48 || p.z<=11.31 || p.z>=15.92) {return vec3f(0.);}
  let time=camera.screen.z;
  let screen=vec3f(17.176,11.356,11.337)-p;
  let glow=saturate(-screen.z*.83)*max(0.,dot(n,screen))/pow(1.+dot(screen,screen),1.67);
  return vec3f(.26,.63,1.27)*glow*(1.+.111*sin(time*11.)+.18*sin(time*.77))
      *(1.+camera.flags.w*(.9+.5*step(.6,fract(time*.43))));
}

fn darkroom(p:vec3f, f:Finish, col:vec3f) -> vec3f {
  if (p.y>10.38 && p.y<13.36 && p.z< -19.91 && p.x< -6.821 && p.x> -9.455) {
    let v=vec3f(-8.883,13.088,-21.766)-p;
    let strength=smoothstep(20.,20.51,-p.z)*smoothstep(6.88,7.178,-p.x)*(1.-smoothstep(9.276,9.45,-p.x));
    let light=(.092+.91*max(0.,dot(f.normal,normalize(v))))/(.721+.213*dot(v,v));
    return mix(col,col*vec3f(.347,.146,.118)+f.albedo*vec3f(.953,.116,.027)*(.177+.763*light),strength);
  }
  if (f.kind==4u && p.y>4.1 && p.y<4.137 && abs(p.x+6.501)<.044 && abs(p.z-16.249)<.112) {
    let transmission=1.01+.092*cos(113.*camera.screen.z)+.19*max(0.,f.normal.x);
    return col+vec3f(.976,.7,.432)*f.tex.rgb*f.tex.rgb*transmission;
  }
  return col;
}
`;
