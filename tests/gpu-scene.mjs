import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { distanceGroups, reflectedDetail, eyeDetail, allDetail } from '../src/visibility.js';
import { packInstances, packGeometry, INSTANCE_FLOATS } from '../src/gpu/scene.js';

function batch() {
  const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 157);
  const m = new T.Matrix4();
  for (let i = 0; i < mesh.count; ++i) {
    const side = (1 + (i % 5)) * 0.013;
    m.makeScale(side, side, side).setPosition((i % 7) - 3, 0.3, ((i * 37) % 48) - 20);
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, new T.Color(i / 160, 0.4, 0.2));
  }
  mesh.computeBoundingSphere();
  mesh.userData.tags = Array.from({ length: mesh.count }, (_, i) => ({ i }));
  distanceGroups(mesh, 'box', 'lit', false, null);
  return mesh;
}
test('indirect distance partitions keep the physical transforms and handle slots intact', async () => {
  // Use a second module instance so both paths see the same camera sequence.
  const other = await import('../src/visibility.js?physical');
  const a = batch(),
    b = a.clone();
  b.userData.tags = Array.from({ length: b.count }, (_, i) => ({ i }));
  other.distanceGroups(b, 'box', 'lit', false, null);
  const original = a.instanceMatrix.array.slice();
  const camera = new T.PerspectiveCamera(66, 16 / 9, 0.01, 460);
  function compare() {
    assert.equal(a.count, b.count);
    assert.equal(a.visible, b.visible);
    const slots = a.userData.slotOrder;
    assert.equal(new Set(slots).size, 157);
    for (let i = 0; i < a.count; i++) {
      assert.equal(a.instanceColor.getX(slots[i]), b.instanceColor.getX(i));
      assert.equal(a.instanceMatrix.getX(slots[i]), b.instanceMatrix.getX(i));
      assert.equal(a.userData.tags[i].i, i);
    }
    assert.deepEqual(a.instanceMatrix.array, original);
  }
  for (let i = 0; i < 18; i++) {
    camera.position.set(Math.sin(i), 1.7, 12 - i);
    reflectedDetail(camera, 720, true, true);
    other.reflectedDetail(camera, 720);
    compare();
    eyeDetail();
    other.eyeDetail();
    compare();
    allDetail();
    other.allDetail();
  }
  reflectedDetail(camera, 720);
  assert.equal(a.userData.slotOrder, undefined);
  allDetail();
});

test('packed vertices decode normalized components and world-space instances', () => {
  const mesh = batch();
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute([0.4, 0.5, 0.6], 3));
  g.setAttribute('normal', new T.Int8BufferAttribute([0, 127, -127], 3, true));
  g.setAttribute('uv', new T.Uint16BufferAttribute([0, 65535], 2, true));
  const { data, indices } = packGeometry(g);
  assert.deepEqual([...data.slice(3)], [0, 1, -1, 0, 1]);
  assert.deepEqual([...indices], [0]);
  mesh.position.set(1, 0, 2);
  mesh.updateMatrixWorld();
  const packed = new Float32Array(INSTANCE_FLOATS * 3);
  packInstances(mesh, packed, 1, 2);
  assert.equal(packed[INSTANCE_FLOATS + 12], -2);
  assert.equal(packed[INSTANCE_FLOATS + 14], -18);
  assert.equal(packed[2 * INSTANCE_FLOATS + 16], mesh.instanceColor.getX(1));
});
