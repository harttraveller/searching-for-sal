// The street is too large for a moving shoe to resolve in the building
// shadow map. Give each of the eight people a small sun view of their own,
// packed together in a narrow strip of the same depth texture.
import * as T from 'three';

import { sunHeight } from './sunlight.js';

const limit = 8, tileHeight = 2 * sunHeight / limit;
export const actorWidth = tileHeight / 2;
const cast = [];
export function trackFootfalls(rig) {
  cast.push(rig);
}
const vectors = (n) => ({ value: Array.from({ length: n }, () => new T.Vector4()) });
export const footfallUniforms = {
  soleCount: { value: 0 },
  soleBase: vectors(limit),
  soleHeel: vectors(2 * limit),
  soleAxis: vectors(2 * limit),
  movingCount: { value: 0 },
  movingView: { value: new T.Matrix3() },
  movingCentre: vectors(limit),
};
const { soleCount, soleBase, soleHeel, soleAxis, movingCount, movingView, movingCentre } = footfallUniforms;

export const footfallShader = `
uniform int soleCount,movingCount;
uniform vec4 soleBase[${limit}],soleHeel[${2*limit}],soleAxis[${2*limit}],movingCentre[${limit}];
uniform mat3 movingView;

// Evaluate on the receiving surface itself, so the patch stops at a
// step, a kerb or the edge of a table. The two ends of the sole can lift
// independently. Distances are in metres at a grown person's scale.
float soleLight(vec3 p,vec3 n){
 if(n.y<.52) return 1.;
 float occlusion=0.;
 for(int i=0;i<soleCount;i++){
   vec4 base=soleBase[i];
   vec3 q=(p-base.xyz)*base.w;
   if(q.y<-.049||q.y>.065||dot(q.xz,q.xz)>.94) continue;
   float shade=0.;
   for(int j=0;j<2;j++){
     vec3 heel=soleHeel[2*i+j].xyz;
     vec4 axis=soleAxis[2*i+j];
     float t=clamp(dot(p.xz-heel.xz,axis.xz)*axis.w,0.,1.);
     vec3 d=(heel+axis.xyz*t-p)*base.w;
     float lift=max(0.,d.y);
     float r=length(d.xz);
     float contact=1.-smoothstep(.025,.109+lift*.38,r);
     float penumbra=1.-smoothstep(.029,.282+lift*.47,r);
     // A raised foot can be resting on a low support. Never project
     // its darkness onto a surface that rises above the tread.
     float receiver=1.-smoothstep(.008,.027,-d.y);
     shade=max(shade,(.69*contact+.27*penumbra)*exp(-lift*18.)*receiver);
   }
   occlusion=max(occlusion,shade*(1.-smoothstep(.025,.049,abs(q.y-.016))));
 }
 return 1.-occlusion*smoothstep(.52,.88,n.y);
}

// A surface in two silhouettes is in shade once. Compare before
// filtering, including near the edge of each little orthographic view.
float movingTap(ivec2 tile,vec2 texel,float ref){
 ivec2 c=tile+ivec2(floor(texel));
 vec2 f=fract(texel);
 float a=step(ref,texelFetch(shadowMapTex,c,0).r);
 float b=step(ref,texelFetch(shadowMapTex,c+ivec2(1,0),0).r);
 float d=step(ref,texelFetch(shadowMapTex,c+ivec2(0,1),0).r);
 float e=step(ref,texelFetch(shadowMapTex,c+ivec2(1,1),0).r);
 return mix(mix(a,b,f.x),mix(d,e,f.x),f.y);
}
float movingSun(vec3 p){
 if(movingCount==0) return 1.;
 vec3 light=movingView*p;
 float visibility=1.;
 const ivec2 size=ivec2(${actorWidth},${tileHeight});
 for(int i=0;i<movingCount;i++){
   vec4 centre=movingCentre[i];
   vec3 q=(light-centre.xyz)*centre.w;
   if(q.z>1.||abs(q.x)>.69||abs(q.y)>.96) continue;
   vec2 texel=(.5+.5*q.xy)*vec2(size)-.5;
   ivec2 tile=ivec2(textureSize(shadowMapTex,0).x-size.x,i*size.y);
   float ref=min(.999,.5-.5*q.z-.003);
   // Four fixed taps. The shadow stays sharper at the shoe and
   // softens further from the caster. Tiles are twice as tall as wide.
   float radius=.62+.76*smoothstep(.35,3.,-q.z);
   vec2 a=vec2(1.,.74)*radius,b=vec2(-.37,2.)*radius;
   float lightHere=movingTap(tile,texel+a,ref)+movingTap(tile,texel-a,ref)
                  +movingTap(tile,texel+b,ref)+movingTap(tile,texel-b,ref);
   visibility=min(visibility,.25*lightHere);
 }
 return visibility;
}`;

const heel = new T.Vector3(), axis = new T.Vector3(), centre = new T.Vector3();
function contact(rig, scale) {
  const i = soleCount.value++;
  centre.setFromMatrixPosition(rig.body.matrixWorld);
  soleBase.value[i].set(centre.x, centre.y, centre.z, 1 / scale);
  for (let j = 0; j < 2; j++) {
    const m = rig.leg[j].foot.matrixWorld;
    // footwear.js places the tread 86 mm below the ankle.
    heel.set(0, -86, -39).applyMatrix4(m);
    axis.set(0, -86, 121).applyMatrix4(m).sub(heel);
    soleHeel.value[2*i+j].copy(heel);
    soleAxis.value[2*i+j].set(axis.x, axis.y, axis.z, 1 / (axis.x ** 2 + axis.z ** 2));
  }
}

// All the animated proxies share one draw. Their instance matrices go
// straight from a unit sphere to the appropriate tile in clip space.
const camera = new T.Camera();
const proxies = new T.InstancedMesh(
  new T.SphereGeometry(1, 10, 8),
  new T.MeshBasicMaterial({ colorWrite: false }),
  limit * 13,
);
proxies.frustumCulled = false;
proxies.instanceMatrix.setUsage(T.DynamicDrawUsage);
const view = new T.Matrix4(), projection = new T.Matrix4(), shape = new T.Matrix4();
function ellipsoid(joint, y, z, w, h, d) {
  shape.makeScale(w, h, d).setPosition(0, y, z).premultiply(joint.matrixWorld).premultiply(projection);
  proxies.setMatrixAt(proxies.count++, shape);
}
function silhouette(rig, scale) {
  const i = movingCount.value++;
  centre.set(0, 890, 0).applyMatrix4(rig.body.matrixWorld).applyMatrix4(view);
  // Enough room to sit, run and raise a hand without touching the next tile.
  const k = 1 / (1.24 * scale);
  movingCentre.value[i].set(centre.x, centre.y, centre.z, k);
  projection.makeScale(k, k / limit, -k).multiply(view).setPosition(
    -k * centre.x,
    (2 * i + 1 - k * centre.y) / limit - 1,
    k * centre.z,
  );
  ellipsoid(rig.head, 0, 0, 104, 148, 113);
  ellipsoid(rig.torso, 1250, 0, 202, 295, 132);
  ellipsoid(rig.torso, 971, 0, 176, 194, 124);
  for (const { shoulder, elbow } of rig.arms) {
    ellipsoid(shoulder, -131, 0, 67, 217, 72);
    ellipsoid(elbow, -157, 0, 56, 216, 59);
  }
  for (const { thigh, knee, foot } of rig.leg) {
    ellipsoid(thigh, -189, 0, 90, 266, 96);
    ellipsoid(knee, -196, 0, 73, 264, 76);
    ellipsoid(foot, -36, 44, 61, 54, 139);
  }
}

const viewport = new T.Vector4(), scissor = new T.Vector4(), origin = new T.Vector3();
export function paintFootfalls(renderer, shadow, sun, gain, native) {
  soleCount.value = movingCount.value = proxies.count = 0;
  view.lookAt(sun, origin, camera.up).transpose();
  movingView.value.setFromMatrix4(view);
  // Include people out of the camera frustum. Their shadows can still
  // reach the pavement in front of the eye. Skip anyone who has gone home.
  for (const rig of cast) {
    if (!rig.target.visible || !rig.target.parent || soleCount.value >= limit) continue;
    rig.target.updateWorldMatrix(true, true);
    const scale = centre.setFromMatrixScale(rig.body.matrixWorld).y * 1000;
    contact(rig, scale);
    if (gain > .001 && sun.y > 0) silhouette(rig, scale);
  }
  if (native) return native(proxies, footfallUniforms);
  if (!proxies.count) return;
  proxies.instanceMatrix.needsUpdate = true;
  const previous = renderer.getRenderTarget(), test = shadow.scissorTest;
  viewport.copy(shadow.viewport);
  scissor.copy(shadow.scissor);
  shadow.viewport.set(shadow.width - actorWidth, 0, actorWidth, shadow.height);
  shadow.scissor.copy(shadow.viewport);
  shadow.scissorTest = true;
  renderer.setRenderTarget(shadow);
  if (!renderer.autoClear || !renderer.autoClearDepth) renderer.clearDepth();
  renderer.render(proxies, camera);
  shadow.viewport.copy(viewport);
  shadow.scissor.copy(scissor);
  shadow.scissorTest = test;
  renderer.setRenderTarget(previous);
}
