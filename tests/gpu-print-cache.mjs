import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3, Sphere } from 'three';

test('the cached mail sheet keeps its full canvas through movement, zoom and dismissal', async (t) => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'document');
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'document', previous);
    else delete globalThis.document;
  });
  let copies = 0;
  globalThis.document = {
    createElement(name) {
      assert.equal(name, 'canvas');
      return {
        getContext: () => ({
          drawImage() {
            copies++;
          },
        }),
      };
    },
  };
  const { shelve, readNearby, trimDistant } = await import('../src/prints.js');
  const mesh = { frustumCulled: true, boundingSphere: new Sphere(new Vector3(), 0.5) };
  const original = { ...document.createElement('canvas'), width: 2400, height: 2400 };
  let releases = 0;
  const texture = {
    image: original,
    userData: { ink: true },
    dispose() {
      assert.equal(this.userData.switchingPrint, true);
      releases++;
      this.needsUpdate = false;
    },
  };
  shelve(texture, mesh, () => assert.fail('repainted the cached page'), true);
  trimDistant();
  const thumbnail = texture.image;
  assert.equal(thumbnail.width, 600);
  assert.equal(original.width, 2400);
  const near = new Vector3(),
    far = new Vector3(20, 0, 0);
  for (const [eye, focus] of [
    [near, null],
    [far, near],
  ]) {
    assert.equal(readNearby(eye, focus), 1);
    assert.equal(texture.image, original);
    assert.ok(texture.needsUpdate);
    assert.equal(readNearby(eye, focus), 0);
    assert.equal(readNearby(far, null), 1);
    assert.equal(texture.image, thumbnail);
    assert.ok(texture.needsUpdate);
  }
  assert.equal(copies, 2);
  assert.equal(texture.userData.switchingPrint, false);
  assert.equal(releases, 4);
});
