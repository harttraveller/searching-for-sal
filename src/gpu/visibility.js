import { hizWGSL } from './hiz.js';
import { windBoundsWGSL } from './animation.js';

// Cutaway interiors are behind a wall when the depth pyramid is built.
// Their opening is written only after the wall has been shaded.
export const afterOpening = 1 << 27;

// Both color and compute passes read identical layout and projection.
// Eye projection already maps near -> 1, far -> 0. Oblique mirror projections
// are converted to the same convention before they arrive here.
export const types = `
// Keep the visible instance at eight bytes. The resident and logical
// indices each fit 21 bits and the draw fits 22 (see scene.js). The
// logical index still owns wind and wood grain after a distance sort.
const slotMask = 0x1fffffu;
fn packVisible(resident:u32, draw:u32, local:u32) -> vec2u {
  return vec2u(resident | (local<<21u), draw | ((local>>11u)<<22u));
}
fn unpackVisible(pair:vec2u) -> vec3u {
  let local=(pair.x>>21u) | ((pair.y>>22u)<<11u);
  return vec3u(pair.x & slotMask, pair.y & 0x3fffffu, local);
}
struct Camera {
  vp: mat4x4f, viewport: vec4f, eye: vec4f, sun: vec4f, sky: vec4f, white: vec4f,
  fog: vec4f, tint: vec4f, flags: vec4f, lightA: mat4x4f, lightB: mat4x4f,
  controls: vec4u, reflection: vec4f, screen: vec4f, silverCenter: vec4f,
}
struct Instance { r0: vec4f, r1: vec4f, r2: vec4f, color: vec4f }
fn instanceWorld(item: Instance) -> mat4x4f {
  return mat4x4f(
    vec4f(item.r0.x, item.r1.x, item.r2.x, 0.),
    vec4f(item.r0.y, item.r1.y, item.r2.y, 0.),
    vec4f(item.r0.z, item.r1.z, item.r2.z, 0.),
    vec4f(item.r0.w, item.r1.w, item.r2.w, 1.),
  );
}
struct Draw {
  count: u32, n: u32, first: u32, vertex: u32,
  center: vec3f, base: u32,
  extent: vec3f, wind: u32,
  start: u32, mode: u32, tile: f32, flags: u32,
  paper: vec4f, ink: vec4f,
}
@group(0) @binding(0) var<uniform> camera: Camera;
@group(0) @binding(1) var<storage,read> items: array<Instance>;
@group(0) @binding(2) var<storage,read> draws: array<Draw>;
`;

// Each command owns a disjoint slice of the output. Small commands
// compact serially in one lane, larger ones use the full workgroup.
// A two-word ballot gives stable (source order) compaction without a
// global atomic counter, subgroup extensions or a readback of the length.
export const cull =
  types +
  `
struct Command { indices:u32, count:u32, first:u32, vertex:u32, base:u32 }
@group(0) @binding(3) var<storage,read_write> commands: array<Command>;
@group(0) @binding(4) var<storage,read_write> visible: array<vec2u>;
@group(0) @binding(5) var hiz: texture_2d<f32>;
@group(0) @binding(6) var<storage,read> order: array<u32>;
@group(0) @binding(7) var<storage,read> activeList: array<u32>;
` +
  hizWGSL +
  windBoundsWGSL +
  `
fn keep(d:Draw, slot:u32, testDepth:bool) -> bool {
  if ((camera.controls.x & 3u) == 0u || d.mode == 27u) { return true; }
  let m = instanceWorld(items[d.base + order[slot]]);
  let c = (m * vec4f(d.center,1.)).xyz;
  // Aircraft are stored offstage until the vertex shader places them.
  if (d.mode==55u && c.y>3800.) {return true;}
  let vp = camera.vp;
  let p = vp * vec4f(c,1.);
  // Project the three local half-axes before taking absolute values.
  // Enclosing a rotated object in a world box first can double its
  // projection, especially in a window looking obliquely down the street.
  let margin = 0.0001 + windRadius(d.wind, m[2].xyz);
  // Each articulated body part already has its own pose matrix. The
  // cabbie's smile is the only vertex displacement in actorVertex. Both
  // exponentials are at most one, and the two vertical lifts add.
  var halfSize = d.extent;
  // Bound the wing motion beyond the resting mesh, including the folded
  // hand above a perched bird's tail.
  if (d.mode==59u) {halfSize += vec3f(.06,.94,.23);}
  if (d.mode==60u) {halfSize += vec3f(.1,.23,0.);}
  if (d.mode == 8u && d.paper.w > 0.) {
    halfSize += abs(d.paper.x) * vec3f(2.64,9.68,1.72);
  }
  let ax = vp*vec4f(m[0].xyz,0.)*halfSize.x;
  let ay = vp*vec4f(m[1].xyz,0.)*halfSize.y;
  let az = vp*vec4f(m[2].xyz,0.)*halfSize.z;
  let pad = (abs(vp[0])+abs(vp[1])+abs(vp[2]))*margin;
  let r = abs(ax)+abs(ay)+abs(az)+pad;
  let w = p.w+r.w;
  if (w < 0. || any(abs(p.xy) > vec2f(w)+r.xy)) { return false; }
  // The distant city moves along the view ray. Its angular bounds still
  // hold, but depth tests against the uncompressed box can hide it.
  let distant=d.mode>=53u && d.mode<=56u;
  if (!distant && (p.z+r.z < 0. || p.z-r.z > w)) { return false; }
  let nearW = p.w-r.w;
  if (nearW <= 0.00001) { return true; }
  // Mirror depth and w vary together, especially at a grazing angle.
  // For q = p.xyz / p.w the projected displacement of a point p + v is
  // (v.xyz - q * v.w) / (p.w + v.w). Bound each signed axis before
  // summing, then divide by the smallest possible positive denominator.
  let q = p.xyz/p.w;
  let drift = abs(ax.xyz-q*ax.w) + abs(ay.xyz-q*ay.w) + abs(az.xyz-q*az.w);
  let radius = (drift + pad.xyz + abs(q)*pad.w)/nearW;
  let lo = p.xy-r.xy;
  let hi = p.xy+r.xy;
  let a = max(q.xy-radius.xy,min(lo/nearW,lo/w));
  let b = min(q.xy+radius.xy,max(hi/nearW,hi/w));
  // Clip only the rectangle tested against this camera's own depth.
  // The pyramid query still expands this by a full pixel at each edge.
  let u = max(vec2f(0.),vec2f(a.x,-b.y)*.5+.5);
  let v = min(vec2f(1.),vec2f(b.x,-a.y)*.5+.5);
  // Single-sample cameras (reflections, cube, and 1x eye) sample at pixel centre.
  // Four-sample MSAA eyes can straddle a subpixel sliver and skip centre rejection.
  if (camera.eye.w != 0. || camera.controls.w != 0u || (camera.controls.z & 2u) != 0u) {
    let size = camera.screen.xy * camera.viewport.zw;
    if (any(ceil(u*size-.5625)>floor(v*size-.4375))) { return false; }
  }
  if (distant || !testDepth || (d.flags & ${afterOpening}u)!=0u) { return true; }
  let upperZ = min(q.z+radius.z,(p.z+r.z)/nearW)*1.0001;
  return !occluded(camera.viewport.xy+u*camera.viewport.zw,
                   camera.viewport.xy+v*camera.viewport.zw,upperZ);
}
fn compactSmall(id:u32,useDepth:bool) {
  let d = draws[id];
  let base = d.base + d.start;
  let first = select(0u, base, (camera.controls.z & 1u) != 0u);
  var total = 0u;
  for (var i = 0u; i < d.count; i++) {
    if (keep(d,base+i,useDepth && (d.flags & 2u) == 0u)) {
      visible[base+total] = packVisible(d.base+order[base+i],id,d.start+i);
      total++;
    }
  }
  commands[id] = Command(d.n,total,d.first,d.vertex,first);
}
var<workgroup> sharedDraw: Draw;
var<workgroup> bits: array<atomic<u32>,2>;
@compute @workgroup_size(64)
fn main(@builtin(workgroup_id) group:vec3u, @builtin(local_invocation_index) lane:u32) {
  let start = camera.controls.y >> 1u;
  let small = camera.controls.x >> 2u;
  let packedGroups = (small + 63u) / 64u;
  let useDepth = (camera.controls.x & 3u) == 2u;
  // The branch is uniform across the workgroup. No lane in a packed
  // group reaches the shared-memory ballot or any of its barriers.
  if (group.x < packedGroups) {
    let index = group.x * 64u + lane;
    if (index < small) { compactSmall(activeList[start + index],useDepth); }
    return;
  }
  let id = activeList[start + small + group.x - packedGroups];
  if (lane == 0u) { sharedDraw = draws[id]; }
  let d = workgroupUniformLoad(&sharedDraw);
  // A second detail level can own the tail of this mesh's slots.
  // Order entries remain relative to the original base, not this range.
  let rangeBase = d.base + d.start;
  let first = select(0u,rangeBase,(camera.controls.z & 1u) != 0u);
  // A room may disappear while another member of its bundle stays active.
  // Clear its previous command before either pass, even if its flags are zero.
  if (d.count == 0u) {
    if (lane == 0u) { commands[id] = Command(0u,0u,0u,0u,0u); }
    return;
  }
  let blocker = (d.flags & 2u) != 0u;
  if (useDepth && blocker != ((camera.controls.y & 1u) == 0u)) { return; }
  var total = 0u;
  for (var i = 0u; i < d.count; i += 64u) {
    let slot = rangeBase+i+lane;
    let live = i+lane < d.count && keep(d,slot,useDepth && !blocker);
    let halfId = lane >> 5u;
    let mask = 1u << (lane & 31u);
    if (lane < 2u) { atomicStore(&bits[lane],0u); }
    workgroupBarrier();
    if (live) { atomicOr(&bits[halfId],mask); }
    workgroupBarrier();
    let a = atomicLoad(&bits[0]);
    let b = atomicLoad(&bits[1]);
    if (live) {
      let rank = select(0u,countOneBits(a),halfId != 0u) +
        countOneBits(select(a,b,halfId != 0u) & (mask-1u));
      visible[rangeBase+total+rank] = packVisible(d.base+order[slot],id,d.start+i+lane);
    }
    total += countOneBits(a)+countOneBits(b);
    workgroupBarrier();
  }
  if (lane == 0u) { commands[id] = Command(d.n,total,d.first,d.vertex,first); }
}`;
