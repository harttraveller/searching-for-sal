// characters.js builds separate articulated meshes. Each has three signed
// normal bytes, three pigment bytes and two finish bytes. Integers through
// 2^24 fit exactly in f32, so these fit in the three existing normal lanes.
// Keep the position and both full-resolution UV components unchanged.
const portraits = new WeakSet();
export function packActorGeometry(geometry, data) {
  const { normal, color, kind } = geometry.attributes;
  if (!kind || !color) return;
  const n = normal.array,
    c = color.array,
    style = kind.array;
  let head = false;
  for (let i = 0, k = 3; i < kind.count; i++, k += 8) {
    const j = i * 3;
    data[k] = n[j] + 127 + (n[j + 1] + 127) * 256 + (n[j + 2] + 127) * 65536;
    data[k + 1] = c[j] + c[j + 1] * 256 + c[j + 2] * 65536;
    data[k + 2] = style[i * 2] + style[i * 2 + 1] * 256;
    if (style[i * 2] >= 24) head = true;
  }
  if (head) portraits.add(geometry);
  else portraits.delete(geometry);
}

// Head and pocket prints live on different meshes, so each can use its
// own original texture through the regular paint binding. The first ink
// color is unused on people. Store their animated uniforms there.
export function actorPaint(mesh, floats, k) {
  const { uniforms: u, defines } = mesh.material;
  floats[k] = u.smile.value;
  floats[k + 1] = u.glance.value;
  floats[k + 2] = u.time.value;
  floats[k + 3] = defines?.CABBIE ? 1 : 0;
  return portraits.has(mesh.geometry) ? u.portrait.value : u.personal.value;
}

// The figure shader follows tailoring.js, including its own response to
// exposure, shadow softness and fog, independent of the street film curve.
export const actorWGSL = `
fn actorVertex(pos: vec3f, packed: vec3f, uv: vec2f, m: mat4x4f, d: Draw, id: u32) -> Varyings {
  let raw = unpack4x8unorm(u32(packed.x)).xyz;
  var normal = (round(raw * 255.) - 127.) / 127.;
  let pigment = unpack4x8unorm(u32(packed.y)).xyz;
  let kind = round(unpack4x8unorm(u32(packed.z)).xy * 255.);
  var p = pos;
  if (d.paper.w > 0. && (kind.x >= 24. || kind.x == 6. || kind.x == 7.)) {
    let q = (vec2f(abs(p.x),p.y) - vec2f(31.,-62.)) / vec2f(24.,19.);
    let lift = d.paper.x * exp(-dot(q,q));
    p.y += lift * 6.71;
    p.x += sign(p.x) * lift * 2.63;
    let a = (vec2f(abs(p.x),p.y) - vec2f(43.,-18.)) / vec2f(18.,19.);
    let cheeks = d.paper.x * exp(-dot(a,a));
    p.y += cheeks * 2.96;
    p.z += cheeks * 1.719;
  }
  if (kind.x >= 24.) {
    let nape = smoothstep(49.,88.,-p.y) * (1. - smoothstep(-39.,24.,p.z));
    normal.y *= 1. - .72 * nape;
  }
  let world = m * vec4f(p,1.);
  let norm = mat3x3f(m[0].xyz,m[1].xyz,m[2].xyz) * normal;
  let downcast = smoothstep(.02,.5,-normalize(m[2].xyz).y);
  return Varyings(camera.vp * world, world.xyz, norm, vec4f(pigment,1.), uv, id, pos, vec3f(kind,downcast));
}

fn actorDisc(radius: f32, r: f32, w: f32) -> f32 {
  return 1. - smoothstep(radius-w,radius+w,r);
}

fn actorEye(a: Varyings, d: Draw) -> vec4f {
  let id = a.style.y;
  let downcast = a.style.z;
  let t = d.paper.z;
  let beat = t/(3.69+.576*cos(id*2.34))+.2151*id+.178;
  let blink = 1.-smoothstep(.004,.033,abs(fract(beat+.042*sin(beat*4.))-.5));
  let top = mix(1.009-d.paper.x*.138-.206*downcast,.049,blink)-a.uv.y;
  let coord = vec2f((a.uv.x-.5)*28.136,a.local.y);
  let side = sign(a.local.x);
  let dart = smoothstep(.57,.87,sin(1.844*t+2.618*id));
  let pupil = vec2f(side*(.213*sin(3.41*t+.41*id)+dart*1.476+d.paper.y)-.33,
    .463+.205*sin(1.71*t+.17*id)-.739*dart-.126-4.05*downcast-.35*d.paper.w);
  let delta = coord-pupil;
  let r = length(delta);
  let aa = clamp(fwidth(r)*.53,.147,1.12);
  let theta = atan2(delta.y,delta.x);
  let threads = sin(26.*theta+.67*r)*sin(17.*theta+1.63*r);
  let iris = a.tint.rgb*(.912+.179*threads+.321*actorDisc(4.3,r,.583))*(.58+.42*actorDisc(5.,r,.52));
  let corner = smoothstep(7.,14.,abs(coord.x));
  let sclera = mix(vec3f(.761,.713,.659),vec3f(.534,.336,.251),corner);
  var col = mix(sclera,iris,actorDisc(5.91,r,aa));
  col = mix(col,vec3f(.036,.024,.026),actorDisc(2.492,r,aa));
  col *= (.473+.519*smoothstep(-.071,.61,top))*(.961-.267*corner)*(.876+.126*smoothstep(0.,.17,a.uv.y));
  col *= .681-.236*smoothstep(.38,1.,a.uv.y);
  let h = delta-vec2f(1.62*side,1.16);
  var spec = actorDisc(.803,length(h),max(.247,aa));
  spec += .426*actorDisc(.34,length(h-vec2f(-1.31*side,.21)),max(.137,aa));
  spec += .078*actorDisc(.34,abs(coord.y-1.77),.72)*actorDisc(6.,r,.79);
  let tear = actorDisc(.026,abs(a.uv.y-.053),.036)*actorDisc(9.,r,2.);
  let shine = (.57*spec+.168*tear)*smoothstep(0.,.08,top);
  let shade = select(select(vec3f(.613,.4,.29),vec3f(.679,.39,.261),abs(id-6.)<.5),
    vec3f(.422,.256,.18),abs(id-1.)<.5);
  col = mix(shade*(.829+.149*a.uv.y)*(1.-.23*downcast),col,smoothstep(-.068,-.012,top));
  return vec4f(mix(col,vec3f(.11,.052,.037),actorDisc(.028,abs(top),.03)),shine);
}

fn actorFuzz(uv: vec2f, px: f32) -> f32 {
  let cell = floor(uv);
  var seed = fract(cell.xyx*vec3f(.1031,.103,.0973));
  seed += dot(seed,seed.yzx+33.33);
  let r = fract((seed.xxy+seed.yxx)*seed.zyx);
  let p = fract(uv)-.5;
  let d = p.x+.55*(r.x-.5)+p.y*1.1*(r.y-.5)+(.25-p.y*p.y)*.85*(r.z-.5);
  let tip = actorDisc(.28,abs(p.y+.21*(r.z-.5)),.18);
  return tip*actorDisc(.041,abs(d),max(.022,px))*(.47+.53*r.x);
}

fn actorFace(a: Varyings, id: i32, smile: f32, cab: bool, tooth: vec3f) -> vec3f {
  let tex = textureSample(paint,brush,a.uv);
  var col = tex.rgb;
  let x = abs(a.local.x);
  let y = a.local.y;
  if (id == 7) {
    let other = textureSample(paint,brush,a.uv+vec2f(.33333,.5)).rgb;
    col = mix(col,other,.44)*vec3f(.847,.762,.683);
    let upper = 1.-smoothstep(5.,9.,abs(y+54.+x*.14));
    let cheeks = smoothstep(-4.,4.,-y+max(0.,x-18.)*.86-75.);
    let gray = textureSample(grain,repeatTap,a.local.xy*vec2f(.014,.0021)).g;
    col = mix(col,vec3f(.461,.4,.36)*(.732+.72*gray),max(upper*(1.-smoothstep(26.,35.,x)),cheeks)*.87);
  }
  let lid = actorDisc(1.,length(vec2f(x-31.51,y)/vec2f(13.977,5.63)),.293)*smoothstep(41.,57.,a.local.z);
  col = mix(col,a.tint.rgb*(.734-.221*exp(-(y+2.)*(y+2.))),lid);
  let dimple = actorDisc(1.,length(vec2f(x-35.,y+58.)/vec2f(2.7,4.7)),.9);
  col *= 1.-.16*dimple*smile;
  if (cab) {
    let lip = y+64.-.003*x*x+.058*a.local.x;
    let bow = actorDisc(22.,x,6.)*smoothstep(55.,70.,a.local.z);
    col = mix(col,vec3f(.69,.365,.274),bow*.68*actorDisc(3.6,abs(lip+4.),2.7));
    col *= 1.-.53*bow*actorDisc(1.15,abs(lip),.92);
  } else {
    let line = array<f32,8>(66.,64.,65.,67.,67.,69.,67.,64.);
    let curve = array<f32,8>(.0021,.0005,-.0023,-.0015,.0005,.0012,.0005,-.001);
    let lip = y+line[id]-curve[id]*x*x+.019*a.local.x;
    let bow = actorDisc(23.,x,5.)*smoothstep(52.,70.,a.local.z);
    let cupid = lip+1.24*actorDisc(3.,x,3.);
    col *= 1.-bow*(.28*actorDisc(.8,abs(cupid),.91)+.067*actorDisc(3.,abs(lip-3.),2.));
    col += vec3f(.026,.013,.013)*bow*actorDisc(2.31,abs(lip+4.),1.97);
  }
  let facing = smoothstep(21.,61.,a.local.z);
  let age = select(select(select(.22,.61,id==3),.77,id==6),1.,id==2 || id==7);
  let orbit = x-31.5;
  let lids = actorDisc(17.,abs(orbit),6.);
  let hollow = actorDisc(1.,length(vec2f((x-31.5)/22.,(y-3.)/13.)),.6);
  let under = actorDisc(1.,length(vec2f((x-34.5)/19.,(y+10.)/7.)),.45);
  let crease = y+11.-.013*orbit*orbit+.4*tooth.b;
  let bags = actorDisc(.75,abs(crease),.98)+.54*actorDisc(.6,abs(crease+4.6),1.);
  let lidLine = actorDisc(.87,abs(y-7.45+.01*orbit*orbit),1.25);
  let corner = actorDisc(4.2,abs(x-25.),2.)*actorDisc(5.,abs(y+66.),3.);
  let fold = actorDisc(1.41,abs(x-19.81+(y+43.)*.491+.87*tooth.b),1.58)*actorDisc(13.,abs(y+54.),8.);
  let socket = .109*hollow+.087*under+.16*corner;
  let thin = lids*(.21*lidLine+.26*age*bags)+(.25*age+.08)*fold;
  let side = actorDisc(14.,abs(x-54.),6.);
  let yFan = y+.23*(x-47.)+.8*tooth.b;
  let fan = side*actorDisc(8.,abs(yFan+1.),5.)*sin(yFan*1.7+.27*a.local.x);
  let forehead = actorDisc(10.,abs(y-33.),8.)*actorDisc(39.,x,12.);
  let furrow = sin(.78*y+.00073*x*x+tooth.b);
  let fine = 1.-smoothstep(.45,2.6,fwidth(y));
  let blush = actorDisc(1.,length(vec2f((x-41.)/22.,(y+27.)/17.)),.62);
  let nose = actorDisc(17.,x,5.)*actorDisc(8.,abs(y+34.),7.);
  let cap = select(select(.176,.28,id==4 || id==7),.36,id==1);
  col = mix(a.tint.rgb,col,tex.a*a.style.y/255.);
  col *= 1.+facing*(fine*(age*(.127*fan+.063*forehead*furrow)-thin)-socket);
  col *= 1.+facing*(blush+nose)*vec3f(.012,-.032,-.024);
  let dark = id==1 || id==4;
  if (dark || id==7 || id==6) {
    let edge = -y+max(0.,x-17.)*.57;
    let lip = actorDisc(23.,x,5.)*actorDisc(7.,abs(y+64.),3.);
    let beard = smoothstep(select(67.,58.,dark),78.,edge+tooth.r*7.)*smoothstep(-13.,39.,a.local.z)*(1.-lip);
    let uv = vec2f(a.local.x*.73+(y+60.)*.21*sign(a.local.x),y*.289);
    let px = fwidth(uv.x)*.39;
    let strands = actorFuzz(uv,px)+actorFuzz(uv+vec2f(.5,.45),px);
    let whisker = textureSample(grain,repeatTap,vec2f(a.local.x*.012,y*.003+.031*sin(.05*x))).g;
    let density = beard*(.62+.66*whisker);
    let tint = select(select(vec3f(.91,.95,.97),vec3f(1.13,1.14,1.13),id==7),vec3f(.696,.709,.728),dark);
    col *= mix(vec3f(1.),tint,density);
    let grey = select(select(.02,.08,id==6),.13,id==7)*smoothstep(.46,.91,whisker);
    col += density*(.41*strands*(1.-smoothstep(.17,.57,px))+whisker)*grey;
    col *= 1.-.36*beard*strands*(1.-smoothstep(.18,.67,px));
  }
  return col*(1.-cap*smoothstep(-8.,36.,y)*facing);
}

fn actorPlaid(p: vec3f, cab: bool) -> vec3f {
  var q = vec2f(p.x+.42*p.z,p.y+4.*sin(.023*p.x)+1.9*sin(.078*p.z))*.0758;
  if (cab) {
    let bias = sin(.017*p.x+.018*p.y);
    q = select(vec2f(5.*atan2(p.x,p.z),.068*(p.y+.17*p.z)),
      vec2f(p.x+.17*(p.z-145.)-18.+3.*bias,p.y+.21*(p.z-145.)+6.*bias-1311.)*vec2f(.064,.068),p.y>900.);
  }
  let df = max(vec2f(.007),fwidth(q));
  let checks = mix(smoothstep(-df,df,sin(q)),vec2f(.5),smoothstep(vec2f(.49),vec2f(2.91),df));
  let lum = checks.x+checks.y;
  var col = mix(vec3f(.166,.224,.364),vec3f(1.),lum*.507);
  if (cab) { col = mix(vec3f(.205,.292,.49),vec3f(1.),lum*.5)*(1.-.08*checks.x*(1.-checks.y)); }
  let seam = (1.-smoothstep(.051-df,.051+df,abs(abs(sin(q))-.246)))*(1.-smoothstep(vec2f(.063),vec2f(.5),df));
  let line = (1.-smoothstep(.037-df,.037+df,abs(cos(q))))*(1.-smoothstep(vec2f(.078),vec2f(.54),df));
  return col*(1.-.492*max(seam.x,seam.y))+vec3f(.173,.128,.076)*max(line.x,line.y);
}

fn actorSunTile(q: vec4f, tile: i32) -> f32 {
  let p = q.xyz*.5+.5;
  let z = clamp(p.z-.00079,0.,1.);
  if (reflectionPass) {
    let uv = clamp(p.xy,vec2f(.0002),vec2f(.9998));
    return textureSampleCompareLevel(sunDepth,lampSampler,uv,tile,z);
  }
  var light = 0.;
  for (var i=0; i<4; i++) {
    let a = f32(i)*1.570796+.39;
    let d = vec2f(cos(a),sin(a))*sqrt(f32(i)+.35)*.00048;
    let uv = clamp(p.xy+d,vec2f(.0002),vec2f(.9998));
    light += textureSampleCompareLevel(sunDepth,lampSampler,uv,tile,z)*.25;
  }
  return light;
}

fn actorFragment(a: Varyings, d: Draw) -> vec4f {
  let p = a.point;
  let local = a.local;
  let coord = a.uv;
  let kind = i32(floor(a.style.x+.5));
  let portrait = kind>=24;
  let skin = portrait || kind==8 || kind==23;
  let hair = kind==4 || kind==6;
  let textile = kind==1 || kind==3 || kind==10 || kind==12;
  let cab = d.paper.w>0.;
  let v = normalize(camera.eye.xyz-p);
  let sun = camera.sun.xyz;
  var n = normalize(a.normal);
  if (dot(n,v)<0.) { n = -n; }
  var col = a.tint.rgb;
  let uv = vec2f(local.x+.63*local.z,local.y+.16*local.z);
  let thread = textureSample(grain,repeatTap,uv*.0028).rgb;
  let tooth = textureSample(grain,repeatTap,uv*.0091).rgb-.5;
  var shine = 0.;
  var nap = .084;
  var fibre = 0.;
  var along = 0.;
  var fleece = 0.;
  var printColor = vec3f(0.);
  if (kind>=15 && kind<=20) {
    let i = f32(kind-15);
    let cell = vec2f(i%3.,1.-floor(i/3.));
    let atlas = (cell+clamp(coord,vec2f(.006),vec2f(.994)))/vec2f(3.,2.);
    col *= textureSample(paint,brush,atlas).rgb;
    printColor = col;
  } else if (kind==21) {
    col *= 1.+.45*(thread.g-.5)+.539*tooth.r;
    n = normalize(n+.291*tooth);
  } else if (kind==7) {
    let eye = actorEye(a,d);
    col = eye.rgb;
    shine = eye.a;
  } else if (skin) {
    if (portrait) { col = actorFace(a,kind-24,d.paper.x,cab,tooth); }
    let pore = textureSample(grain,repeatTap,uv*.0039).rgb-.5;
    col *= 1.+tooth.b*.082+pore.g*select(.082,.145,portrait);
    n = normalize(n+tooth*.058+pore*.067);
  } else if (hair) {
    if (kind==6) {
      let seed = a.style.y;
      let lock = coord.x+.027*sin(seed+coord.y*8.)+.038*sin(seed*.61+coord.y*4.);
      let g = textureSample(grain,repeatTap,vec2f(lock,coord.y)*vec2f(.491,.061)+seed*.1871).rgb;
      let tangent = dpdx(p)*dpdy(coord.x)-dpdy(p)*dpdx(coord.x);
      along = dot(tangent*inverseSqrt(max(dot(tangent,tangent),1.e-18)),normalize(v+sun));
      let freq = lock*39.71+.459*sin(seed*.323+coord.y*10.);
      let fine = sin(freq)*(1.-smoothstep(.23,4.38,fwidth(freq)));
      let strand = g.g+g.r*.72+.165*fine;
      let tip = smoothstep(.53,1.,coord.y);
      let edge = smoothstep(.48,.998,abs(coord.x*2.-1.));
      if (strand<.247+.528*tip+.269*edge) { discard; }
      col *= (.173+.897*strand)*(.72+.28*smoothstep(0.,.42,coord.y));
      fibre = .45+.47*strand;
      n = normalize(n+.189*(g-.5));
    } else {
      fibre = textureSample(grain,repeatTap,uv*vec2f(.01,.0016)+.032*sin(local.y*.049)).g;
      col *= .711+.52*fibre;
    }
  } else if (kind==13 || kind==14) {
    let dust = 1.-smoothstep(-79.,-50.,local.y);
    let seam = vec2f(local.z+.417*local.x,local.y);
    let g = textureSample(grain,repeatTap,seam*.0034).rgb;
    let scuff = actorDisc(.11,abs(g.g-.65),.01);
    n = normalize(n+.25*(g-.5)+.193*tooth);
    col *= 1.+.093*(scuff-.49)+.187*(g.g-.531);
    col = mix(col,vec3f(.491,.415,.331)*g,saturate(dust*(.673*g.r+.114)));
  } else if (textile) {
    if (kind==1) { col *= actorPlaid(local,cab); }
    let weave = uv*vec2f(5.2,6.3);
    let threads = sin(weave)*(1.-smoothstep(vec2f(.2),vec2f(2.8),fwidth(weave)));
    col *= 1.+.067*(threads.x+threads.y)+.183*(thread.b-.5);
    if (kind==12) {
      let ridge = floor(uv.x*.132);
      let band = 3.318*(uv.y+mix(-1.,1.,ridge-2.*floor(ridge*.5))*uv.x);
      let yarn = cos(band)*(1.-smoothstep(.721,3.57,fwidth(uv.x)*3.318))*.242+.074*cos(uv.x*.828);
      col *= 1.+yarn+.31*tooth.g;
      n = normalize(n+vec3f(yarn*.48,tooth.b*.114,-.08*yarn));
    }
    if (kind==10) {
      let rib = atan2(local.x,local.z+16.)*149.+.22*sin(uv.y*2.39);
      let detail = 1.-smoothstep(.42,3.33,fwidth(rib));
      col *= 1.+.217*cos(rib)*detail;
      n = normalize(n+vec3f(.151*sin(rib),0.,.077*cos(rib))*detail);
    }
    let cloth = vec2f(uv.x+.17*uv.y,uv.y-.29*uv.x);
    let yarn = textureSample(grain,repeatTap,cloth*vec2f(.0021,.00068)).rgb-.5;
    let bias = 2.67*cloth.x+1.47*cloth.y+3.1*yarn.b;
    let twill = sin(bias)*(1.-smoothstep(.61,3.05,fwidth(bias)));
    col *= 1.+.24*yarn.g+.087*yarn.b+.053*twill;
    fleece = .058;
    n = normalize(n+.123*tooth+.128*yarn);
    nap = .131;
  }
  col *= 1.+(thread.r+thread.g-1.)*nap+tooth.g*.071;

  let depth = max(-p.x-4.,p.x-15.35);
  let inside = smoothstep(-.48,.958,depth)*(1.-smoothstep(13.39,13.61,p.y))*(1.-smoothstep(10.93,11.338,depth));
  var sky = 0.;
  if (inside<1. && camera.sun.w>0.) {
    if (camera.flags.x<1.) { sky += (1.-camera.flags.x)*actorSunTile(camera.lightA*vec4f(p,1.),0); }
    if (camera.flags.x>0.) { sky += camera.flags.x*actorSunTile(camera.lightB*vec4f(p,1.),1); }
    sky *= (1.-inside)*min(1.,camera.sun.w/1.65);
  }
  let up = saturate(.5+.5*n.y);
  let lit = dot(n,sun);
  let night = camera.flags.w;
  let dark = night*(1.-inside);
  let viewCos = saturate(dot(n,v));
  let sheen = pow(1.-viewCos,3.);
  let warm = vec3f(1.,.739,.491);
  var amb = mix(vec3f(.482,.398,.342),vec3f(.912,.945,1.011),up);
  amb *= mix(camera.sky.rgb*(.68+.27*camera.sky.w),vec3f(1.),night);
  amb += warm*camera.tint.rgb*sky*max(lit,0.)*1.09;
  amb = amb*(1.-.9*dark)+streetLights(p,n)+vec3f(.066,.056,.05)*dark;
  sky *= 1.-.9*dark;
  if (inside>.01) {
    amb = mix(amb,localLights(p,n),inside);
  }
  if (p.y < -3.45) {
    sky = 0.;
    amb = vec3f(.646,.618,.569)+vec3f(.557,.563,.492)*max(0.,dot(n,normalize(vec3f(-.756,.892,.225))));
    amb += vec3f(.184,.206,.238)*smoothstep(.04,.955,-n.x);
  }
  let shape = select(select(select(0.,1.,textile),.54,hair),.57,skin);
  let outdoors = (1.-inside)*(1.-night)*step(-3.45,p.y);
  amb *= 1.+shape*(up-.57)*.65*(.29+.71*outdoors);
  if (portrait || kind==7) { amb += vec3f(.058,.056,.053)*dark; }
  let halfDot = saturate(dot(n,normalize(sun+v)));
  let highlight = pow(halfDot,31.);
  if (cab && skin) {
    col += vec3f(.95,.73,.56)*pow(halfDot,16.)*.17*sky;
    col *= .79+.23*viewCos;
  }
  if (skin || kind==7) {
    let soft = .39*sky*(max(0.,(lit+.43)*.71)-max(lit,0.));
    amb += vec3f(.768,.335,.166)*(.091+soft+sheen*(.18+.327*sky));
    amb += vec3f(.033,.028,.017)*max(0.,-n.y);
    let softbox = pow(max(0.,dot(n,normalize(vec3f(.4,.93,.1)+v))),24.);
    col *= amb;
    col += vec3f(.871,.836,.809)*(.046*(softbox+sheen)+.124*highlight*sky);
    col += shine*vec3f(1.,1.03,1.08);
  } else {
    col *= amb;
    if (hair) {
      let glint = exp(-26.*along*along);
      let silk = exp(-pow(abs(halfDot-.794)*7.,2.));
      let comb = select(silk,glint*(.52+.48*max(lit,0.)),kind==6);
      col += fibre*(warm*sky*comb*.19+vec3f(.853,.892,1.)*.064*comb*(1.-dark));
      col += warm*sheen*(.036+sky*.27);
    } else if (kind==22) {
      col += vec3f(.808,.827,.921)*(.18*sheen+.48*sky*highlight+.12*pow(max(n.y,0.),8.));
    } else if (kind==13) {
      col += vec3f(.862,.874,.931)*(.082*sheen+.18*sky*highlight+.054*pow(max(n.y,0.),8.));
    } else if (kind==11) {
      let horizon = smoothstep(-.04,.06,reflect(-v,n).y);
      col *= .504+horizon*.643+sheen*.73;
      col += vec3f(.806,.851,.926)*(.212*horizon+sky*highlight);
    } else {
      col += warm*(.163*sky+.031)*sheen;
      col += fleece*(amb+.48*sky)*pow(1.-viewCos,1.84)*(.57+up);
      col += sky*warm*highlight*.06;
    }
  }
  if (kind==17) { col = mix(col,printColor,.72); }
  col *= mix(.797,1.,smoothstep(0.,.181,p.y));
  col *= mix(1.,min(camera.white.w*exposure.x,1.86)*.916,inside);
  if (cab) {
    let facing = smoothstep(5.,60.,local.z);
    if (portrait || kind==7) { col *= 1.-.46*smoothstep(-12.,32.,local.y)*facing; }
    if (portrait) {
      let x = abs(local.x);
      let y = local.y;
      let beard = smoothstep(67.,87.,-y+.42*max(0.,x-17.))*smoothstep(-22.,50.,local.z);
      let whisker = textureSample(grain,repeatTap,vec2f(x*.012,y*.004+.04*sin(.053*x))).g;
      col = mix(col,col.bgr,.045);
      col *= vec3f(.934,1.013,.983)*(1.-beard*(.083+.23*(whisker-.5)));
      col += beard*vec3f(.134,.135,.13)*smoothstep(.71,.94,whisker);
      let fan = actorDisc(13.,abs(x-55.),6.)*actorDisc(9.,abs(y+3.),5.);
      let lines = sin((y+4.+.2*(x-46.)+.24*tooth.g)*1.9);
      col *= 1.+.092*fan*lines*(1.-smoothstep(.6,2.,fwidth(y)))*facing;
    }
    if (kind==12) { col *= .75+.137*smoothstep(26.,91.,local.y); }
    if (kind==23) {
      let angle = atan2(coord.x-.5,coord.y-.5);
      let y = a.style.y*(389./255.)-265.;
      let st = vec2f(angle*9.+.025*y+.26*sin(.056*y+3.*angle),y*.061+1.3*sin(3.*angle+.019*y));
      let px = fwidth(st.x)*.52;
      let strands = actorFuzz(st,px)+actorFuzz(st*vec2f(1.23,.96)+vec2f(.066*y,1.74),px*1.23);
      let fade = (1.-smoothstep(.07,.39,px))*smoothstep(-265.,-233.,y);
      let hollow = actorDisc(16.,abs(y-6.+6.*coord.x),12.)*smoothstep(.58,.94,coord.y);
      let wrist = actorDisc(8.,abs(y+234.+7.*coord.y),8.);
      col *= vec3f(.935,.927,.931)*(1.-.24*strands*fade-.133*hollow-.094*wrist);
    }
    if (kind==8) {
      col *= vec3f(.926,.934,.951)*(1.+.07*(thread.g-.5)+.08*tooth.b);
      let throat = actorDisc(58.,abs(local.x),20.)*smoothstep(0.,61.,local.z);
      col *= 1.-.32*throat*smoothstep(1475.,1538.,local.y);
    }
    if (kind==1) {
      col *= vec3f(.92,.921,.968)*(1.+.121*tooth.b+.101*tooth.g)*(.82+.21*viewCos);
      if (local.y>980. && local.z>90.) {
        let inset = abs(local.x);
        let under = actorDisc(1.,length(vec2f((inset-87.)/46.,(local.y-1450.)/31.)),.56);
        let seam = actorDisc(12.,inset,6.)*actorDisc(212.,abs(local.y-1182.),24.);
        col *= 1.-.23*under-.22*seam;
      }
    }
  } else {
    if (kind==7) { col *= 1.-.18*smoothstep(-6.,7.,local.y); }
    if (portrait) {
      let cheek = actorDisc(1.,length(vec2f((abs(local.x)-38.)/21.,(local.y+27.)/17.)),.84);
      col = mix(col,vec3f(dot(col,vec3f(.32,.54,.14))),.113);
      col *= mix(vec3f(.928,.966,1.02),vec3f(.95,.962,.983),cheek);
      col *= 1.-.18*smoothstep(14.,49.,local.y)-.18*smoothstep(76.,122.,-local.y);
    }
    if (kind==8) {
      col *= vec3f(.803,.798,.805)*(.771+.245*viewCos+.08*tooth.g);
      col = mix(col,vec3f(dot(col,vec3f(.3,.52,.18))),.148);
      let throat = smoothstep(-18.,52.,local.z-.35*(local.y-1514.));
      col *= 1.+(.15-.46*throat)*smoothstep(1471.,1540.,local.y);
    }
    if (kind==3 || kind==10) {
      col *= .83+.12*viewCos+.137*tooth.g;
      col = mix(col,vec3f(dot(col,vec3f(.31,.55,.14))),.097);
      col += vec3f(.032,.029,.025)*pow(1.-viewCos,2.);
    }
    if (hair) { col *= .83+.17*viewCos; }
  }
  let peak = max(col.r,max(col.g,col.b));
  if (peak>.925) { col *= mix(peak,.925+.075*(1.-exp(-10.*(peak-.925))),.82)/peak; }
  let fog = 1.-exp(-.006*max(0.,length(camera.eye.xyz-p)-5.));
  return vec4f(mix(col,vec3f(.912,.746,.561),fog),1.);
}
`;
