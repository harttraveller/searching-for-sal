import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { distanceGroups, reflectedDetail, eyeDetail, allDetail, slim, streetSeen } from '../src/visibility.js';

test('empty batches hide only for the relevant view and recover even after a skipped pass', () => {
  const eye = new T.PerspectiveCamera(66);
  function batch(z, room, mode) {
    const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 1);
    mesh.setMatrixAt(0, new T.Matrix4().makeTranslation(0, 0, z));
    distanceGroups(mesh, 'box', mode, false, room);
    return mesh;
  }
  const far = batch(-600), middle = batch(-60), off = batch(-60), parent = batch(-600);
  const room = batch(-60, { shown: false }), optional = batch(-600, null, 'ledge');
  parent.add(new T.Object3D());
  off.visible = false;
  reflectedDetail(eye, 720);
  assert.equal(middle.count, 0);
  assert.equal(middle.visible, false);
  assert.equal(parent.visible, true);
  eyeDetail();
  assert.equal(middle.count, 1);
  assert.equal(middle.visible, true);
  assert.equal(off.visible, false);
  assert.equal(room.visible, false);
  assert.equal(far.visible, false);
  allDetail();
  assert.equal(far.count, 1);
  assert.equal(far.visible, true);
  assert.equal(off.visible, false);
  assert.equal(room.visible, false);

  reflectedDetail(eye, 720);
  allDetail();
  assert.equal(middle.visible, true);
  assert.equal(off.visible, false);
  reflectedDetail(eye, 720, false);
  assert.equal(middle.visible, true);
  eyeDetail(false);
  assert.equal(far.visible, true);
  allDetail();

  slim.on = false;
  streetSeen(-1);
  reflectedDetail(eye, 720);
  eyeDetail();
  assert.equal(optional.visible, true);
  assert.equal(optional.count, 1);
  assert.equal(middle.visible, false);
  allDetail();
  slim.on = true;
  streetSeen(0);
});

test('a deep ceiling stays visible through the window even when its centre projects below the sill', () => {
  const eye = new T.PerspectiveCamera(66);
  eye.position.set(0, 1.6, 2);
  const room = { shown: true, x: -4, sill: 7.25 };
  const ceiling = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 1);
  ceiling.setMatrixAt(0, new T.Matrix4().makeScale(8, 0.046, 10).setPosition(-8, 10.256, 2));
  distanceGroups(ceiling, 'box', 'lit', false, room);
  // A ray through y=9.05 at the facade reaches the ceiling near x=-4.64.
  reflectedDetail(eye, 720, true, true);
  eyeDetail();
  assert.equal(ceiling.count, 1);
  assert.equal(ceiling.visible, true);
  allDetail();
});

test('sill culling keeps rotated depth extents aligned through both kinds of partition', () => {
  const eye = new T.PerspectiveCamera(66);
  const room = { shown: true, x: 15.35, sill: 7.25 };
  const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 2);
  // Two pieces on the same plane, both behind the facade. Only the long
  // one reaches forward enough for its near end to be seen.
  for (const [i, length] of [0.1, 8].entries()) {
    mesh.setMatrixAt(i, new T.Matrix4().makeRotationY(Math.PI / 2)
      .scale(new T.Vector3(0.1, 0.046, length)).setPosition(room.x + 5, 10.256, 2));
    mesh.setColorAt(i, new T.Color(i, 0, 0));
  }
  distanceGroups(mesh, 'box', 'lit', false, room);
  for (const indirect of [true, false]) {
    for (const y of [1.6, 9, 1.6]) {
      eye.position.set(room.x - 4, y, 2);
      reflectedDetail(eye, 720, true, indirect);
      eyeDetail();
      assert.equal(mesh.count, y === 9 ? 2 : 1);
      const slot = indirect ? mesh.userData.slotOrder[0] : 0;
      if (mesh.count === 1) assert.equal(mesh.instanceColor.getX(slot), 1);
      allDetail();
    }
  }
});
