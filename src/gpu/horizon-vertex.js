import { paths } from '../far/glsl.js';

// Keep flight positions tied to the same authored paths as far/glsl.js.
// A crown at y = 4100 + 200*k is an aircraft in path k's local frame.
export const horizonVertexWGSL = `
struct Flight {
  a: vec3f, b: vec3f, duration: f32, wait: f32, offset: f32, oneWay: bool,
}
const flights = array<Flight,${paths.length}>(
  ${paths.map(([a,b,l,w,o,one]) =>
    `Flight(vec3f(${a}),vec3f(${b}),${l},${w},${o},${!!one})`).join(',\n  ')}
);
fn farPath(k:f32, time:f32) -> vec4f {
  let path=flights[clamp(i32(k),0,${paths.length-1})];
  let halfPeriod=path.duration+path.wait;
  let elapsed=time+path.offset;
  let t=elapsed-2.*halfPeriod*floor(elapsed/(2.*halfPeriod));
  let back=t>=halfPeriod;
  var f=select(smoothstep(0.,path.duration,t),1.-smoothstep(halfPeriod,halfPeriod+path.duration,t),back);
  if (path.oneWay) {f=saturate(t/path.duration);}
  var pos=mix(path.a,path.b,f);
  if (path.oneWay && t>path.duration) {pos.y-=9000.;}
  let dir=path.b-path.a;
  return vec4f(pos,atan2(dir.x,dir.z)+select(0.,3.14159,!path.oneWay && back));
}
fn cityClip(mode:u32, p:ptr<function,vec3f>, normal:ptr<function,vec3f>) -> vec4f {
  let land=mode==56u;
  if (land && camera.eye.y< -.2) {return vec4f(0.,0.,-2.,1.);}
  if (mode==55u && (*p).y>3900.) {
    let k=floor(((*p).y-4000.)/200.);
    let local=*p-vec3f(0.,4100.+200.*k,0.);
    let flight=farPath(k,camera.screen.z);
    let c=cos(flight.w);
    let s=sin(flight.w);
    let turn=mat3x3f(c,0.,-s,0.,1.,0.,s,0.,c);
    *p=flight.xyz+turn*local;
    *normal=turn*(*normal);
  }
  // Preserve the original point for shading, compress only its distance
  // in the depth buffer. The ground sits beyond the farthest building.
  let along=*p-camera.eye.xyz;
  let dist=length(along);
  let start=select(300.,440.,land);
  let q=max(dist-start,0.);
  let reach=min(dist,start+select(110.,19.,land)*q/(q+select(600.,3000.,land)));
  return camera.vp*vec4f(camera.eye.xyz+along*(reach/max(dist,.001)),1.);
}
`;
