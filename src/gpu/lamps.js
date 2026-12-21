import { roomSun } from '../weather.js';
import { sunWidth, sunHeight } from '../sunlight.js';

// Match daylight.js, including the weaker return from the opposite facade.
const west = roomSun[0] > 0;
const sunSide = west ? -1 : 1;
const slope = [(sunSide * roomSun[2]) / roomSun[0], (-sunSide * roomSun[1]) / roomSun[0]];

// Shared by surfaces and the two particle fields in daylight.js.
export const roomProjectionWGSL = `
fn isSunward(p:vec3f) -> bool {return p.x${west ? '<' : '>'}0.;}
fn roomSlope(p:vec3f) -> vec2f {
  return select(vec2f(.18,.16),vec2f(${slope}),isSunward(p));
}
`;

// illumination.lampTable packs one vec4 per texel, one row per storey
// and building. Keep that layout, including the negative accent powers
// that identify switched bulbs and the task lights' optical axes.
const columns = 63,
  rows = 32,
  tableBytes = rows * columns * 16;

export function createLamps(device) {
  const hours = new Float32Array(80);
  const buffer = device.createBuffer({
    label: 'Room and street lights, atlas projections and hours',
    size: tableBytes + hours.byteLength,
    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
  });
  let source, version;
  function update(common) {
    const table = common.lamps.value;
    if (table !== source || version !== table.version) {
      const { data, width, height } = table.image;
      if (
        width !== columns ||
        height !== rows ||
        !(data instanceof Float32Array) ||
        data.byteLength !== tableBytes
      )
        throw Error('Unexpected lamp table layout');
      device.queue.writeBuffer(buffer, 0, data);
      source = table;
      version = table.version;
    }
    // Hours change independently of the table. Send the small tail even
    // on days without a lamp switch or an active lift.
    hours.set(common.shopOpen.value);
    hours[8] = common.windowGain.value;
    hours[9] = common.dayFill.value;
    hours[10] = common.streetGlow.value;
    hours[11] = common.lampPower.value;
    common.lampAtlas.value.toArray(hours, 12);
    common.lampSides.value.toArray(hours, 16);
    common.lampDetail.value.toArray(hours, 20);
    const view = common.lampView.value.elements;
    hours[24] = view[0];
    hours[25] = view[6];
    hours[26] = view[14];
    common.streetProjection.value.toArray(hours, 28);
    hours.set(common.yardLit.value, 32);
    hours[40] = common.taxiLit.value;
    hours[41] = common.beamGain.value;
    hours[42] = common.bounceGain.value;
    hours[43] = common.poolGain.value;
    for (let i = 0; i < 8; ++i) common.headhouse.value[i].toArray(hours, 44 + 4 * i);
    hours[76] = common.cityNight.value;
    hours[77] = common.windowShare.value;
    device.queue.writeBuffer(buffer, tableBytes, hours);
  }
  return {
    update,
    buffer,
    destroy() {
      buffer.destroy();
    },
  };
}

// Sample the same lights and apertures for the inhabitants and their rooms.
// Angles and falloffs follow illumination.js, tailoring.js and daylight.js.
export const lampTableWGSL = `
struct LampTable {
  entries: array<vec4f, ${rows * columns}>,
  shops: array<f32, 8>,
  hour: vec4f,
  atlas: vec4f, sides: vec4f, detail: vec4f, view: vec4f,
  streetProjection: vec4f, yardLit: array<f32, 8>,
  taxiLit: f32, beamGain: f32, bounceGain: f32, poolGain: f32,
  headhouse: array<vec4f,8>,
  cityNight: f32, windowShare: f32,
}
@group(0) @binding(11) var<storage, read> lamps: LampTable;
`;

export const lampsCoreWGSL = lampTableWGSL + `
fn lampAt(row: i32, col: i32) -> vec4f {
  return lamps.entries[row * ${columns} + col];
}
fn lampTint(shop: i32, upstairs: bool) -> vec3f {
  if (upstairs) { return vec3f(1.,.708,.452); }
  if (shop == 2) { return vec3f(.95,.884,.739); }
  if (shop == 7 || shop == 1) { return vec3f(.971,.869,.685); }
  if (shop == 5) { return vec3f(.976,.485,.259); }
  if (shop == 3) { return vec3f(1.,.573,.321); }
  return vec3f(1.,.705,.425);
}

// Open stair wells take light from the neighbouring storeys. Recesses
// only see through their own opening. Lift bulbs follow the car.
fn hallVisibility(p: vec3f, v: vec3f, depth: f32, recess: vec4f) -> f32 {
  if (recess.z <= 0.) { return 1.; }
  let across = sign(p.x)*v.x;
  let wall = recess.w-depth;
  if (wall >= 0. && abs(p.z-recess.x) > recess.z+.01) {
    return select(0.,1.,across >= wall);
  }
  if (wall*(wall-across) >= 0.) { return 1.; }
  let t = wall/across;
  let blur = .008+.11*t;
  return 1.-smoothstep(-blur,blur,abs(p.z+v.z*t-recess.x)-recess.z);
}
fn hallLights(p: vec3f, n: vec3f, depth: f32, row: i32, recess: vec4f) -> f32 {
  var amount = 0.;
  for (var k = -1; k <= 1; k++) {
    let r = row+8*k;
    if (r < 0 || r >= 32) { continue; }
    let well = select(1.,smoothstep(recess.w-.24,recess.w,depth),k != 0 && recess.z > 0.);
    if (well == 0.) { continue; }
    let hallTile=lampAt(r,8).z;
    for (var j = 17; j < 21; j++) {
      let globe = lampAt(r,j);
      if (globe.w < .01) { break; }
      let v = globe.xyz-p;
      if (k != 0 && depth+sign(p.x)*v.x < 8.) { continue; }
      let d2 = dot(v,v);
      let l = v*inverseSqrt(d2+.0001);
      var e = globe.w*(.03+.97*max(0.,dot(l,n)))*(.55+.45*smoothstep(-.2,.6,l.y))/(.12+d2);
      var fade = (1.-smoothstep(1.35,3.12,abs(v.y)))*(.58+.42*smoothstep(0.,.75,d2));
      if (k == 0 && recess.z > 0. && depth < recess.w) {
        fade = mix(fade,1.,max(0.,n.y)*(1.-smoothstep(recess.w-.32,recess.w,depth)));
      }
      e *= hallVisibility(p,v,depth,recess);
      if (j==17 && hallTile> -.5 && e>.004) {
        e *= .18+.82*lampShadow(p,n,globe.xyz,hallTile,-1.);
      }
      amount += e*fade*well;
    }
  }
  for (var j = 21; j < 23; j++) {
    let bulb = lampAt(row,j);
    if (bulb.w < .01) { continue; }
    let v = bulb.xyz-p;
    let d2 = dot(v,v);
    let facing = max(0.,dot(v*inverseSqrt(d2+.0001),n));
    amount += hallVisibility(p,v,depth,recess)*bulb.w*(.015+.985*facing)*(1.-smoothstep(2.2,4.6,sqrt(d2)))/(.05+d2);
  }
  return amount/(1.+.96*amount);
}

struct Landing { hall:f32, recess:vec4f }
fn hallShare(p:vec3f,n:vec3f,depth:f32,row:i32) -> Landing {
  var recess=vec4f(0.);
  var hall=smoothstep(7.76,8.19,depth+sign(p.x)*n.x*.12);
  if (row>=8 && depth>6.4-.16 && p.y<13.55) {
    recess=lampAt(row,60);
    if (recess.z>0.) {
      let inset=min(depth+sign(p.x)*n.x*.016-recess.y,recess.z-abs(p.z+.016*n.z-recess.x));
      hall=max(hall,smoothstep(-.015,.015,inset));
    }
  }
  return Landing(hall,recess);
}

// Trace each landing globe through the opening, the swinging door and the reveal.
fn throughDoor(p:vec3f,n:vec3f,floorY:f32,row:i32) -> f32 {
  if (row<8 || p.y>floorY+2.34 || max(-4.-p.x,p.x-15.35)<5.1) {return 0.;}
  var light=0.;
  for (var k=0; k<2; k++) {
    let door=lampAt(row,61+k);
    let swing=length(door.zw);
    if (swing<.01) {continue;}
    let offset=p.xz-door.xy;
    let axis=door.zw/swing;
    let distanceIn=dot(offset,axis);
    if (distanceIn<=0. || dot(offset,offset)>4.) {continue;}
    let across=vec2f(axis.y,-axis.x)*select(1.,-1.,k==0);
    let recess=lampAt(row,60);
    let a=1.570796*swing;
    let along=min(distanceIn,.969*sin(a));
    for (var j=17; j<21; j++) {
      let globe=lampAt(row,j);
      if (globe.w<.01) {break;}
      let v=globe.xyz-p;
      let reach= -dot(v.xz,axis);
      if (reach<=distanceIn) {continue;}
      let t=distanceIn/reach;
      let hit=p+v*t;
      let x=dot(hit.xz-door.xy,across);
      let edge=min(.48-abs(x),floorY+2.31-hit.y);
      var beam=smoothstep(-.06*t,.001+.06*t,edge);
      if (beam<=0.) {continue;}
      let gap=(.488-x+dot(v.xz,across)*along/reach)*sin(a)-along*cos(a);
      beam*=smoothstep(-.01,.07,gap);
      beam*=hallVisibility(hit,globe.xyz-hit,max(-4.-hit.x,hit.x-15.35),recess);
      let d2=dot(v,v);
      light+=beam*globe.w*max(0.,dot(n,v))*inverseSqrt(.01+d2)/(.24+d2)
             *(1.-smoothstep(.64,4.,dot(offset,offset)));
    }
  }
  return light/(1.+light);
}

struct LampField {
  direct:f32, warm:f32, bounce:f32, warmReturn:f32, highlight:f32, transmission:f32,
}
struct LampFinish { timber:bool, slab:bool, metal:bool, porcelain:bool, glass:bool, cloth:bool }
fn lampReturn(fill:f32,upstairs:bool,up:f32,bounce:f32,hall:f32) -> f32 {
  let even=mix(select(.63,.66,upstairs),1.,hall);
  return fill*even*(.78+.22*(1.-up))+select(.14,.225,upstairs)*bounce*(1.-hall);
}
fn sampleLamps(p:vec3f,n:vec3f,dir:vec3f,floorY:f32,row:i32,hall:f32,f:LampFinish) -> LampField {
  var field:LampField;
  if (hall>=1.) {return field;}
  let sharp=f.metal || f.porcelain || f.glass;
  let glossy=sharp || f.timber || f.slab;
  let reflected=reflect(dir,n);
  for (var j = 0; j < 8; j++) {
    let light = lampAt(row,j);
    if (light.w < .01) { break; }
    let source = lampAt(row,j+9);
    let task = source.w == 2.;
    let fabric = source.w == 3. || source.w == 4.;
    var v = light.xyz-p;
    let span2 = select(0.,dot(source.yz,source.yz),source.w == 1.);
    if (span2 > .01) {
      v -= vec3f(source.y,0.,source.z)*clamp(dot(v.xz,source.yz)/span2,-1.,1.);
    }
    let d2 = dot(v,v);
    let l = v*inverseSqrt(d2+.0001);
    let cone = smoothstep(.4,.97,l.y);
    var beam = select(.31+.69*smoothstep(-.4,.6,l.y)+.082*smoothstep(.42,.94,-l.y),
      .037+.963*cone*cone+.14*(1.-min(1.,source.w))*smoothstep(.3,.98,-l.y),light.w > 1.);
    var flux = light.w;
    var radius = select(.29,.2,light.w > 1.);
    if (task) {
      let head = lampAt(row,j+52);
      flux = head.w;
      radius = .075;
      beam = .012+.988*smoothstep(.42,.952,dot(l,head.xyz))*smoothstep(-.01,.39,l.y);
      let below = v-head.xyz*(.29+.16*head.w);
      let r2 = dot(below,below);
      let wrap = max(0.,dot(n,below))*inverseSqrt(.05+r2);
      field.warmReturn += head.w*(.014+.102*wrap+.035*abs(n.y))/(.34+r2);
    } else if (fabric) {
      beam = .19+.81*smoothstep(.14,.86,l.y)+.38*smoothstep(.45,.98,-l.y);
      flux *= 1.29+.66*smoothstep(.84,.98,l.y);
      radius = .145;
    } else if (source.w == 5.) {
      beam = .021+.44*smoothstep(.77,.985,l.y);
    } else if (span2 > .01) {
      beam = .052+1.18*max(0.,l.y);
    }
    if (f.cloth) {field.transmission+=light.w*(1.-smoothstep(.21,.38,sqrt(d2)));}
    let lambert=max(0.,dot(l,n));
    var e=flux*lambert*beam/(radius+d2+.28*span2);
    if (source.x> -.5 && e>.006) {
      var visible=lampShadow(p,n,light.xyz,source.x,select(-1.,source.y,task));
      if (fabric) {visible=mix(visible,1.,.07+.51*smoothstep(.964,.999,l.y));}
      else if (task) {visible=.024+.976*visible;}
      e*=visible;
    }
    if (task || fabric) {field.warm+=e/(1.+select(.24,.46,fabric)*e);}
    else {field.direct+=e/(1.+.43*e);}
    // Specular and diffuse use the same beam, visibility and occluders.
    if (glossy) {
      let highlight=max(0.,dot(reflected,l));
      var lobe=pow(highlight,select(16.,66.,sharp));
      if (f.timber && task) {lobe+=.36*lambert*lambert*beam;}
      if (f.metal) {
        if (task) {field.highlight+=.57*(1.-smoothstep(.01,.05,d2))*smoothstep(-.2,.16,l.y);}
        lobe+=.37*pow(highlight,10.);
      }
      field.highlight+=lobe*e/(1.+.69*e);
    }
    let pool=vec3f(light.x,floorY+.02,light.z)-p;
    let p2=dot(pool,pool);
    let floorCos=max(0.,dot(pool,n))*inverseSqrt(p2+.02);
    field.bounce+=light.w*(.19+.81*floorCos)/(1.45+p2);
  }
  return field;
}

fn practicalGain() -> f32 {
  let gain=camera.flags.z;
  return gain/(1.+.81*max(0.,camera.white.w*exposure.x*gain-1.55));
}
fn shopAt(p:vec3f) -> i32 {
  return 2*i32(clamp(floor((17.-p.z)/10.),0.,3.))+select(0,1,p.x>10.);
}

// Tailoring gives faces a softer ambient floor than walls and furniture.
fn localLights(p:vec3f,n:vec3f) -> vec3f {
  let depth=max(-4.-p.x,p.x-15.35);
  let storey=i32(clamp(1.+floor((p.y-4.065)/3.15),0.,3.));
  let row=shopAt(p)+8*storey;
  let upstairs=storey>=1;
  let floorY=select(0.,4.1+3.15*f32(storey-1),upstairs);
  let room=lampAt(row,8);
  let landing=hallShare(p,n,depth,row);
  let hall=landing.hall;
  let field=sampleLamps(p,n,vec3f(0.),floorY,row,hall,LampFinish());
  var globe=0.;
  var spill=0.;
  if (hall>0.) {globe=hallLights(p,n,depth,row,landing.recess);}
  if (hall<1. && room.x>.5) {spill=throughDoor(p,n,floorY,row);}
  let indirect=lampReturn(mix(room.y,.1*room.x,hall),upstairs,.5+.5*n.y,field.bounce,hall);
  let gain=camera.flags.z;
  var light=lampTint(row%8,upstairs)*(mix(field.direct+spill,globe,hall)*mix(gain,1.3,hall)+indirect*gain);
  light+=(vec3f(1.36,.971,.466)*field.warm+vec3f(1.24,.682,.32)*field.warmReturn)*practicalGain()*(1.-hall);
  let glass=exp(-.41*max(depth,0.))*(.553+.39*max(0.,-n.x*sign(p.x))+.17*n.y);
  let sky=vec3f(.61,.68,.78)*(glass*lamps.hour.x+.42*lamps.hour.y)*(1.-hall);
  return camera.white.rgb*(vec3f(.141,.133,.126)+.047*n.y+sky+light/(1.+.39*light));
}
`;

export const lampsWGSL = lampsCoreWGSL + `
fn lampFinish(d:Draw,f:Finish) -> LampFinish {
  return LampFinish((d.flags&128u)!=0u,(d.flags&33554432u)!=0u,d.mode==14u,
                    f.kind==13u,d.mode==25u || d.mode==38u,(d.flags&67108864u)!=0u);
}
// daylight.js projects two facades onto one D16 map. Use hardware 2x2 PCF
// comparison clamped to the active facade half.
${roomProjectionWGSL}
fn openPane(p:vec3f,n:vec3f,incidence:f32,depth:f32,footprint:f32,frag:vec2f) -> f32 {
  if (depth<.01 || depth>7.94 || p.y>13.48 || p.y< -.002 || incidence<.001) {return 0.;}
  let q=p+n*(.012+.013*(1.-incidence));
  let d=max(-4.-q.x,q.x-15.35);
  let intercept=q.zy+d*roomSlope(q)*vec2f(-1.,1.);
  let uv=(intercept+vec2f(23.,step(0.,q.x)*14.))/vec2f(40.,28.);
  let edge=vec2f(uv.x,2.*uv.y-step(0.,p.x));
  if (min(edge.x,edge.y)<.002 || max(edge.x,edge.y)>.998) {return 0.;}
  let beam=isSunward(p);
  let r=select(1.6+.3*depth,1.21+.43*depth,beam);
  let size=vec2f(2304.,1600.);
  let z=clamp((d+2.4)/12.-.0013,0.,1.);
  let halfY=step(0.,q.x)*.5;
  let lo=vec2f(.5/2304.,halfY+.5/1600.);
  let hi=vec2f(1.-.5/2304.,halfY+.5-.5/1600.);
  if (reflectionPass) {
    return textureSampleCompareLevel(windows,lampSampler,clamp(uv,lo,hi),z);
  }
  var a=0.;
  if (!beam || (footprint<.005 && r<6.)) {
    let stepO=vec2f(.5)*r*.6/size;
    a+=textureSampleCompareLevel(windows,lampSampler,clamp(uv+vec2f(-stepO.x,-stepO.y),lo,hi),z);
    a+=textureSampleCompareLevel(windows,lampSampler,clamp(uv+vec2f(stepO.x,-stepO.y),lo,hi),z);
    a+=textureSampleCompareLevel(windows,lampSampler,clamp(uv+vec2f(stepO.x,stepO.y),lo,hi),z);
    a+=textureSampleCompareLevel(windows,lampSampler,clamp(uv+vec2f(-stepO.x,stepO.y),lo,hi),z);
    return a*.25;
  }
  let glFrag=vec2f(frag.x,camera.screen.y-frag.y);
  let key=select(dot(glFrag,vec2f(.06711,.00583715)),dot(floor(p*61.),vec3f(.06711,.00583715,.0391)),footprint<.005);
  let t=6.2831853*fract(52.982*fract(key));
  let cs=vec2f(cos(t),sin(t));
  let rot=mat2x2f(cs.x,cs.y,-cs.y,cs.x);
  let scale=r*.85/size;
  a+=textureSampleCompareLevel(windows,lampSampler,clamp(uv+(rot*vec2f(.35,.20))*scale,lo,hi),z);
  a+=textureSampleCompareLevel(windows,lampSampler,clamp(uv+(rot*vec2f(-.55,.45))*scale,lo,hi),z);
  a+=textureSampleCompareLevel(windows,lampSampler,clamp(uv+(rot*vec2f(-.30,-.75))*scale,lo,hi),z);
  a+=textureSampleCompareLevel(windows,lampSampler,clamp(uv+(rot*vec2f(.75,-.45))*scale,lo,hi),z);
  return a*.25;
}
fn frontVisibility(front:vec3f,footprint:f32,frag:vec2f) -> f32 {
  let point=vec4f(front,1.);
  let blend=camera.flags.x;
  var shade=0.;
  if (blend<1.) {shade+=(1.-blend)*filteredSun((camera.lightA*point).xyz*.5+.5,0,footprint,frag);}
  if (blend>0.) {shade+=blend*filteredSun((camera.lightB*point).xyz*.5+.5,1,footprint,frag);}
  return shade;
}
fn sunTileTap(q:vec4f,tile:i32) -> f32 {
  let p=q.xyz*.5+.5;
  if (max(abs(p.x-.5),abs(p.y-.5))>.5) {return 1.;}
  return textureSampleCompareLevel(sunDepth,lampSampler,p.xy,tile,clamp(p.z-.0008,0.,1.));
}
fn sunTap(p:vec3f) -> f32 {
  let point=vec4f(p,1.);
  let blend=camera.flags.x;
  var light=0.;
  if (blend<1.) {light+=(1.-blend)*sunTileTap(camera.lightA*point,0);}
  if (blend>0.) {light+=blend*sunTileTap(camera.lightB*point,1);}
  return light;
}

struct RoomLighting {
  amb:vec3f, direct:vec3f, ao:f32, reflection:vec3f, transmission:f32,
  lamp:f32, roomFill:f32, quiet:f32,
}
fn roomLighting(v:Varyings,d:Draw,f:Finish,dir:vec3f,inside:f32,ambient:vec3f,practical:vec3f,contact:f32,footprint:f32) -> RoomLighting {
  var amb=ambient;
  var direct=practical;
  var ao=contact;
  let p=v.point;
  let n=f.normal;
  let up=.5+.5*n.y;
  let depth=max(-4.-p.x,p.x-15.35);
  let localZ=p.z+3.-10.*floor((p.z+3.)/10.)-5.;
  let face=vec3f(n.x*sign(p.x),n.y,n.z);
  let wall=max(0.,4.85-abs(localZ));
  let upstairs=p.y>=4.08;
  let level=select(0.,1.+floor((p.y-4.065)/3.15),upstairs);
  let storey=i32(clamp(level,0.,3.));
  let deck=4.1+3.15*clamp(floor((p.y-4.065)/3.15),0.,3.);
  let floorY=select(0.,deck,upstairs);
  let height=p.y-floorY;
  let shop=shopAt(p);
  let row=shop+8*storey;
  let room=lampAt(row,8);
  let landing=hallShare(p,n,depth,row);
  let hall=landing.hall;
  let quiet=room.w*(1.-hall);
  let material=lampFinish(d,f);
  let field=sampleLamps(p,n,dir,floorY,row,hall,material);
  var roofed=0.;
  var lowMid=vec2f(0.);
  if (hall<.99 && p.y<13.4) {roofed=underThings(p,n,floorY,row)*(1.-hall)*inside;}
  if (hall<.99 && n.y>.5 && abs(height-.005)<.027) {lowMid=underFloor(p,row)*(1.-hall)*inside;}
  if (hall<1.) {
    let live=select(shopIsOpen(p),1.-quiet,upstairs);
    for (var j=28; j<40; j++) {
      let bulb=lampAt(row,j);
      if (bulb.w==0.) {break;}
      let delta=bulb.xyz-p;
      let d2=dot(delta,delta);
      let r2=bulb.w*bulb.w;
      if (d2>=r2) {continue;}
      let tint=lampAt(row,j+12);
      let fall=1.-d2/r2;
      direct+=inside*(1.-hall)*tint.rgb*select(tint.w*live,-tint.w,tint.w<0.)*fall*fall*
              max(0.,dot(n,delta))*inverseSqrt(.0001+d2)/(.85+16.*d2/r2);
    }
  }
  var hallLamp=0.;
  var spill=0.;
  if (hall>0.) {hallLamp=hallLights(p,n,depth,row,landing.recess);}
  if (hall<1. && room.x>.5) {spill=throughDoor(p,n,floorY,row);}
  let lamp=mix(field.direct+spill,hallLamp,hall)*inside;
  if (row==2 && p.x> -11.22 && p.x< -8.6 && p.y<2.5) {
    let cool=vec3f(-11.17,clamp(p.y,.43,1.91),clamp(p.z,-1.57,-.03))-p;
    let r2=dot(cool,cool);
    direct+=vec3f(.27,.39,.55)*smoothstep(0.,.33,-cool.x)*max(0.,dot(n,cool))*inverseSqrt(.003+r2)
            *(1.-smoothstep(.45,4.8,r2))/(.55+r2);
  }
  let tungsten=lampTint(shop,upstairs);
  let night=camera.flags.w;
  let gain=camera.flags.z;
  let windowGain=lamps.hour.x;
  let dayFill=lamps.hour.y;
  let streetGlow=lamps.hour.z;
  let eyeDepth=select(camera.eye.x-15.35,-4.-camera.eye.x,p.x<5.);
  let outside=max(1.-smoothstep(-.4,.3,eyeDepth),smoothstep(11.6,12.4,eyeDepth));
  let fromStreet=select(0.,night*(1.-hall)*outside*inside,upstairs);
  let adjusted=practicalGain();
  var reflection=field.highlight*inside*(1.-hall)*adjusted*mix(tungsten,vec3f(1.),.19);
  // Preserve the ink in bright paper and the waxed finish of timber.
  let task=vec3f(1.36,.971,.466)*field.warm*adjusted*inside*(1.-hall);
  if (material.timber || material.slab) {direct+=task/(1.+.43*task*f.albedo*f.albedo);}
  else {direct+=task/(1.+.24*task*f.albedo+.48*task*f.albedo*f.albedo);}
  amb+=vec3f(1.24,.682,.32)*field.warmReturn*inside*(1.-hall)*adjusted;
  direct+=lamp*tungsten*mix(gain,1.3,hall)*(1.+1.5*fromStreet);
  amb+=fromStreet*step(.0005,room.y)*clamp(room.y*19.,.3,1.15)*tungsten*(.14+.34*max(0.,-n.y));
  if (streetGlow>0. && upstairs && hall<.5 && depth<8.1) {
    let lantern=lanternsThroughGlass(p,n,depth,deck,row)*30.;
    direct+=lantern/(1.+dot(lantern,vec3f(.6)))*.47*streetGlow*inside*(1.-.62*smoothstep(0.,.02,room.y));
  }
  let roomFill=mix(room.y,.1*room.x,hall);
  amb+=lampReturn(roomFill,upstairs,up,field.bounce,hall)*tungsten*gain*inside;
  let pane=abs(localZ-2.5*floor(localZ/2.5)-1.25);
  var lit=exp(-max(0.,depth)*.43)*select(1.,.49+.51*exp(-2.*pane*pane),upstairs);
  var skyFacing=0.;
  var paneWeight=0.;
  if (upstairs && depth>0. && depth<8. && windowGain>.05) {
    let polished=material.slab || material.timber || material.porcelain;
    let ray=reflect(dir,n);
    let towards= -sign(p.x)*ray.x;
    let travel=depth/max(.04,towards);
    let hit=vec2f(sign(p.x)*(localZ+ray.z*travel),height+ray.y*travel);
    let blur=.055+.064*travel;
    var sheen=0.;
    var total=0.;
    for (var k=23; k<28; k++) {
      let glass=lampAt(row,k);
      if (glass.z<=glass.y) {break;}
      let w=vec3f(-depth-.28,(glass.y+glass.z)*.5-height,glass.x*sign(p.x)-localZ);
      let inv=inverseSqrt(.44+dot(w,w));
      let area=abs(glass.w)*(glass.z-glass.y)*inv*inv;
      if (polished && towards>.04) {
        let edge=abs(hit-vec2f(glass.x,.5*(glass.y+glass.z)))-vec2f(abs(glass.w),.5*(glass.z-glass.y));
        let panel=1.-smoothstep(vec2f(-blur),vec2f(blur),edge);
        sheen+=panel.x*panel.y;
      }
      total+=area;
      skyFacing+=area*max(0.,dot(face,w)*inv);
    }
    if (polished) {
      let fresnel=pow(1.-saturate(abs(dot(n,dir))),3.);
      reflection+=vec3f(.56,.73,1.)*windowGain*min(1.,sheen)*(.28+1.4*fresnel)
                  *inside*(1.-roofed)*(1.-hall)/(1.+.22*travel);
    }
    if (total>0.) {
      skyFacing/=total;
      paneWeight=.54*smoothstep(.05,.32,depth)*(1.-smoothstep(7.2,8.,depth))*smoothstep(.05,.14,windowGain);
      lit*=mix(1.,mix(.58,1.24,smoothstep(.045,.5,total)),paneWeight/.54);
    }
  }
  let blind=select(1.,.44,shop==5 && !upstairs);
  let lean=roomSlope(p);
  let incoming=normalize(vec3f(-1.,lean.y,-lean.x));
  let incidence=max(0.,dot(face,incoming));
  var aperture=0.;
  var strength=.5*lamps.beamGain/2.1;
  let sunward=isSunward(p);
  let worldRay=vec3f(incoming.x*sign(p.x),incoming.yz);
  if (lamps.beamGain>0.) {
    aperture=openPane(p,n,incidence,depth,footprint,v.clip.xy);
    if (sunward && aperture>.003) {
      let front=p+worldRay*(depth+.267)/(-incoming.x);
      strength=(.131+1.238*frontVisibility(front,footprint,v.clip.xy))*lamps.beamGain;
    }
  }
  let day=inside*blind;
  let facing=.1+.9*smoothstep(-.9,.9,-face.x);
  let seen=mix(mix(facing,select(.16,1.,n.y>=0.),abs(n.y)),skyFacing,paneWeight);
  let adapted=night*(1.-smoothstep(0.,.02,room.y))*(1.-hall);
  var skyShade=0.;
  if (hall<.99 && p.y<13.4 && day*lit*windowGain>.02) {
    skyShade=skyHidden(p,n,floorY,row)*(1.-hall)*(1.-.6*max(lowMid.x,lowMid.y));
  }
  amb+=day*vec3f(.673,.726,.894)*lit*seen*windowGain*(1.+3.*adapted)*(1.-.7*skyShade);
  amb+=day*vec3f(.059,.078,.112)*adapted*exp(-.1*max(0.,depth))*(.6+.4*up);
  if (streetGlow>0.) {
    let below=mix(facing,select(1.,.08,n.y>=0.),abs(n.y));
    amb+=vec3f(1.,.74,.5)*streetGlow*inside*(1.-hall)*blind*lit*below*select(.17,.136-.026*level,upstairs);
  }
  amb+=day*vec3f(.27,.31,.41)*dayFill*exp(-.145*max(0.,depth))*(.67+.33*up);
  amb+=day*vec3f(.042,.053,.071)*dayFill*(.58+.42*up)*smoothstep(1.,5.,depth);

  // The nearest two windows share a broad return from the sunlit floor.
  var sunlitFloor=.2;
  if (sunward && lamps.bounceGain>0.) {
    let reach=worldRay*3.767/(-incoming.x);
    let cell=(localZ+3.75)/2.5;
    let k=clamp(floor(cell),0.,2.);
    var spot=vec3f(select(18.85,-7.5,p.x<0.),floorY+.05,p.z-localZ-3.75+2.5*k)+reach;
    let side=vec3f(0.,0.,.45);
    let nearer=(sunTap(spot)+sunTap(spot+side)+sunTap(spot-side))/3.;
    spot.z+=2.5;
    let farther=(sunTap(spot)+sunTap(spot+side)+sunTap(spot-side))/3.;
    sunlitFloor=.15+.85*mix(nearer,farther,smoothstep(0.,1.,saturate(cell-k)));
  }
  amb+=day*vec3f(.36,.235,.12)*lamps.bounceGain*sunlitFloor*exp(-.21*abs(depth-3.6))
       *(.22+.5*max(0.,-n.y)+.28*(1.-abs(n.y)));
  direct*=1.-max(.75*lowMid.x,.3*lowMid.y);
  let floorShare=max(0.,incoming.y);
  let sunShare=min(incidence,floorShare)+.35*max(0.,incidence-floorShare);
  direct+=day*aperture*strength*vec3f(1.883,1.22,.551)*sunShare*(1.-.75*lowMid.x);
  let edge=min(wall,min(abs(7.91-depth),max(depth,0.)));
  if (abs(n.y)<.5) {ao=mix(ao,1.,hall*inside);}
  ao*=1.-max(.62*roofed,max(.88*lowMid.x,.5*lowMid.y));
  let wallUp=abs(normalize(v.normal).y);
  ao*=1.-inside*(.31*exp(-edge*4.)*wallUp+.235*(1.-hall)*(1.-wallUp)*exp(-min(abs(height),abs(height-3.))*3.));
  if (row==7) {
    // Light slipping around the clock's latch.
    let local=p-vec3f(18.98,0.,-13.91);
    let chamber=(1.-smoothstep(.39,.47,abs(local.x)))*(1.-smoothstep(.367,.412,abs(local.z)));
    let slot=vec3f(.36,min(p.y,.992),-.359)-local;
    let beam=1.-smoothstep(.032,.067,abs(local.z+.185+.492*local.x-.228*local.y));
    let nap=(1.-smoothstep(.001,.035,p.y))*max(0.,n.y);
    amb*=1.-.426*chamber*nap;
    amb+=chamber*vec3f(.978,.591,.251)*(.076+beam*(.31+1.32*max(0.,n.y))+.064*max(0.,dot(n,normalize(slot)))/(.149+dot(slot,slot)));
    ao=max(ao,(.76-.204*nap)*chamber);
    let bounceDoor=vec3f(.064,.242,-.031)-local;
    amb+=chamber*(1.-nap)*vec3f(.818,.499,.231)*max(.086,dot(n,normalize(bounceDoor)))*.096/(.033+dot(bounceDoor,bounceDoor));
  }
  let flame=vec3f(21.259,1.434,-1.27)-p;
  if (!upstairs && dot(flame,flame)<16.) {
    let time=camera.screen.z;
    let tremble=.86+.094*sin(time*16.)+.048*sin(time*24.5)+.12*sin(time*6.17);
    amb+=vec3f(1.,.395,.091)*tremble*max(0.,dot(n,normalize(flame)))*1.24/(.41+dot(flame,flame));
  }
  return RoomLighting(amb,direct,ao,reflection,field.transmission,lamp,roomFill,quiet);
}

fn roomHighlights(v:Varyings,d:Draw,f:Finish,dir:vec3f,room:RoomLighting) -> vec3f {
  let material=lampFinish(d,f);
  var highlight=vec3f(0.);
  if (material.cloth) {
    let cloth=1.-smoothstep(.11,.65,abs(v.uv.y-.36));
    highlight+=room.transmission*(.29+.58*cloth)*(f.albedo+vec3f(.16,.09,.035))*vec3f(1.,.77,.41);
  }
  if (material.metal || material.glass || material.porcelain) {
    highlight+=.92*room.reflection*(.47+.53*f.albedo);
  } else if (material.timber || material.slab) {
    let grazing=1.-saturate(abs(dot(f.normal,dir)));
    highlight+=room.reflection*(.086+.4*grazing*grazing)*(.53+.87*f.g.r);
  }
  return highlight;
}
`;
