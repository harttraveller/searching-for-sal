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
