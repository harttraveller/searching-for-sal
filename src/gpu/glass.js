// Planar windows, shop cases and silvered mirrors return the photographed
// reflection directly. Running it through the film curve again clips light.
export const glassWGSL = `
// A skylight reflects the sky and glows from the room below. Preserve
// the diamond wire and the opacity of the accumulated dirt on old panes.
fn roofGlass(v:Varyings, mode:u32, f:Finish, dir:vec3f, inside:f32, shade:f32) -> vec4f {
  let n=f.normal;
  let reflected=reflect(dir,n);
  let sunDot=max(0.,dot(reflected,camera.sun.xyz));
  let rim=pow(1.-saturate(-dot(dir,n)),4.5);
  let night=camera.flags.w;
  let glow=roofGlassGlow(v.point);
  var cold=mix(vec3f(.23,.26,.25),vec3f(.554,.676,.781),max(0.,reflected.y));
  cold+=vec3f(1.,.669,.25)*(pow(sunDot,44.)*.403+pow(sunDot,540.)*.95)*shade;
  cold=cold*mix(1.,.14,night*(1.-inside))+glow*night;
  if (mode==39u) {return vec4f(mix(f.albedo*.619,cold,.52+rim*.42),.74+.22*rim);}
  let ss=(v.uv-.5)*vec2f(2.413,1.042)*29.62;
  let q=vec2f(ss.x-ss.y,ss.x+ss.y);
  let weave=abs(fract(q+.021*f.pore.rb)-.5);
  let wire=smoothstep(.458,.487,max(weave.x,weave.y))*(1.-smoothstep(.091,.525,fwidth(ss.y)));
  let crust=smoothstep(.36,.81,.44*f.pore.r+.46*f.g.r+.226*f.fine)*.178;
  let opacity=.186+.451*rim+crust+.6*night*length(glow);
  let stain=mix(cold,vec3f(.78,.674,.532),crust);
  return vec4f(mix(stain,vec3f(.246,.246,.221),wire),mix(opacity,.79,wire));
}

fn glazing(v: Varyings, mode:u32, f:Finish, dir:vec3f, inside:f32, light:vec3f, localReflection:vec3f) -> vec4f {
  let screen=v.clip.xy/camera.screen.xy;
  let at=vec2f(1.-screen.x,screen.y);
  let p=v.point;
  let n=f.normal;
  let side=.5-abs(v.uv-.5);
  let distanceToEdge=min(side.x,side.y);
  let flip=vec2f(1.,-1.);
  if (mode==3u) {
    let delta=p-camera.silverCenter.xyz;
    var rad=vec3f(.146,.124,.096);
    if(camera.eye.w==0. && camera.reflection.w>0. && length(delta)<2.632 && abs(dot(delta,n))<.008) {
      let noise=textureSample(grain,repeatTap,p.yz*.94+p.xy*.62).rg-.5;
      let wear=smoothstep(.694,.873,f.pore.r+f.g.r*.17);
      let bevel=1.-smoothstep(0.,.016,distanceToEdge);
      let offset=noise*.002+.007*bevel*sign(v.uv-.5);
      rad=textureSampleLevel(silver,linearTap,at+flip*offset,.52+wear*.81).rgb;
      rad=mix(rad*vec3f(.963,.92,.836),vec3f(.491,.427,.36),.053+wear*.213+.24*bevel);
    }
    return vec4f(rad,1.);
  }
  let rim=pow(1.-saturate(abs(dot(dir,n))),3.5);
  let dust=smoothstep(.62,.86,.6*f.g.r+.4*f.g.b);
  let edge=1.-smoothstep(0.,.033,distanceToEdge);
  if(mode==25u) {
    let reflected=reflect(dir,n);
    var glint=pow(max(0.,dot(reflected,normalize(vec3f(.3,1.,.16)))),19.);
    let windowLight=(1.-smoothstep(.19,.472,abs(reflected.y-.12)))*smoothstep(.54,.74,-reflected.x*sign(p.x));
    let frame=1.-smoothstep(.071,.102,abs(fract(2.8*reflected.z)-.5));
    glint+=windowLight*(.214+.793*frame);
    glint*=mix(1.,min(1.,.19+lamps.hour.x),inside);
    glint+=(edge*.39+rim*.64)*min(1.,dot(light,vec3f(.32,.53,.15)));
    let flash=dot(localReflection,vec3f(.3,.59,.11));
    return vec4f(mix(vec3f(.357,.414,.448),vec3f(1.,.913,.782),glint+rim*.589)+localReflection,
                 min(.9,.054+.44*rim+.177*edge+.26*glint+.41*flash));
  }
  let left=p.x<0.;
  let street=select((camera.eye.x<15.35),(camera.eye.x> -4.),left);
  let enabled=select(camera.reflection.y,camera.reflection.x,left);
  var reflected=vec3f(.18,.17,.154);
  if (camera.eye.w==0. && enabled>.5) {
    let bend=textureSample(grain,repeatTap,vec2f(p.z*.23,p.y*.29)).rb-.5;
    let sampleAt=at+flip*(bend*vec2f(.0037,.002)+vec2f(f.g.b,f.fine)*.00056);
    let lod=max(0.,.35*rim+.32*dust);
    if (left) {reflected=textureSampleLevel(west,linearTap,sampleAt,lod).rgb;}
    else {reflected=textureSampleLevel(east,linearTap,sampleAt,lod).rgb;}
  } else if (captured()) {
    reflected=surroundings(reflect(dir,n),2.1);
    if (camera.eye.w!=0.) {reflected=reflected*.32+vec3f(.082,.067,.047);}
  }
  var behind=0.;
  if (street && p.y>4.065) {
    let index=2*i32(clamp(floor((17.-p.z)/10.),0.,3.))+select(0,1,p.x>10.);
    let row=index+8*i32(clamp(1.+floor((p.y-4.065)/3.15),1.,3.));
    behind=camera.flags.w*smoothstep(0.,.02,lampAt(row,8).y);
  }
  let alpha=select(.139+.27*rim,mix(.468,.13,behind)+mix(.343,.5,behind)*rim,street);
  let drip=textureSample(grain,repeatTap,vec2f(p.z*3.4,p.y*.116)).b;
  let patina=.068*dust+.044*edge+.045*smoothstep(.72,.86,drip);
  reflected=mix(reflected*vec3f(.939,1.,.994),vec3f(.725,.68,.54),patina);
  return vec4f(reflected,select(1.,alpha+patina*.57,camera.eye.w==0.));
}`;
