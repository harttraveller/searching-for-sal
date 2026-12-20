import { BufferGeometry } from 'three';
import { indexSurface } from '../../src/index-surface.js';
import { poolSurfaceAttributes } from '../../src/pool-surface.js';

// Offline only. Count each placement once for world totals, and charge its
// enclosing builders as well so an assembly can be reviewed as a unit.
export function geometryReview(trialProxies) {
  const builders = new Map(), batches = new Map(), roots = new Map();
  function register(path, batch, count = 1) {
    const unique = new Set(path);
    for (const key of unique) {
      if (!builders.has(key)) builders.set(key, new Map());
      const uses = builders.get(key);
      uses.set(batch, (uses.get(batch) ?? 0) + count);
    }
    batch.owners.add(path.at(-1) ?? '(world)');
    batch.count += count;
  }
  function part(id, batch, path) {
    if (!batches.has(id)) {
      const { kind, room, map, mode, drivers } = batch;
      const section = room ? room.level + (room.x < 0 ? 'W' : 'E') + room.z : 'outside rooms';
      batches.set(id, { kind, section, map, mode, moving: !!drivers, owners: new Set(), count: 0 });
    }
    register(path, batches.get(id));
  }
  function finish(shapes, scene, records) {
    const geometries = new Map(), assets = [], placements = [];
    function inspect(geometry, name, registry = false) {
      if (geometries.has(geometry)) return geometries.get(geometry);
      const id = assets.length;
      geometries.set(geometry, id);
      const mesh = inspectVertices(geometry);
      const proxy = trialProxies?.(geometry);
      const indexed = registry && !geometry.index ? verifyIndex(geometry) : null;
      assets.push({ name, type: geometry.type, ...mesh, proxy, indexed, shared: 0 });
      return id;
    }
    for (const [id, batch] of batches) {
      if (!shapes[batch.kind]) throw Error('Missing geometry for ' + id);
      batch.geometry = inspect(shapes[batch.kind], batch.kind, true);
    }
    // Measure buffer sharing independently of the reindexing experiment.
    // The original objects remain available to the rest of the trace.
    const copies = Object.create(null);
    for (const [key, g] of Object.entries(shapes)) {
      if (!geometries.has(g)) continue;
      const copy = Object.create(g);
      copy.attributes = { ...g.attributes };
      copies[key] = copy;
    }
    poolSurfaceAttributes(copies);
    const counted = new Set();
    for (const [key, copy] of Object.entries(copies)) {
      const g = shapes[key], surface = assets[geometries.get(g)];
      for (const [original, pooled] of [[g.index, copy.index], [g.attributes.uv, copy.attributes.uv]]) {
        if (original !== pooled && !counted.has(original)) {
          counted.add(original);
          surface.shared += original.array.byteLength;
        }
      }
    }
    // Include independent Three meshes as well as the components built by
    // add(). A root can acquire descendants after it was added to the scene.
    const nonTriangles = [];
    for (const root of scene.children) {
      const path = roots.get(root) ?? [];
      root.traverse(m => {
        if (!m.geometry?.attributes.position) return;
        if (!m.isMesh) {
          nonTriangles.push({ path, type: m.type, name: m.name, vertices: m.geometry.attributes.position.count });
          return;
        }
        const name = m.name || m.geometry.type;
        const batch = { kind: name, geometry: inspect(m.geometry, name), section: 'scene graph',
          mode: m.material?.type, owners: new Set(), count: 0 };
        batches.set(m, batch);
        const n = m.isInstancedMesh ? m.count : 1;
        register(path, batch, n);
      });
    }
    for (const [key, batch] of batches) {
      batch.id = placements.length;
      placements.push({ ...batch, key: typeof key === 'string' ? key : undefined, owners: [...batch.owners] });
    }
    const rows = Object.keys(records).sort().map(id => ({
      id, calls: records[id].hits, parent: records[id].prior,
      uses: Array.from(builders.get(id) ?? [], ([batch, count]) => [batch.id, count]),
    }));
    return { rows, placements, assets, nonTriangles };
  }
  return { part, root: (object, path) => roots.set(object, path), finish };
}

// Expand every new index against the original buffers. Check exact input
// words, including signed zero and UVs, in original primitive order.
function verifyIndex(g) {
  const candidate = new BufferGeometry().copy(g);
  if (g.isInstancedBufferGeometry || !indexSurface(candidate)) return null;
  const index = candidate.index.array;
  let saved = -index.byteLength;
  for (const [key, attr] of Object.entries(g.attributes)) {
    const next = candidate.attributes[key];
    saved += attr.array.byteLength - next.array.byteLength;
    const a = new Uint32Array(attr.array.buffer, attr.array.byteOffset, attr.array.length);
    const b = new Uint32Array(next.array.buffer, next.array.byteOffset, next.array.length);
    if (attr.count !== index.length || attr.itemSize !== next.itemSize || attr.normalized !== next.normalized)
      throw Error('Vertex layout changed for ' + key);
    for (let i = 0; i < index.length; i++)
      for (let j = 0; j < attr.itemSize; j++)
        if (a[i * attr.itemSize + j] !== b[index[i] * attr.itemSize + j]) throw Error('Vertex mismatch in ' + key);
  }
  return { saved, vertices: candidate.attributes.position.count };
}

// Welding by position alone breaks seams and hard edges. Compare the raw
// bytes of every vertex input and preserve the order of the index stream.
// This is a cost trial. No source attributes or indices are modified.
export function inspectVertices(g) {
  const position = g.attributes.position;
  const attrs = Object.values(g.attributes);
  const count = position.count;
  const index = g.index?.array;
  const triangles = Math.floor((index?.length ?? count) / 3);
  const result = { triangles, vertices: count };
  if (attrs.some(a => a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute || a.count !== count) ||
      Object.keys(g.morphAttributes).length)
    return { ...result, skipped: 'custom layout' };
  const data = attrs.map(a => ({
    bytes: new Uint8Array(a.array.buffer, a.array.byteOffset, a.array.byteLength),
    stride: a.itemSize * a.array.BYTES_PER_ELEMENT,
  }));
  const stride = data.reduce((sum, a) => sum + a.stride, 0);
  const bytes = stride * count + (index?.byteLength ?? 0);
  const unique = new Map(), remap = new Uint32Array(count);
  const used = new Uint8Array(count);
  if (index) for (const i of index) used[i] = 1;
  else used.fill(1);
  for (let i = 0; i < count; i++) {
    if (!used[i]) continue;
    let key = '';
    for (const a of data) {
      const offset = i * a.stride;
      for (let j = 0; j < a.stride; j++) key += String.fromCharCode(a.bytes[offset + j]);
    }
    if (!unique.has(key)) unique.set(key, unique.size);
    remap[i] = unique.get(key);
  }
  let collapsed = 0;
  for (let j = 0; j < 3 * triangles; j += 3) {
    const a = remap[index ? index[j] : j], b = remap[index ? index[j + 1] : j + 1], c = remap[index ? index[j + 2] : j + 2];
    if (a === b || a === c || b === c) collapsed++;
  }
  const compact = unique.size * stride + (index?.length ?? count) * (unique.size < 65535 ? 2 : 4);
  return { ...result, bytes, distinct: unique.size, saveBytes: Math.max(0, bytes - compact), collapsed };
}
