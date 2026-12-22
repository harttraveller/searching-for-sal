import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { createScene, packInstances, INSTANCE_FLOATS } from '../src/gpu/scene.js';

// Record writes at their real byte offsets. Unwritten ranges keep their
// previous contents, just like the shared eye, mirror and sun arenas.
function stage(t, scene = new T.Scene()) {
  if (!globalThis.GPUBufferUsage) {
    globalThis.GPUBufferUsage = { STORAGE: 128, COPY_DST: 8, INDEX: 16, VERTEX: 32 };
    t.after(() => delete globalThis.GPUBufferUsage);
  }
  const writes = [];
  const world = createScene(
    {
      limits: { maxStorageBufferBindingSize: 128 << 20 },
      createBuffer: (descriptor) => ({ ...descriptor, destroy() {} }),
      queue: {
        writeBuffer(buffer, offset, source, first = 0, count = source.length - first) {
          const bpe = source.BYTES_PER_ELEMENT;
          const data = new Uint8Array(source.buffer, source.byteOffset + first * bpe, count * bpe);
          if (buffer.data) buffer.data.set(data, offset);
          writes.push({ buffer, offset, bytes: data.length });
        },
      },
    },
    scene,
  );
  t.after(() => world.destroy());
  for (const buffer of [world.instances, world.order]) buffer.data = new Uint8Array(buffer.size);
  const order = new Uint32Array(world.order.data.buffer);
  const geometry = new T.BoxGeometry();
  const mesh = () => new T.Mesh(geometry, new T.MeshBasicMaterial());
  const batch = (count) => new T.InstancedMesh(geometry, new T.MeshBasicMaterial(), count);
  function step(frame, ...meshes) {
    const rows = meshes.map((mesh) => world.enter(mesh, frame).row);
    const bytes = world.flush();
    const events = writes.splice(0);
    assert.equal(
      bytes,
      events.reduce((n, e) => n + e.bytes, 0),
    );
    for (const row of rows) {
      const expected = new Float32Array(row.capacity * INSTANCE_FLOATS);
      packInstances(row.mesh, expected, 0, row.capacity);
      const offset = row.instanceBase * INSTANCE_FLOATS * 4;
      assert.deepEqual(
        world.instances.data.subarray(offset, offset + expected.byteLength),
        new Uint8Array(expected.buffer),
      );
    }
    return events;
  }
  return { mesh, batch, world, step, order };
}

test('negative sun and positive camera stamps share unchanged slots and catch in-place edits', (t) => {
  const { step, mesh } = stage(t);
  const wall = mesh();
  wall.material.color.setRGB(0.1, 0.2, 0.3);
  step(-1, wall);
  assert.deepEqual(step(1, wall, wall), []);
  assert.deepEqual(step(-2, wall), []);
  wall.material.color.r += 1e-10; // same float32
  assert.deepEqual(step(2, wall), []);
  wall.material.color.r = 0.55;
  assert.equal(step(-3, wall).length, 1);
  wall.material.opacity = 0.375;
  assert.equal(step(3, wall).length, 1);
  wall.matrixWorld.elements[12] = -0;
  assert.equal(step(-4, wall).length, 1);
  wall.matrixWorld.makeTranslation(1, 2, 3);
  assert.equal(step(4, wall, wall).length, 1);
  assert.deepEqual(step(5, wall), []);
});

test('adjacent changed rows merge, gaps retain their old transforms, and a new room appends', (t) => {
  const { step, mesh, world } = stage(t);
  const [a, b, c, d, e] = Array.from({ length: 5 }, mesh);
  step(1, a, b, c, d);
  b.matrixWorld.makeTranslation(3, 4, 5);
  c.matrixWorld.makeTranslation(6, 7, 8);
  assert.deepEqual(step(2, d, c, b, a), [{ buffer: world.instances, offset: 64, bytes: 128 }]);
  a.material.opacity = 0.25;
  d.material.color.setRGB(0.1, 0.4, 0.8);
  const writes = step(-1, a, d, e);
  assert.deepEqual(
    writes.filter((w) => w.buffer === world.instances).map((w) => [w.offset, w.bytes]),
    [
      [0, 64],
      [192, 64],
      [256, 64],
    ],
  );
  assert.deepEqual(step(3, a, b, c, d, e), []);
});

test('unchanged packed bytes still allow a new material and dynamic geometry', (t) => {
  const { step, mesh, world } = stage(t);
  const sign = mesh();
  step(-1, sign);
  sign.material = new T.ShaderMaterial({ defines: { SIGN: 1 } });
  assert.deepEqual(step(1, sign), []);
  assert.equal(world.rows[0].mode, 13);
  assert.ok(world.rows[0].finish);
  sign.geometry.attributes.position.setX(0, 0.7);
  sign.geometry.attributes.position.needsUpdate = true;
  const writes = step(-2, sign);
  assert.ok(writes.some((w) => w.buffer === world.vertices));
  assert.ok(!writes.some((w) => w.buffer === world.instances));
});

test('large rows stream through bounded writes with exact colours, transforms and sparse edits', (t) => {
  const count = 35000;
  const trees = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), count);
  const { step, world, mesh } = stage(t, new T.Scene().add(trees));
  const before = mesh(), after = mesh();
  const matrix = new T.Matrix4(), color = new T.Color();
  for (let i = 0; i < count; i++) {
    trees.setMatrixAt(i, matrix.makeTranslation(i, i + 1, i + 2));
    trees.setColorAt(i, color.setRGB(i / count, 1, 0.25));
  }
  const writes = (frame) => step(frame, before, trees, after).filter((w) => w.buffer === world.instances);
  const initial = writes(-1);
  assert.ok(initial.every((w) => w.bytes <= 1 << 20));
  assert.equal(initial.reduce((n, w) => n + w.bytes, 0), (count + 2) * 64);
  // Repeat with a non-identity world matrix to cover both packing paths.
  trees.matrixWorld.makeTranslation(4, 5, 6);
  assert.ok(writes(1).length >= 3);
  trees.matrixWorld.identity();
  writes(2);
  trees.matrixWorldAutoUpdate = false;
  const dirtySlots = [33000, 16383, 16384, 33000];
  for (const i of dirtySlots) trees.setMatrixAt(i, matrix.makeTranslation(-i, 0, 1));
  trees.instanceMatrix.needsUpdate = true;
  trees.userData.dirtySlots = dirtySlots;
  trees.userData.dirtyVersion = trees.instanceMatrix.version;
  after.material.opacity = 0.4;
  assert.deepEqual(writes(3).map((w) => [w.offset / 64, w.bytes]), [
    [16384, 128], [33001, 64], [count + 1, 64],
  ]);
  assert.equal(dirtySlots.length, 0);
  assert.equal(writes(4).length, 0);
});

test('saturated animation lists refresh even unlisted slots on the first visible frame', (t) => {
  const { step, batch, world } = stage(t);
  const rig = batch(5);
  rig.matrixWorldAutoUpdate = false;
  step(1, rig);
  // Once windClocks has queued half a batch it stops recording indices.
  // Further changes made off screen still advance the matrix version.
  rig.userData.dirtySlots = [0, 0, 0];
  rig.setMatrixAt(0, new T.Matrix4().makeTranslation(2, 0, 1));
  rig.setMatrixAt(4, new T.Matrix4().makeTranslation(4, 5, 6));
  rig.instanceMatrix.needsUpdate = true;
  rig.userData.dirtyVersion = rig.instanceMatrix.version;
  const writes = step(200, rig).filter(w => w.buffer === world.instances);
  assert.equal(writes.reduce((n, w) => n + w.bytes, 0), 5 * INSTANCE_FLOATS * 4);
  assert.equal(rig.userData.dirtySlots.length, 0);
  assert.deepEqual(step(201, rig), []);
});

test('partial permutations and mutable instanced colours survive a shadow-only room becoming visible', (t) => {
  const { step, mesh, batch, world, order } = stage(t);
  const wall = mesh(),
    room = batch(3),
    parked = batch(12);
  room.count = 1;
  step(-1, wall, room, parked);
  room.userData.slotVersion = 1;
  room.userData.slotOrder = Uint32Array.of(2, 1, 0);
  assert.deepEqual(step(1, room), [{ buffer: world.order, offset: 4, bytes: 12 }]);
  assert.deepEqual([...order.slice(0, 5)], [0, 2, 1, 0, 0]);
  room.material.color.setRGB(0.125, 0.25, 0.5);
  room.material.opacity = 0.375;
  assert.equal(step(-2, room).length, 1);
  room.setColorAt(2, new T.Color(0.6, 0.5, 0.4));
  room.instanceColor.needsUpdate = true;
  step(2, room);
  room.instanceMatrix = room.instanceMatrix.clone();
  room.setMatrixAt(2, new T.Matrix4().makeTranslation(2, 3, 4));
  assert.equal(step(-3, room).length, 1);
  room.instanceColor = room.instanceColor.clone();
  room.setColorAt(2, new T.Color(0.25, 0.5, 1));
  room.instanceColor.needsUpdate = true;
  assert.equal(step(3, room).length, 1);
  delete room.userData.slotOrder;
  room.userData.slotVersion++;
  room.count = 3;
  step(-4, room);
  assert.deepEqual([...order.slice(0, 5)], [0, 0, 1, 2, 0]);
  assert.deepEqual(step(4, wall, room, parked), []);
});
