import assert from 'node:assert/strict';
import test from 'node:test';
import { sunWidth, sunHeight } from '../src/sunlight.js';

const clamp = (v, max) => Math.max(0, Math.min(max, v));
const f = Math.fround;

test('the 10x8 D16 rectangle covers both PCF patterns at every cell boundary and map edge', () => {
  // The disk starts with a unit vector and the recurrence contracts it.
  // Allow extra room for f32 rotation, trigonometry and UV rounding.
  assert.ok(Math.hypot(0.737, 0.675) < 1);
  const radius = Math.sqrt(11.16) * 0.000259 * 1.005;
  for (const [size, shift, width] of [[sunWidth, 1, 10], [sunHeight, 0, 8]]) {
    for (let boundary = 0; boundary <= size; boundary++) {
      for (const delta of [-0.001, 0, 0.001]) {
        const uv = f(clamp((boundary + delta) / size, 1));
        const texel = f(uv * size);
        const cell = clamp(Math.floor(f(texel + shift) / 4), size / 4 - 1);
        // Horizontal reduction starts on a packed pair, vertical on one row.
        const first = clamp(4 * cell - (shift ? 4 : 2), size - width);
        const contains = (p) => assert.ok(p >= first && p < first + width, `${size}: ${texel} misses ${p}`);
        for (const sign of [-1, 1]) {
          // Both footprints are monotone in offset, so only extrema matter.
          contains(Math.trunc(clamp(f(f(uv + sign * radius) * size), size - 0.5)));
          const base = clamp(Math.floor(f(f(texel + sign * 0.75) - 0.5)), size - 2);
          contains(base);
          contains(base + 1);
        }
      }
    }
  }
});

test('D16 equalities and ambiguous extrema defer to the original filter', () => {
  for (let d = 0; d <= 65535; d++) {
    const depth = f(d / 65535);
    for (const distance of [-2, -0.25, 0, 0.25, 2]) {
      const z = f((d + distance) / 65535);
      const code = f(z * 65535);
      const result = code < d - 1 ? 1 : code > d + 1 ? 0 : -1;
      assert.equal(result, Math.abs(distance) < 1 ? -1 : Number(z <= depth));
    }
  }
});
