import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BoxGeometry, BufferGeometry, CylinderGeometry, Float32BufferAttribute,
  InstancedBufferGeometry, PlaneGeometry, SphereGeometry, TorusGeometry,
} from 'three';
import { trialProxies } from './proxy.js';

test('pick the greatest saving among exact sampled matches without editing the source', () => {
  const g = new PlaneGeometry(1, 1, 16, 16);
  const before = g.clone();
  const result = trialProxies(g);
  assert.equal(result.views, 7);
  assert.equal(result.size, 32);
  assert.equal(result.triangles, 512);
  assert.deepEqual(result.trials.map(t => t.triangles), [32, 128, 512]);
  assert.equal(result.best.saved, 480);
  assert.equal(result.best.worstPixels, 0);
  assert.equal(result.best.savedPct, 93.75);
  assert.equal(result.best.holdoutChangedPixels, 0);
  assert.deepEqual(result.trials.map(t => t.holdoutViews), [24, 24, 0]);
  assert.deepEqual(result, JSON.parse(JSON.stringify(result)));
  assert.deepEqual(g.attributes.position.array, before.attributes.position.array);
  assert.deepEqual(g.index.array, before.index.array);
  assert.equal(g.boundingBox, null);
  assert.deepEqual(trialProxies(g.toNonIndexed()), result);
});

test('an apparent saving with even a small measured silhouette change does not qualify', () => {
  const result = trialProxies(new SphereGeometry(1, 32, 16));
  assert.equal(result.best, null);
  assert.ok(result.trials.every(t => t.saved > 0 && t.worstPixels > 0 && t.changedPixels >= t.worstPixels));
  assert.ok(result.trials.every(t => t.worstPct > 0 && t.worstPct <= 100));
  assert.ok(result.trials.every(t => t.holdoutViews === 0 && t.holdoutChangedPixels === null));
  assert.equal(trialProxies(new BoxGeometry()).best, null);
});

test('the holdout can reject every promising trial or choose a smaller saving', () => {
  const ring = trialProxies(new TorusGeometry());
  assert.equal(ring.trials[2].changedPixels, 0);
  assert.ok(ring.trials[2].holdoutChangedPixels > 0);
  assert.equal(ring.best, null);

  const pole = trialProxies(new CylinderGeometry(0.5, 0.5, 2.5, 24, 24));
  assert.ok(pole.trials.every(t => t.changedPixels === 0 && t.holdoutViews === 24));
  assert.ok(pole.trials[0].holdoutChangedPixels > 0);
  assert.equal(pole.best, pole.trials[1]);
  assert.equal(pole.best.holdoutChangedPixels, 0);
});

test('unused capacity outside the draw range cannot change the measured size or mask', () => {
  const g = new BoxGeometry(1, 1, 1, 8, 8, 8).toNonIndexed();
  const padded = new BufferGeometry();
  padded.setAttribute('position', new Float32BufferAttribute([1e8, 1e8, 1e8, ...g.attributes.position.array], 3));
  padded.setDrawRange(1, g.attributes.position.count);
  assert.deepEqual(trialProxies(padded), trialProxies(g));
});

test('unsupported, unreadable and empty geometry report a reason', () => {
  const invalid = new BoxGeometry();
  invalid.index.array[0] = 60000;
  const broken = new BoxGeometry();
  broken.attributes.position.array[0] = NaN;
  const morph = new BoxGeometry();
  morph.morphAttributes.position = [morph.attributes.position];
  const flat = new BoxGeometry(0, 0, 0);
  const instance = new InstancedBufferGeometry().copy(new PlaneGeometry());
  for (const g of [null, new BufferGeometry(), invalid, broken, morph, flat, instance]) {
    const result = trialProxies(g);
    assert.ok(result.skipped);
    assert.equal(result.best, null);
    assert.deepEqual(result.trials, []);
  }
});
