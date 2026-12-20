import { stops, slot, end, crossing, hatchX } from '../conduit.js';
import { grates, openings } from '../survey.js';
import { passageFragment } from '../transit-light.js';

export const belowModes = {
  VAULT: 15,
  GLAZED: 16,
  SILK: 17,
  TILE: 18,
  STREAM: 19,
  HAZE: 20,
  FLAME: 21,
  COAL: 22,
  SLAB: 23,
  STRIPING: 24,
};

// The same finishes (including the papers) occur on both sides of the
// grating. Preserve the game's choice of shader independently of the finish.
export function belowFlags(material) {
  if (material.fragmentShader !== passageFragment) return 0;
  return 4 | (material.defines?.TRAIN ? 8 : 0);
}

// Shared surveyed positions keep the masks in the street and vault lined
// up with the pools of light below and the openings in the shop floors.
export const belowWGSL = `
const mailStops=array<f32,8>(${stops.join(',')});
const roadGrates=array<vec2f,3>(${grates.map(([x, z]) => 'vec2f(' + x + ',' + z + ')').join(',')});
fn mailShop(p:vec3f) -> u32 {
  return 2u*u32(clamp(floor((17.-p.z)/10.),0.,3.))+select(0u,1u,p.x>=0.);
}
fn grateSlot(p:vec3f) -> bool {
  for (var i=0;i<3;i++) {
    if (all(abs(p.xz-roadGrates[i])<vec2f(.231,.313))) {return true;}
  }
  return false;
}
fn checkOpenings(p:vec3f, mode:u32) {
  if (mode==1u || mode==24u) {
    if (p.y< -.11 && grateSlot(p)) {discard;}
    if (p.y< -.28 && abs(p.z-(${crossing}))<.022 &&
        (abs(p.x-${hatchX})<.014 || abs(p.x-1.62)<.011 || abs(p.x-9.68)<.011)) {discard;}
  }
  if (mode==23u) {
    let depth=max(-4.-p.x,p.x-15.35);
    if (depth>${slot} && depth<${end} &&
        abs(p.z-mailStops[mailShop(p)])<.026+.18*max(0.,7.293-depth)+.187*max(0.,depth-7.417)) {discard;}
  }
}
fn tubeHaze(p:vec3f) -> bool {
  let y=camera.eye.y;
  return y< -.09 && y> -.39 && p.y< -.09 && p.y> -.39 && (y< -.13 || p.y< -.13);
}
fn underPhase(x:f32, cycle:f32) -> f32 {
  return x-cycle*floor(x/cycle);
}
fn underGrain(uv:vec2f) -> vec3f {
  return textureSample(grain,repeatTap,uv).rgb;
}
// relayLight in conduit.js. The moving capsule carries a light in each bore.
fn mailLight(p:vec3f,n:vec3f,xy:vec2f,base:vec3f,dir:vec3f,mode:u32,depth:f32,crossing:bool) -> vec3f {
  let time=camera.screen.z;
  let west=p.x<0.;
  let shutter=underPhase(time+12.,25.)*.04;
  let tram=select(mix(-15.853,14.803,shutter),mix(8.303,-17.753,shutter),west);
  let passLamp=(1.-smoothstep(.019,.236,abs(p.z-tram)))*smoothstep(7.41,7.545,depth);
  let buzz=(1.-smoothstep(.005,.063,abs(p.z-tram)))*(.73+.27*cos(time*128.))*smoothstep(7.41,7.545,depth);
  let shop=mailShop(p);
  let hues=array<vec3f,8>(vec3f(.95,.54,.295),vec3f(.483,.957,.981),vec3f(.81,.94,.476),vec3f(1.,.478,.181),
    vec3f(1.,.69,.369),vec3f(1.,.364,.414),vec3f(.731,.897,.992),vec3f(.979,.35,.263));
  let z=mailStops[shop];
  let room=(1.-smoothstep(.113,.161,abs(p.z-z)))*smoothstep(7.389,7.472,depth);
  let lamp=vec3f(select(22.912,-11.562,west),-.122,z+select(-.058,.058,p.z>z))-p;
  let direct=.099+.88*max(0.,dot(n,normalize(lamp)));
  let soft=mix(vec3f(.166,.114,.106),vec3f(.119,.141,.174),.5+.49*n.y);
  let station=vec3f(.356,.276,.231)*(.79+.31*n.y)+hues[shop]*(.196+direct*.46)/(.982+525.*dot(lamp,lamp));
  let band=fract(select(p.z,p.x,crossing)*6.53595+.705);
  let pool=pow(max(0.,1.-2.*abs(band-.5)),2.);
  let tube=soft+vec3f(.324,.21,.107)*(.51+pool)*(.47+.53*max(0.,n.y));
  let sky=smoothstep(-.08,-.005,p.y)*(1.-smoothstep(7.267,7.382,depth));
  let bounce=mix(tube,station,room)*(1.-.32*buzz)+vec3f(.374,.389,.442)*sky+vec3f(.862,.581,.237)*passLamp;
  if (mode==13u) {return base*(vec3f(.419,.411,.38)+bounce*.124);}
  let mottled=underGrain(xy*29.91).g-.5;
  let detail=underGrain(xy*4.7).g-.5;
  let fine=underGrain(xy*17.).g-.5;
  var col=base*bounce*(.931+.294*mottled+.19*detail+.16*fine);
  if (mode==14u) {
    let reflected=reflect(dir,n);
    let spark=room*pow(max(0.,dot(reflected,normalize(lamp))),23.);
    col+=vec3f(.359,.233,.128)*(spark+.547*pow(abs(reflected.y),13.))+
         .044*vec3f(.61,.82,1.)*pow(1.-saturate(abs(dot(dir,n))),2.);
  }
  return col;
}
// Bakery vault, below-light.js. The missing lens in the glass pavement
// projects a white patch amongst the purple squares.
fn cellarLight(p:vec3f,n:vec3f,xy:vec2f,base:vec3f,dir:vec3f,mode:u32) -> vec3f {
  let bulb=vec3f(11.805,-.875,10.338)-p;
  let light=vec3f(12.51,.1,9.55)-p;
  let shaft=(1.-smoothstep(.57,1.39,length(light.xz)))*(.095+.58*max(0.,dot(n,normalize(light))));
  let lamps=(.116+.611*max(0.,dot(n,normalize(bulb))))/(.279+dot(bulb,bulb));
  var lighting=vec3f(.296,.25,.223)+vec3f(.123,.145,.211)*smoothstep(10.77,12.93,p.z)
              +vec3f(.486,.488,.875)*shaft+vec3f(1.06,.694,.325)*lamps;
  let beam=min(7.2,p.z-9.55);
  if (beam>1.) {
    let lattice=vec2f((p.x-12.51-.028*beam)/(.106+.052*beam),(p.y+.126+beam*.291)/(.106+.018*beam));
    let ctr=floor(lattice+.5);
    let gap=1.-smoothstep(.29,.8,length(ctr-vec2f(3.)));
    let cell=abs(lattice-ctr);
    let weight=1.-smoothstep(.186,.552,max(cell.x,cell.y));
    let fade=smoothstep(vec2f(5.9,4.8),vec2f(7.2,6.),abs(ctr));
    let proj=(1.-fade.x)*(1.-fade.y)*smoothstep(1.22,3.26,beam)*(.226+.77*weight);
    lighting+=mix(vec3f(.374,.343,.773),vec3f(.956,.931,.877),gap)*proj*(.56+.552*max(n.y,-n.z));
  }
  let detail=underGrain(xy*4.7).g-.5;
  var pigment=base;
  let h=p.y+2.68;
  if (h<.126) {
    if (h<.00012 && n.y>.7) {
      let path=vec2f(abs(p.x-13.314)-1.374,p.z-15.93);
      let trail=abs(length(max(vec2f(0.),path))+min(max(path.x,path.y),0.)-.241)
                +smoothstep(0.,.32,select(12.216,13.883,p.x>13.)-p.z);
      let dust=underGrain(p.xz*1.31).g;
      let scuff=underGrain(p.xz*.722);
      let spread=.041+.168*scuff.r*scuff.r+.071*sin(3.78*p.z+3.231*p.x);
      let torn=length((p.xz-vec2f(11.877,15.582))*vec2f(1.61,1.));
      let flour=(1.-smoothstep(.001,.114+spread,trail+.051*(dust-.5)+.051*detail))*(.218+.481*scuff.b)
                +.592*(1.-smoothstep(.097,.432,torn+.07*detail));
      let drag=(1.-smoothstep(.001,.009,abs(p.x-11.816+.079*sin(7.*p.z))))*(1.-smoothstep(.3,.718,torn));
      let leather=1.-smoothstep(.041,.057,length((p.xz-vec2f(11.978,15.65))*vec2f(.978,.413)));
      let tread=leather*step(.18,cos(447.*p.z+abs(p.x-11.978)*183.));
      let fine=underGrain(xy*17.).g-.5;
      pigment=mix(base,vec3f(.619,.534,.455),clamp(flour*(.71+.221*dust+.131*fine),0.,.85));
      pigment*=1.-.181*tread-.147*drag-.166*(1.-smoothstep(0.,.026,trail));
      let door=length((p.xz-vec2f(15.274,13.798))*vec2f(.937,1.69));
      pigment*=1.-(1.-smoothstep(.064,.872,door))*(.247+.448*dust);
    }
    if (abs(p.x-11.618)<.0016) {pigment*=.37+.63*smoothstep(.008,.04,abs(h-.048)+.009*detail);}
    if (abs(p.z-9.746)<.32 && p.x<11.757) {
      let slat=smoothstep(.073,.217,abs(fract((p.z-9.746)/.061+.5)-.5));
      let fire=exp(-max(0.,11.736-p.x)*4.3);
      lighting=vec3f(.243,.251,.288)+vec3f(.783,.424,.22)*fire*(.113+slat);
    }
  }
  var col=pigment*lighting*(.877+.31*detail+.27*underGrain(xy*.33).g);
  if (mode==22u) {
    let flare=reflect(dir,n);
    let thinFilm=dot(-dir,n)*19.+.99*detail+14.*p.z;
    let glint=pow(max(0.,dot(flare,normalize(light))),7.);
    let spectrum=.54+.46*cos(vec3f(.71,2.16,4.401)+thinFilm);
    let rich=1.-smoothstep(.012,.023,length(p.xz-vec2f(14.727,13.841)));
    col+=vec3f(.096,.11,.156)*pow(max(0.,flare.y),6.)+.24*glint+spectrum*(.006+.146*rich)*(.793+.551*detail);
  }
  return col;
}
fn belowLight(p:vec3f,n:vec3f,xy:vec2f,base:vec3f,dir:vec3f,mode:u32,col:vec3f) -> vec3f {
  let depth=max(-4.-p.x,p.x-15.35);
  let crossing=abs(p.z-(${crossing}))<.029;
  if (p.y< -.0001 && p.y> -.382 && ((depth>7.13 && depth<7.68) || (crossing && p.y< -.137))) {
    return mailLight(p,n,xy,base,dir,mode,depth,crossing);
  }
  if (p.y< -.23 && p.x>10.23 && p.x<15.48 && p.z>7.1 && p.z<16.9) {
    return cellarLight(p,n,xy,base,dir,mode);
  }
  return col;
}

// passageFragment in transit-light.js uses its own finish, illumination,
// fog, exposure cap and response curve, even through a grate from above.
fn underPeak(x:f32, width:f32) -> f32 {
  return exp(-x*x/(width*width));
}
fn underGlint(r:vec3f, l:vec3f, tint:vec3f, amount:f32) -> vec3f {
  let c=saturate(dot(r,normalize(l)));
  return tint*(.24*pow(c,11.)+.81*pow(c,73.))*amount;
}
fn underLambert(n:vec3f, l:vec3f) -> f32 {
  return .137+.863*max(0.,dot(n,normalize(l)));
}
fn passage(v:Varyings,d:Draw,front:bool) -> vec4f {
  let p=v.point;
  let train=(d.flags & 8u)!=0u;
  if (train && v.tint.r<0.) {discard;}
  if ((d.mode==13u || d.mode==7u) && !front) {discard;}
  if (d.mode==15u && p.y> -2.94 && (grateSlot(p) ||
      all(abs(p.xz-vec2f(${hatchX},${crossing}))<vec2f(.013)))) {discard;}
  var n=normalize(select(-v.normal,v.normal,front));
  let ray=p-camera.eye.xyz;
  let dist=length(ray);
  let dir=ray/max(.00001,dist);
  let a=abs(n);
  let xy=select(select(select(p.xy,vec2f(-p.z,p.y),a.x>a.z),p.xz,a.y>.73),v.uv,d.mode==15u);
  var uv=select(v.uv,xy*d.tile,d.tile>0.);
  if (d.mode==7u) {
    let page=floor(v.tint.b*255.+.5);
    let rows=f32(max(d.flags>>8u,1u));
    uv=(vec2f(page%10.,rows-1.-floor(page*.1))+.013+.974*v.uv)/vec2f(10.,rows);
  }
  var tex=textureSample(paint,brush,uv);
  if ((d.flags & 1u)!=0u && d.mode!=7u) {
    tex=select(mix(d.paper,d.ink,tex.r),vec4f(d.ink.rgb,tex.r),d.paper.a<.5);
  }
  if (tex.a<.46) {discard;}
  var base=tex.rgb*select(v.tint.rgb,vec3f(1.),d.mode==7u);
  let time=camera.screen.z;
  let phase=underPhase(time+15.,60.);
  let nose=(phase-9.)*18.-2.5;
  let run=smoothstep(-110.,-65.,nose)*(1.-smoothstep(134.,166.,nose));
  if (d.mode==20u && train) {
    let r=length(2.*v.uv-1.);
    let halo=.24*exp(-6.*r*r)+1.41*exp(-34.*r*r);
    return vec4f(v.tint.rgb,halo*run*max(0.,-dir.z));
  }
  if (d.mode==21u) {
    let wick=sin(time*9.43+p.z*85.);
    return vec4f(mix(vec3f(1.42,.46,.042),vec3f(1.52,1.246,.74),.55+.39*wick),1.);
  }

  let noise=underGrain(xy*.364);
  let speck=underGrain(xy*4.1)-.5;
  let pore=underGrain(xy*27.4)-.5;
  let h=p.y+5.52;
  let foot=1.-smoothstep(.002,.33,h);
  let streak=underGrain(vec2f(xy.x*2.143,p.y*.138)).g;
  let wall=1.-smoothstep(0.,.36,min(abs(p.x-4.441),abs(p.x-4.88)));
  let occlusion=(1.-.24*wall*foot)*(1.-.17*foot*(1.-max(0.,n.y)));
  var sheen=.083;
  switch d.mode {
    case 16u: {
      sheen=1.;
      base+=vec3f(.319,.162,.087)*smoothstep(.31,.324,h);
    }
    case 17u: {
      let threads=xy*6578.;
      let clarity=1.-smoothstep(.21,.71,max(fwidth(threads.x),fwidth(threads.y)));
      let weave=cos(threads*6.283185);
      let over=sign(cos(3.14159265*threads.x)*cos(3.14159265*threads.y));
      let ridge=mix(weave.x,weave.y,.5+.5*over);
      base*=.927+clarity*(.247*ridge+.139*pore.b)+.082*speck.g;
      base=mix(base,vec3f(.116,.109,.137),.413*step(.59,min(weave.x,weave.y))*clarity);
      sheen=.201+.11*ridge*clarity;
    }
    case 14u: {
      base*=.936+.127*noise.g+.153*pore.b;
      sheen=.76;
    }
    case 7u,13u: {
      base*=.953+.083*noise.r+.056*speck.r;
      sheen=.038;
    }
    case 18u: {
      var q=xy*vec2f(6.56168,13.12336);
      q.x+=.5*underPhase(floor(q.y),2.);
      let border=.5-abs(fract(q)-.5);
      let edge=min(border.x*2.,border.y);
      let worn=underGrain(floor(q)*.0171).r;
      let grout=(1.-smoothstep(.009,.024+min(fwidth(edge),.086)*.31,edge))*(1.-smoothstep(.059,.46,fwidth(q.y)));
      let crack=1.-smoothstep(.003,.032,abs(speck.g+.16*pore.r+.27));
      base=mix(base*(.816+.224*worn-.216*streak*foot),vec3f(.34,.31,.282),grout);
      base*=1.-.23*crack*(1.-smoothstep(.012,.143,dist))*(.51-pore.b);
      sheen=.37*(1.-grout);
      n=normalize(n+(1.-a)*.114*(1.-smoothstep(.017,.049,edge))*sign(.5-fract(q.y))+.021*speck);
    }
    case 19u: {
      let pulse=smoothstep(5.5,8.5,phase)*(1.-smoothstep(13.9,16.5,phase));
      let x=p.x-2.831;
      let windUV=vec2f(x,p.z+time*.174);
      let flow=underGrain(windUV*vec2f(.763,.433)+speck.xz*.008)-.5;
      let drop=length(p.xz-vec2f(2.687,6.092));
      let wave=cos(drop*77.-time*6.56)*underPeak(drop-underPhase(.353*time,1.224),.18);
      n=normalize(vec3f(flow.r*.262+wave*.094,1.,flow.g*(.232+.31*pulse)+.074*sin(51.*x+time*14.)*pulse));
      base=vec3f(.107,.186,.219);
      sheen=.941;
    }
    default: {
      let alcove=1.-smoothstep(.96,1.19,abs(p.z+3.46));
      let slip=1.-smoothstep(0.,.25,min(abs(p.x-2.531),abs(p.x-3.131)));
      let chipped=smoothstep(.394,.733,noise.g*.47+.32*streak+.34*speck.b);
      let height=dot(tex.rgb,vec3f(.204,.698,.098))*.0041+speck.b*.00024+pore.g*.000071;
      let sx=dpdx(p); let sy=dpdy(p);
      let r1=cross(sy,n); let r2=cross(n,sx);
      let area=dot(sx,r1);
      let grad=r1*dpdx(height)+r2*dpdy(height);
      n=normalize(n-clamp(grad*(sign(area)/max(abs(area),1.e-10)),vec3f(-.48),vec3f(.48)));
      base*=.86+.19*noise.r+.173*speck.g+.186*pore.b;
      if (p.x<4.866 && alcove<.5) {
        base=mix(base,vec3f(.21,.254,.154),chipped*foot*.823);
        base*=1.-.179*streak;
      }
      sheen=.081+.285*slip+.144*chipped;
      if (abs(h)<.00006 && n.y>.78 && dist<.49 && p.x<9.83) {
        let q=xy*627.+.41*speck.br;
        var seed=fract(floor(q).xyx*vec3f(.1031,.1030,.0973));
        seed+=dot(seed,seed.yxz+33.33);
        seed=fract((seed.xxy+seed.yzz)*seed.zyx);
        let uvChip=fract(q)-.5+.43*(seed.gb-.5);
        let sand=underGrain(xy*38.)-.5;
        let border=length(uvChip*vec2f(1.,1.23))+.092*sand.g+.097*pore.r;
        let radius=.034+.218*seed.r*seed.r;
        let pixel=min(.42,length(fwidth(q)));
        let chip=(1.-smoothstep(radius-.027,radius+.027+pixel,border))*(1.-smoothstep(.1,.39,pixel));
        let fleck=mix(vec3f(.49,.437,.4),vec3f(1.77,1.71,1.53),smoothstep(.24,.72,seed.g));
        let pores=smoothstep(.18,.38,sand.r+.3*pore.g);
        base*=mix(vec3f(1.),fleck,chip)*(1.03+.49*sand.g-.48*pores+.29*pore.r);
        n=normalize(n+vec3f(uvChip.x,0.,uvChip.y)*chip*(seed.g-.53)*2.2+.145*sand);
        sheen+=.18*chip;
      }
    }
  }
  let reflected=reflect(dir,n);
  let rim=pow(1.-saturate(-dot(dir,n)),3.);
  var light=vec3f(.133,.166,.208)*(.83+.42*max(0.,n.y));
  var spec=vec3f(0.);
  var shafts=0.;
  for (var i=0;i<3;i++) {
    let l=vec3f(roadGrates[i].x,-.12,roadGrates[i].y)-p;
    let q=l.xz+vec2f(.048,-.082)*l.y;
    let width=.218+.099*max(0.,l.y);
    let beam=exp(-dot(q,q)/(width*width));
    let bars=.62+.38*smoothstep(-.71,.24,cos(q.y*84.));
    let indirect=1./(1.+dot(q,q));
    let tone=select(vec3f(.965,.74,.448),vec3f(.514,.69,.962),i==0);
    light+=tone*(.309*indirect+.64*beam*bars)*underLambert(n,l);
    spec+=underGlint(reflected,l,tone,indirect);
    shafts+=beam*bars;
  }
  if (d.mode==20u) {
    let soft=pow(max(0.,1.-abs(2.*v.uv.x-1.)),1.04)*(1.-smoothstep(.53,1.,1.-v.uv.y));
    return vec4f(v.tint.rgb,soft*(.043+.031*pore.r)*(.52+.55*shafts));
  }

  // Caged lamps at each arch, the globes over the platform and the
  // amber lamp tucked against the brand below the platform lip.
  let lampZ=select(select(${openings[2]},${openings[1]},p.z<3.08),${openings[0]},p.z< -5.056);
  var lamp=vec3f(select(5.251,4.038,p.x<4.61),-3.052,lampZ)-p;
  lamp.z-=sign(lamp.z)*1.488;
  let stable=select(1.,1.-.489*step(.921,sin(time*29.4))*underPeak(underPhase(time,7.69)-5.121,.21),lampZ< -5.);
  let attenuation=stable/(.83+dot(lamp,lamp));
  light+=vec3f(1.,.617,.279)*(.12+underLambert(n,lamp))*attenuation*1.36;
  spec+=underGlint(reflected,lamp,vec3f(1.,.651,.386),attenuation*2.);
  let pitch=underPhase(p.z+2.028,5.122)-2.561;
  let globe=vec3f(7.525-p.x,-3.153-p.y,-pitch);
  let cool=vec3f(.517,.837,.848);
  let visible=smoothstep(4.43,5.17,p.x);
  light+=visible*cool*underLambert(n,globe)*2.24/(1.96+dot(globe,globe));
  spec+=underGlint(reflected,globe,cool,1.2*visible/(1.62+dot(globe,globe)));
  if (p.x>9.818 && p.y< -6.13) {
    let boxLamp=vec3f(9.866,-6.419,1.907)-p;
    light+=vec3f(.96,.554,.225)*(.18+underLambert(n,boxLamp))*.12/(.045+dot(boxLamp,boxLamp));
    light+=vec3f(.237,.22,.179)*underPeak(p.z-1.828,.83);
  }
  if (p.x<4.74) {
    for (var j=0;j<7;j++) {
      let fj=f32(j);
      let fire=vec3f(4.237+.132*f32(j%2),-5.179+.041*sin(fj*5.),-4.136+fj*.217)-p;
      let jitter=.983+.133*sin(time*13.44+fj)+.057*sin(fj+time*29.);
      let w=jitter/(.0168+dot(fire,fire));
      let tint=vec3f(1.,.456,.116);
      light+=tint*w*.022*(.18+underLambert(n,fire));
      spec+=underGlint(reflected,fire,tint,w*.068);
      if (d.mode==16u) {
        spec+=vec3f(1.82,1.21,.598)*pow(max(0.,dot(normalize(fire),reflected)),239.);
        light+=tint*(.091+.133*max(0.,-dot(n,normalize(fire))))*w*.054;
      }
    }
  }

  // Cab lights lead the band of fluorescent windows along the bore.
  let coach=nose-p.z;
  let gap=underPhase(coach,18.31);
  let passing=smoothstep(-2.2,.4,coach)*(1.-smoothstep(90.,93.,coach));
  let panes=passing*(.21+.79*smoothstep(.37,.72,cos(gap*3.09+.093*p.x)));
  let head=vec3f(select(12.471,10.383,p.x<11.427),-4.853,nose-.022)-p;
  let ahead=max(0.,-head.z);
  let radius=.87+.218*ahead;
  let sweep=run*(1.-smoothstep(-.08,.54,coach))*exp(-dot(head.xy,head.xy)/(radius*radius))*3.4/(1.+.004*ahead*ahead);
  let gateway=min(abs(p.z+.094),min(abs(p.z+10.374),abs(p.z-5.89)));
  let rail=select(1.,.092+.523*(1.-smoothstep(.82,1.49,gateway)),p.x<4.52);
  var spill=vec3f(.748,.885,1.)*(.178*passing+.409*panes);
  light+=rail*spill*(.183+.817*max(0.,n.x+n.y*.415));
  let amber=vec3f(1.,.801,.52)*sweep;
  light+=rail*amber*(.24+underLambert(n,head));
  spill+=amber;
  spec+=underGlint(reflected,head,vec3f(1.,.91,.76),sweep*rail*2.602);
  if (d.mode==19u) {
    let contour=cos(reflected.z*31.+p.z*4.59);
    spec+=vec3f(.117,.217,.266)*(.64+.31*contour)*rim;
    spec+=vec3f(1.,.427,.132)*underPeak(p.z+3.46+.75*reflected.z,.462)*(.245+.21*contour);
    spec+=spill*(.081+.163*contour);
  }
  if (train) {
    let car=1.-smoothstep(1.322,1.45,abs(p.x-11.427));
    let cab=vec3f(.658,.702,.716)+vec3f(.397,.347,.237)*(.62+.398*n.y);
    light=mix(vec3f(.325,.356,.41)*(.872+.212*sin(p.z*1.229))+.171*light,cab,car);
    spec+=vec3f(.276,.294,.31)*pow(abs(reflected.y),7.);
  }
  if (d.mode==6u) {
    return vec4f(vec3f(.438,.67,.733)+spec*.194,.064+rim*.29+min(.19,length(spec)*.18));
  }
  var colour=base*light*occlusion+sheen*spec+vec3f(.041,.043,.047)*rim*sheen;
  if (d.mode==4u) {colour=base*(1.06+.12*sin(time*6.283));}
  if (d.mode==13u) {colour+=base*.088;}
  let fog=1.-exp(-.033*max(0.,dist-2.46))*select(1.,run,train);
  colour=mix(colour,vec3f(.031,.044,.064)+spill*.039,fog);
  colour*=min(1.86,camera.white.w*exposure.x);
  return vec4f(colour/(1.+.26*colour),1.);
}
`;
