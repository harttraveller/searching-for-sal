import { Matrix4, Plane, Vector3 } from 'three';

// Prints and walls can be registered in either order. Keep the list out of
// mesh.userData since it refers back to other meshes in the same room.
const panelsForPrint = new WeakMap();
const identity = new Matrix4();

// A unit plane has zero thickness, but its unused Z scale of 1 inflates
// the instanced sphere even for a postage stamp. The transformed unit
// square also gives us the winding, including mirrored placements.
export function registerPrint(mesh, room, matrix, mode) {
  const bounds = mesh.geometry.boundingBox.clone().applyMatrix4(matrix).expandByScalar(0.005);
  let face = null;
  if (mode === 'sign') {
    const normal = new Vector3().setFromMatrixColumn(matrix, 0)
      .cross(new Vector3().setFromMatrixColumn(matrix, 1)).normalize();
    face = new Plane().setFromNormalAndCoplanarPoint(normal, new Vector3().setFromMatrixPosition(matrix));
  }
  mesh.userData.printBounds = { bounds, face, version: mesh.instanceMatrix.version };
  panelsForPrint.set(mesh, room.printPanels ??= []);
}

function solid(material) {
  const { defines, uniforms } = material;
  return defines?.LIT && !defines.PASSAGE && !material.transparent && material.depthWrite && material.colorWrite &&
    !uniforms?.ink?.value && (defines.TIMBER || uniforms?.diffuseTex?.value?.userData?.opaque === true);
}

// Use the central rectangle of an actual opaque box. Keep only sizeable
// walls, floors and furniture above the openings in the street.
export function registerPanel(mesh, room, index, matrix) {
  const m = matrix.elements;
  if (m[13] < 1 || !solid(mesh.material)) return;
  // Only axis-aligned boxes. A quarter turn can leave tiny off-axis
  // components. Shrink the rectangle by 6 mm to stay well inside the box.
  if (Math.abs(m[1]) + Math.abs(m[4]) + Math.abs(m[6]) + Math.abs(m[9]) > 1e-6 ||
      Math.min(Math.abs(m[0]) + Math.abs(m[10]), Math.abs(m[2]) + Math.abs(m[8])) > 1e-6) return;
  const x = Math.abs(m[0]) + Math.abs(m[8]), y = Math.abs(m[5]), z = Math.abs(m[2]) + Math.abs(m[10]);
  const short = Math.min(x, y, z), long = Math.max(x, y, z);
  if (short < 0.015 || long < 1 || x + y + z - long - short < 0.35) return;
  const [axis, u, v] = short === x ? ['x', 'y', 'z'] : short === y ? ['y', 'x', 'z'] : ['z', 'x', 'y'];
  const box = mesh.geometry.boundingBox.clone().applyMatrix4(matrix).expandByScalar(-0.006);
  (room.printPanels ??= []).push({ mesh, index, box, axis, u, v, version: mesh.instanceMatrix.version });
}

// All rays to the sheet must cross the interior of the same rectangle.
// The intersection along each axis is eye + t * (target - eye).
// Checking both extremes of t covers every corner, even for tilted art.
function inside(eye, lo, hi, a, b, min, max) {
  return Math.min(a * (lo - eye), b * (lo - eye)) > min - eye &&
    Math.max(a * (hi - eye), b * (hi - eye)) < max - eye;
}

export function hiddenPrint(print, camera, volume) {
  const { bounds, face, version } = print.userData.printBounds;
  if (print.instanceMatrix.version !== version || !print.matrixWorld.equals(identity)) return false;
  if (!volume.intersectsBox(bounds)) return true;
  // Both the depth and colour shaders discard the backs of signs.
  const material = print.material;
  if (face && material.defines?.SIGN && !material.defines.PASSAGE &&
      face.distanceToPoint(camera.position) < -0.01) return true;
  // Once painted, let the GPU handle occlusion. Only a first request
  // can trigger synchronous canvas painting during camera collection.
  if (!material.uniforms?.diffuseTex?.value?.userData?.ensure) return false;
  const p = camera.position;
  const panels = panelsForPrint.get(print);
  if (!panels?.length) return false;
  // Leave the near plane clear, even for unusually wide windows.
  const h = Math.tan(camera.fov * Math.PI / 360) / camera.zoom;
  const nearRadius = camera.near * Math.hypot(1, h, h * camera.aspect);
  if (!(nearRadius < 0.5)) return false;
  for (const { mesh, index, box, axis, u, v, version } of panels) {
    const delta = (box.min[axis] + box.max[axis]) * 0.5 - p[axis];
    // The near plane must be outside the actual box, not just clear of
    // the central rectangle. Restore the 6 mm inset for this test.
    const halfDepth = (box.max[axis] - box.min[axis]) * 0.5 + 0.006;
    if (Math.abs(delta) < 0.5 || Math.abs(delta) <= nearRadius + halfDepth) continue;
    const lo = bounds.min[axis] - p[axis], hi = bounds.max[axis] - p[axis];
    if (delta > 0 ? lo < delta + 0.04 : hi > delta - 0.04) continue;
    const a = delta / lo, b = delta / hi;
    if (!inside(p[u], bounds.min[u], bounds.max[u], a, b, box.min[u], box.max[u]) ||
        !inside(p[v], bounds.min[v], bounds.max[v], a, b, box.min[v], box.max[v])) continue;
    // Only a box participating in this eye draw can hide anything.
    // Physical reorders invalidate the original index. With indirect
    // sorting, the instance must be in the currently drawn prefix.
    if (mesh.parent !== print.parent || !mesh.matrixWorld.equals(identity) || !mesh.visible ||
        !mesh.material.visible || !solid(mesh.material) || !mesh.layers.test(camera.layers) ||
        mesh.instanceMatrix.version !== version || !mesh.count || !volume.intersectsSphere(mesh.boundingSphere)) continue;
    const order = mesh.userData.slotOrder;
    const slot = order ? order.indexOf(index) : index;
    if (slot >= 0 && slot < mesh.count) return true;
  }
  return false;
}
