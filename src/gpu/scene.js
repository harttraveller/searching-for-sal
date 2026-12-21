import { tinyModes } from './tiny.js';
import { finishFlags } from './finishes.js';
import { windMode } from './animation.js';
// A mesh owns one range of scene slots. The visible lists are indirections
// into those slots, so a change of camera cannot change a wood or depth seed.
import { belowModes } from './below.js';
import { packActorGeometry } from './actors.js';
import { Matrix4 } from 'three';

export const INSTANCE_FLOATS = 16,
  VERTEX_FLOATS = 8,
  DRAW_WORDS = 24;
export const NONE = 0xffffffff;
// Stop a single group from serially scanning a whole city block.
export const VISIBILITY_RANGE = 2048;
export const modes = {
  ...belowModes,
  ...tinyModes,
  GROUND: 1,
  TAR: 1,
  VITRINE: 25,
  FRONTAGE: 2,
  SILVERED: 3,
  GLOW: 4,
  CITY: 5,
  LEDGE: 52,
  TENEMENT: 53,
  CURTAINWALL: 54,
  CROWN: 55,
  FARLAND: 56,
  GEESE: 59,
  TUMBLER: 60,
  AIRLINER: 61,
  CONTRAIL: 62,
  GLASS: 38,
  GLAZE: 39,
  WIRED: 40,
  BOTTLEGLASS: 6,
  AUTO: 35,
  MIRROR: 36,
  ENAMEL: 37,
  TAPWATER: 41,
  SIDEWALL: 42,
  VINYL: 43,
  FIRE: 44,
  PROJECTED: 45,
  CINEMA: 46,
  WARMPOOL: 47,
  LIGHTGAP: 48,
  SCAR: 49,
  ENGINEOIL: 50,
  GEAROIL: 51,
  EDITION: 7,
  LEAF: 9,
  SPRIG: 10,
  PETAL: 11,
  LINEN: 12,
  SIGN: 13,
  LABEL: 13,
  METAL: 14,
};
export function modeOf(material) {
  if (material.userData?.compartment) return 58;
  if (material.isMeshBasicMaterial) return 57;
  if (material.uniforms?.portrait) return 8;
  const defines = material.defines ?? {};
  for (const flag in modes) if (defines[flag]) return modes[flag];
  return 0;
}

export function packGeometry(g, index16 = false) {
  const { position, normal, uv } = g.attributes;
  const data = new Float32Array(position.count * VERTEX_FLOATS);
  for (let i = 0, k = 0; i < position.count; i++, k += VERTEX_FLOATS) {
    data[k] = position.getX(i);
    data[k + 1] = position.getY(i);
    data[k + 2] = position.getZ(i);
    data[k + 3] = normal?.getX(i) ?? 0;
    data[k + 4] = normal?.getY(i) ?? 1;
    data[k + 5] = normal?.getZ(i) ?? 0;
    data[k + 6] = uv?.getX(i) ?? 0;
    data[k + 7] = uv?.getY(i) ?? 0;
  }
  packActorGeometry(g, data);
  const Index = index16 ? Uint16Array : Uint32Array;
  const indices = g.index
    ? Index.from(g.index.array)
    : Index.from({ length: position.count }, (_, i) => i);
  return { data, indices };
}

const m = new Matrix4();
function isIdentity(e) {
  return (
    e[0] === 1 && e[5] === 1 && e[10] === 1 && e[15] === 1 &&
    e[1] === 0 && e[2] === 0 && e[3] === 0 && e[4] === 0 &&
    e[6] === 0 && e[7] === 0 && e[8] === 0 && e[9] === 0 &&
    e[11] === 0 && e[12] === 0 && e[13] === 0 && e[14] === 0
  );
}
export function packInstances(mesh, data, start, count, source = 0) {
  const { instanceMatrix, instanceColor, matrixWorld, material } = mesh;
  const opacity = material.opacity ?? 1;
  const colArr = instanceColor?.array;
  const mr = material.color?.r ?? 1,
    mg = material.color?.g ?? 1,
    mb = material.color?.b ?? 1;
  if (instanceMatrix && isIdentity(matrixWorld.elements)) {
    const arr = instanceMatrix.array;
    for (let i = 0; i < count; i++) {
      const k = (start + i) * INSTANCE_FLOATS;
      const o = (source + i) * 16;
      data[k] = arr[o];
      data[k + 1] = arr[o + 4];
      data[k + 2] = arr[o + 8];
      data[k + 3] = arr[o + 12];
      data[k + 4] = arr[o + 1];
      data[k + 5] = arr[o + 5];
      data[k + 6] = arr[o + 9];
      data[k + 7] = arr[o + 13];
      data[k + 8] = arr[o + 2];
      data[k + 9] = arr[o + 6];
      data[k + 10] = arr[o + 10];
      data[k + 11] = arr[o + 14];
      if (colArr) {
        const c = (source + i) * 3;
        data[k + 12] = colArr[c];
        data[k + 13] = colArr[c + 1];
        data[k + 14] = colArr[c + 2];
      } else {
        data[k + 12] = mr;
        data[k + 13] = mg;
        data[k + 14] = mb;
      }
      data[k + 15] = opacity;
    }
    return;
  }
  for (let i = 0; i < count; i++) {
    const k = (start + i) * INSTANCE_FLOATS;
    const e = instanceMatrix
      ? m.fromArray(instanceMatrix.array, (source + i) * 16).premultiply(matrixWorld).elements
      : matrixWorld.elements;
    data[k] = e[0];
    data[k + 1] = e[4];
    data[k + 2] = e[8];
    data[k + 3] = e[12];
    data[k + 4] = e[1];
    data[k + 5] = e[5];
    data[k + 6] = e[9];
    data[k + 7] = e[13];
    data[k + 8] = e[2];
    data[k + 9] = e[6];
    data[k + 10] = e[10];
    data[k + 11] = e[14];
    if (colArr) {
      const c = (source + i) * 3;
      data[k + 12] = colArr[c];
      data[k + 13] = colArr[c + 1];
      data[k + 14] = colArr[c + 2];
    } else {
      data[k + 12] = mr;
      data[k + 13] = mg;
      data[k + 14] = mb;
    }
    data[k + 15] = opacity;
  }
}

// Allocate persistent arenas once, sized from actual scene geometry plus headroom.
// New detail levels can be added without changing buffer identities in cached bundles.
export function createScene(device, scene) {
  const usage = GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST;
  let total = 0,
    batchCount = 0,
    uniqueVerts = 0,
    uniqueIndices = 0,
    alternateIndices = 0,
    maxShapeVerts = 0;
  const seenGeom = new Set();
  function countGeom(g) {
    if (!g || seenGeom.has(g)) return;
    seenGeom.add(g);
    const verts = g.attributes?.position?.count ?? 0;
    if (verts > maxShapeVerts) maxShapeVerts = verts;
    uniqueVerts += verts;
    uniqueIndices += g.index?.count ?? verts;
    const distant = g.userData?.distantIndices;
    if (distant) alternateIndices += (distant.length + 1) & ~1;
    if (g.userData?.coarse) countGeom(g.userData.coarse);
  }
  scene.traverse((o) => {
    if (!o.isMesh) return;
    total += o.instanceMatrix?.count ?? 1;
    batchCount += Math.max(1, Math.ceil((o.instanceMatrix?.count ?? 1) / VISIBILITY_RANGE));
    if (o.geometry?.userData?.coarse && o.geometry.userData.distantIndices && o.instanceMatrix) batchCount++;
    countGeom(o.geometry);
  });
  const index16 = maxShapeVerts <= 65535;
  const indexFormat = index16 ? 'uint16' : 'uint32';
  const indexStride = index16 ? 2 : 4;
  const slots = total + 8192,
    limit = batchCount + 512;
  // The default storage limits already constrain both buffers more
  // tightly, but guard the packed indices on devices with larger arenas.
  if (slots > 2 ** 21 || limit > 2 ** 22) throw Error('WebGPU visible index capacity exceeded');
  function arena(label, size, flags) {
    if (size > device.limits.maxStorageBufferBindingSize) throw Error(label + ' exceeds storage limit');
    return device.createBuffer({ label, size, usage: usage | flags });
  }
  const alignMB = (bytes, minMB, maxMB) =>
    Math.min(maxMB << 20, Math.max(minMB << 20, Math.ceil(bytes / (1 << 20)) << 20));
  const vertexBytes = alignMB((uniqueVerts * 1.15 + 65536) * VERTEX_FLOATS * 4, 4, 64);
  const indexBytes = alignMB((uniqueIndices * 1.15 + 196608) * indexStride, 2, index16 ? 16 : 32)
    + alternateIndices * indexStride;
  const vertices = arena('Positions, normals, UVs', vertexBytes, GPUBufferUsage.VERTEX);
  const indices = arena('Triangle lists', indexBytes, GPUBufferUsage.INDEX);
  const instances = arena('World matrices and tints', slots * INSTANCE_FLOATS * 4, 0);
  // Instanced meshes already retain the source attributes. Stream contiguous
  // rows through at most 1 MiB instead of mirroring every GPU slot on the CPU.
  // writeBuffer snapshots its source, so the next range can reuse this array.
  const chunk = Math.min(slots, (1 << 20) / (INSTANCE_FLOATS * 4));
  const data = new Float32Array(chunk * INSTANCE_FLOATS);
  const lastSingle = new Uint32Array(limit * INSTANCE_FLOATS);
  const single = new Float32Array(INSTANCE_FLOATS);
  const words = new Uint32Array(data.buffer),
    candidate = new Uint32Array(single.buffer);
  const order = arena('Logical to resident slots', slots * 4, 0);
  const permutation = new Uint32Array(slots);
  let orderStart = slots,
    orderEnd = 0;
  const shapes = new WeakMap(),
    byMesh = new WeakMap(),
    rows = [],
    additions = [];
  let firstVertex = 0,
    firstIndex = 0,
    used = 0,
    flushed = 0;
  let bytes = 0;
  let base = 0,
    head = 0,
    staged = 0;
  function upload() {
    if (!staged) return;
    const n = staged * INSTANCE_FLOATS;
    device.queue.writeBuffer(instances, base * INSTANCE_FLOATS * 4, data, head * INSTANCE_FLOATS, n);
    bytes += n * 4;
    staged = 0;
  }
  function stage(mesh, row, start, end) {
    while (start < end) {
      const slot = row.instanceBase + start;
      // Camera traversal can visit adjacent changed meshes in reverse order.
      if (!mesh.instanceMatrix && staged && head && slot === base - 1) {
        words.set(candidate, --head * INSTANCE_FLOATS);
        base--;
        staged++;
        return;
      }
      if (head + staged === chunk || base + staged !== slot || slot === flushed) upload();
      if (!staged) {
        base = slot;
        head = slot < flushed && !mesh.instanceMatrix ? chunk >> 1 : 0;
      }
      const dest = head + staged;
      const count = Math.min(end - start, chunk - dest);
      if (mesh.instanceMatrix) packInstances(mesh, data, dest, count, start);
      else words.set(candidate, dest * INSTANCE_FLOATS);
      staged += count;
      start += count;
    }
  }
  // Plain meshes have no attribute version. Compare exactly the 64 bytes
  // the shader reads, including in-place edits of the material or matrix.
  // Use the dense mesh id, independent of preceding instance counts.
  function updateSingle(mesh, row) {
    const k = row.id * INSTANCE_FLOATS;
    packInstances(mesh, single, 0, 1);
    for (let i = 0; i < INSTANCE_FLOATS; i++) {
      if (row.frame !== undefined && lastSingle[k + i] === candidate[i]) continue;
      lastSingle.set(candidate, k);
      row.world.copy(mesh.matrixWorld);
      stage(mesh, row, 0, 1);
      break;
    }
  }
  function geometry(g) {
    let shape = shapes.get(g);
    const { position, normal, uv } = g.attributes;
    if (
      shape &&
      shape.pos === position.version &&
      shape.n === normal?.version &&
      shape.u === uv?.version &&
      shape.ix === g.index?.version
    )
      return shape;
    if (index16 && position.count > 65535) throw Error('Geometry exceeds uint16 index capacity');
    const { data, indices: index } = packGeometry(g, index16);
    const distant = g.userData?.distantIndices;
    if (!shape) {
      shape = {
        vertexBase: firstVertex,
        indexBase: firstIndex,
        nVertices: position.count,
        nIndices: index.length,
      };
      firstVertex += position.count;
      // Pad uint16 index slices to even counts so writeBuffer offset & size stay 4-byte aligned.
      firstIndex += index16 ? (index.length + 1) & ~1 : index.length;
      if (distant) {
        shape.distantBase = firstIndex;
        shape.distantCount = distant.length;
        firstIndex += index16 ? (distant.length + 1) & ~1 : distant.length;
      }
      if (firstVertex * VERTEX_FLOATS * 4 > vertices.size || firstIndex * indexStride > indices.size)
        throw Error('WebGPU geometry capacity exceeded');
      shapes.set(g, shape);
    } else if (shape.nVertices !== position.count || shape.nIndices !== index.length) {
      throw Error('Resized dynamic geometry');
    }
    shape.pos = position.version;
    shape.n = normal?.version;
    shape.u = uv?.version;
    shape.ix = g.index?.version;
    g.computeBoundingBox();
    const { min, max } = g.boundingBox;
    shape.bounds = [
      ...min.clone().add(max).multiplyScalar(0.5).toArray(),
      0,
      ...max.clone().sub(min).multiplyScalar(0.5).toArray(),
      0,
    ];
    device.queue.writeBuffer(vertices, shape.vertexBase * 32, data);
    let uploadIndex = index;
    if (distant || (index16 && (index.length & 1))) {
      // Upload both index ranges together. They use the same vertex base,
      // normals, paint, conservative bounds and indirect draw command.
      const offset = distant ? shape.distantBase - shape.indexBase : index.length;
      const length = offset + (distant ? distant.length : 0);
      uploadIndex = new index.constructor(index16 ? (length + 1) & ~1 : length);
      uploadIndex.set(index);
      if (distant) uploadIndex.set(distant, offset);
    }
    device.queue.writeBuffer(indices, shape.indexBase * indexStride, uploadIndex);
    bytes += data.byteLength + uploadIndex.byteLength;
    return shape;
  }
  function enter(mesh, frame) {
    let row = byMesh.get(mesh);
    if (!row) {
      const capacity = mesh.instanceMatrix?.count ?? 1,
        material = mesh.material;
      if (used + capacity > slots || rows.length >= limit) throw Error('WebGPU scene capacity exceeded');
      row = {
        mesh,
        capacity,
        id: rows.length,
        instanceBase: used,
        world: new Matrix4(),
        shapes: new Map(),
        mode: modeOf(material),
        finish: finishFlags(material),
        material,
        transparent: material.transparent,
        bound: null,
      };
      used += capacity;
      rows.push(row);
      byMesh.set(mesh, row);
    }
    if (row.frame !== frame) {
      // The sun visits hidden rooms with negative frame stamps. Any change
      // of stamp starts a new snapshot, including a return to the eye.
      const version = mesh.userData.slotVersion ?? 0;
      if (row.slotVersion !== version) {
        const slots = mesh.userData.slotOrder;
        if (slots) permutation.set(slots, row.instanceBase);
        else for (let i = 0; i < row.capacity; i++) permutation[row.instanceBase + i] = i;
        if (row.instanceBase < flushed) {
          orderStart = Math.min(orderStart, row.instanceBase);
          orderEnd = Math.max(orderEnd, row.instanceBase + row.capacity);
        }
        row.slotVersion = version;
      }
      const { instanceMatrix, instanceColor, material } = mesh;
      if (!instanceMatrix) {
        updateSingle(mesh, row);
      } else {
        const staticWorld = row.frame !== undefined && mesh.matrixWorldAutoUpdate === false;
        const opacity = material.opacity ?? 1;
        const cr = instanceColor ? 0 : (material.color?.r ?? 1),
          cg = instanceColor ? 0 : (material.color?.g ?? 1),
          cb = instanceColor ? 0 : (material.color?.b ?? 1);
        const dirtySlots = mesh.userData.dirtySlots;
        const onlyMatrixChanged =
          row.frame !== undefined &&
          instanceMatrix &&
          row.matrix === instanceMatrix &&
          row.color === instanceColor &&
          instanceMatrix.version !== row.a &&
          instanceColor?.version === row.b &&
          staticWorld &&
          row.material === material &&
          row.opacity === opacity &&
          (instanceColor || (row.cr === cr && row.cg === cg && row.cb === cb));
        if (
          onlyMatrixChanged &&
          dirtySlots?.length &&
          dirtySlots.length < row.capacity * 0.5 &&
          mesh.userData.dirtyVersion === instanceMatrix.version &&
          isIdentity(mesh.matrixWorld.elements)
        ) {
          if (dirtySlots.length > 1) dirtySlots.sort((a, b) => a - b);
          let runStart = -1,
            runEnd = -1;
          for (let s = 0; s < dirtySlots.length; s++) {
            const idx = dirtySlots[s];
            if (idx < 0 || idx < runEnd || idx >= row.capacity) continue;
            if (idx !== runEnd) {
              if (runStart >= 0) stage(mesh, row, runStart, runEnd);
              runStart = idx;
            }
            runEnd = idx + 1;
          }
          if (runStart >= 0) stage(mesh, row, runStart, runEnd);
          dirtySlots.length = 0;
          row.a = instanceMatrix.version;
        } else if (
          row.frame === undefined ||
          row.matrix !== instanceMatrix ||
          row.color !== instanceColor ||
          instanceMatrix.version !== row.a ||
          instanceColor?.version !== row.b ||
          (!staticWorld && !row.world.equals(mesh.matrixWorld)) ||
          row.material !== material ||
          row.opacity !== opacity ||
          (!instanceColor && (row.cr !== cr || row.cg !== cg || row.cb !== cb))
        ) {
          stage(mesh, row, 0, row.capacity);
          if (dirtySlots) dirtySlots.length = 0;
          row.world.copy(mesh.matrixWorld);
          row.matrix = instanceMatrix;
          row.color = instanceColor;
          row.a = instanceMatrix?.version;
          row.b = instanceColor?.version;
          row.opacity = opacity;
          row.cr = cr;
          row.cg = cg;
          row.cb = cb;
        }
      }
      if (row.material !== material) {
        row.mode = modeOf(material);
        row.finish = finishFlags(material);
        row.material = material;
      }
      row.frame = frame;
    }
    const g = mesh.geometry;
    let draw = row.lastGeom === g ? row.lastDraw : row.shapes.get(g);
    if (!draw) {
      const shape = geometry(g);
      const windBase = windMode(mesh.material);
      draw = {
        mesh,
        geometry: g,
        instanceBase: row.instanceBase,
        vertexBase: shape.vertexBase,
        capacity: row.capacity,
        windBase,
        shape,
      };
      row.shapes.set(g, draw);
      draw.animated = windBase !== NONE;
      if (draw.animated) additions.push(draw);
    } else if (draw.frame !== frame) {
      const s = draw.shape;
      const { position, normal, uv } = g.attributes;
      if (s.pos !== position.version || s.n !== normal?.version || s.u !== uv?.version || s.ix !== g.index?.version)
        geometry(g);
    }
    row.lastGeom = g;
    row.lastDraw = draw;
    draw.frame = frame;
    return { row, draw };
  }
  function flush() {
    upload();
    if (used > flushed) {
      orderStart = Math.min(orderStart, flushed);
      orderEnd = used;
    }
    if (orderEnd > orderStart) {
      device.queue.writeBuffer(order, orderStart * 4, permutation, orderStart, orderEnd - orderStart);
      bytes += (orderEnd - orderStart) * 4;
      orderStart = slots;
      orderEnd = 0;
    }
    flushed = used;
    const uploaded = bytes;
    bytes = 0;
    return uploaded;
  }
  function destroy() {
    vertices.destroy();
    indices.destroy();
    instances.destroy();
    order.destroy();
  }
  return { vertices, indices, indexFormat, instances, order, rows, additions, slots, limit, enter, flush, destroy };
}
