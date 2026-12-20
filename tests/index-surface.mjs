import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { indexSurface } from '../src/index-surface.js';

const words = (a) => new Uint32Array(a.array.buffer, a.array.byteOffset, a.array.length);
const bytes = (g) =>
  (g.index?.array.byteLength ?? 0) + Object.values(g.attributes).reduce((n, a) => n + a.array.byteLength, 0);

// Expand the actual index stream. Comparing coordinates alone would miss
// a changed triangle order, hard edge, UV seam or signed zero.
function checkIndex(g) {
  const size = bytes(g), groups = structuredClone(g.groups), range = { ...g.drawRange };
  const original = Object.entries(g.attributes).map(([name, a]) => [name, a.itemSize, a.normalized, words(a).slice()]);
  const count = g.attributes.position.count;
  assert.equal(indexSurface(g), true);
  assert.ok(bytes(g) < size);
  assert.ok(g.index.array instanceof Uint16Array);
  assert.equal(g.index.count, count);
  assert.deepEqual(g.groups, groups);
  assert.deepEqual(g.drawRange, range);
  for (const [key, width, normalized, before] of original) {
    const attr = g.getAttribute(key);
    assert.equal(attr.itemSize, width);
    assert.equal(attr.normalized, normalized);
    const packed = words(attr), expanded = new Uint32Array(before.length);
    for (let i = 0; i < count; i++) {
      const k = g.index.getX(i) * width;
      expanded.set(packed.subarray(k, k + width), i * width);
    }
    assert.deepEqual(expanded, before, key);
  }
  const index = g.index;
  assert.equal(indexSurface(g), false);
  assert.equal(g.index, index);
}

test('rounded stock retains all six groups and the original picking results', () => {
  const g = new RoundedBoxGeometry(3, 2, 1, 2, 0.14).scale(1 / 3, 1 / 2, 1);
  assert.equal(g.groups.length, 6);
  const mesh = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide }));
  const ray = new T.Raycaster(new T.Vector3(0.043, -0.067, 2), new T.Vector3(0, 0, -1));
  const hits = () => ray.intersectObject(mesh).map(({ faceIndex, point, normal, uv }) => ({ faceIndex, point, normal, uv }));
  const before = hits();
  assert.ok(before.length >= 2);
  checkIndex(g);
  assert.deepEqual(hits(), before);
});

test('extruded caps, walls and bevels retain their attributes, groups and draw range', () => {
  const shape = new T.Shape();
  shape.moveTo(-1, -1);
  shape.lineTo(1, -1);
  shape.lineTo(1, 1);
  shape.lineTo(-1, 1);
  shape.closePath();
  const hole = new T.Path();
  hole.absarc(0, 0, 0.27, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  for (const bevelEnabled of [true, false]) {
    const g = new T.ExtrudeGeometry(shape, { depth: 0.1, curveSegments: 8, bevelSegments: 2, bevelEnabled });
    assert.equal(g.groups.length, 2);
    g.setDrawRange(3, g.attributes.position.count - 6);
    checkIndex(g);
  }
});

function repeated(count = 60) {
  const g = new T.BufferGeometry();
  const buffer = new Float32Array(count * 3 + 2);
  buffer[0] = 37;
  buffer[buffer.length - 1] = 42;
  g.setAttribute('position', new T.BufferAttribute(buffer.subarray(1, -1), 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(count * 3), 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(count * 2), 2));
  return g;
}

test('only identical full records weld, including signed zeros and custom attributes', () => {
  const g = repeated();
  g.attributes.position.setX(1, -0);
  g.attributes.normal.setZ(2, 1);
  g.attributes.uv.setX(3, 1);
  const tint = new T.BufferAttribute(new Float32Array(60), 1, true);
  tint.setX(4, 0.25);
  g.setAttribute('tint', tint);
  checkIndex(g);
  assert.equal(g.attributes.position.count, 5);
  assert.equal(new Set(g.index.array.slice(0, 5)).size, 5);
  assert.equal(g.index.getX(0), g.index.getX(5));
  assert.ok(Object.is(g.attributes.position.getX(g.index.getX(1)), -0));
});

test('the shapes registry may contain null entries and non-geometry flags', () => {
  assert.equal(indexSurface(null), false);
  assert.equal(indexSurface(true), false); // shapes.duetBeeDone
});

test('ineligible layouts and unprofitable surfaces keep their original buffers', () => {
  const indexed = new T.BoxGeometry();
  const dynamic = repeated();
  dynamic.attributes.uv.setUsage(T.DynamicDrawUsage);
  const instance = repeated();
  instance.setAttribute('beat', new T.InstancedBufferAttribute(new Float32Array(60), 1));
  const morph = repeated();
  morph.morphAttributes.position = [morph.attributes.position.clone()];
  const interleaved = repeated();
  interleaved.setAttribute('uv', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Float32Array(180), 3), 2, 1));
  const quantized = repeated();
  quantized.setAttribute('color', new T.Uint8BufferAttribute(new Uint8Array(180), 3, true));
  const uneven = repeated();
  uneven.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(118), 2));
  const unique = repeated();
  for (let i = 0; i < 60; i++) unique.attributes.position.setX(i, i);
  const instanced = new T.InstancedBufferGeometry();
  instanced.setAttribute('position', repeated().attributes.position);
  for (const g of [indexed, dynamic, instance, morph, interleaved, quantized, uneven, unique, instanced,
    new T.BufferGeometry(), repeated(45), repeated(61), repeated(65535)]) {
    const index = g.index, attrs = { ...g.attributes };
    assert.equal(indexSurface(g), false);
    assert.equal(g.index, index);
    for (const [name, a] of Object.entries(attrs)) assert.equal(g.getAttribute(name), a);
  }
});
