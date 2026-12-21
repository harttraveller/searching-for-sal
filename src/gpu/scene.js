import { tinyModes } from './tiny.js';
import { finishFlags } from './finishes.js';
// A mesh owns one range of scene slots. The visible lists are indirections
// into those slots, so a change of camera cannot change a wood or depth seed.
import { belowModes } from './below.js';
import { packActorGeometry } from './actors.js';
import { Matrix4 } from 'three';

export const INSTANCE_FLOATS = 20,
  VERTEX_FLOATS = 8,
  DRAW_WORDS = 24;
export const NONE = 0xffffffff;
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

export function packGeometry(g) {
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
  const indices = g.index
    ? Uint32Array.from(g.index.array)
    : Uint32Array.from({ length: position.count }, (_, i) => i);
  return { data, indices };
}

const m = new Matrix4();
export function packInstances(mesh, data, start, count) {
  const { instanceMatrix, instanceColor, matrixWorld, material } = mesh;
  for (let i = 0; i < count; i++) {
    const k = (start + i) * INSTANCE_FLOATS;
    if (instanceMatrix)
      m.fromArray(instanceMatrix.array, i * 16)
        .premultiply(matrixWorld)
        .toArray(data, k);
    else matrixWorld.toArray(data, k);
    data[k + 16] = instanceColor?.getX(i) ?? material.color?.r ?? 1;
    data[k + 17] = instanceColor?.getY(i) ?? material.color?.g ?? 1;
    data[k + 18] = instanceColor?.getZ(i) ?? material.color?.b ?? 1;
    data[k + 19] = material.opacity ?? 1;
  }
}

// Allocate persistent arenas once. New detail levels can be added without
// changing buffer identities in any previously recorded bundle.
export function createScene(device, scene) {
  const usage = GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST;
  let total = 0,
    batchCount = 0;
  scene.traverse((o) => {
    if (!o.isMesh) return;
    total += o.instanceMatrix?.count ?? 1;
    batchCount++;
  });
  const slots = total + 32768,
    limit = batchCount + 2048;
  // The default storage limits already constrain both buffers more
  // tightly, but guard the packed indices on devices with larger arenas.
  if (slots > 2 ** 21 || limit > 2 ** 22) throw Error('WebGPU visible index capacity exceeded');
  function arena(label, size, flags) {
    if (size > device.limits.maxStorageBufferBindingSize) throw Error(label + ' exceeds storage limit');
    return device.createBuffer({ label, size, usage: usage | flags });
  }
  const vertices = arena('Positions, normals, UVs', 64 << 20, GPUBufferUsage.VERTEX);
  const indices = arena('Triangle lists', 32 << 20, GPUBufferUsage.INDEX);
  const instances = arena('World matrices and tints', slots * INSTANCE_FLOATS * 4, 0);
  const data = new Float32Array(slots * INSTANCE_FLOATS);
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
  function upload(start, end) {
    const k = start * INSTANCE_FLOATS,
      n = (end - start) * INSTANCE_FLOATS;
    device.queue.writeBuffer(instances, k * 4, data, k, n);
    bytes += n * 4;
  }
  // Plain meshes have no attribute version. Compare exactly the 80 bytes
  // the shader reads, including in-place edits of the material or matrix.
  // Adjacent changed slots go to the queue together, never across a gap.
  let first = -1,
    end = -1;
  function updateSingle(mesh, row) {
    const slot = row.instanceBase;
    const k = slot * INSTANCE_FLOATS;
    packInstances(mesh, single, 0, 1);
    for (let i = 0; i < INSTANCE_FLOATS; i++) {
      if (words[k + i] === candidate[i]) continue;
      words.set(candidate, k);
      row.world.copy(mesh.matrixWorld);
      if (slot === end) end++;
      else if (slot + 1 === first) first--;
      else {
        if (first >= 0) upload(first, end);
        first = slot;
        end = slot + 1;
      }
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
    const { data, indices: index } = packGeometry(g);
    if (!shape) {
      shape = {
        vertexBase: firstVertex,
        indexBase: firstIndex,
        nVertices: position.count,
        nIndices: index.length,
      };
      firstVertex += position.count;
      firstIndex += index.length;
      if (firstVertex * VERTEX_FLOATS * 4 > vertices.size || firstIndex * 4 > indices.size)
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
    device.queue.writeBuffer(indices, shape.indexBase * 4, index);
    bytes += data.byteLength + index.byteLength;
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
      const k = row.instanceBase * INSTANCE_FLOATS;
      if (!instanceMatrix && row.instanceBase < flushed) {
        updateSingle(mesh, row);
      } else if (
        row.frame === undefined ||
        !instanceMatrix ||
        row.matrix !== instanceMatrix ||
        row.color !== instanceColor ||
        instanceMatrix.version !== row.a ||
        instanceColor?.version !== row.b ||
        !row.world.equals(mesh.matrixWorld) ||
        row.material !== material ||
        !Object.is(data[k + 19], Math.fround(material.opacity ?? 1)) ||
        (!instanceColor &&
          (!Object.is(data[k + 16], Math.fround(material.color?.r ?? 1)) ||
            !Object.is(data[k + 17], Math.fround(material.color?.g ?? 1)) ||
            !Object.is(data[k + 18], Math.fround(material.color?.b ?? 1))))
      ) {
        packInstances(mesh, data, row.instanceBase, row.capacity);
        row.world.copy(mesh.matrixWorld);
        row.matrix = instanceMatrix;
        row.color = instanceColor;
        row.a = instanceMatrix?.version;
        row.b = instanceColor?.version;
        if (row.instanceBase < flushed) upload(row.instanceBase, row.instanceBase + row.capacity);
      }
      if (row.material !== material) {
        row.mode = modeOf(material);
        row.finish = finishFlags(material);
        row.material = material;
      }
      row.frame = frame;
    }
    const g = mesh.geometry;
    let draw = row.shapes.get(g);
    if (!draw) {
      const shape = geometry(g);
      draw = {
        mesh,
        geometry: g,
        instanceBase: row.instanceBase,
        vertexBase: shape.vertexBase,
        capacity: row.capacity,
        windBase: NONE,
        shape,
      };
      row.shapes.set(g, draw);
      draw.animated = !!(
        mesh.material.defines?.LEAF ||
        mesh.material.defines?.SPRIG ||
        mesh.material.defines?.LINEN
      );
      if (draw.animated) additions.push(draw);
    } else if (draw.frame !== frame) geometry(g);
    draw.frame = frame;
    return { row, draw };
  }
  function flush() {
    if (first >= 0) {
      upload(first, end);
      first = end = -1;
    }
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
    if (used > flushed) {
      upload(flushed, used);
      flushed = used;
    }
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
  return { vertices, indices, instances, order, rows, additions, slots, limit, enter, flush, destroy };
}
