import test from 'node:test';
import assert from 'node:assert/strict';
import { distantEnough, distantIndices, panelError } from '../src/geometry-detail.js';

function grid(cols, rows, position, closed = false, reverse = false, error) {
  // Include a triangle outside the patch on either side.
  const points = [0, 0, 0, 1, 0, 0, 0, 1, 0], faces = [0, 1, 2];
  const stride = closed ? cols : cols + 1;
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i < stride; i++) points.push(...position(i, j));
    if (j === 0) continue;
    for (let i = 0; i < cols; i++) {
      const offset = 3 + (j - 1) * stride;
      const a = offset + i, b = offset + ((i + 1) % stride);
      const c = a + stride, d = b + stride;
      if (closed) faces.push(a, b, c, b, d, c);
      else if (reverse) faces.push(a, d, b, d, a, c);
      else faces.push(a, b, d, d, c, a);
    }
  }
  faces.push(2, 1, 0);
  const geometry = {
    index: { array: Uint16Array.from(faces) },
    attributes: { position: { array: Float32Array.from(points) } },
  };
  const out = distantIndices(geometry, [{ start: 3, vertex: 3, cols, rows, closed, reverse }], error);
  assert.deepEqual(geometry.index.array, Uint16Array.from(faces));
  if (!out) return;
  assert.deepEqual([...out.slice(0, 3)], [0, 1, 2]);
  assert.deepEqual([...out.slice(-3)], [2, 1, 0]);
  assert.ok(out.every(i => i < points.length / 3));
  return out.slice(3, -3);
}

test('flat panels keep the last odd strip, winding and original vertex references', () => {
  const reduced = grid(17, 19, (i, j) => [i, j, 0]);
  assert.equal(reduced.length, 9 * 10 * 6);
  assert.deepEqual([...reduced.slice(0, 6)], [3, 5, 41, 41, 39, 3]);
  assert.equal(Math.max(...reduced), 3 + 18 * 20 - 1);
});

test('a twisted grid with straight rows and columns keeps its original diagonals', () => {
  assert.equal(grid(18, 18, (i, j) => [i, j, 8 * i * j]), undefined);
});

test('reverse car panels preserve inside winding, and use metre-scale tolerances', () => {
  const inside = grid(17, 19, (i, j) => [i, j, 0], false, true, panelError);
  assert.deepEqual([...inside.slice(0, 6)], [3, 41, 5, 41, 3, 39]);
  const folded = (i, j) => [i, j, ((i + j) % 2) * 0.001];
  assert.equal(grid(17, 19, folded, false, true, panelError), undefined);
});

test('a closed ring keeps a watertight seam and at least three sides', () => {
  const ring = grid(5, 50, (i, j) => [Math.cos(i * 2 * Math.PI / 5), Math.sin(i * 2 * Math.PI / 5), j], true);
  assert.equal(ring.length, 3 * 25 * 6);
  assert.deepEqual([...ring.slice(12, 18)], [7, 3, 17, 3, 13, 17]);
});

test('zoom, oblique views and clipping restore detail, with hysteresis between levels', () => {
  const choose = (depth, prior, focal = 1000, x = 0) =>
    distantEnough({ x, y: 0, z: -depth }, 0.25, 0.001, focal, prior);
  assert.equal(choose(12, false), true);
  assert.equal(choose(9, true), true);
  assert.equal(choose(9, false), false);
  assert.equal(choose(7, true), false);
  assert.equal(choose(0.2, true), false);
  assert.equal(choose(12, true, 9000), false);
  assert.equal(choose(12, true, 1000, 16), false);
});
