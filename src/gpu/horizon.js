// Match horizon.js and far/{plan,glsl}.js. Distances here use the original
// world position. Only the projected depth is compressed by the vertex pass.
export const horizonWGSL = `
fn litWindow(b:f32, uv:vec2f, t:f32, footprint:vec2f) -> vec3f {
  let s=fract(b*97.13);
  let s2=fract(b*231.7+.3);
  let s3=fract(b*57.9+.61);
  var room=mix(vec3f(1.,.56,.27),vec3f(1.,.76,.48),s2)*(.22+.78*s3*s3);
  room*=.6+.5*uv.y;
  let lampAt=vec2f(.2+.6*s2,.32+.2*s3);
  let dl=(uv-lampAt)*vec2f(1.,1.6);
  room+=vec3f(1.,.72,.42)*exp(-dot(dl,dl)*28.)*.9*step(.35,s2);
  if (s<.08) {
    // A flickering television.
    let f=.55+.25*sin(t*6.7+b*90.)+.2*sin(t*2.1+b*40.)*sin(t*13.);
    room=vec3f(.22,.36,.85)*f*(.5+.5*uv.y);
  } else if (s<.36) {
    var cloth=vec3f(.8,.55,.6);
    if (s2<.3) {cloth=vec3f(.9,.32,.2);}
    else if (s2<.55) {cloth=vec3f(.95,.78,.45);}
    else if (s2<.8) {cloth=vec3f(.5,.62,.4);}
    room=room*cloth*.75*(1.-.25*smoothstep(0.,.06,abs(fract(uv.x*7.+.3*sin(uv.y*3.))-.5)-.44));
  } else if (s<.58) {
    let line=.42+.4*s3;
    let slats=.86+.14*step(.5,fract(uv.y*26.));
    room=mix(room,room*vec3f(.95,.82,.62)*.55*slats,step(line,uv.y));
  }
  // Silhouettes of the furniture, books and a standing lamp.
  if (s>.35) {
    let p=vec2f(select(1.-uv.x,uv.x,s3<.5),uv.y);
    let ledge=.17+.18*s;
    let table=step(p.y,ledge)*step(.38,p.x);
    let books=step(p.y,ledge+.04+.14*fract(floor(14.*p.x)*s2))*step(.56,p.x);
    let frame=step(abs(p.x-.32),.147)*step(abs(p.y-.72),.106);
    room*=1.-.42*frame;
    room*=1.-.71*max(table,books);
    if (s>.65) {
      let stem=step(abs(p.x-.24),.013)*step(p.y,.44);
      let shade=step(abs(p.y-.48),.083)*step(abs(p.x-.24),.1+.31*(.48-p.y));
      room=mix(room*(1.-.72*stem),vec3f(1.,.78,.44),shade);
    }
  }
  let w=min(vec2f(.06),footprint*.48+.012);
  var bar=max(1.-smoothstep(w.y,w.y*2.,abs(uv.y-.5)),1.-smoothstep(w.x,w.x*2.,abs(uv.x-.5)));
  bar=max(bar,(1.-smoothstep(0.,w.x*2.,min(uv.x,1.-uv.x)))+(1.-smoothstep(0.,w.y*2.,min(uv.y,1.-uv.y))));
  return room*(1.-.85*clamp(bar,0.,1.));
}

fn farStreet(p:vec2f) -> f32 {
  let ax=abs(p.x-5.65);
  let ux=ax-60.4;
  let kx=max(0.,floor(ux/86.+.5));
  var hx=select(7.,14.,kx%3.<.5);
  if (kx<.5) {hx=3.4;}
  else if (p.x<0. && kx>2.5 && kx<3.5) {hx=18.;}
  let dx=min(abs(ux-86.*kx)-hx,ax-10.5);
  let uz=select((p.y-21.7)/77.7,(-p.y-27.6)/76.8,p.y< -3.);
  let kz=max(0.,floor(uz+.5));
  let hz=select(select(6.5,12.,kz%7.<.5),7.,kz<.5);
  let dz=abs(uz-kz)*select(77.7,76.8,p.y< -3.)-hz;
  return min(dx,dz);
}

fn farHash(p:vec2f) -> f32 {return fract(52.98*fract(dot(p,vec2f(.06711,.00584))));}

fn farAir(d:vec3f) -> vec3f {
  let sun=camera.sun.xyz;
  let h=max(d.y,0.);
  let a=length(sun-d);
  let w=clamp(.45+.62*dot(d,sun),0.,1.);
  let peach=mix(vec3f(.91,.722,.696),vec3f(1.,.639,.334),w);
  let pale=mix(vec3f(.493,.657,.816),vec3f(.918,.794,.586),w);
  var c=mix(peach,pale,smoothstep(0.,.214,h));
  c+=vec3f(1.,.8,.5)*.3*exp(-a*2.3)+vec3f(1.,.74,.42)*.26*w*w*exp(-h*7.);
  let blue=mix(vec3f(.46,.4,.46),vec3f(.075,.13,.29),smoothstep(0.,.5,h))+vec3f(.6,.3,.14)*w*w*exp(-h*6.)*.9;
  let dark=mix(vec3f(.2,.135,.095),vec3f(.012,.016,.032),smoothstep(0.,.42,h))+vec3f(.05,.03,.02)*exp(-h*14.);
  let nt=max(camera.flags.w,lamps.cityNight);
  c=mix(c,blue,clamp(nt*2.,0.,1.));
  return mix(c,dark,clamp(nt*2.-1.,0.,1.));
}

fn farSky(d:vec3f) -> vec3f {
  let h=max(d.y,0.);
  let low=mix(vec3f(.78,.7,.62),vec3f(1.,.78,.55),clamp(.5+.6*dot(d,camera.sun.xyz),0.,1.));
  let c=mix(low,vec3f(.33,.5,.72),smoothstep(.02,.45,h))*camera.sky.rgb;
  return mix(c,vec3f(.02,.025,.045),lamps.cityNight);
}

// Lights encoded in the blue channel of red geometry in far/air and far/city.
fn crownLamp(b:f32, p:vec3f, time:f32, cityNight:f32) -> vec3f {
  let blink=step(.82,fract(time*.9+p.x*.013));
  if (b<.2) {return vec3f(1.,.08,.04)*cityNight*1.6;}
  if (b<.3) {return vec3f(.1,1.,.3)*cityNight*1.4;}
  if (b<.4) {return vec3f(1.)*blink*(1.+2.*cityNight);}
  if (b<.5) {return vec3f(1.,.96,.88)*(.8+1.6*cityNight);}
  if (b<.6) {return vec3f(1.,.1,.04)*step(.5,fract(time*.6+p.z*.001))*(.25+1.75*cityNight);}
  if (b<.95) {return vec3f(1.,.7,.4)*step((b-.6)/.35*.95+.03,lamps.windowShare)*cityNight*1.3;}
  return vec3f(1.,.78,.5)*cityNight*1.2;
}

fn horizonFragment(v:Varyings,d:Draw,front:bool) -> vec4f {
  // Evaluate pane derivatives before per-window and face branches.
  // Partial coverage of the thin frames still needs a full pixel quad.
  let paneFootprint=fwidth(v.uv);
  let city=d.mode==5u;
  let ledge=d.mode==52u;
  let tenement=d.mode==53u;
  let curtainWall=d.mode==54u;
  let crown=d.mode==55u;
  let farland=d.mode==56u;
  let p=v.point;
  if (farland && p.x> -22.1 && p.x<33.45 && p.z> -23.25 && p.z<17.25) {discard;}
  let c=v.tint.rgb;
  let sun=camera.sun.xyz;
  let sunGain=camera.sun.w;
  let time=camera.screen.z;
  let cityNight=lamps.cityNight;
  let windowShare=lamps.windowShare;
  let delta=p-camera.eye.xyz;
  let dist=length(delta);
  let ray=delta/dist;
  let normal=normalize(v.normal);
  let n=select(-normal,normal,front);
  let a=abs(n);
  let towardsSun=dot(ray,sun);
  let facing=max(0.,dot(sun,n));
  let xy=select(select(p.xy,p.zy,a.x>a.z),p.xz,a.y>.79);
  let top=smoothstep(.74,.87,a.y);
  let tone=fract(57.471*dot(c,vec3f(.448,.823,.175)));
  let sideLight=.86+.14*n.z;
  let hour=smoothstep(3.,16.43,p.y);
  let shade=vec3f(.451,.441,.504)*sideLight;
  let gold=vec3f(1.167,.781,.451)*camera.tint.rgb*(sunGain/1.75);
  var lit=0.;
  var variation=1.;
  var own=vec3f(0.);
  var hue=c*(shade+gold*facing*(.15+.755*hour));
  hue*=.86+.14*smoothstep(0.,6.,p.y);
  var shine=vec3f(0.);
  if (farland) {
    let shoreW=-1690.+70.*sin(p.z*.0017)+40.*sin(p.z*.0051+1.3);
    let shoreE=-350.35;
    if (p.x<shoreE && p.x>shoreW) {
      // The Hudson, glittering in sunlight, with broken columns of shore light at night.
      let wq=p.xz*.0123+vec2f(time*.0031,time*.0017);
      let w1=textureSample(grain,repeatTap,wq).r;
      let w2=textureSample(grain,repeatTap,wq*3.1+vec2f(.37,-time*.004)).r;
      let w3=textureSample(grain,repeatTap,p.xz*.11+vec2f(time*.013,0.)).r;
      let calm=smoothstep(60.,700.,dist);
      let wn=normalize(vec3f((w1-.5)*.22+(w2-.5)*.16+(w3-.5)*.12*(1.-calm),1.,(w2-.5)*.22+(w1-.5)*.1));
      let rr=reflect(ray,wn);
      let cs=clamp(-dot(ray,wn),0.,1.);
      let fres=.03+.97*pow(1.-cs,5.);
      let deep=vec3f(.075,.105,.112)*(shade+gold*.35);
      hue=mix(deep,farSky(rr)*.9,fres);
      let glint=pow(max(0.,dot(rr,sun)),260.)*6.+pow(max(0.,dot(rr,sun)),28.)*.35;
      hue+=vec3f(1.,.8,.52)*glint*(sunGain/1.75)*(1.-cityNight);
      let az=atan2(ray.x,ray.z);
      let col=farHash(vec2f(floor(az*900.),7.));
      let wob=smoothstep(.45,.75,textureSample(grain,repeatTap,vec2f(p.x*.004+time*.002,p.z*.09)).r);
      let shoreLight=step(.72,col)*wob*smoothstep(0.,.05,-ray.x)*(.4+.6*smoothstep(300.,1400.,dist));
      shine+=mix(vec3f(1.,.64,.32),vec3f(.85,.9,1.),step(.93,col))*shoreLight*cityNight*.55;
    } else {
      let s=farStreet(p.xz);
      let park=step(shoreE,p.x)*step(p.x,shoreE+20.);
      var ground:vec3f;
      if (s<0.) {
        let kerb=smoothstep(-3.2,-2.6,s);
        ground=mix(vec3f(.2,.19,.19),vec3f(.47,.44,.41),kerb);
      } else {
        ground=mix(vec3f(.3,.27,.25),vec3f(.25,.27,.2),step(.5,farHash(floor(p.xz*.09))));
      }
      if (p.x<shoreW) {ground=mix(vec3f(.3,.28,.26),vec3f(.26,.3,.22),step(.6,farHash(floor(p.xz*.02))));}
      ground=mix(ground,vec3f(.24,.33,.18)*(.85+.3*textureSample(grain,repeatTap,p.xz*.07).r),park);
      hue=ground*(shade+gold*facing*1.1);
      // Sodium lights in the streets, headlights and taillights moving on the avenues.
      if (s<0.) {
        let glow=(1.-smoothstep(-6.,0.,s))*(.6+.4*sin(p.x*.21)*sin(p.z*.19));
        shine+=vec3f(1.,.58,.25)*glow*.22*cityNight;
        let avenue=step(12.,-s)*step(abs(p.x-5.65),2000.);
        let lane=fract((p.z+time*11.)*.045+farHash(floor(p.xz*.01)));
        let lane2=fract((p.z-time*9.)*.05+.5);
        shine+=(vec3f(1.,.93,.8)*step(.93,lane)+vec3f(1.,.12,.05)*step(.95,lane2))*avenue*.9*cityNight;
      }
      shine+=vec3f(1.,.8,.5)*park*step(.8,fract(p.z*.035))*.25*cityNight;
    }
  }
  if (crown && c.r>.99 && c.g<.004) {
    hue=vec3f(.11,.12,.14)*(shade+gold*facing);
    shine+=crownLamp(c.b,p,time,cityNight);
  }
  if (ledge) {
    // Pools of light along the continuation of Hudson and its curbs.
    if (p.y<.06 && a.y>.9 && abs(p.x-5.65)<10.42) {
      let farZ=abs(p.z)-select(25.36,31.26,p.z<0.);
      if (farZ>0.) {
        let phase=farZ+2.996;
        let lamp=vec2f(abs(p.x-5.65)-5.142,phase-11.958*floor(phase/11.958)-5.979);
        shine+=cityNight*vec3f(.355,.218,.119)*exp(-.059*dot(lamp,lamp));
        hue*=.92+.16*textureSample(grain,repeatTap,p.xz*.83).r;
      }
    }
    if (c.r>.99 && c.g<.004) {
      hue=vec3f(.12,.13,.155)+vec3f(.2,.17,.13)*facing*hour;
      if (windowShare>c.b) {own=litWindow(c.b,v.uv,time,paneFootprint)*(.78*cityNight);}
    }
  }
  let bodyHue=hue;
  var st=vec2f(0.);
  var state=0.;
  var faint=0.;
  if (city || tenement || curtainWall) {
    var cell=vec2f(xy.x*select(select(.43,.557,tone<.73),.476,tone<.35),xy.y*.315);
    if (curtainWall) {cell=xy*vec2f(.373,.247);}
    st=fract(cell);
    let grad=fwidth(cell);
    let aa=min(vec2f(.27),.743*grad+.003);
    faint=smoothstep(.33,1.42,max(grad.x,grad.y));
    let grid=floor(cell);
    state=fract(52.8*fract(dot(grid+floor(p.xz*.028),vec2f(.06711,.00584))));
    let mirror=reflect(ray,n);
    let hot=clamp(dot(mirror,sun),0.,1.);
    let y=mix(.3,1.,smoothstep(-.07,.3,mirror.y));
    var glass=mix(vec3f(.227,.263,.319),vec3f(.718,.677,.62),y);
    glass+=vec3f(.55,.373,.21)*pow(hot,21.);
    let human=(1.-faint)*step(.885+.092*tone-.42*lamps.hour.w,state);
    let placed=vec3f(1.,.716,.391);
    if (curtainWall) {
      let cobalt=vec3f(.226,.305,.424);
      hue=mix(c*.481,cobalt,.27)+.19*facing*gold;
      hue+=.26*glass*y;
      hue+=vec3f(1.,.683,.383)*(.52*pow(hot,32.)+.68*pow(hot,420.));
      hue*=.891+.145*v.uv.x+.069*v.uv.y;
      hue+=.039*(state-.5)*(1.-faint);
      hue*=1.-.277*(1.-faint)*(1.-smoothstep(.036,.126,st.y));
      hue+=.052*(1.-smoothstep(.023,.046,st.x))*(1.-faint);
      hue=mix(hue,placed,.63*human);
      lit=(1.-top)*mix(step(.6,fract(state*3.7+tone))*smoothstep(.036,.126,st.y),.28,faint);
    } else {
      let xRadius=mix(.218,.337,tone);
      let window=1.-smoothstep(vec2f(xRadius,.281)-aa,vec2f(xRadius,.281)+aa,abs(st-.5));
      let frame=vec3f(.123,.149,.182);
      let sash=(1.-smoothstep(.017,.028,abs(st.x-.5)))+(1.-smoothstep(.011,.025,abs(st.y-.49)));
      var pane=mix(frame,glass,(.136+.41*state+.12*st.y)*(.83+.17*facing));
      pane=mix(pane,placed,human*(.66+.34*st.y));
      let detail=(1.-faint)*(1.-top);
      pane*=1.-.26*sash*detail;
      let band=step(st.y,.224)*step(.15,st.y)*step(abs(st.x-.5),xRadius+.043);
      hue=mix(hue,pane,window.x*window.y*(1.-top)*mix(1.,.55,faint));
      lit=(1.-top)*mix(window.x*window.y*step(.64,fract(state*3.7+tone*1.3))*(.7+.3*st.y),.3,faint);
      let which=fract(state*23.71+tone);
      variation=(.28+.72*which*which)*(1.-.7*sash*detail);
      if (which>.93) {variation=-1.;}
      hue*=1.-.22*band*detail;
      hue+=.038*step(st.x,.093)*detail;
      hue*=.86+.211*textureSample(grain,repeatTap,xy*.24).r;
      if (dist<83.) {
        var bricks=xy*vec2f(4.49,13.27);
        let row=floor(bricks.y);
        bricks.x+=(row-2.*floor(row/2.))*.5;
        let f=fract(bricks);
        let grit=.079*(fract(52.981*fract(dot(floor(bricks),vec2f(.1518,.06848))))-.46);
        let joint=(1.-smoothstep(.023,.11,min(f.x,f.y)))*(1.-smoothstep(.23,.771,max(fwidth(bricks.x),fwidth(bricks.y))));
        hue+=((.063*joint+grit*.47)*(1.-window.x*window.y))*(1.-smoothstep(10.,56.,dist));
        let sill=(1.-step(.031,abs(st.y-.192)))*step(abs(st.x-.5),xRadius+.041);
        let hood=(1.-step(.036,abs(st.y-.802)))*step(abs(st.x-.5),xRadius+.061);
        hue+=detail*(sill+.71*hood)*vec3f(.11,.082,.059);
        hue*=1.-.26*detail*window.x*window.y*smoothstep(.657,.79,st.y);
      }
      hue=mix(hue,vec3f(.193,.178,.177)+.043*facing,top*.69);
    }
  }
  if (tenement || curtainWall) {
    hue=mix(hue,mix(bodyHue,hue,.35),smoothstep(450.,800.,dist));
  }
  if (cityNight>0.) {
    let warmth=fract(17.3*fract(dot(floor(xy*vec2f(.5,.32)),vec2f(.0711,.1373))));
    var bulb=mix(vec3f(1.,.66,.36),vec3f(1.,.8,.56),step(.7,warmth));
    lit*=step(fract(warmth*5.31+.17),windowShare*1.1);
    if (variation<0.) {bulb=vec3f(.3,.45,1.)*(.55+.25*sin(time*7.+tone*40.)+.2*sin(time*2.3));}
    if (city) {
      let w2=fract(state*41.3+.37);
      if (variation>=0.) {
        if (w2<.6) {bulb=vec3f(1.,.62,.31);}
        else if (w2<.82) {bulb=vec3f(1.,.8,.58);}
        else if (w2<.94) {bulb=vec3f(.62,.74,1.);}
        else {bulb=vec3f(.52,.86,.46);}
      }
      lit*=mix(step(fract(state*7.13+.5),windowShare*1.2)*(.4+.6*fract(state*13.7)),1.,faint);
      let nearRoom=1.-smoothstep(44.,119.,dist);
      let local=(st-.5)/vec2f(2.*mix(.218,.337,tone),.562)+.5;
      let apartment=litWindow(state,clamp(local,vec2f(0.),vec2f(1.)),time,fwidth(saturate(local)));
      bulb=mix(bulb,apartment*.84,nearRoom);
      variation=mix(abs(variation),.87,nearRoom);
      let floorLit=step(.9,fract(52.9*fract((floor(xy.y/3.2)+tone*17.)*.0671)))*step(.35,windowShare);
      lit=mix(lit,(.05+.45*floorLit)*(1.-top),faint);
    }
    if (tenement || curtainWall) {
      // Double cell size at each step below pixel resolution. Keep individual
      // pinpoints of light, lit floors, and aviation beacons on the highest roofs.
      lit=0.;
      let share=.34*windowShare;
      let f0=xy/vec2f(2.3,3.25);
      let px0=max(fwidth(f0.x),fwidth(f0.y));
      let lod=exp2(ceil(log2(max(1.,px0*2.6))));
      let fc=f0/lod;
      let fi=floor(fc);
      let ff=fract(fc);
      let pane=step(.18,ff.x)*step(ff.x,.82)*step(.22,ff.y)*step(ff.y,.86);
      let lot=floor(p.xz*.04);
      let h1=farHash(fi+lot*13.1+lod*.37);
      let h2=fract(h1*37.3+.21);
      let band=step(.955,farHash(vec2f(fi.y*1.7,lot.x+lot.y*7.)))*step(.35,windowShare)*step(lod,1.);
      let on=max(step(1.-share,h1),band)*(1.-top);
      var col:vec3f;
      if (h2<.42) {col=vec3f(1.,.68,.38);}
      else if (h2<.74) {col=vec3f(.93,.92,.85);}
      else if (h2<.9) {col=vec3f(1.,.82,.56);}
      else if (h2<.96) {col=vec3f(.55,.82,.8);}
      else {col=vec3f(.35,.5,1.)*(.6+.4*sin(time*6.+h1*50.));}
      let visibleRoom=1.-smoothstep(56.,166.,dist);
      let roomUV=(ff-vec2f(.18,.22))/.64;
      let room=litWindow(h2,clamp(roomUV,vec2f(0.),vec2f(1.)),time,fwidth(saturate(roomUV)));
      col=mix(col*(.7+.5*h2)*1.23,room*.64,visibleRoom);
      shine+=col*on*pane*cityNight;
      shine+=vec3f(.024,.019,.021)*visibleRoom*cityNight*(1.-top)*(1.-.68*pane);
      shine+=vec3f(1.,.6,.3)*.32*exp(-max(p.y,0.)/4.)*(1.-top)*cityNight*smoothstep(150.,300.,dist);
      if (p.y>110. && top>.5) {shine+=vec3f(1.,.08,.04)*cityNight*step(.5,fract(time*.55+tone))*2.;}
    }
    var ambient=vec3f(.07,.075,.11);
    if (city || ledge) {
      let nearBlock=1.-smoothstep(41.,156.,dist);
      ambient+=nearBlock*(vec3f(.094,.109,.137)+vec3f(.29,.197,.114)*(1.-smoothstep(1.,10.,p.y)));
    }
    hue=mix(hue,hue*ambient+bulb*lit*(.5+.5*warmth)*abs(variation),cityNight);
    if (crown && p.y>120. && top>.5) {hue+=vec3f(1.,.08,.04)*cityNight*step(.5,fract(time*.55+tone))*2.;}
  }
  hue+=own;
  let slope=clamp(.59+.61*towardsSun,0.,1.);
  let nearVeil=.345*(1.-exp(-max(0.,dist-18.)*.018));
  let farVeil=(1.-exp(-.000226*max(0.,dist-115.)))*.851;
  let veil=nearVeil+farVeil*(1.-nearVeil);
  var haze=mix(vec3f(.611,.669,.803),vec3f(1.,.717,.517),slope);
  haze=mix(haze,vec3f(.477,.542,.68),.73*smoothstep(.017,.229,ray.y));
  haze*=mix(vec3f(1.),vec3f(.2,.13,.1),cityNight)*mix(vec3f(1.),camera.sky.rgb,.5);
  hue=mix(hue,haze,veil*(1.-.16*smoothstep(79.,170.,p.y))*(1.-.45*cityNight));
  if (tenement || curtainWall || crown || farland) {
    let aer=1.-exp(-max(0.,dist-300.)/750.);
    let l=dot(hue,vec3f(.3,.59,.11));
    hue=mix(hue,vec3f(l),.55*smoothstep(300.,900.,dist));
    let air=farAir(ray)*mix(1.,mix(.8,.97,facing),step(0.,towardsSun));
    hue=mix(hue,air,aer*.93);
    hue=mix(hue,min(hue,air*.9),cityNight);
  }
  hue+=shine*(1.-.55*veil);
  hue+=vec3f(1.,.636,.321)*(.068*pow(max(0.,towardsSun),14.)+.265*pow(max(0.,towardsSun),145.))*(.36+.64*veil)*(sunGain/1.75);
  return vec4f(hue*mix(1.,camera.white.w*exposure.x,.26),1.);
}
`;
