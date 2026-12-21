// Orthogonal to the lighting modes in scene.js. An indoor board can be
// lit, painted or part of a moving drawer and keep the same sawn grain.
const kinds = {
  PAPER: 1,
  POWDER: 2,
  CHALK: 3,
  SILVERPRINT: 4,
  TESTSTRIP: 5,
  SHINGLES: 6,
  FUR: 7,
  CROSSWALK: 8,
  DISPLAY: 9,
  NEON: 10,
  RELAY: 11,
  ALLOY: 12,
  PORCELAIN: 13,
  LANTERN: 14,
  TAR: 15,
};
const timber = 1 << 7;
const turned = 1 << 16;
const relief = 1 << 17;
const polished = 1 << 18;
const oneSided = 1 << 19;

// Keep bits 0–3 for ink, occlusion and the train and 8–15 for print rows.
export function finishFlags(material) {
  const f = material.defines;
  if (!f) return 0;
  const stock = material.uniforms?.stock?.value ?? 0;
  let flags = (stock & 7) << 4;
  if (f.SLAB) flags |= 1 << 25;
  if (f.LAMPSHADE) flags |= 1 << 26;
  if (f.TIMBER) flags |= timber;
  if (f.TURNED) flags |= turned;
  if (stock && (f.LIT || f.GROUND || f.SLAB || f.TAR || f.SHINGLES)) flags |= relief;
  if (f.METAL || f.ALLOY || f.PORCELAIN || f.SIGN || f.LABEL) flags |= polished;
  if (f.SIGN || f.NEON || f.RELAY || f.SILVERPRINT || f.POWDER || f.LANTERN) flags |= oneSided;
  for (const name in f) {
    if (f[name] && kinds[name]) return flags | (kinds[name] << 20);
  }
  return flags;
}

// Restrict the no-discard pipeline to a small family of double-sided
// finishes. Neither the blend state nor a texture name proves coverage.
// The board shader forces alpha to one. Ink can override any diffuse map.
export function fullCoverage(mode, flags, map, ink) {
  if (mode !== 0 && mode !== 4 && !(mode >= 9 && mode <= 14) && mode !== 37) return false;
  if (flags & (4 | oneSided | (31 << 20))) return false;
  if (ink) return ink[0].w >= 0.5 && ink[1].w >= 0.5;
  return !!(flags & timber) || !map || map.userData?.opaque === true;
}

// Road, pavement and slabs can have grate and mail openings even with
// opaque stock. The depth pass must still run checkOpenings, but can
// defer every texture read to the color pass for these materials.
export const deferFinish = 1 << 28;
export function opaqueAfterOpenings(mode, flags, map) {
  if (mode !== 1 && mode !== 23) return false;
  if ((flags & (1 | 4 | oneSided)) || map?.userData?.opaque !== true) return false;
  const kind = (flags >> 20) & 31;
  return kind === 0 || (mode === 1 && kind === kinds.TAR);
}

export const finishesWGSL = `
override fullCoverage: bool = false;
@group(0) @binding(19) var reliefMap: texture_2d<f32>;

struct Finish {
  normal: vec3f, xy: vec2f, tex: vec4f, albedo: vec3f,
  g: vec3f, detail: f32, fine: f32, pore: vec3f,
  macroWeight: f32, mottle: f32, specScale: f32, stock: u32, kind: u32,
}
// Vertex path from render.js. Use the logical gl_InstanceID, before the
// slot lookup. The log axis and ring centre travel with the piece.
fn finishBoard(pos:vec3f, m:mat4x4f, tint:vec3f, local:u32, d:Draw) -> vec4f {
  if ((d.flags & ${timber}u)==0u) {return vec4f(0.);}
  let size=vec3f(length(m[0].xyz),length(m[1].xyz),length(m[2].xyz));
  let p=pos*size;
  let upright=size.y>max(size.x,size.z) || (d.flags & ${turned}u)!=0u;
  let board=select(select(p,p.zxy,size.z>size.x),p.yxz,upright);
  let seed=fract(f32(local)*.618034+dot(tint,vec3f(.7,.3,.5)));
  let extent=max(size.x,max(size.y,size.z));
  let scale=clamp(.32/max(extent,.001),1.,8.);
  return vec4f(board*scale+vec3f(seed*.81,.09+.06*seed,.11-.03*seed),extent);
}

// Four linear samples implement the cubic B-spline over sixteen texels.
// Explicit LOD is essential for the discontinuous texel coordinates.
fn finishCubic(map:texture_2d<f32>, tap:sampler, uv:vec2f, size:vec2f) -> vec4f {
  let st=uv*size-.5;
  let i=floor(st);
  let f=st-i;
  let f2=f*f;
  let f3=f2*f;
  let w0=(1.-3.*f+3.*f2-f3)/6.;
  let w1=(4.-6.*f2+3.*f3)/6.;
  let w3=f3/6.;
  let w2=1.-w0-w1-w3;
  let g0=w0+w1;
  let g1=w2+w3;
  let h0=(i-.5+w1/g0)/size;
  let h1=(i+1.5+w3/g1)/size;
  return g0.y*(g0.x*textureSampleLevel(map,tap,h0,0.)+g1.x*textureSampleLevel(map,tap,vec2f(h1.x,h0.y),0.))
        +g1.y*(g0.x*textureSampleLevel(map,tap,vec2f(h0.x,h1.y),0.)+g1.x*textureSampleLevel(map,tap,h1,0.));
}
// The 512-square grain and relief maps go through the same transition
// to their mean around one texel per pixel as steady() in render.js.
fn steadyFinish(map:texture_2d<f32>, uv:vec2f, r:f32) -> vec4f {
  var value=textureSample(map,repeatTap,uv);
  if (reflectionPass || r>=3.) {return value;}
  if (r<1.5) {value=mix(finishCubic(map,repeatTap,uv,vec2f(512.)),value,smoothstep(.8,1.5,r));}
  let hold=1.-.6*smoothstep(.55,1.,r)*(1.-smoothstep(1.7,3.,r));
  return mix(textureSampleLevel(map,repeatTap,uv,9.),value,hold);
}
fn reliefWeight(r:f32) -> f32 {
  return 1.-smoothstep(2.,4.,r);
}
// Project screen-space height differences onto the surface. Reversing
// WebGPU's screen Y changes the signs of both the numerator and the area.
fn finishSlope(p:vec3f, n:vec3f, h:f32, epsilon:f32, limit:f32) -> vec3f {
  let sx=dpdx(p);
  let sy=dpdy(p);
  let r1=cross(sy,n);
  let r2=cross(n,sx);
  let area=dot(sx,r1);
  let gradient=r1*dpdx(h)+r2*dpdy(h);
  return clamp(gradient*(sign(area)/max(abs(area),epsilon)),vec3f(-limit),vec3f(limit));
}

// closeSurface in relief.js. One authored texture has four very different
// fields: aggregate, wood vessels, stipple and hairline scratches.
fn closeFinish(world:vec3f, dist:f32, seen:f32, f:ptr<function,Finish>) {
  let stock=(*f).stock;
  let xy=(*f).xy;
  let close=1.-smoothstep(.149,1.52,dist);
  let tiny=1.-smoothstep(.058,.425,dist);
  let near=1.-smoothstep(.008,.073,dist);
  let noise=textureSample(grain,repeatTap,xy*1.67).rb-.5;
  let p=xy+noise*.00092;
  let rotated=mat2x2f(.618,.786,-.786,.618)*p;
  let wear=steadyFinish(reliefMap,rotated*3.728,seen*3.728);
  let pits=steadyFinish(reliefMap,p*27.781,seen*27.781);
  let dust=steadyFinish(reliefMap,rotated*151.49,seen*151.49);
  let wearH=reliefWeight(seen*3.728);
  let pitsH=reliefWeight(seen*27.781);
  let dustH=reliefWeight(seen*151.49);
  var h=0.;
  var tone=0.;
  if (stock==1u) {
    let fibers=vec2f(xy.x,p.y+.00039*noise.x);
    let rings=steadyFinish(reliefMap,fibers*vec2f(3.081,11.57),seen*11.57).g-.483;
    let shortgrain=steadyFinish(reliefMap,fibers*vec2f(16.567,53.27),seen*53.27).g-.483;
    let groove=min(0.,rings+.039)*min(1.,.8-.64*noise.r);
    tone=close*(rings*.361+groove*.768+(wear.a-.5)*.77)
        +tiny*(shortgrain*.529+(pits.a-.5)*.675)+near*(dust.g-.48)*.545;
    h=close*(rings*.000369*reliefWeight(seen*11.57)+(wear.a-.5)*.000331*wearH)
      +tiny*(shortgrain*.000099*reliefWeight(seen*53.27)+(pits.a-.5)*.00015*pitsH)
      +near*(dust.g-.5)*.000027*dustH;
  } else if (stock>=2u && stock<=4u) {
    let gravel=select(select(1.,1.38,stock==3u),.39,stock==4u);
    let coarseScale=select(10.783,5.83,stock==2u);
    let coarse=steadyFinish(reliefMap,p*coarseScale,seen*coarseScale);
    let chip=steadyFinish(reliefMap,rotated*17.927,seen*17.927);
    let coarseH=coarse.r-.5;
    let seam=1.-smoothstep(.26,.564,coarse.r);
    let pocket=smoothstep(.474,.851,max(chip.r,pits.r)-.21*seam);
    let quartz=pocket*smoothstep(.425,.734,coarse.r);
    tone=(.692*coarseH-.215*seam)*gravel*close;
    tone+=tiny*gravel*((pits.r-.5)*.525+quartz*.349-.219*(1.-pocket));
    tone+=(dust.b-.5)*.991*near+.471*(pits.b-.5)*tiny;
    h=gravel*(close*(coarseH*.00185-.00035*seam)*reliefWeight(seen*coarseScale)
      +tiny*(chip.r-.459)*.000553*reliefWeight(seen*17.927))
      +tiny*(pits.r-.5)*.000257*pitsH+near*(dust.b-.5)*.000057*dustH;
    (*f).albedo+=close*max(0.,quartz-.453)*vec3f(.106,.093,.075)*gravel;
  } else if (stock==6u) {
    let loom=xy*vec2f(346.,361.)+.152*noise;
    let cell=sin(loom.x*3.141593)*sin(loom.y*3.141593);
    let edge=fwidth(cell);
    let weft=smoothstep(-.035-edge,.035+edge,cell);
    let side=mix(fract(loom.x),fract(loom.y),weft)-.5;
    let along=mix(loom.y,loom.x,weft);
    let yarn=sqrt(max(0.,1.-side*side*4.));
    let ply=cos(6.2831853*(3.*side+.97*along+.151*noise.x));
    let ripple=1.-smoothstep(.154,.438,max(fwidth(loom.x),fwidth(loom.y)));
    let fuzz=dust.b-.51;
    tone=close*.268+close*ripple*(.62*(yarn-.846)+.127*ply-.34*(1.-smoothstep(0.,.091+edge,abs(cell)))+.049*weft)+.63*fuzz*near;
    h=ripple*close*(.00081*yarn+.000059*ply)+.000084*near*fuzz*dustH;
  } else if (stock==5u) {
    let dab=vec2f(xy.y,xy.x+noise.y*.00096);
    let raised=steadyFinish(reliefMap,dab*vec2f(.931,11.738),seen*11.738).g-.48;
    let stipple=pits.b-.49;
    let marks=wear.a-.5;
    tone=close*(raised*.163+marks*.461)+tiny*(stipple*.55+(pits.a-.5)*.397)+near*(dust.b-.48)*.53;
    h=close*(raised*.000179*reliefWeight(seen*11.738)+marks*.000298*wearH)
      +tiny*stipple*.000154*pitsH+near*(dust.g-.5)*.000039*dustH;
  }
  let perturb=finishSlope(world,(*f).normal,h,2.e-12,.63)*(1.-smoothstep(1.26,1.49,dist));
  let sideLight=dot(perturb,normalize(vec3f(-.623,.397,.641)));
  (*f).albedo*=clamp(1.+tone-.46*sideLight,.32,1.567);
  (*f).normal=normalize((*f).normal-perturb);
}

// Diffuse sampling, including print atlases and two-tone coverage. Keep
// the sheet number out of the resulting colour and ink derivatives.
fn finishPaint(v:Varyings,d:Draw,kind:u32,xy:vec2f,footprint:f32) -> vec4f {
  let uv=select(v.uv,xy*d.tile,d.tile>0.);
  let size=vec2f(textureDimensions(paint));
  let rows=f32(max((d.flags>>8u)&255u,1u));
  let page=floor(v.tint.b*255.+.5);
  let board=(d.flags & ${timber}u)!=0u;
  var tex:vec4f;
  if (board && v.style.x<3.6) {
    let q=v.local;
    let radius=xy.y;
    let st=vec2f(q.x*.43,radius*2.7);
    let bend=textureSample(grain,repeatTap,st*.18).r-.5;
    let growth=radius*103.+bend*1.2+.34*sin(47.*radius+q.x*4.);
    let late=1.-smoothstep(0.,.24,abs(fract(growth)-.5));
    let band=(late-.24)*(1.-smoothstep(.12,.6,fwidth(growth)));
    let fibres=textureSample(grain,repeatTap,st*vec2f(.92,3.8)).g-.5;
    tex=vec4f(vec3f(.56,.405,.302)*(.97-.19*band+.36*bend+.28*fibres),1.);
  } else if (kind==5u) {
    let crop=vec2f((page-1.+v.uv.x)/6.,v.uv.y);
    let latent=textureSample(paint,brush,(vec2f(3.,2.)+.043+.91*crop)*.25).rgb;
    tex=vec4f(clamp(latent*(1.35-page*.11)+.38-.12*page,vec3f(.035),vec3f(.97)),1.);
  } else if (kind==4u) {
    let sheet=vec2f(page%4.,3.-floor(page*.25));
    tex=textureSample(paint,brush,(sheet+.039+.922*v.uv)*.25)*vec4f(1.,.936,.842,1.);
  } else if (d.mode==7u) {
    let sheet=vec2f(page%10.,rows-1.-floor(page*.1));
    tex=textureSample(paint,brush,(sheet+.013+.974*v.uv)/vec2f(10.,rows));
  } else {
    tex=textureSample(paint,brush,uv);
    let fineness=footprint*d.tile*max(size.x,size.y);
    if (board) {tex.a=1.;}
    else if (!reflectionPass && d.tile>0. && fineness<.8) {
      tex=mix(finishCubic(paint,brush,uv,size),tex,smoothstep(.5,.8,fineness));
    }
  }
  if ((d.flags & 1u)!=0u) {
    var pixel=uv*size;
    if (d.mode==7u) {pixel*=.974/vec2f(10.,rows);}
    let zoom=1./max(max(length(dpdx(pixel)),length(dpdy(pixel))),1.e-4);
    let edge=smoothstep(.06,.24,fwidth(tex.r)*zoom);
    let coverage=saturate((tex.r-.5)*mix(1.,clamp(zoom,1.,6.),edge)+.5);
    tex=select(mix(d.paper,d.ink,coverage),vec4f(d.ink.rgb,coverage),d.paper.a<.5);
  }
  if (!fullCoverage && kind==3u) {
    let p=v.point;
    let slab=fract(vec2f((p.x-26.344)*11./7.01,(p.z-7.)*1.6));
    if (max(abs(slab.x-.5),abs(slab.y-.5))>.495) {discard;}
    let powder=textureSample(grain,repeatTap,p.xz*16.).g;
    if (tex.a+powder*.46<.689) {discard;}
    tex=vec4f((.378+powder*.85)*tex.rgb,tex.a);
  }
  if (!fullCoverage && tex.a<select(.47,.018,(d.flags & 1u)!=0u || kind==2u)) {discard;}
  return tex;
}

// Slate courses repeat within each facade. Keep the lap a half slate
// apart on alternating rows, including rows at negative world Z.
fn slateFinish(p:vec3f,f:ptr<function,Finish>) {
  let depth=max(-p.x-4.,p.x-15.35);
  let localZ=p.z+3.-10.*floor((p.z+3.)/10.)-5.;
  var q=vec2f(-localZ/.266,depth/.188);
  q.x+=.5*(floor(q.y)-2.*floor(floor(q.y)/2.));
  let jitter=textureSample(grain,repeatTap,p.xz*7.69).rb-.5;
  let grainier=textureSample(grain,repeatTap,vec2f(p.z*24.,p.x*158.)).r;
  let joint=abs(fract(q+.017*jitter+.0038*grainier)-.5);
  let edge=max(joint.x,joint.y);
  let guide=1.-smoothstep(.012,.44,fwidth(q.y));
  let line=smoothstep(.482,.497,edge);
  let k=fract(47.174*fract(dot(floor(q),vec2f(.3437,.36982))));
  let flakes=smoothstep(.84,.99,.46*(*f).pore.r+.1*grainier+.44*(*f).g.b);
  (*f).albedo*=1.+.264*(k-.5)+.28*flakes;
  (*f).albedo*=mix(1.,(1.+.551*(grainier-.5))*(1.-.61*line)+.155*exp(-abs(edge-.477)*196.),guide);
  (*f).specScale*=1.-line;
}

fn readFinish(v:Varyings,d:Draw,front:bool,dist:f32) -> Finish {
  if (!fullCoverage && !front && ((d.flags & ${oneSided}u)!=0u || d.mode==7u)) {discard;}
  let p=v.point;
  let n=normalize(select(-v.normal,v.normal,front));
  let a=abs(n);
  var xy=select(select(p.xy,vec2f(-p.z,p.y),a.x>a.z),p.xz,a.y>.72);
  if (d.mode==15u) {xy=v.uv;}
  if ((d.flags & ${timber}u)!=0u && v.style.x<3.6) {xy=vec2f(v.local.x,length(v.local.yz));}
  let footprint=length(fwidth(p));
  let seen=footprint*358.;
  let stock=(d.flags>>4u)&7u;
  let kind=select((d.flags>>20u)&31u,0u,fullCoverage);
  var f:Finish;
  f.stock=stock;
  f.kind=kind;
  f.xy=xy;
  f.normal=n;
  f.specScale=1.;
  if (kind==8u) {
    let phase=(camera.screen.z+select(18.,9.,p.z<0.))%49.;
    let code=select(select(15.,29.-floor(phase),phase<29.),0.,phase<15.);
    let uv=(vec2f(code%4.,3.-floor(code*.25))+.009+.982*v.uv)*.25;
    let lit=textureSample(paint,brush,uv).rgb;
    let grid=cos(v.uv.x*98.)*cos(v.uv.y*154.);
    f.tex=vec4f(lit*(1.086-.19*grid),1.);
    return f;
  }
  let tex=finishPaint(v,d,kind,xy,footprint);
  let base=tex.rgb*select(v.tint.rgb,vec3f(1.),d.mode==7u || kind==4u || kind==5u);
  if (kind==9u) {
    let scan=v.uv*vec2f(1030.,638.);
    let stripe=cos(scan.y*6.283185)*(1.-smoothstep(.093,.497,fwidth(scan.y)));
    var phosphor=base*(.963+.037*stripe)+vec3f(.016,.024,.039);
    if (captured()) {
      let dir=normalize(p-camera.eye.xyz);
      let fresnel=pow(1.-saturate(abs(dot(dir,n))),4.);
      phosphor=mix(phosphor,surroundings(reflect(dir,n),2.1),.039+fresnel*.49);
    }
    f.tex=vec4f(phosphor*min(camera.white.w*exposure.x,1.087),1.);
    return f;
  }
  f.tex=tex;
  f.albedo=base;
  let g=textureSample(grain,repeatTap,xy*.33).rgb;
  let detail=steadyFinish(grain,xy*4.7,seen*4.7).g-.5;
  let pore=steadyFinish(grain,xy*17.,seen*17.).rgb;
  let fine=pore.g-.5;
  let macroWeight=1.-smoothstep(.3,1.6,dist);
  f.g=g;
  f.detail=detail;
  f.pore=pore;
  f.fine=fine;
  f.macroWeight=macroWeight;
  f.mottle=1.+((g.r-.5)*.21+(g.g-.5)*.071+detail*.12+fine*.085)*select(1.,.53,stock==0u);
  let smoothFinish=(d.flags & ${polished}u)!=0u;
  let wood=d.tile>.6 && d.tile<.7;
  if (smoothFinish) {
    f.albedo*=1.+macroWeight*(.026*detail+.021*fine);
  } else {
    var cup=0.;
    if (wood) {
      var uv=vec2f(xy.x,xy.y*13.);
      uv.y+=textureSample(grain,repeatTap,xy*.9).r*.42;
      let fiber=steadyFinish(grain,uv*1.75,seen*22.75).r;
      f.albedo*=.74+fiber*.54;
      if (p.x< -4. || p.x>15.35) {
        f.albedo=mix(f.albedo,vec3f(dot(f.albedo,vec3f(.306,.578,.116))),.15);
        let y=p.y-4.10+.001;
        if (a.y>.88 && p.y>4.069 && abs(y-3.15*floor(y/3.15)-.001)<.002) {
          var st=vec2f(xy.x/1.81,xy.y/.152);
          st.x+=.319*floor(st.y);
          let joint=max(abs(fract(st.y)-.5),abs(fract(st.x)-.5)*.968);
          let fade=1.-smoothstep(.5,7.,dist);
          cup=(fract(st.y)-.5)*(fract(st.y)-.5)*fade;
          f.albedo*=(1.+.083*sin(floor(st.x)*25.+floor(st.y)*36.123))*(1.-.304*smoothstep(.474,.50,joint)*fade);
        }
      }
    } else {
      f.albedo*=1.+macroWeight*((pore.b-.5)*.21+detail*.172+fine*.22)*select(1.,.367,stock==0u);
    }
    if (d.tile==0.) {
      let fleck=textureSample(grain,repeatTap,xy*1.43).b;
      f.albedo*=.94+.12*fleck;
      if (p.x> -4.4 && p.x<15.8 && p.y<4. && dist<12.) {
        let crust=smoothstep(.72,.897,.55*fleck+.22*g.b+.23*fine+.113)*.509;
        f.albedo=mix(f.albedo,vec3f(.7,.52,.36),crust);
      }
    }
    if (!reflectionPass && d.tile>0. && dist<9.) {
      var slow=xy*.33;
      var swell=g.b;
      if (wood) {
        slow=xy*vec2f(.045,.3);
        swell=textureSample(grain,repeatTap,slow).b;
      }
      if (footprint*169.<.8) {
        swell=mix(finishCubic(grain,repeatTap,slow,vec2f(512.)).b,swell,smoothstep(.5,.8,footprint*169.));
      }
      let h=dot(tex.rgb,vec3f(.357,.561,.082))*.004+swell*.00072+cup*.0032+detail*.00021*smoothstep(.2,.6,footprint*2406.);
      f.normal=normalize(n-finishSlope(p,n,h,1.e-10,.45)*(1.-smoothstep(5.,9.,dist)));
    }
  }
  // The two finest scales appear below finger height. Smooth parts
  // acquire only a hairline brushed finish and an occasional pit.
  if (!reflectionPass && dist<.19) {
    let close=1.-smoothstep(.027,.19,dist);
    let fiber=select(vec2f(1.),vec2f(.2,2.5),wood);
    let grain1=steadyFinish(grain,xy*fiber*61.,seen*61.*max(fiber.x,fiber.y)).rgb;
    let r2=seen*236.;
    let grain2=mix(vec3f(.5),steadyFinish(grain,xy*236.,r2).rgb,1.-smoothstep(1.5,3.5,r2));
    let pit=smoothstep(.708,.86,.67*grain1.b+.33*grain2.r);
    if (smoothFinish) {
      let brushed=vec2f(xy.x,xy.y+.00012*grain1.y);
      let radial=textureSample(grain,repeatTap,brushed*vec2f(14.,246.)).rgb;
      let groove=radial.g+radial.r-.99;
      f.albedo*=1.+close*(.071*groove-.079*pit);
      f.normal=normalize(f.normal+close*(grain2-.5)*.025);
    } else {
      let tooth=dot(grain2-.5,vec3f(.23,.18,.23));
      let graininess=select(1.,.215,d.tile==0. && stock==0u);
      f.albedo*=1.+close*graininess*((grain1.b-.5)*.29+tooth-.39*pit);
      f.normal=normalize(f.normal+close*(grain2-.5)*.21*graininess);
    }
  }
  if (!reflectionPass && (d.flags & ${relief}u)!=0u && dist<1.54 && camera.eye.w==0.) {closeFinish(p,dist,seen,&f);}
  if (!reflectionPass && kind==6u) {slateFinish(p,&f);}
  if (kind==1u) {f.specScale*=.14;}
  if (kind==7u) {f.albedo*=.87+.28*pore.g;}
  if (!reflectionPass && d.mode==12u) {
    let threads=sin(v.uv.x*1785.)*.045+sin(v.uv.y*2122.)*.05;
    f.albedo*=1.+threads*(1.-smoothstep(.002,.004,max(fwidth(v.uv.x),fwidth(v.uv.y))));
  }
  return f;
}
`;
