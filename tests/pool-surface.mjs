import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { rampHeight } from '../src/curb.js';
import { indexSurface } from '../src/index-surface.js';
import { poolSurfaceAttributes } from '../src/pool-surface.js';

const bytes = a => new Uint8Array(a.array.buffer, a.array.byteOffset, a.array.byteLength).slice();
const plane = () => new T.PlaneGeometry(1, 1, 7, 7);
const packed = () => {
  const g = plane();
  return g.setAttribute('uv', new T.BufferAttribute(Uint16Array.from(g.attributes.uv.array, x => x * 65535), 2, true));
};

test('four deformed ramps share index and UV only, with unchanged triangle streams', () => {
  const shapes = { empty: null, duetBeeDone: true };
  for (const side of [0, 1]) for (const k of [-12, 9]) {
    const u = side ? 1.91 : 1.945;
    const g = shapes['ramp' + side + k] = new T.BoxGeometry(u, 0.166, 1.901, 16, 1, 26);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = rampHeight((side ? 1 : -1) * p.getX(i) + 0.5 * u, 1.91 * k + p.getZ(i));
      p.setY(i, p.getY(i) > 0 ? y : -0.154);
    }
    g.computeVertexNormals();
  }
  const ramps = Object.values(shapes).filter(g => g?.isBufferGeometry);
  const before = ramps.map(g => ({ index: bytes(g.index), uv: bytes(g.attributes.uv),
    position: g.attributes.position, normal: g.attributes.normal, groups: structuredClone(g.groups) }));
  poolSurfaceAttributes(shapes);
  poolSurfaceAttributes(shapes);
  for (const [i, g] of ramps.entries()) {
    assert.equal(g.index, ramps[0].index);
    assert.equal(g.attributes.uv, ramps[0].attributes.uv);
    assert.deepEqual(bytes(g.index), before[i].index);
    assert.deepEqual(bytes(g.attributes.uv), before[i].uv);
    assert.equal(g.attributes.position, before[i].position);
    assert.equal(g.attributes.normal, before[i].normal);
    assert.deepEqual(g.groups, before[i].groups);
  }
  assert.equal(3 * (ramps[0].index.array.byteLength + ramps[0].attributes.uv.array.byteLength), 59232);
});

test('packed profiles and newly indexed surfaces share within one assembly only', () => {
  const a = packed(), b = packed(), c = packed();
  const x = new T.BoxGeometry(1, 1, 1, 3, 3, 3).toNonIndexed();
  const y = x.clone();
  for (const g of [x, y]) assert.equal(indexSurface(g), true);
  poolSurfaceAttributes({ a, b, x, y });
  poolSurfaceAttributes({ c });
  assert.equal(a.attributes.uv, b.attributes.uv);
  assert.equal(a.attributes.uv.normalized, true);
  assert.notEqual(c.attributes.uv, a.attributes.uv);
  assert.notEqual(c.index, a.index);
  assert.equal(x.attributes.uv, y.attributes.uv);
  assert.equal(x.index, y.index);
});

test('hash collisions, signed zero, NaN payload and offset subarrays use exact bytes', () => {
  const a = plane(), b = plane(), c = plane(), d = plane();
  const data = new Float32Array(a.attributes.uv.array.length + 2).fill(99);
  data.set(a.attributes.uv.array, 1);
  a.attributes.uv.array = data.subarray(1, -1);
  // Byte 3 is never sampled by the hash for 512-byte UV arrays.
  b.attributes.uv.setX(0, -0);
  new Uint32Array(c.attributes.uv.array.buffer)[0] = 0x7fc00001;
  new Uint32Array(d.attributes.uv.array.buffer)[0] = 0x7fc00002;
  const e = plane();
  e.index.array[1]++;
  poolSurfaceAttributes({ a, b, c, d, e });
  assert.equal(a.attributes.uv, e.attributes.uv);
  assert.notEqual(a.index, e.index);
  assert.equal(new Set([a, b, c, d].map(g => g.attributes.uv)).size, 4);
  assert.ok(Object.is(b.attributes.uv.getX(0), -0));
});

test('incompatible metadata, types, callbacks, layout and usage stay independent', () => {
  const skip = [
    a => a.setUsage(T.DynamicDrawUsage),
    a => a.addUpdateRange(0, 1),
    a => { a.needsUpdate = true; },
    a => { a.normalized = true; },
    a => { a.gpuType = T.IntType; },
    a => { a.name = 'custom'; },
    a => { a.isFloat16BufferAttribute = true; },
    a => { a.isInstancedBufferAttribute = true; },
    a => { a.itemSize++; },
    a => { a.count--; },
    a => a.onUpload(() => {}),
    a => a.addEventListener('dispose', () => {}),
  ];
  for (const modify of skip) {
    const a = plane(), b = plane();
    for (const attr of [b.index, b.attributes.uv]) modify(attr);
    poolSurfaceAttributes({ a, b });
    assert.notEqual(a.attributes.uv, b.attributes.uv);
    assert.notEqual(a.index, b.index);
  }
  const a = plane(), b = plane(), c = plane();
  const words = new Uint16Array(192);
  a.setIndex(new T.BufferAttribute(words, 1));
  b.setIndex(new T.BufferAttribute(new Uint32Array(words.buffer.slice()), 1));
  c.setIndex(new T.Uint16BufferAttribute(words, 1));
  b.setAttribute('uv', new T.BufferAttribute(b.attributes.uv.array.slice(), 2));
  c.setAttribute('uv', new T.Float16BufferAttribute(c.attributes.uv.array, 2));
  poolSurfaceAttributes({ a, b, c });
  assert.equal(new Set([a.index, b.index, c.index]).size, 3);
  assert.equal(new Set([a, b, c].map(g => g.attributes.uv)).size, 3);
});

test('morph, dynamic, interleaved and instanced layouts are excluded', () => {
  const a = plane(), b = plane(), c = plane(), d = plane(), e = plane();
  b.morphAttributes.position = [b.attributes.position.clone()];
  c.attributes.position.setUsage(T.DynamicDrawUsage);
  d.setAttribute('uv', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(d.attributes.uv.array, 2), 2, 0));
  e.setAttribute('phase', new T.InstancedBufferAttribute(new Float32Array(8), 1));
  const f = new T.InstancedBufferGeometry().copy(plane());
  poolSurfaceAttributes({ a, b, c, d, e, f });
  for (const g of [b, c, d, e, f]) {
    assert.notEqual(a.index, g.index);
    assert.notEqual(a.attributes.uv, g.attributes.uv);
  }
});
