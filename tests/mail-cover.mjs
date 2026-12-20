import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { distanceGroups, renderView, roofSpan, tubeRoofs } from '../src/visibility.js';

const camera = new T.PerspectiveCamera(66, 16 / 9, 0.00032, 460);
const scene = new T.Scene();
const x = -11.547, y = -0.155;
const roof = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 23);
roof.boundingSphere = new T.Sphere(new T.Vector3(x, y, 0), 1.2);
scene.add(roof);
tubeRoofs.push({ x, y, lo: -1, hi: 1, panels: Array.from({ length: 23 }, (_, i) => ({ mesh: roof, i })) });

test('tube occlusion requires a complete visible arch, clearance and a central eye', () => {
  const span = () => roofSpan(camera, 720);
  camera.position.set(x, y + 0.0074, 0);
  assert.equal(span(), 0.2);
  assert.equal(roofSpan(camera, 360), 0);
  camera.near = 0.02;
  assert.equal(span(), 0);
  camera.near = 0.00032;
  roof.count--;
  assert.equal(span(), 0);
  roof.count++;
  roof.visible = false;
  assert.equal(span(), 0);
  roof.visible = true;
  roof.material.transparent = true;
  assert.equal(span(), 0);
  roof.material.transparent = false;
  roof.layers.set(1);
  assert.equal(span(), 0);
  roof.layers.set(0);
  camera.position.z = 0.9;
  assert.ok(Math.abs(span() - 0.08) < 1e-6);
  camera.position.z = -0.99;
  assert.equal(span(), 0);
  camera.position.z = 0;
  camera.position.x += 0.003;
  assert.equal(span(), 0);
  camera.position.set(x, y + 0.009, 0);
  assert.equal(span(), 0);
});

test('a straight roof hides only opaque pieces proven above it and before either opening', () => {
  camera.position.set(x, y + 0.0074, 0);
  camera.updateMatrixWorld();
  function batch(dy, dz, params, level) {
    const mesh = new T.InstancedMesh(new T.BoxGeometry(0.01, 0.01, 0.01), new T.MeshBasicMaterial(params), 1);
    mesh.setMatrixAt(0, new T.Matrix4().makeTranslation(x, camera.position.y + dy, dz));
    scene.add(mesh);
    distanceGroups(mesh, 'box', 'lit', false, { level });
    return mesh;
  }
  const blocked = batch(1, -2);
  const visible = [
    batch(0.3, -5), batch(-1, -2), batch(0.03, -0.1),
    batch(1, -2, { transparent: true }), batch(1, -2, { depthWrite: false }),
    batch(1, -2, { depthFunc: T.AlwaysDepth }), batch(1, -2, {}, 'post'),
  ];
  renderView({ render() {
    assert.equal(blocked.visible, false);
    for (const m of visible) assert.equal(m.visible, true);
  } }, scene, camera, roofSpan(camera, 720));
  assert.equal(blocked.visible, true);
  renderView({ render() { assert.equal(blocked.visible, true); } }, scene, camera);
});
