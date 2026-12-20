import test from 'node:test';
import assert from 'node:assert/strict';
import { BoxGeometry, InstancedMesh, MeshBasicMaterial, Scene, Points, PlaneGeometry } from 'three';
import { geometryReview, inspectVertices } from './geometry.js';
import { trialProxies } from './proxy.js';
import { summarizeAssets } from './report.mjs';

test('assembly rows share one surface, retain empty pools and count each placement once', () => {
  const review = geometryReview(trialProxies), scene = new Scene();
  const box = new BoxGeometry(1, 1, 1, 2, 2, 2).toNonIndexed();
  const before = box.getAttribute('position').array.slice();
  const wood = { kind: 'box', map: 'wood', room: { x: -1, z: 8, level: 'deck' } };
  const path = ['a#room', 'b#table'];
  review.part('wood', wood, path);
  review.part('wood', wood, path);
  review.part('oak', { ...wood, map: 'oak' }, ['a#room', 'a#room']);
  const empty = new InstancedMesh(box, new MeshBasicMaterial(), 2);
  empty.count = 0;
  review.root(empty, ['c#pool']);
  scene.add(empty);
  const dust = new Points(new PlaneGeometry());
  review.root(dust, ['d#dust']);
  scene.add(dust);
  const result = review.finish({ box }, scene, Object.fromEntries(['a#room', 'b#table', 'c#pool', 'd#dust', 'e#schedule'].map(id =>
    [id, { hits: 1, prior: id === 'b#table' ? 'a#room' : undefined }])));
  assert.equal(result.assets.length, 1);
  assert.ok(result.assets[0].indexed.saved > 0);
  assert.equal(box.index, null);
  assert.deepEqual(box.getAttribute('position').array, before);
  assert.deepEqual(result.placements.map(p => p.count), [2, 1, 0]);
  assert.deepEqual(result.rows[0].uses, [[0, 2], [1, 1]]);
  assert.equal(result.placements[0].section, 'deckW8');
  assert.deepEqual(result.rows[2].uses, [[2, 0]]);
  assert.equal(result.nonTriangles[0].type, 'Points');
  const table = summarizeAssets(result, [['a#room']], { batches: [
    { wood: { eyeTriangles: 14, otherTriangles: 10 } }, { wood: { eyeTriangles: 12, otherTriangles: 0 } },
  ] });
  const [header, ...rows] = table.trimEnd().split('\n').map(s => s.split('\t'));
  assert.equal(rows.length, 5);
  assert.equal(rows[0].length, header.length);
  assert.equal(rows[0][0], 'a#room');
  assert.equal(rows[0][8], String(result.assets[0].indexed.saved));
  assert.deepEqual(rows[1].slice(-3), ['36', 'a:room', 'deckW8']);
  assert.match(rows.find(r => r[0] === 'c#pool')[1], /special geometry/);
  assert.match(rows.find(r => r[0] === 'd#dust')[1], /special geometry/);
  assert.equal(rows.find(r => r[0] === 'e#schedule')[1], 'logic only');
});

test('vertex cost screen keeps hard edges and excludes morph targets', () => {
  const g = new BoxGeometry();
  assert.equal(inspectVertices(g).distinct, 24);
  g.morphAttributes.position = [g.getAttribute('position').clone()];
  assert.equal(inspectVertices(g).skipped, 'custom layout');
});

test('review measures shared UV and index buffers once without replacing the originals', () => {
  const review = geometryReview(trialProxies);
  const a = new PlaneGeometry(1, 1, 9, 9), b = a.clone();
  const uv = b.attributes.uv, index = b.index;
  review.part('a', { kind: 'a' }, ['x#mesh']);
  review.part('b', { kind: 'b' }, ['x#mesh']);
  const result = review.finish({ a, b }, new Scene(), { 'x#mesh': { hits: 2 } });
  assert.equal(result.assets[0].shared, 0);
  assert.equal(result.assets[1].shared, uv.array.byteLength + index.array.byteLength);
  assert.equal(b.attributes.uv, uv);
  assert.equal(b.index, index);
});
