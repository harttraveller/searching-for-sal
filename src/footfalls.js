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

const origin = new T.Vector3();
export function paintFootfalls(sun, gain, submit) {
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
  submit(proxies, footfallUniforms);
}
