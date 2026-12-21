import * as T from 'three';
import { floors } from '../geography.js';
import { shadowCasters } from '../illumination.js';
import { windowCameras } from '../daylight.js';

// Each tile is 128 pixels square (256 for task lamps, lanterns & floor coverage).
export const lampTile = 128, lampColumns = 16;
const sideAxes = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// A room may span multiple scene sections. Preserve the original batch
// order and include pieces hidden from the eye. The window and lantern
// views use the initial, visible scene before the neighbours arrive.
function collect(scene, sections) {
  const rooms = new Map(), members = new Map(), underground = new Set();
  const key = (x, z, layer) => x + ',' + z + ',' + layer;
  for (const s of sections) {
    if (s.level === 'local' || s.level === 'train') {
      for (const m of s.meshes) underground.add(m);
      continue;
    }
    const layer = s.level === 'home' ? 1 : s.level === 'shop' ? 0 : s.level;
    const id = key(s.x, s.z, layer);
    if (!rooms.has(id)) rooms.set(id, []);
    for (const m of s.meshes) members.set(m, rooms.get(id));
  }
  const street = [], windows = [];
  for (const root of scene.children) {
    if (underground.has(root)) continue;
    const room = members.get(root);
    if (room && root.layers.isEnabled(0)) room.push(root);
    root.traverseVisible((o) => {
      if (!o.isMesh) return;
      if (o.layers.isEnabled(0)) windows.push(o);
      if (o.layers.isEnabled(1) && !root.userData.heart) street.push(o);
    });
  }
  return { street, windows, room: (x, z, layer) => rooms.get(key(x, z, layer)) ?? [] };
}

// Keep the complete bake independent of the player's current camera.
// Snapshot each lens here so several hundred tiles can share one pipeline
// and a small number of render passes without mutating the scene.
export function createLightViews(scene, sections, common, maxTextureSize, casters = shadowCasters()) {
  const { room, street, windows } = collect(scene, sections);
  const views = [];
  function add(lens, meshes, x, y, size) {
    lens.updateMatrixWorld();
    views.push({
      vp: new T.Matrix4().multiplyMatrices(lens.projectionMatrix, lens.matrixWorldInverse),
      eye: lens.position.clone(), meshes, viewport: [x, y, size, size],
    });
  }

  // First allocate downward views. The last rows contain the floor
  // coverage viewed from above and, where space permits, from below.
  // Give remaining tiles to lanterns, sideways views, and task lights.
  const downRows = Math.ceil(casters.length / lampColumns),
    maxRows = Math.floor(maxTextureSize / lampTile),
    both = downRows + 16 <= maxRows,
    floorRows = both ? 16 : 8,
    streetRows = downRows + floorRows + 2 <= maxRows ? 2 : 0,
    first = casters.filter((lamp) => lamp.strong).length,
    count = Math.max(0, Math.min(casters.length - first, (maxRows - floorRows - streetRows - downRows) * lampColumns)),
    sideOffset = downRows * lampColumns - first,
    detailStart = downRows + Math.ceil(count / lampColumns),
    strips = Math.min(Math.ceil(casters.filter((lamp) => lamp.detail != null).length / 8),
      Math.max(0, Math.floor((maxRows - floorRows - streetRows - detailStart) / 2))),
    lampRows = detailStart + 2 * strips + streetRows,
    rows = lampRows + floorRows;
  if (rows > maxRows || lampTile * lampColumns > maxTextureSize) throw Error('Lamp atlas exceeds texture size limit');
  const lampLens = new T.PerspectiveCamera(120, 1, 0.28, 12),
    taskLens = new T.PerspectiveCamera(120, 1, 0.115, 12),
    sideLens = new T.PerspectiveCamera(94, 1, lampLens.near, lampLens.far);
  lampLens.up.set(0, 0, -1);
  taskLens.up.copy(lampLens.up);
  lampLens.lookAt(0, -1, 0);
  lampLens.updateMatrixWorld();
  const m = taskLens.projectionMatrix.elements;
  common.lampDetail.value.set(detailStart, strips * 8, .5 - .5 * m[10], .5 * m[14]);
  common.lampSides.value.set(first, first + count, sideOffset, sideLens.projectionMatrix.elements[0]);
  common.lampView.value.multiplyMatrices(lampLens.projectionMatrix, lampLens.matrixWorldInverse);
  common.lampAtlas.value.set(lampColumns, rows, lampTile, both ? 1 : 0);
  for (const lamp of casters) {
    const [x, y, z] = lamp.at,
      side = x < 5.675 ? -4 : 15.35,
      centre = 2 - 10 * Math.round((2 - z) / 10),
      meshes = room(side, centre, lamp.stairs ? 'stairs' : lamp.row >> 3),
      fine = lamp.detail < strips * 8,
      lens = fine ? taskLens : lampLens,
      size = fine ? 2 * lampTile : lampTile,
      tile = fine ? (detailStart + 2 * Math.floor(lamp.detail / 8)) * lampColumns + 2 * (lamp.detail % 8) : lamp.tile;
    lens.position.set(x, y, z);
    lens.lookAt(x, y - 1, z);
    add(lens, meshes, (tile % lampColumns) * lampTile, Math.floor(tile / lampColumns) * lampTile, size);
    // Four overlapping views share a tile so diagonal rays stay covered
    // throughout the comparison filter footprint.
    if (lamp.tile >= first && lamp.tile < first + count) {
      const tile = lamp.tile + sideOffset,
        size = lampTile / 2,
        left = (tile % lampColumns) * lampTile,
        bottom = Math.floor(tile / lampColumns) * lampTile;
      sideLens.position.set(x, y, z);
      for (const [face, [dx, dz]] of sideAxes.entries()) {
        sideLens.lookAt(x + dx, y, z + dz);
        add(sideLens, meshes, left + (face % 2) * size, bottom + (face >> 1) * size, size);
      }
    }
  }

  const tile = 2 * lampTile;
  if (streetRows) {
    // Clip below the collar so it cannot project a disc below the lantern.
    const lens = new T.PerspectiveCamera(125, 1, 1.08, 8),
      base = (lampRows - streetRows) * lampTile,
      m = lens.projectionMatrix.elements;
    lens.up.set(0, 0, -1);
    common.streetProjection.value.set(base, m[0], .5 - .5 * m[10], .5 * m[14]);
    for (const [i, z] of [3.15, -5.81, -14.77, -18.27, 6, -3.31, -12.62, -20.49].entries()) {
      const x = i < 4 ? 1.11 : 10.26;
      lens.position.set(x, 4.166, z);
      lens.lookAt(x, 0, z);
      add(lens, street, i * tile, base, tile);
    }
  }
  // The downward view captures the furniture's highest surface. The
  // upward view finds how far a bed, shelf or chair clears the boards.
  const base = lampRows * lampTile, down = base + (both ? 4 * tile : 0),
    top = 1.8,
    under = new T.OrthographicCamera(-5.65, 5.65, 5.05, -5.05, 0.01, top + 0.2),
    over = new T.OrthographicCamera(-5.65, 5.65, 5.05, -5.05, 0.001, top);
  under.up.set(0, 0, -1);
  over.up.copy(under.up);
  for (let row = 0; row < 32; row++) {
    const b = row % 8,
      storey = row >> 3,
      east = b & 1,
      centre = 12 - 10 * (b >> 1),
      meshes = room(east ? 15.35 : -4, centre, storey),
      x = east ? 20.9 : -9.55,
      y = floors[storey] + top;
    under.position.set(x, y, centre);
    under.lookAt(x, y - 1, centre);
    add(under, meshes, b * tile, down + storey * tile, tile);
    if (both) {
      over.position.set(x, floors[storey] + 0.03, centre);
      over.lookAt(x, floors[storey] + 1.03, centre);
      add(over, meshes, b * tile, base + storey * tile, tile);
    }
  }
  return {
    width: lampColumns * lampTile, height: rows * lampTile,
    views, windows: windowCameras(windows), time: common.time.value,
  };
}
