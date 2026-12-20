import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { distanceGroups, renderView } from '../src/visibility.js';

test('cameras trim invisible tails independently, preserving slot IDs and source buffers', () => {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(60, 1, 0.01, 400);
  function batch(points, mode = 'lit', moving = false) {
    const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), points.length);
    points.forEach(([x,z], i) => {
      mesh.setMatrixAt(i, new T.Matrix4().makeTranslation(x, 0, z));
      mesh.setColorAt(i, new T.Color(i, 0, 1));
    });
    mesh.computeBoundingSphere();
    scene.add(mesh);
    distanceGroups(mesh, 'box', mode, moving);
    return mesh;
  }
  const points = [[30, -6], [0, -6], [30, -6]];
  const boxes = batch(points), hidden = batch(points), moving = batch(points, 'lit', true);
  const displaced = batch(points, 'linen'), child = batch(points);
  const back = batch([[0, 10], [0, 11]]);
  const edge = batch([[0, -6], [4, -6]]);
  hidden.visible = false;
  child.add(new T.Object3D());
  const matrices = boxes.instanceMatrix.array.slice(), colors = boxes.instanceColor.array.slice();
  function pass(render) {
    camera.updateMatrixWorld();
    renderView({ render }, scene, camera);
  }
  pass(() => {
    assert.equal(boxes.count, 2);
    assert.equal(back.visible, false);
    assert.equal(hidden.visible, false);
    for (const m of [moving, child, displaced]) assert.equal(m.count, 3);
    assert.equal(edge.count, 2);
    assert.deepEqual(boxes.instanceMatrix.array, matrices);
    assert.deepEqual(boxes.instanceColor.array, colors);
  });
  assert.equal(back.visible, true);
  assert.equal(back.count, 2);
  assert.equal(boxes.count, 3);
  assert.equal(hidden.visible, false);
  camera.rotation.y = Math.PI;
  assert.throws(() => pass(() => {
    assert.equal(back.count, 2);
    assert.equal(back.visible, true);
    assert.equal(boxes.visible, false);
    throw Error('interrupted draw');
  }), /interrupted draw/);
  assert.equal(boxes.visible, true);
  assert.equal(boxes.count, 3);
  assert.equal(hidden.visible, false);
});

test('edge tests include alternate geometry and respect cropped projections and layers', () => {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(60, 1, 0.01, 400);
  const shape = new T.BoxGeometry(0.1, 0.1, 0.1);
  shape.userData.coarse = new T.BoxGeometry(2, 0.1, 0.1);
  function batch(geometry, kind) {
    const mesh = new T.InstancedMesh(geometry, new T.MeshBasicMaterial(), 2);
    mesh.setMatrixAt(0, new T.Matrix4().makeTranslation(-2, 0, -6));
    mesh.setMatrixAt(1, new T.Matrix4().makeTranslation(4, 0, -6));
    scene.add(mesh);
    distanceGroups(mesh, kind, 'lit', false);
    return mesh;
  }
  const wide = batch(shape, 'wider');
  wide.geometry = shape.userData.coarse;
  const small = batch(new T.BoxGeometry(0.1, 0.1, 0.1), 'small');
  const other = batch(small.geometry, 'small');
  other.layers.set(1);
  camera.updateMatrixWorld();
  renderView({ render() {
    assert.equal(wide.count, 2);
    assert.equal(small.count, 1);
    assert.equal(other.count, 2);
  } }, scene, camera);
  camera.setViewOffset(800, 800, 400, 0, 400, 800);
  renderView({ render() {
    assert.equal(small.visible, false);
    assert.equal(wide.count, 2);
  } }, scene, camera);
  assert.equal(small.count, 2);
  assert.equal(small.visible, true);
});
