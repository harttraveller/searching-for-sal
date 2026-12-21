// These small sky details fit the normal scene buffers. The UVs on birds
// hold wing position and feather tone. The tint holds the current beat.
export const flightWGSL = `
fn plumage(kind:u32, tone:f32) -> vec3f {
  let white=vec3f(.93,.92,.89);
  let blue=vec3f(.55,.58,.64);
  let neck=vec3f(.3,.36,.38);
  let coat=select(white,blue,kind==3u || kind==5u);
  let markings=array<vec3f,7>(white,white,vec3f(.86,.85,.83),vec3f(.22,.24,.28),neck,neck,vec3f(.55,.36,.3));
  let stripe=markings[kind];
  if (tone>5.5) {return vec3f(.014,.01,.009);}
  if (tone>4.5) {return vec3f(.82,.66,.62);}
  if (tone<.5) {return coat;}
  if (tone>2.5 && tone<3.5) {return mix(coat,stripe,.6);}
  return stripe;
}

fn flightVertex(pos:vec3f,normal:vec3f,uv:vec2f,m:mat4x4f,beat:vec4f,d:Draw,id:u32) -> Varyings {
  var p=pos;
  var n=normal;
  var col=vec3f(1.);
  let a=beat.x;
  let w=abs(uv.x);
  if (d.mode==59u) {
    // The goose's hand lags the arm on the downstroke.
    let s=sin(a)+.25*sin(2.*a);
    let hand=max(w-.39,0.);
    p.y+=s*.55*w-.06*w-.30*cos(a)*hand;
    p.z-=sign(p.z)*(.12*s*s*w+.05*cos(a)*hand);
    p.x-=.06*cos(a)*w*w;
    let back=vec3f(.27,.23,.2)*(1.22-uv.y);
    let feather=select(back,vec3f(.78,.7,.62),uv.y>.5);
    col=select(feather,vec3f(.05,.05,.06),uv.y>.9)*(.55+.45*(.55+.45*cos(a)));
    col+=vec3f(1.,.75,.5)*.18*max(0.,camera.sun.y+.2)*select(.3,1.,uv.y>.5 && uv.y<.9);
  } else if (d.mode==60u) {
    let kind=u32(beat.z*.5);
    let amp=beat.z-2.*f32(kind);
    let extension=beat.y;
    if (w>0.) {p.z*=mix(.24,1.,extension);}
    p.x-=(1.-extension)*.1*w;
    p.y+=(1.-extension)*.018*w;
    let s=sin(a)+.2*sin(2.*a);
    p.y+=extension*(amp*s*.17*w+.03*w*(1.-amp));
    p.x-=extension*amp*.03*cos(a)*w*w;
    col=plumage(kind,uv.y);
  } else if (d.mode==61u) {
    let rgb=u32(uv.x);
    let c=vec3f(vec3u(rgb>>16u,(rgb>>8u)&255u,rgb&255u))/255.;
    col=select(c/12.92,pow((c+.055)/1.055,vec3f(2.4)),c>vec3f(.04045));
    n=normalize(mat3x3f(m[0].xyz,m[1].xyz,m[2].xyz)*normal);
  }
  let point=(m*vec4f(p,1.)).xyz;
  return Varyings(camera.vp*vec4f(point,1.),point,n,vec4f(col,1.),uv,id,vec3f(0.),vec3f(0.));
}

fn flightColor(v:Varyings,d:Draw) -> vec4f {
  let sun=camera.sun.xyz;
  let eye=camera.eye.xyz-v.point;
  var c=v.tint.rgb;
  if (d.mode==59u) {
    c=mix(vec3f(.5,.62,.78),c,clamp(1.15-length(eye)/900.,.45,.92));
  } else if (d.mode==60u) {
    // The wing flashes as it turns square to the low sun.
    let n=normalize(cross(dpdx(v.point),dpdy(v.point)));
    let f=abs(dot(n,sun));
    c*=.42+.58*f;
    c+=vec3f(1.,.82,.62)*pow(f,9.)*.38*max(0.,sun.y+.25);
    c*=1.-.45*d.paper.x;
    c=mix(vec3f(.55,.62,.74),c,clamp(1.12-length(eye)/600.,.5,.97));
  } else {
    let dir=normalize(eye);
    var n=normalize(v.normal);
    if (dot(n,dir)<0.) {n=-n;}
    let key=max(0.,dot(n,sun));
    c*=vec3f(.6,.6,.64)*(.16+.3*max(0.,n.y))+vec3f(1.,.79,.55)*key*1.05+vec3f(.52,.38,.3)*.25*max(0.,-n.y);
    c+=vec3f(1.,.9,.75)*pow(max(0.,dot(reflect(-sun,n),dir)),40.)*2.4;
    c=mix(vec3f(.46,.58,.76),c,.62*d.paper.x);
  }
  return vec4f(c,1.);
}

fn contrail(v:Varyings) -> vec4f {
  let toward=max(0.,dot(normalize(v.point-camera.eye.xyz),camera.sun.xyz));
  let ice=mix(vec3f(1.,.84,.8),vec3f(1.,.88,.66),toward*toward);
  let c=mix(vec3f(.78,.74,.84),ice,.6+.4*v.uv.y);
  return vec4f(c,(1.-v.uv.x*v.uv.x)*v.uv.y*.9);
}
`;
