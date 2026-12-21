import { parking, vents } from '../curb.js';
import { departures, sheltered } from '../moment.js';
import { scuppers, drop, dropPeriod, dripAge } from '../bitumen.js';

// Use the same rain history as asphalt.js. A space can be dry even after
// its occupant has left, while Sal's cab arrived after the shower.
const shelteredCars = Object.entries(parking)
  .filter(([id]) => sheltered(id))
  .map(([, row]) => row)
  .concat(departures);
const location = ([x, z]) => `vec2f(${x},${z})`;
const spot = (x, z) => location([x.toFixed(3), z.toFixed(3)]);
// ground/road.js measures the oil at the engine end of each car. The
// two sides face opposite ways. Preserve the rounded survey coordinates.
const drips = Object.values(parking).flatMap(([x, z]) => {
  const nose = x < 6 ? -1 : 1;
  return [
    [x + 0.05, z + nose * 1.38, 0.34, 0.24],
    [x - 0.12, z + nose * 1.02, 0.15, 0.11],
  ];
});
const nearest = (terms) => terms.reduce((a, b) => 'min(' + a + ',' + b + ')');
const dryField = (side) =>
  nearest(shelteredCars.filter(([x]) => x < 6 === side).map((row) => 'carDistance(p,' + location(row) + ')'));

// World-space stencil distances match the relief under the player's feet
// (markHeight in asphalt.js). Floor modulus keeps both ends of the street
// in phase, including the negative half of the block.
export const roadWGSL = `
fn stripeSegment(p:vec2f, a:vec2f, b:vec2f) -> f32 {
  let t=b-a;
  return length(p-a-t*saturate(dot(p-a,t)/dot(t,t)));
}
fn stripeArrow(p:vec2f) -> f32 {
  return min(max(abs(p.x)-.076,abs(p.y-.19)-.51),
    stripeSegment(vec2f(abs(p.x),p.y),vec2f(0.,-.514),vec2f(.307,-.055))-.074);
}
fn stripeBicycle(q:vec2f) -> f32 {
  let p=q*vec2f(1.,.521);
  let axle=vec2f(-.262,.096);
  let crank=vec2f(-.031,.098);
  let saddle=vec2f(-.122,-.113);
  let head=vec2f(.172,-.113);
  var d=abs(length(vec2f(abs(p.x)-.262,p.y-.096))-.149)-.023;
  d=min(d,stripeSegment(p,axle,saddle)-.023);
  d=min(d,stripeSegment(p,crank,saddle)-.022);
  d=min(d,stripeSegment(p,crank,axle)-.021);
  d=min(d,stripeSegment(p,crank,head)-.022);
  d=min(d,stripeSegment(p,head,saddle)-.021);
  d=min(d,stripeSegment(p,vec2f(.262,.096),vec2f(.122,-.214))-.024);
  d=min(d,stripeSegment(p,vec2f(.124,-.21),vec2f(.206,-.222))-.026);
  d=min(d,stripeSegment(p,saddle,vec2f(-.141,-.164))-.022);
  return min(d,stripeSegment(p,vec2f(-.197,-.169),vec2f(-.086,-.169))-.026);
}
fn carDistance(p:vec2f, centre:vec2f) -> f32 {
  return length(max(abs(p-centre)-vec2f(.698,2.181),vec2f(0.)));
}
fn roadMarkings(p:vec2f, dist:f32, color:vec3f, light:vec3f, f:Finish,
                filmDrop:vec3f, puddle:vec3f, water:f32) -> vec4f {
  let x=p.x;
  let z=p.y;
  let px=clamp(.624*length(fwidth(p)),.001,.129);
  let g=f.g;
  let pore=f.pore;
  let rough=(f.detail+.5)*.61+.39*pore.r;
  var rain=water;
  var col=color;
  let tq=(abs(x-6.46)-.79)/.2;
  let track=exp(-tq*tq)*(1.-.35*filmDrop.b);
  col*=1.-.13*track;
  rain+=.05*track-.04*(1.-track)*step(5.3,x)*step(x,7.6);
  let trench=max(abs(z-11.05+.03*sin(x*2.3))-.46,abs(x-6.)-3.62);
  let seam=1.-smoothstep(0.,.02+.01*g.r,abs(trench));
  if (trench<0.) {col*=.78+.08*pore.r;}
  let noise=textureSample(grain,repeatTap,p*vec2f(.061,.047)).g;
  let wide=textureSample(grain,repeatTap,p*.019+.37).b;
  let slope=length(vec2f(dpdx(noise),dpdy(noise)))/max(length(fwidth(p)),1.e-5);
  let crack=abs(noise-.5)/max(slope,.5);
  let sealer=max((1.-smoothstep(.007,.016,crack))*smoothstep(.55,.66,wide)*step(0.,trench),seam);
  col*=1.-.62*sealer;
  rain+=.12*sealer;
  let ring=${nearest(vents.map(([x, z]) => 'length(p-' + spot(x, z) + ')'))};
  let collar=smoothstep(.43,.45,ring)*(1.-smoothstep(.71+.03*g.r,.74+.03*g.r,ring));
  col=mix(col,col*vec3f(1.55,1.5,1.42)*(.86+.25*pore.r),collar);
  let joint=1.-smoothstep(0.,.012,abs(ring-.725-.03*g.r));
  col*=1.-.45*joint;
  rain-=.15*collar;
  let drip=${nearest(drips.map(([x, z, w, h]) => 'length((p-' + spot(x, z) + ')/' + spot(w, h) + ')'))};
  let oil=1.-smoothstep(.55,1.,drip+.25*(filmDrop.r-.5));
  col*=1.-.42*oil;
  rain+=.07*oil;
  var white=max(abs(abs(x-6.461)-1.117)-.046,abs(underPhase(z+1.27,3.527)-1.764)-.64);
  if (x<3.43) {
    let emerald=abs(x-2.311)-.537+.022*(rough-.5);
    let chip=saturate(.428+.35*g.r+rough*.49-.46*smoothstep(.607,.75,rough));
    col=mix(col,col*vec3f(.42,1.06,.82)+light*vec3f(.006,.044,.023),chip*(1.-smoothstep(-px,px,emerald)));
    let q=x-3.084;
    let diagonal=max(abs(q)-.224,abs(underPhase(1.2*q+z,.764)-.382)-.069);
    white=min(diagonal,abs(abs(q)-.223)-.045);
    let pos=vec2f(x-2.335,underPhase(z+10.9,13.48)-6.74);
    if (abs(pos.y)<2.) {
      white=min(white,min(stripeArrow(pos+vec2f(0.,.976)),stripeBicycle(pos-vec2f(0.,.716))));
    }
  } else {
    let pos=vec2f(x-6.44,underPhase(z+10.91,22.13)-11.065);
    white=min(white,stripeArrow(pos*vec2f(.673,.624)));
  }
  let wear=smoothstep(.212,.541,rough*.67+.33*filmDrop.g);
  var stripe=(1.-smoothstep(-px,px,white+(rough-.5)*.027))*wear;
  if (camera.eye.y< -.014) {stripe*=smoothstep(.03,.14,dist);}
  col=mix(col,light*vec3f(.691,.683,.611)*(.747+.297*rough),stripe*.917);
  if (z> -22.53 && z<16.57) {
    var cover=select(${dryField(false)},${dryField(true)},x<6.43);
    cover+=.178*(.5-filmDrop.r)+.218*(.5-puddle.r)+.032*(pore.g-.5);
    let dry=1.-smoothstep(.147,.311,cover);
    let edge=1.-smoothstep(.011,.127,abs(cover-.298));
    let fresh=1.-smoothstep(.096,.352,carDistance(p,${location(parking.sal)}));
    rain=rain+.145*fresh+.083*edge-.497*dry;
    col*=1.+.265*dry-.141*edge-.144*fresh;
  }
  return vec4f(col,rain);
}

// Individual flags, bluestone courses, patchwork and the lifted joint at
// number 44. Use the same row coordinates as ground/pavement.js.
fn pavementFinish(p:vec3f, color:vec3f, light:vec3f, f:Finish, shade:f32, puddle:vec3f, water:f32) -> vec4f {
  var col=color;
  let eastSide=step(5.6,p.x);
  let base=mix(-4.06,9.65,eastSide);
  let cell=vec2f(floor((p.x-base)/1.91),floor((p.z+.955)/1.91));
  let q=vec2f(p.x-base-.955-1.91*cell.x,p.z-1.91*cell.y);
  let h=fract(sin(dot(cell+vec2f(eastSide*17.3,0.),vec2f(12.9898,78.233)))*43758.5453);
  let k2=fract(h*91.7+.31);
  let fresh=eastSide<.5 && cell.y==4.;
  let blue=eastSide<.5 && cell.y>= -11. && cell.y<= -7.;
  var edge=.95-max(abs(q.x),abs(q.y));
  var width=select(.006+.015*k2,.0045,fresh);
  if (blue) {
    let row=floor((q.y+.95)/.6334);
    let off=fract(sin(row*7.1+cell.y*3.3+cell.x*1.7)*917.3);
    let span=.52+.36*fract(sin(row*3.7+cell.y*1.3+cell.x)*311.);
    let u=underPhase(q.x+.95+off*.9,span);
    let v=underPhase(q.y+.95,.6334);
    edge=min(edge,min(min(u,span-u),min(v,.6334-v)));
    let stone=fract(sin(floor((q.x+.95+off*.9)/span)*5.3+row*9.1+cell.y)*731.);
    let cleft=textureSample(grain,repeatTap,vec2f(p.x*.31+p.z*.07,p.z*2.9)).r;
    col*=mix(vec3f(.84,.9,1.),vec3f(.96,.95,.93),stone*.6)*(.8+.42*cleft);
    width=.005+.004*stone;
  } else {
    let tint=select(mix(vec3f(.95,.92,.86),vec3f(1.03,1.,.95),h),vec3f(1.14,1.14,1.13),fresh);
    let worn=select(.55+.45*k2,.15,fresh);
    col*=tint*(1.+worn*(.22*(f.pore.r-.5)+.14*(f.g.b-.5)+.1*(f.pore.b-.5)));
    if (fresh) {
      col*=1.-.32*(1.-smoothstep(.0015,.003,abs(q.x)))-.05*(1.-smoothstep(.05,.07,edge));
    }
  }
  var joint=1.-smoothstep(0.,width,edge+.003*(f.detail+f.fine));
  if (eastSide<.5 && cell.y==6. && cell.x==1.) {
    let c=abs(p.x+1.-.0035*sin(p.z*23.)-.002*sin(p.z*71.));
    let twig=abs(p.x+1.25+.4*(p.z-11.2)+.01*sin(p.z*40.));
    joint=max(joint,1.-smoothstep(.002,.0055,c));
    joint=max(joint,.8*(1.-smoothstep(.0008,.0025,twig))*step(p.x,-1.)*step(10.9,p.z)*step(p.z,11.5));
  }
  let cut=max(abs(p.x+2.38)-1.66,abs(p.z-13.98+.012*sin(p.x*6.))-.21);
  if (cut<0.) {
    col=light*vec3f(.25,.24,.225)*(.74+.34*f.pore.r+.22*f.g.g+.14*f.detail)
       +light*vec3f(.13,.12,.1)*smoothstep(.72,.92,f.pore.g);
    joint=0.;
  }
  let seal=1.-smoothstep(0.,.018+.008*f.g.r,abs(cut));
  let sunny=smoothstep(.15,.85,shade);
  let hollow=smoothstep(.56,.82,puddle.r)*select(1.,.25,fresh)*(1.-.55*k2);
  let rain=water*(.6-.24*sunny)+.2*hollow+.34*max(joint,seal)*(1.-.5*sunny)+.07;
  col*=mix(vec3f(1.),vec3f(1.07,1.02,.93),sunny*(1.-joint));
  col*=1.-.55*joint-.6*seal;
  return vec4f(col,rain);
}

// A horizontal mirror reverses screen Y. The perturbation is authored
// in the texture coordinates used by the WebGL render target.
fn wetSample(screen:vec2f,jitter:vec2f,lod:f32) -> vec3f {
  let uv=vec2f(screen.x,1.-screen.y)+jitter*vec2f(1.,-1.);
  return textureSampleLevel(wet,linearTap,uv,lod).rgb;
}

// bitumen.js. The same scuppers and drip timing are used for footing and
// for the two capillary fronts on the roof below the tank.
const roofDrains=array<vec2f,8>(${scuppers.map(location).join(',')});
fn tarFinish(p:vec3f,screen:vec2f,f:Finish,color:vec3f,light:vec3f,dir:vec3f,dist:f32,shade:f32) -> vec3f {
  var col=color;
  let time=camera.screen.z;
  let depth=max(-p.x-4.,p.x-15.35);
  let coord=vec2f(sign(p.x)*(underPhase(p.z+3.,10.)-5.),depth);
  let index=2u*u32(clamp(floor((17.-p.z)/10.),0.,3.))+select(0u,1u,p.x>0.);
  let well=length((coord-roofDrains[index])*vec2f(.817,1.072));
  let bit=textureSample(grain,repeatTap,p.xz*.52).rgb;
  let stain=textureSample(grain,repeatTap,p.xz*1.894).r;
  let quick=textureSample(grain,repeatTap,p.xz*17.).gb;
  let near=1.-smoothstep(.71,4.85,dist);
  if (dist<5.) {
    let uv=coord*15.162+vec2f(.549*stain,.33*f.detail)+.081*quick;
    var close=vec2f(19.);
    for (var j=-1;j<=1;j++) {
      for (var i=-1;i<=1;i++) {
        let base=vec2f(f32(i),f32(j));
        let cell=floor(uv)+base;
        let hash=fract(52.98*fract(vec2f(dot(cell,vec2f(.07558,.11561)),dot(cell,vec2f(.16539,.050992)))));
        let offset=base+.763*hash+.118-fract(uv);
        let dd=dot(offset,offset);
        close=vec2f(min(dd,close.x),min(close.y,max(dd,close.x)));
      }
    }
    let edge=sqrt(close.y)-sqrt(close.x);
    let crack=(1.-smoothstep(.006,.046+.018*dist,edge))*(.31+.69*smoothstep(.35,.689,bit.g))*near;
    col*=1.-.754*crack;
    col+=near*vec3f(.121,.107,.082)*exp(-abs(edge-.073)*31.)*bit.g;
    let grit=textureSample(grain,repeatTap,p.xz*129.).rgb;
    let pit=smoothstep(.676,.84,grit.b);
    col*=1.+near*(.51*(quick.r-.5)+.179*(grit.g-.5)+.366*pit);
  }
  var flashing=1.-smoothstep(.044,.203,abs(depth-7.916)-.272*bit.g-.081*f.detail);
  flashing=max(flashing,1.-smoothstep(.048,.298,abs(coord.x)-4.494-.217*bit.b));
  let edgeMetal=flashing*smoothstep(.32,.561,.21*stain+.47*bit.r+.17*f.g.g+.22*quick.g);
  col=mix(col,vec3f(.584,.573,.536)*light*(.924+.18*f.detail),edgeMetal*.81);
  let tar=pow(fract((coord.x+5.)/.908),34.);
  col*=1.+.186*tar+.18*(stain-.5);
  let brushed=textureSample(grain,repeatTap,p.xz*vec2f(.7,6.57)).r;
  let depression=.61*bit.r+.15*stain+.24*f.g.r+.039*brushed+.042*f.detail;
  var water=max(smoothstep(.704,.781,depression),1.-smoothstep(.338,.736,well-.31*stain));
  let drip=coord-${location(drop)};
  var pool=0.;
  if (index==7u && dot(drip,drip)<.26) {
    var rim=drip*vec2f(.87,1.177);
    rim.x+=.033*sin(11.*rim.y)+.017*cos(26.*rim.y+.2);
    let shore=length(rim)-.239+.066*(stain-.5)+.012*(quick.x-.5)+.055*f.detail+.015*sin(49.*rim.x+3.7);
    let coverage=max(.00074,fwidth(shore)*.55);
    pool=1.-smoothstep(-coverage,coverage,shore);
    water=max(water,pool);
    col*=1.-.34*(1.-smoothstep(.009,.047+.017*f.fine,shore));
    col=mix(col,vec3f(.029,.044,.046),.53*pool);
    col+=vec3f(.26,.248,.173)*(1.-smoothstep(0.,.0015+coverage,abs(shore)))*(.39+.6*quick.y);
  }
  col*=1.-.244*water;
  var ripple=vec2f(.41*sin(well*93.-3.542*time),cos(well*109.-3.08*time))*(1.-smoothstep(.15,.639,well));
  if (pool>0.) {
    let age=underPhase(time+${dropPeriod}-${dripAge},${dropPeriod});
    let radius=length(drip);
    for (var k=0;k<2;k++) {
      let t=age-f32(k)*.119;
      let d=radius-(.006+.432*t);
      let power=step(0.,t)*(1.-smoothstep(.094,.59,t))*pool;
      let capillary=exp(-abs(d)*273.)*power;
      ripple+=normalize(drip.yx+vec2f(.00001))*sign(d)*capillary*2.8;
      col+=vec3f(.281,.32,.347)*capillary*(.563+.411*cos(687.*d));
    }
  }
  if (camera.eye.w==0. && water>.02 && camera.reflection.z>1.5) {
    let fresnel=pow(1.-max(0.,-dir.y),4.);
    let reflected=wetSample(screen,.0061*(quick-.5)*(1.-pool*.58)+.0033*ripple,max(0.,.1+.485*stain-.34*pool));
    col=mix(col,reflected,water*(.244+.474*fresnel+.162*pool));
  }
  col+=pow(max(0.,dot(reflect(dir,vec3f(0.,1.,0.)),camera.sun.xyz)),151.)*shade*water*vec3f(.47,.266,.108);
  return col;
}

fn roadFinish(v:Varyings,d:Draw,f:Finish,color:vec3f,light:vec3f,dir:vec3f,
              dist:f32,shade:f32,ao:f32,sunSpec:f32) -> vec3f {
  let p=v.point;
  let screen=v.clip.xy/camera.screen.xy;
  let up=abs(normalize(v.normal).y);
  if (f.kind==15u) {
    if (p.y>13.546 && up>.82) {return tarFinish(p,screen,f,color,light,dir,dist,shade);}
    return color;
  }
  let filmDrop=textureSample(grain,repeatTap,p.xz*vec2f(.82,.53)).rgb;
  let puddle=textureSample(grain,repeatTap,p.xz*.121).rgb;
  let gutter=1.-smoothstep(0.,.446,min(abs(p.x-1.72),abs(p.x-9.58)));
  var rain=.46*f.g.r+.35*puddle.r+.19*filmDrop.r+.079*f.g.b+.076*f.detail+.066*gutter;
  var col=color;
  if (up>.8 && abs(d.tile-.21)<.002 && p.x>1.69 && p.x<9.59 && abs(p.y+.12)<.003) {
    let asphalt=roadMarkings(p.xz,dist,col,light,f,filmDrop,puddle,rain);
    col=asphalt.rgb;
    rain=asphalt.a;
  }
  if (up>.8 && abs(d.tile-.5)<.002 && p.y> -.03 && p.y<.03 &&
      p.x> -4.07 && p.x<15.36 && (p.x<1.67 || p.x>9.63) && p.z> -23.9 && p.z<18.15) {
    let flag=pavementFinish(p,col,light,f,shade,puddle,rain);
    col=flag.rgb;
    rain=flag.a;
  }
  let damp=smoothstep(.364,.674,rain);
  var water=smoothstep(.565,.744,rain)*up;
  let clear=smoothstep(.63,.81,rain);
  let wave=textureSample(grain,repeatTap,p.xz*vec2f(1.81,.343)).rb-.5;
  let time=camera.screen.z;
  let seconds=underPhase(time,60.);
  let train=smoothstep(45.,53.,seconds)*(1.-smoothstep(54.8,60.,seconds));
  let drain=p.xz-vec2f(7.4,-2.1);
  let radius=length(drain);
  let gust=sin(radius*52.-time*14.)*train/(1.+1.23*radius*radius);
  let ripple=(filmDrop.rb-.5)+.53*wave+.27*vec2f(f.detail,f.fine)
    +.092*vec2f(sin(p.x*86.+time*1.83),cos(p.z*44.-time*1.43))+1.54*gust*drain/(.026+radius);
  let silt=smoothstep(.49,.796,filmDrop.g+.324*f.detail+.28*f.fine);
  water*=1.-.456*silt*(1.-.69*clear);
  let fresnel=pow(1.-max(0.,-dir.y),3.);
  let normal=normalize(mix(f.normal,vec3f(.025*ripple.x,1.,.025*ripple.y),clear*.87));
  let bounce=reflect(dir,normal);
  let gleam=pow(max(0.,dot(bounce,camera.sun.xyz)),mix(15.,83.,clear));
  col*=1.-.258*damp-.138*water;
  if (water>.01 && camera.eye.w==0. && camera.reflection.z>.5 && camera.reflection.z<1.5 && up>.8) {
    let rough=1.-clear;
    let jitter=ripple*vec2f(.015,.031)*(.27+rough+.22*fresnel);
    let reflected=wetSample(screen,jitter,max(0.,.28+1.53*rough+.35*filmDrop.b));
    let reflectivity=water*ao*(.098+.476*fresnel)*smoothstep(.003,.071,camera.eye.y-p.y);
    col=mix(col,reflected,reflectivity);
  }
  let oil=(1.-smoothstep(0.,.826,min(abs(p.x-2.13),abs(p.x-9.23))))*smoothstep(.391,.713,puddle.r+.184*filmDrop.b);
  col+=water*oil*(.035+.069*fresnel)*(.32+.39*cos(vec3f(0.,2.09,4.18)+24.*puddle.r+filmDrop.b*3.+dir.y*13.));
  col+=shade*(.096+water*.74)*gleam*(.51+.86*f.g.g)*vec3f(1.,.68,.38)*sunSpec;
  if (lamps.hour.z>0.) {
    var streak=0.;
    for (var i=0;i<8;i++) {
      let z=lanternZ[i];
      let toLamp=vec3f(select(1.11,10.26,i>=4),4.19,z)-p;
      let d2=dot(toLamp,toLamp);
      let power=lanternPower(z);
      streak+=power*pow(max(0.,dot(bounce,toLamp*inverseSqrt(d2))),mix(60.,260.,clear))*(1.+30./(10.+d2));
    }
    col+=vec3f(1.,.66,.34)*streak*lamps.hour.z*(.02+.5*water)*(.5+.8*f.g.g);
  }
  return col;
}`;
