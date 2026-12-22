import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Sphere, Vector3 } from 'three';
import { neighborhood } from '../src/nearby.js';
import { reachCandidates } from '../src/reach.js';

const point = (x, y = 0, z = 0) => new Vector3(x, y, z);

test('neighborhood keeps registration order, uses cumulative travel and admits late additions', () => {
  const records = [2, -1, 3.1, 0, 10000].map(x => ({ x, radius: x === 10000 ? 10000 : 1 }));
  const nearby = neighborhood(records, (r, center, pad) => Math.abs(r.x - center.x) <= r.radius + pad);
  const eye = point(0);
  const positions = () => nearby(eye).map(r => r.x);
  assert.deepEqual(positions(), [2, -1, 0, 10000]);
  eye.x = 0.75;
  assert.deepEqual(positions(), [2, -1, 0, 10000]);
  eye.x = 1.5;
  assert.deepEqual(positions(), [2, 3.1, 0, 10000]);
  records.push({ x: 2, radius: 0.5 });
  assert.deepEqual(positions(), [2, 3.1, 0, 10000, 2]);
  eye.x = -100;
  assert.deepEqual(positions(), []);
});

test('a moving control and a long face remain reachable while a settled fixture can move between queries', () => {
  const box = (x, w = 1) => ({
    mounted: true, at: point(x + w / 2), bounds: new Box3(point(x), point(x + w)), reach: 1,
  });
  const live = { ...box(100), mounted: false };
  const long = box(-20, 19);
  const fixture = box(60);
  const overlapping = box(-1);
  const candidates = reachCandidates([long, live, fixture, overlapping]);
  const eye = point(0);
  for (const list of [candidates.near, candidates.far])
    assert.deepEqual(list(eye), [long, live, overlapping]);
  live.bounds.translate(point(-100));
  fixture.bounds.translate(point(-59));
  candidates.moved(fixture);
  assert.deepEqual(fixture.at, point(1.5));
  for (const list of [candidates.near, candidates.far])
    assert.deepEqual(list(eye), [long, live, fixture, overlapping]);
});

test('near and far candidates contain the exact reach set at every size through cell edges and lifts', () => {
  const targets = Array.from({ length: 200 }, (_, i) => {
    const c = point(i % 17 - 8, i % 7, i % 13 - 6);
    return {
      mounted: i % 7 !== 0, arm: i % 2, reach: [0.04, 0.2, 1, 1.73, 3.5][i % 5],
      bounds: new Box3().setFromCenterAndSize(c, point(1, 2, 0.04)),
    };
  });
  const candidates = reachCandidates(targets);
  for (let i = -45; i <= 45; i++) {
    const eye = point(i * 0.18, Math.cos(i / 12) * 3, Math.sin(i / 15));
    for (const height of [1.75, 0.34, 0.07, 0.008]) {
      const arm = Math.min(1, Math.max(0.16, height / 1.1));
      for (const far of [false, true]) {
        const inRange = o => {
          const r = o.arm ? o.reach * arm : o.reach;
          return o.bounds.distanceToPoint(eye) <= (far ? Math.min(r * 8, r + 7 * arm) : r);
        };
        const selected = far ? candidates.far(eye) : candidates.near(eye);
        assert.deepEqual(selected.filter(inRange), targets.filter(inRange));
      }
    }
  }
});

test('a print follows moving focus and demotes after zoom ends, including a second distant copy', async t => {
  const doc = Object.getOwnPropertyDescriptor(globalThis, 'document');
  t.after(() => {
    if (doc) Object.defineProperty(globalThis, 'document', doc);
    else delete globalThis.document;
  });
  globalThis.document = { createElement: () => ({ getContext: () => ({ drawImage() {} }) }) };
  const { shelve, readNearby } = await import('../src/prints.js');
  const image = { width: 300, height: 200, getContext: () => ({ drawImage() {} }) };
  const texture = { image, userData: { print: true }, dispose() {} };
  const add = x => shelve(texture, { frustumCulled: true, boundingSphere: new Sphere(point(x), 0.1) }, () => {});
  add(30);
  const eye = point(0), reading = point(0);
  assert.equal(readNearby(eye, reading), 0);
  reading.x = 8;
  assert.equal(readNearby(eye, reading), 0);
  add(10);
  assert.equal(readNearby(eye, reading), 0);
  reading.x += 0.8;
  assert.equal(readNearby(eye, reading), 1);
  assert.equal(texture.userData.wideNow, true);
  reading.x = 28;
  assert.equal(readNearby(eye, reading), 0);
  assert.equal(texture.userData.wideNow, true);
  assert.equal(readNearby(eye, null), 1);
  assert.equal(texture.userData.wideNow, false);
});
