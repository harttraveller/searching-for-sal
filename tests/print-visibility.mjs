import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { hiddenPrint, registerPanel, registerPrint } from '../src/print-visibility.js';

function fixture(axis = 'z', sign = 1, thickness = 0.15) {
  const room = {};
  const camera = new T.PerspectiveCamera(66, 16 / 9, 0.01, 100);
  const center = new T.Vector3(0, 5, 0);
  camera.position.copy(center);
  camera.position[axis] += 4 * sign;
  camera.lookAt(center);
  camera.updateMatrixWorld();
  const volume = new T.Frustum().setFromProjectionMatrix(
    new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  );
  const paper = new T.InstancedMesh(new T.PlaneGeometry(), new T.ShaderMaterial(), 1);
  paper.material.uniforms.diffuseTex = { value: { userData: { ensure() {} } } };
  paper.geometry.computeBoundingBox();
  const target = center.clone();
  target[axis] -= 2 * sign;
  registerPrint(paper, room, new T.Matrix4().makeRotationY(0.4).setPosition(target), 'label');
  const wall = new T.InstancedMesh(new T.BoxGeometry(), new T.ShaderMaterial({ defines: { LIT: true, TIMBER: true } }), 2);
  const scale = new T.Vector3(3, 3, 3);
  scale[axis] = thickness;
  const matrix = new T.Matrix4().makeScale(...scale).setPosition(center);
  wall.setMatrixAt(0, matrix);
  wall.setMatrixAt(1, new T.Matrix4().makeTranslation(0, 5, -8));
  wall.geometry.computeBoundingBox();
  wall.computeBoundingSphere();
  registerPanel(wall, room, 0, matrix);
  const { bounds } = paper.userData.printBounds;
  return { paper, wall, bounds, camera, hidden: () => hiddenPrint(paper, camera, volume) };
}

test('the whole print must project inside a solid panel in front of it, from either side', () => {
  for (const axis of ['x', 'y', 'z']) {
    for (const sign of [-1, 1]) {
      const { bounds, hidden, camera } = fixture(axis, sign);
      assert.equal(hidden(), true);
      const edge = axis === 'x' ? 'z' : 'x';
      bounds.max[edge] += 3;
      assert.equal(hidden(), false);
      bounds.max[edge] -= 3;
      camera.position[axis] -= 5 * sign;
      assert.equal(hidden(), false);
    }
  }
});

test('a hidden, resized, masked, clipped or reordered wall cannot falsely block a print', () => {
  const { paper, wall, camera, hidden } = fixture();
  paper.matrixWorld.makeTranslation(0, 10, 0);
  assert.equal(hidden(), false);
  paper.matrixWorld.identity();
  wall.matrixWorld.makeTranslation(10, 0, 0);
  assert.equal(hidden(), false);
  wall.matrixWorld.identity();
  wall.material.colorWrite = false;
  assert.equal(hidden(), false);
  wall.material.colorWrite = true;
  wall.visible = false;
  assert.equal(hidden(), false);
  wall.visible = true;
  wall.material.transparent = true;
  assert.equal(hidden(), false);
  wall.material.transparent = false;
  wall.layers.set(1);
  assert.equal(hidden(), false);
  wall.layers.set(0);
  camera.near = 0.5;
  assert.equal(hidden(), false);
  camera.near = 0.01;
  wall.count = 1;
  wall.userData.slotOrder = new Uint32Array([1, 0]);
  assert.equal(hidden(), false);
  wall.userData.slotOrder.reverse();
  assert.equal(hidden(), true);
  wall.instanceMatrix.needsUpdate = true;
  assert.equal(hidden(), false);
});

test('a near plane intersecting a solid box leaves prints eligible for drawing', () => {
  const { camera, hidden } = fixture('z', 1, 2);
  camera.position.z = 1.005;
  assert.equal(hidden(), false);
  camera.position.z = 1.3;
  assert.equal(hidden(), true);
});
