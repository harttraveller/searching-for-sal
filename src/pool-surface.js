import { BufferAttribute, Float32BufferAttribute, Uint16BufferAttribute, Uint32BufferAttribute,
  FloatType, StaticDrawUsage } from 'three';

// Only the registry's finished surfaces qualify. They are uploaded after
// assembly and live together for the life of the world. Three caches GPU
// buffers by attribute identity. Keep element and vertex buffers separate.
export function poolSurfaceAttributes(shapes) {
  const indices = new Map(), uvs = new Map();
  function share(a, table) {
    const index = table === indices;
    if (!a?.isBufferAttribute || a.isInstancedBufferAttribute || a.isInterleavedBufferAttribute ||
        a.isFloat16BufferAttribute || a.usage !== StaticDrawUsage || a.gpuType !== FloatType ||
        a.name || a.version || a.updateRanges.length || a._listeners ||
        a.onUploadCallback !== BufferAttribute.prototype.onUploadCallback) return a;
    const array = a.array, type = array?.constructor;
    if (!a.count || a.itemSize !== (index ? 1 : 2) || array.length !== a.itemSize * a.count) return a;
    if (index ? (type !== Uint16Array && type !== Uint32Array) || a.normalized !== false
              : (type !== Float32Array && type !== Uint16Array) || a.normalized !== (type === Uint16Array)) return a;
    if (a.constructor !== BufferAttribute && a.constructor !== Uint16BufferAttribute &&
        a.constructor !== Uint32BufferAttribute && a.constructor !== Float32BufferAttribute) return a;
    const bytes = new Uint8Array(array.buffer, array.byteOffset, array.byteLength);
    // Sampling selects a short candidate list. Only a full byte comparison
    // can share a buffer, including signed zero and NaN payloads.
    let hash = bytes.length;
    const step = Math.max(1, bytes.length >>> 5);
    for (let i = 0; i < bytes.length; i += step) hash = Math.imul(hash ^ bytes[i], 16777619);
    let list = table.get(hash);
    if (!list) table.set(hash, list = []);
    search: for (const [prior, data] of list) {
      if (prior === a) return a;
      if (prior.constructor !== a.constructor || prior.array.constructor !== type || data.length !== bytes.length) continue;
      for (let i = 0; i < bytes.length; i++) if (data[i] !== bytes[i]) continue search;
      return prior;
    }
    list.push([a, bytes]);
    return a;
  }

  for (const g of Object.values(shapes)) {
    if (!g?.isBufferGeometry || g.isInstancedBufferGeometry || Object.keys(g.morphAttributes).length ||
        Object.values(g.attributes).some(a => !a.isBufferAttribute || a.isInstancedBufferAttribute || a.usage !== StaticDrawUsage)) continue;
    if (g.index) g.setIndex(share(g.index, indices));
    const uv = g.attributes.uv;
    if (uv && uv.count === g.attributes.position?.count) g.setAttribute('uv', share(uv, uvs));
  }
}
