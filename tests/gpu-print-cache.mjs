import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3, Sphere } from 'three';

test('the handy sheet keeps its full canvas through movement, zoom and dismissal', async (t) => {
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
    name: 'handy',
    image: original,
    userData: { ink: true },
    dispose() {
      assert.equal(this.userData.switchingPrint, true);
      releases++;
      this.needsUpdate = false;
    },
  };
  shelve(texture, mesh, () => assert.fail('repainted the cached page'));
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

test('mail and papers preserve the initial and return thumbnails and reuse exact red bytes', async (t) => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'document');
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'document', previous);
    else delete globalThis.document;
  });
  const width = 400, height = 260; // Includes a partial final strip.
  const reads = [];
  globalThis.document = {
    createElement() {
      return {
        width, height,
        getContext() {
          return {
            drawImage: (source) => { this.copiedWidth = source.width; },
            getImageData(x, y, w, h) {
              assert.equal(x, 0);
              assert.equal(w, width);
              reads.push([y, h]);
              const data = new Uint8ClampedArray(w * h * 4);
              for (let i = 0; i < w * h; i++) data[i * 4] = (w * y + i) % 256;
              return { data };
            },
          };
        },
      };
    },
  };
  const { shelve, readNearby, trimDistant } = await import('../src/prints.js?packed');
  const near = new Vector3(), far = new Vector3(20, 0, 0);
  const mesh = { frustumCulled: true, boundingSphere: new Sphere(near, 0.5) };
  const paints = [];
  const sheets = ['hallPostSheet', 'sl4850Sheet'].map((name) => {
    const image = document.createElement('canvas');
    const userData = { size: [width, height], ink: true };
    if (name === 'hallPostSheet') {
      userData.ensure = (full) => {
        paints.push(full);
        delete userData.ensure;
        image.width = full ? width : width / 4;
        image.height = full ? height : height / 4;
      };
    }
    const texture = { name, image, userData, dispose() {} };
    shelve(texture, mesh, () => assert.fail('repainted while walking'));
    return texture;
  });
  trimDistant();
  const [direct, reduced] = sheets.map(s => s.image);
  assert.equal(direct.width, 100);
  assert.equal(direct.copiedWidth, undefined);
  assert.equal(reduced.width, 100);
  assert.equal(readNearby(near), 1);
  assert.equal(direct.width, 1);
  assert.equal(sheets[1].image, reduced);
  assert.equal(readNearby(near), 1);
  const full = sheets.map(s => s.image);
  const expected = Uint8Array.from({ length: width * height }, (_, i) => i % 256);
  for (const image of full) assert.deepEqual(image, { width, height, data: expected });
  assert.equal(readNearby(far), 1);
  assert.equal(readNearby(far), 1);
  assert.equal(sheets[0].image.width, 100);
  assert.equal(sheets[0].image.copiedWidth, width);
  assert.equal(sheets[1].image, reduced);
  for (const [i, sheet] of sheets.entries()) {
    assert.equal(readNearby(far, near), 1);
    assert.equal(sheet.image, full[i]);
  }
  assert.deepEqual(paints, [true, false]);
  const strips = [[0, 64], [64, 64], [128, 64], [192, 64], [256, 4]];
  assert.deepEqual(reads, [...strips, ...strips]);
});
