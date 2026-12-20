// Keep the same sources and switching rules as night.js, moment.js and
// render.js. Figures take the direct lights but have a different sky term.
export const exteriorWGSL = `
const lanternZ = array<f32,8>(3.15,-5.81,-14.77,-18.27,6.,-3.31,-12.62,-20.49);
const doors = array<f32,8>(0.,-.3,-2.58,.3,.22,.08,0.,-.25);
const sills = array<f32,8>(.567,.462,.788,.741,.464,.68,.542,.669);
const shopTints = array<vec3f,8>(
  vec3f(1.,.6,.3)*.9,vec3f(1.,.8,.56)*1.05,vec3f(1.,.84,.62)*1.35,vec3f(1.,.5,.24)*1.1,
  vec3f(1.,.68,.38),vec3f(.95,.36,.2)*.55,vec3f(1.,.7,.42)*.95,vec3f(1.,.8,.55)*.85);
fn lanternPower(z: f32) -> f32 {
  let trigger=clamp((4.-z)*.028,0.,.714);
  return smoothstep(trigger,trigger+.227,lamps.hour.w);
}
fn streetLot(p: vec3f) -> i32 {
  return 2*i32(clamp(floor((17.-p.z)/10.),0.,3.))+select(0,1,p.x>10.);
}
fn shopIsOpen(p: vec3f) -> f32 {
  if (p.y>4.05 || p.z>17. || p.z< -23. || (p.x> -1.6 && p.x<12.9)) {return 1.;}
  return lamps.shops[streetLot(p)];
}

// Shop signs and the cab switch off. Keep the film crew's lamp, and
// ornaments within a pace of a lamp that is still on, lit.
fn glowPower(p: vec3f, depth: f32, quiet: f32) -> f32 {
  let filmLamp=p.x> -3.1 && p.x< -2.4 && p.z>15.05 && p.z<15.75 && p.y>2.4;
  if (depth<0. && depth> -2.4 && p.y>2. && p.y<3.3 && !filmLamp) {
    return mix(.06,1.,shopIsOpen(p));
  }
  if (p.x>2. && p.x<9.6 && p.y>1.35 && p.y<1.75) {return mix(.06,1.,lamps.taxiLit);}
  if (p.y>15.2 && p.y<15.85 && abs(depth-7.73)<.3) {
    return mix(.05,1.,smoothstep(.2,.55,lamps.hour.w));
  }
  let upstairs=p.y>=4.08;
  if (depth>.2 && depth<8. && p.y<13.4 && select(shopIsOpen(p)<.5,quiet>.5,upstairs)) {
    let level=select(0,i32(clamp(1.+floor((p.y-4.065)/3.15),0.,3.)),upstairs);
    let row=streetLot(p)+8*level;
    var keep=0.;
    for (var k=0;k<8;k++) {
      let bulb=lampAt(row,k);
      if (bulb.w<=0.) {break;}
      keep=max(keep,1.-smoothstep(.7,1.1,length(bulb.xyz-p)));
    }
    return mix(.05,1.,keep);
  }
  return 1.;
}

// Each roof has a bulkhead, a wire cage and an open stair door. The
// coordinates pack the lamp's x and z and the centre of the door.
const roofBulbs = array<vec3f,8>(
  vec3f(-11.733,10.179,11.153),vec3f(23.083,10.697,11.671),
  vec3f(-11.733,4.07,3.096),vec3f(23.083,4.355,3.381),
  vec3f(-11.733,-8.54,-7.566),vec3f(23.083,-9.761,-8.787),
  vec3f(-11.733,-20.084,-19.11),vec3f(23.083,-20.203,-19.229));
fn roofNightLight(p: vec3f, n: vec3f, dusk: f32) -> vec3f {
  let westSide=p.x<5.675;
  let b=2*i32(clamp(floor((17.-p.z)/10.),0.,3.))+select(1,0,westSide);
  let roof=roofBulbs[b];
  let face=select(-1.,1.,westSide);
  let wallX=select(23.29,-11.94,westSide);
  let ahead=(p.x-wallX)*face;
  let power=smoothstep(.2,.55,lamps.hour.w);
  var sum=vec3f(0.);
  if (ahead> -.03 && power>0.) {
    let v=vec3f(roof.x,15.527,roof.y)-p;
    let l2=dot(v,v);
    if (l2<110.) {
      let d=v*inverseSqrt(l2);
      let fan=smoothstep(-.25,.35,-d.x*face)*(.2+.8*smoothstep(-.15,.35,d.y));
      let r=.068*v.y/max(.02,length(v.xz));
      var bars=1.;
      for (var j= -2;j<=2;j++) {
        let t=(r-.063*f32(j))/.024;
        bars-=.28*exp(-t*t);
      }
      sum+=vec3f(1.,.72,.42)*power*11.*fan*max(bars,.3)*(.05+.95*max(0.,dot(n,d)))/(.18+l2);
    }
  }
  if (ahead>0. && p.y<15.9) {
    let hall=lampAt(b+24,8).x;
    let across=1.-smoothstep(.45+.5*ahead,.75+.9*ahead,abs(p.z-roof.z));
    let q=vec3f(wallX,14.5,clamp(p.z,roof.z-.5,roof.z+.5))-p;
    let lambert=.1+.9*max(0.,dot(n,normalize(q)));
    let high=1.-smoothstep(2.+.4*ahead,2.6+.9*ahead,p.y-13.55);
    sum+=vec3f(1.,.74,.48)*1.2*hall*dusk*across*high*lambert/(1.+.55*ahead*ahead);
  }
  let w=vec3f(18.49,14.1,-20.115)-p;
  let l2=dot(w,w);
  if (l2<40.) {
    let room=min(1.,lampAt(31,8).y*14.);
    let above=smoothstep(-.1,.4,-w.y);
    sum+=vec3f(1.,.7,.4)*.45*room*dusk*above*(.1+.9*max(0.,dot(n,w*inverseSqrt(l2))))/(.4+l2);
  }
  return sum;
}
fn roofGlassGlow(p: vec3f) -> vec3f {
  let k=abs(p.xz-vec2f(18.49,-20.115));
  if (p.y<13.6 || p.y>14.4 || k.x>1.25 || k.y>1.12) {return vec3f(0.);}
  let room=min(1.,lampAt(31,8).y*14.);
  return vec3f(1.,.72,.42)*.55*room*(1.-smoothstep(.7,1.15,max(k.x,k.y)));
}

// Project each lantern onto the glass of the upper rooms. The signed
// width records a blind. The tree crowns soften the projected sash.
const crownZ = array<f32,8>(-.84,-11.2,-20.6,12.35,10.2,1.9,-6.12,-17.1);
fn lanternsThroughGlass(p: vec3f, n: vec3f, depth: f32, deck: f32, row: i32) -> vec3f {
  let westSide=p.x<5.6;
  let centre=12.-10.*f32((row%8)/2);
  var sum=0.;
  for (var i=0;i<8;i++) {
    let z=lanternZ[i];
    let reach=1.-smoothstep(9.,13.,abs(z-p.z));
    let power=lanternPower(z);
    if (reach<=0. || power<.01) {continue;}
    let bulb=vec3f(select(1.11,10.26,i>=4),4.05,z);
    let v=bulb-p;
    let facing=dot(v,n);
    if (facing<=0.) {continue;}
    let t=depth/abs(v.x);
    let c=p+v*t;
    let y=c.y-deck;
    let u=select(c.z-centre,centre-c.z,westSide);
    let soft=.004+.11*t/(1.03-t);
    var opening=0.;
    for (var k=0;k<5;k++) {
      let pane=lampAt(row,23+k);
      if (pane.z<=pane.y) {break;}
      let wide=abs(pane.w);
      let across=1.-smoothstep(wide-soft,wide+soft,abs(u-pane.x));
      if (across<=0.) {continue;}
      let low=smoothstep(pane.y-soft,pane.y+soft,y);
      let above=smoothstep(pane.z-soft,pane.z+soft,y);
      var high=low*(1.-above);
      if (pane.w<0.) {high=max(high,above*(1.-smoothstep(2.52-soft,2.52+soft,y))*.3);}
      let rail=1.-min(1.,.032/soft)*(1.-smoothstep(0.,.032+soft,abs(y-1.48)));
      let bar=1.-min(1.,.014/soft)*(1.-smoothstep(0.,.014+soft,abs(u-pane.x)));
      opening=max(opening,across*high*rail*bar);
    }
    if (opening<.002) {continue;}
    let l2=dot(v,v);
    let inv=inverseSqrt(l2);
    let up=.16+.84*smoothstep(-.55,.3,v.y*inv);
    let nearSide=(i<4)==westSide;
    var cover=.8;
    if (nearSide) {
      let midpoint=bulb+(c-bulb)*(1.5/abs(c.x-bulb.x));
      cover=0.;
      for (var j=0;j<4;j++) {
        let zTree=crownZ[j+select(4,0,westSide)];
        cover=max(cover,1.-smoothstep(1.8,3.6,length(vec2f(midpoint.z-zTree,(midpoint.y-6.4)*.7))));
      }
    }
    let q=c.zy*5.1+f32(i)*4.1;
    let sway=sin(camera.screen.z*.7+f32(i)*1.9);
    let leaf=sin(q.x+1.6*sin(q.y*.83+.35*sway))*sin(q.y*1.21+1.3*sin(q.x*.77-.3*sway))
      +.45*sin(q.x*2.3+q.y*1.9+.5*sway);
    let through=mix(1.,.08+.92*smoothstep(-.35,.45,leaf),cover);
    sum+=power*reach*opening*up*through*select(.4,1.,nearSide)*facing*inv/(.5+.13*l2);
  }
  return vec3f(1.,.76,.5)*sum;
}

// Two runs per wired yard. Pack the sag and count in each pair's w
// lanes so the lookup visits only the two runs belonging to this lot.
const wireEnds = array<vec4f,16>(
  vec4f(-15.1,3.15,10.1,.32),vec4f(-21.85,2.2,7.3,12.),
  vec4f(-16.25,2.55,7.85,.42),vec4f(-21.75,2.95,10.58,10.),
  vec4f(26.55,2.55,14.1,.35),vec4f(33.19,2.2,9.4,16.),
  vec4f(29.05,2.3,16.86,.42),vec4f(32.15,1.95,7.05,18.),
  vec4f(26.55,2.6,-.2,.3),vec4f(30.3,2.4,5.,13.),
  vec4f(30.3,2.4,5.,.4),vec4f(32.35,1.95,-2.95,16.),
  vec4f(26.55,2.6,-5.2,.38),vec4f(33.19,2.25,-11.,17.),
  vec4f(31.95,2.1,-3.1,.45),vec4f(28.75,2.15,-12.95,18.));
const wireStart = array<i32,8>(0,4,-1,8,-1,12,-1,-1);
fn yardStrings(p: vec3f, n: vec3f, lot: i32) -> vec3f {
  let first=wireStart[lot];
  if (first<0 || lamps.yardLit[lot]==0.) {return vec3f(0.);}
  var sum=vec3f(0.);
  for (var k=0;k<2;k++) {
    let a=wireEnds[first+k*2];
    let b=wireEnds[first+k*2+1];
    let ab=b.xz-a.xz;
    let t=saturate(dot(p.xz-a.xz,ab)/dot(ab,ab));
    let c=mix(a.xyz,b.xyz,t)-vec3f(0.,a.w*4.*t*(1.-t)+.07,0.);
    let v=c-p;
    let l2=dot(v,v);
    let each=.5+.5*cos(6.2832*t*b.w);
    let bump=mix(1.,.3+1.4*each*each,exp(-l2*.35));
    let diffuse=.08+.92*max(0.,dot(n,v*inverseSqrt(l2+.0001)));
    sum+=vec3f(1.,.7,.4)*.24*b.w/length(ab)*bump*diffuse/(.3+l2);
  }
  return sum*lamps.yardLit[lot];
}

// Downward faces occupy one strip of the indoor shadow atlas. Apply
// the same normal bias, four PCF taps and shaft wrap as night.js.
fn lanternVisibility(v: vec3f, n: vec3f, i: i32) -> f32 {
  let lens=lamps.streetProjection;
  if (v.y<1.08 || lens.y<=0.) {return 1.;}
  let width=2.*lamps.atlas.z;
  let tilt=length(n.xz);
  let ray=v-n*(.006+tilt*3.6*v.y/(width*lens.y));
  let plane=vec2f(-ray.x,ray.z)*lens.y/ray.y;
  let edge=max(abs(plane.x),abs(plane.y));
  if (edge>.98) {return 1.;}
  let texel=1./(lamps.atlas.xy*lamps.atlas.z);
  let uv=(vec2f(f32(i)*width,lens.x)+(.5+.5*plane)*width)*texel;
  let depth=lens.z+lens.w/max(1.08,ray.y-.009);
  let a=vec2f(.78,.34)*texel;
  let b=vec2f(-.34,.78)*texel;
  let light=.25*(lampCompare(uv+a,depth)+lampCompare(uv-a,depth)
                +lampCompare(uv+b,depth)+lampCompare(uv-b,depth));
  let wrap=1.-smoothstep(.032,.12,length(plane));
  return mix(.09+.91*light,1.,max(.52*wrap,smoothstep(.8,.98,edge)));
}

const awnings = array<vec3f,3>(vec3f(2.,.45,10.),vec3f(-5.505,.437646,4.),vec3f(-10.704,.385434,4.));
const signTints = array<vec3f,4>(
  vec3f(.65,.49,.304),vec3f(.52,.089,.035),vec3f(.31,.145,.049),vec3f(.45,.202,.071));
fn streetLights(p: vec3f, n: vec3f) -> vec3f {
  let glow=lamps.hour.z;
  let dusk=camera.flags.w;
  if (glow<=0. && dusk<=0.) {return vec3f(0.);}
  var color=vec3f(0.);
  let street=1.-smoothstep(.03,.56,max(-4.-p.x,p.x-15.35));
  if (glow>0. && street>0.) {
    var light=0.;
    for (var i=0;i<8;i++) {
      let z=lanternZ[i];
      let v=vec3f(select(1.11,10.26,i>=4),4.166,z)-p;
      let d2=dot(v,v);
      if (d2>=256.) {continue;}
      let l=v*inverseSqrt(d2+.002);
      let hood=(.058+.942*smoothstep(-.04,.79,l.y))*(1.-.33*smoothstep(.91,1.,l.y));
      var e=lanternPower(z)*hood*(.026+.974*max(0.,dot(l,n)))*(1./(.68+.136*d2+.0016*d2*d2)+
               1.58/(1.+d2*d2*.018))*(1.-smoothstep(81.,256.,d2));
      if (e>.004) {e*=lanternVisibility(v,n,i);}
      light+=e;
    }
    color+=vec3f(1.,.735,.475)*light*glow*1.67*street;
  }
  if (dusk>0. && p.y<6. && street>0.) {
    for (var i=0;i<8;i++) {
      let side=select(-1.,1.,i%2==0);
      let d=side*(p.x-select(15.35,-4.,i%2==0));
      let u=side*(12.-10.*f32(i/2)-p.z);
      if (d< -.05 || d>11. || abs(u)>5.+.7*d || lamps.shops[i]<.01) {continue;}
      let power=lamps.shops[i]*smoothstep(0.,.038,lampAt(i,8).y);
      let left=select(-4.5,-3.48,i==0 || i==6);
      let right=select(4.5,3.48,i==1 || i==5);
      let across=1.-smoothstep(-.1+.14*d,.25+.66*d,max(left-u,u-right));
      let t=d/(2.+d);
      let y=mix(p.y,2.66,t);
      let soft=.065+.82*t;
      let entrance=1.-smoothstep(.8-soft,.89+soft,abs(u-doors[i]));
      let glass=mix(smoothstep(sills[i]-soft,sills[i]+soft,y),1.,entrance);
      let high=(1.-smoothstep(3.15,3.37+soft,y))*(1.-smoothstep(4.,6.,p.y));
      let q=vec3f(-side*(d+.3),1.85-p.y,side*(u-clamp(u,left+.38,right-.38)));
      let lambert=.036+.964*max(0.,dot(n,normalize(q)));
      let fade=street*(1.-smoothstep(7.,11.,d));
      color+=shopTints[i]*power*across*high*lambert*(.17+.83*glass)*dusk*fade/(1.+.16*d*d);
    }
  }

  // Resolve the nearest bulb and its neighbours on each curved awning.
  if (dusk>0. && p.x<.5 && p.x> -4.3 && p.y<3.4 && p.z> -15. && p.z<9.) {
    for (var k=0;k<3;k++) {
      let power=lamps.shops[select(4,2,k==0)];
      if (power<.01) {continue;}
      let run=awnings[k];
      let slot=clamp((run.x-p.z)/run.y,-run.z,run.z);
      for (var j= -1;j<=1;j++) {
        let ix=floor(slot+.5)+f32(j);
        if (abs(ix)>run.z) {continue;}
        let weight=1.-smoothstep(.5,1.5,abs(ix-slot));
        let y=select(2.41+.016*ix*ix,2.69-.18*abs(sin(ix*.63)),k==0);
        let c=vec3f(select(-2.986,-2.34,k==0),y,run.x-ix*run.y)-p;
        let l2=dot(c,c);
        let fall=(1.-smoothstep(4.,8.,l2))*(1.-smoothstep(2.8,3.4,p.y));
        color+=vec3f(1.,.692,.358)*power*dusk*street*fall*weight*.17*
          (.038+.962*max(0.,dot(n,c*inverseSqrt(l2+.001))))/(.089+l2);
      }
    }
  }

  // Nearest points on the Market, Luca's and Night Owl signs.
  if (dusk>0. && p.y<9. && street>0.) {
    let tubes=array<vec3f,4>(
      vec3f(-2.806,clamp(p.y,4.06,6.22),6.208),vec3f(15.147,2.208,clamp(p.z,4.93,6.23)),
      vec3f(14.99,3.574,clamp(p.z,-11.4,-5.2)),vec3f(14.103,3.676,-11.964));
    for (var k=0;k<4;k++) {
      let power=lamps.shops[select(5,2+k,k<2)];
      let c=tubes[k]-p;
      let l2=dot(c,c);
      if (l2>20.) {continue;}
      let fade=street*(1.-smoothstep(8.,20.,l2))*(1.-smoothstep(7.,9.,p.y));
      color+=signTints[k]*power*dusk*fade*(.06+.94*max(0.,dot(n,c*inverseSqrt(l2+.001))))/(.18+l2);
    }
  }

  let back=max(-p.x-15.02,p.x-26.37);
  if (dusk>0. && back> -.05 && back<8. && p.y<9.) {
    let lot=streetLot(p);
    let zc=12.-10.*f32(lot/2);
    let hall=lampAt(lot+8,8);
    let shop=lampAt(lot,8);
    let power=.25*hall.x+min(2.,hall.y*9.)+min(1.,shop.y*4.);
    let u=abs(p.z-zc+.8);
    let across=1.-smoothstep(1.6+.4*back,2.6+1.1*back,u);
    let q=vec3f(select(26.37,-15.02,p.x<5.),3.2,clamp(p.z,zc-2.,zc+.4))-p;
    let lambert=.15+.85*max(0.,dot(n,normalize(q)));
    color+=vec3f(1.,.66,.36)*.55*power*across*lambert*dusk/(1.+.12*back*back);
    if (p.y<5.) {color+=yardStrings(p,n,lot)*dusk;}
  }
  if (p.y>13.25) {color+=roofNightLight(p,n,dusk);}
  return color;
}

fn streetAmbient(p: vec3f, up: f32) -> vec3f {
  let dusk=camera.flags.w;
  var color=vec3f(.043,.061,.097)*dusk*(.4+.6*up);
  color+=vec3f(.1,.083,.07)*dusk*smoothstep(12.8,13.6,p.y)*(.25+.75*up*up);
  return color;
}

// Day and night fill in the yards. Behind 47, the kitchen sash and
// basement window share the same walls but cast separate light.
fn yardLight(p:vec3f, n:vec3f, vertical:f32, grainG:f32, depth:f32, well:f32,
             sky:vec3f, albedo:ptr<function,vec3f>, ao:ptr<function,f32>) -> vec3f {
  if (well<=0.) {return sky;}
  let clearance=smoothstep(11.03,14.35,depth)*(1.-smoothstep(15.83,19.28,depth));
  var amb=sky*(1.-well*(.246-.185*clearance-.125*smoothstep(.1,11.,p.y)));
  if (well<=.01) {return amb;}
  let fillScale=camera.sky.w/.72;
  let up=.5+.5*n.y;
  let pavement=vertical*exp(-abs(p.y)*7.);
  let moisture=textureSample(grain,repeatTap,p.xz*.18).r;
  amb+=vec3f(.153,.148,.159)*well*(.266+.64*up)*(.486+.525*moisture)*max(fillScale,.24);
  let weather=well*(1.-smoothstep(0.,.314+grainG*.193,p.y));
  *albedo*=1.-.27*weather*(.31+moisture);
  let cellar=vec3f(30.056,1.588,5.293)-p;
  amb+=well*vec3f(.601,.349,.148)*max(.19,dot(normalize(cellar),n))/(.763+dot(cellar,cellar));
  amb+=pavement*well*.091*vec3f(.74,.917,1.)*fillScale;
  if (p.z>5.185 && p.z<6.74 && p.x>26.5 && p.x<30.45) {
    let window47=vec3f(27.70,1.78,6.694)-p;
    let glass=vec2f(p.x-27.675,(6.71-p.z)*1.29)+vec2f(.06,.009)*p.y;
    let zone=(1.-smoothstep(.59,1.24,abs(glass.x-.211*glass.y)))*(1.-smoothstep(1.47,2.173,glass.y));
    let crossbar=smoothstep(.044,.216,abs(glass.y-.77));
    let beam=(.27+.73*crossbar)*(.41+.59*max(0.,dot(n,normalize(window47))));
    amb+=zone*beam*vec3f(.67,.327,.108);
    *ao=mix(*ao,max(*ao,.682),zone);
  }
  return amb;
}
`;
