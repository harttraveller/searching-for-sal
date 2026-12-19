import { prepare, buildModel } from './recipe.js';
import {
  scene,
  textures,
  shapes,
  preload,
  studioClocks,
  batches,
  reset,
  assemble,
  windClocks,
  eye,
} from '../../src/render.js';
import { studioActions } from '../../src/touch.js';
import { everyMover } from '../../src/works.js';
import { inkwell } from '../../src/handwriting.js';
import * as T from 'three';

await inkwell();
await preload();
const maps = new Set(Object.keys(textures)),
  kinds = new Set(Object.keys(shapes));
const results = {},
  cached = new Map();
// These atlases are guarded by module-level booleans. Build them before
// another job can trigger the guard and then discard the texture on reset.
const sheets = ['yards/yard-ground#sheets', 'streetworks/papers#papers', 'lease#papers'];
const cacheSetup = (name, args) => {
  if (name === 'street-gardens#flowers') return prepare(name, args);

  if (!cached.has(name)) {
    const before = new Set(Object.keys(textures)),
      geo = new Set(Object.keys(shapes));
    prepare(name, args);
    const entries = (obj, old) => Object.fromEntries(Object.entries(obj).filter(([k]) => !old.has(k)));
    cached.set(name, [entries(textures, before), entries(shapes, geo)]);
  } else {
    Object.assign(textures, cached.get(name)[0]);
    Object.assign(shapes, cached.get(name)[1]);
  }
};
for (const name of sheets) if (window.jobs.some((j) => j[3].includes(name))) cacheSetup(name, []);
for (const [id, seed, args, init = []] of window.jobs) {
  reset();
  studioActions.length = everyMover().length = 0;
  for (const k in textures) if (!maps.has(k)) delete textures[k];
  for (const k in shapes) if (!kinds.has(k)) delete shapes[k];
  const result = (results[id] = {});
  try {
    for (const name of init) cacheSetup(name, args);
    buildModel(id, seed, args);
    const missing = new Set();
    for (const batch of batches.values()) {
      if (!shapes[batch.kind]) missing.add('@' + batch.kind);
      if (!textures[batch.map]) missing.add(batch.map);
    }
    if (missing.size) result.missing = [...missing];
    if ([...missing].some((x) => x?.startsWith('@'))) continue;
    result.moves = studioClocks.length;
    result.actions = studioActions.length + everyMover().length;
    assemble();
    if (studioClocks.length) eye.position.copy(studioClocks[0].origin).add(new T.Vector3(0, 2, 4));
    windClocks(0);
    windClocks(0.7);
    const bounds = new T.Box3();
    scene.updateMatrixWorld(true);
    scene.traverseVisible((mesh) => {
      if (!mesh.isMesh || !mesh.material.visible || mesh.geometry.isInstancedBufferGeometry) return;
      const g = mesh.isInstancedMesh ? mesh : mesh.geometry;
      g.computeBoundingBox();
      if (!g.boundingBox.isEmpty()) bounds.union(g.boundingBox.clone().applyMatrix4(mesh.matrixWorld));
    });
    const size = bounds.getSize(new T.Vector3()).length();
    if (!size || !Number.isFinite(size)) result.error = 'No bounds';
    else result.size = +size.toFixed(4);
  } catch (e) {
    result.error = e.message.slice(0, 120);
    result.where = e.stack?.split('\n')[1]?.slice(0, 120);
  }
}
window.results = results;
