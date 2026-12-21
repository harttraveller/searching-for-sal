import { AlwaysDepth, DoubleSide, Mesh, MeshBasicMaterial } from 'three';

// Use the URL as an initial setting. Changing it in play needs only a
// uniform update, so both views share the same world and camera.
const pixelOption = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('pixel');
export const pixelArt = { enabled: pixelOption !== null && !/^(0|false|off)$/i.test(pixelOption) };

// Camera measurements for the street's exposure controls and field notes.
export const seen = { mean: 0.3, under: 1, gain: 1, stamp: 0 };

// An interactive miniature opens a patch of the surrounding wall or floor.
// Its depth-only opening precedes the interior (order 6) and lid (order 7).
export function cutawayMask(geometry, accepts = () => true) {
  const material = new MeshBasicMaterial({ colorWrite: false, depthFunc: AlwaysDepth, side: DoubleSide });
  const mask = new Mesh(geometry, material);
  mask.userData.cutaway = accepts;
  mask.matrixAutoUpdate = mask.frustumCulled = mask.visible = false;
  mask.renderOrder = 5;
  return mask;
}
