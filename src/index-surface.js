import { BufferAttribute, StaticDrawUsage } from 'three';

// Extrusions and rounded parts arrive as a list of independent triangles.
// Only weld complete, byte-identical vertices. In particular, coincident
// positions can differ in their hard-edge normals, UV seams or signed zeros.
// Call after construction on immutable surfaces, before the first upload.
export function indexSurface(g) {
  if (!g?.isBufferGeometry || g.index || g.isInstancedBufferGeometry || Object.keys(g.morphAttributes).length) return false;
  const count = g.attributes.position?.count;
  if (!count || count < 48 || count >= 65535 || count % 3) return false;
  const attrs = Object.entries(g.attributes), data = [];
  let bytes = 0;
  for (const [, attr] of attrs) {
    if (!attr.isBufferAttribute || attr.isInstancedBufferAttribute || attr.usage !== StaticDrawUsage ||
        !(attr.array instanceof Float32Array) || attr.count !== count) return false;
    data.push({ width: attr.itemSize, words: new Uint32Array(attr.array.buffer, attr.array.byteOffset, attr.array.length) });
    bytes += attr.itemSize * 4;
  }

  const mask = (1 << Math.ceil(Math.log2(count * 2))) - 1;
  const table = new Uint16Array(mask + 1), source = new Uint16Array(count), indices = new Uint16Array(count);
  let size = 0;
  for (let i = 0; i < count; i++) {
    let hash = 2166136261;
    for (const { width, words } of data) {
      for (let k = 0; k < width; k++) hash = Math.imul(hash ^ words[i * width + k], 16777619);
    }
    let slot = (hash ^ (hash >>> 16)) & mask;
    search: while (table[slot]) {
      const prior = source[table[slot] - 1];
      for (const { width, words } of data) {
        for (let k = 0; k < width; k++) {
          if (words[prior * width + k] !== words[i * width + k]) {
            slot = (slot + 1) & mask;
            continue search;
          }
        }
      }
      break;
    }
    if (!table[slot]) {
      source[size] = i;
      table[slot] = ++size;
    }
    indices[i] = table[slot] - 1;
  }
  if (size * bytes + indices.byteLength >= count * bytes) return false;
  for (const [key, attr] of attrs) {
    const width = attr.itemSize;
    const buffer = new Float32Array(size * width);
    const dst = new Uint32Array(buffer.buffer);
    const src = new Uint32Array(attr.array.buffer, attr.array.byteOffset, attr.array.length);
    for (let i = 0; i < size; i++)
      for (let k = 0; k < width; k++) dst[i * width + k] = src[source[i] * width + k];
    g.setAttribute(key, new BufferAttribute(buffer, width, attr.normalized));
  }
  g.setIndex(new BufferAttribute(indices, 1));
  return true;
}
