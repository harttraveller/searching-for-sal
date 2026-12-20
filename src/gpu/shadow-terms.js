// Receivers for the lamp, work-light, stair and floor tiles in render.js.
// Keep the GL atlas orientation. The sampler compares before filtering,
// just like illumination.js, so a sliver of cover softens the penumbra.
export const shadowTermsWGSL = `
fn floorUV(pos: vec2f, building: i32) -> vec2f {
  let left = select(-15.2,15.25,building%2 == 1);
  return vec2f((pos.x-left)/11.3,(17.05-10.*f32(building/2)-pos.y)/10.1);
}
fn outsideFloor(uv: vec2f) -> bool {
  return min(uv.x,uv.y) < 0. || max(uv.x,uv.y) > 1.;
}
fn floorCoord(corner: vec2f, uv: vec2f) -> vec2f {
  let margin = vec2f(1.5/(2.*lamps.atlas.z));
  return (corner+clamp(uv,margin,1.-margin))/(lamps.atlas.xy*.5);
}
fn floorCover(corner: vec2f, uv: vec2f, offset: vec2f, z: f32) -> f32 {
  return 1.-lampCompare(floorCoord(corner,uv+offset*(1./(2.*lamps.atlas.z))),z);
}

// The last four double rows look down from above. Objects low over a
// receiver count in full and those higher up contribute half their shade.
fn underThings(p: vec3f, n: vec3f, floorY: f32, row: i32) -> f32 {
  let drop = floorY+1.8-p.y;
  if (drop < .05 || drop > 1.83) { return 0.; }
  let uv = floorUV(p.xz+n.xz*.12,row%8);
  if (outsideFloor(uv)) { return 0.; }
  let c = vec2f(f32(row%8),lamps.atlas.y*.5-4.+f32(row/8));
  let lean = .12*(1.-max(0.,n.y));
  let low = (drop-.04-lean)/1.99;
  let high = (drop-.46-lean)/1.99;
  let covered = .2*(floorCover(c,uv,vec2f(0.),low)
                   +floorCover(c,uv,vec2f(2.3,.9),low)+floorCover(c,uv,vec2f(-.9,2.3),low)
                   +floorCover(c,uv,vec2f(-2.3,-.9),low)+floorCover(c,uv,vec2f(.9,-2.3),low));
  var aloft = 0.;
  if (high > .01) {
    aloft = (floorCover(c,uv,vec2f(3.6,1.5),high)+floorCover(c,uv,vec2f(-3.1,2.4),high)
            +floorCover(c,uv,vec2f(-.5,-3.9),high))*(1./3.);
  }
  return saturate(max(0.,covered-aloft)+.5*min(covered,aloft));
}

// March up toward the glass, ignoring high cupboards and pendants.
fn skyHidden(p: vec3f, n: vec3f, floorY: f32, row: i32) -> f32 {
  let initialDrop = floorY+1.8-p.y;
  if (initialDrop < .52 || initialDrop > 1.83) { return 0.; }
  let toGlass = select(1.,-1.,row%2 == 1);
  let c = vec2f(f32(row%8),lamps.atlas.y*.5-4.+f32(row/8));
  let q = p+n*.06;
  var hidden = 0.;
  for (var k=0; k<5; k++) {
    let f = f32(k);
    let d = .1+.1*f+.0531*f*f;
    let r = q+vec3f(toGlass*d,.6*d,(f32(k%2)-.5)*(.05+.05*f));
    let drop = floorY+1.8-r.y;
    if (drop < .52) { break; }
    let uv = floorUV(r.xz,row%8);
    if (outsideFloor(uv)) { break; }
    let st = floorCoord(c,uv);
    hidden += (1.-lampCompare(st,(drop-.03)/1.99))*lampCompare(st,.2462)*(.3-.043*f);
  }
  return min(hidden,1.);
}

// The optional upward views are mirrored and distinguish low and high
// furniture by sampling 34 cm and 95 cm above the boards.
fn underFloor(p: vec3f, row: i32) -> vec2f {
  if (lamps.atlas.w < .5) { return vec2f(0.); }
  let unflipped = floorUV(p.xz,row%8);
  let uv = vec2f(1.-unflipped.x,unflipped.y);
  if (outsideFloor(uv)) { return vec2f(0.); }
  let c = vec2f(f32(row%8),lamps.atlas.y*.5-8.+f32(row/8));
  let low = floorCover(c,uv,vec2f(2.3,.6),.1718)+floorCover(c,uv,vec2f(-.6,2.3),.1718)
           +floorCover(c,uv,vec2f(-2.3,-.6),.1718)+floorCover(c,uv,vec2f(.6,-2.3),.1718);
  let mid = floorCover(c,uv,vec2f(4.,1.2),.5108)+floorCover(c,uv,vec2f(-1.2,4.),.5108)
           +floorCover(c,uv,vec2f(-4.,-1.2),.5108)+floorCover(c,uv,vec2f(1.2,-4.),.5108);
  return vec2f(low,mid)*.25;
}

// A normal-dependent bias and a four-tap disc for each visible face.
// The task view has a shorter near plane and a widening penumbra.
fn lampFace(v: vec3f, n: vec3f, tile: f32, corner: vec2f, scale: f32, focal: f32) -> f32 {
  let size = lamps.atlas.z*scale;
  let fine = scale > 1.;
  let lift = select(.003,.0008,fine)+3.65*length(n.xy)*v.z/(size*focal);
  var q = v+n*lift;
  q.z = max(.001,q.z-select(.002,.0006,fine)-.001*v.z);
  let plane = q.xy*focal/q.z;
  let margin = vec2f(select(1.7,2.25,fine)/size);
  let uv = clamp(.5+.5*plane,margin,1.-margin);
  let start = vec2f(tile%lamps.atlas.x,floor(tile/lamps.atlas.x));
  let at = (start+scale*(corner+uv))/lamps.atlas.xy;
  var px = 1./(lamps.atlas.xy*lamps.atlas.z);
  let z = select(.5+.5*(-lamps.view.y+lamps.view.z/q.z),lamps.detail.z+lamps.detail.w/q.z,fine);
  if (fine) { px *= .95+1.64*smoothstep(.09,.94,length(v.xy)); }
  let a = vec2f(.64,.28)*px;
  let b = vec2f(-.28,.64)*px;
  return .25*(lampCompare(at-a,z)+lampCompare(at+a,z)+lampCompare(at-b,z)+lampCompare(at+b,z));
}
fn lampShadow(p: vec3f, n: vec3f, light: vec3f, tile: f32, detail: f32) -> f32 {
  let v = p-light;
  let side = max(abs(v.x),abs(v.z));
  let extra = tile >= lamps.sides.x && tile < lamps.sides.y;
  let fine = detail >= 0. && detail < lamps.detail.y;
  let slope = -v.y/max(.001,side);
  var weight = smoothstep(.58,.66,slope);
  if (fine) { weight = smoothstep(.60,.71,slope); }
  else if (extra) { weight = smoothstep(.76,.99,slope); }
  var result = 1.;
  if (extra && weight < 1. && side > .28 && v.y < side) {
    let alongX = abs(v.x) >= abs(v.z);
    let dir = sign(select(v.z,v.x,alongX));
    let ray = vec3f(dir*select(-v.x,v.z,alongX),v.y,side);
    let normal = vec3f(dir*select(-n.x,n.z,alongX),n.y,dir*select(n.z,n.x,alongX));
    let face = vec2f(select(0.,1.,dir<0.),select(1.,0.,alongX));
    let across = lampFace(ray,normal,tile+lamps.sides.z,face,.5,lamps.sides.w);
    result = mix(across,1.,smoothstep(.78,1.,v.y/side));
  }
  if (weight > 0. && v.y < select(-.28,-.115,fine)) {
    var downTile = tile;
    if (fine) { downTile = (lamps.detail.x+2.*floor(detail/8.))*lamps.atlas.x+2.*(detail%8.); }
    let down = lampFace(vec3f(v.x,-v.z,-v.y),vec3f(n.x,-n.z,-n.y),downTile,vec2f(0.),
                        select(1.,2.,fine),lamps.view.x);
    result = mix(result,down,weight);
  }
  return result;
}
`;
