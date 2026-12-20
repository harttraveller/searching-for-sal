import assert from 'node:assert/strict';
import test from 'node:test';
import { BufferAttribute, BufferGeometry, Mesh } from 'three';
import { actorPaint } from '../src/gpu/actors.js';
import { modeOf, packGeometry } from '../src/gpu/scene.js';

// Use the actual normalized and raw attribute formats from characters.js.
function part(kind) {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array([1, -8, 9, 2, 0, 0.5]), 3));
  g.setAttribute('normal', new BufferAttribute(new Int8Array([-127, 0, 127, 12, -64, 103]), 3, true));
  g.setAttribute('uv', new BufferAttribute(new Uint16Array([0, 65535, 36113, 7791]), 2, true));
  g.setAttribute('color', new BufferAttribute(new Uint8Array([255, 255, 255, 148, 192, 29]), 3, true));
  g.setAttribute('kind', new BufferAttribute(new Uint8Array([6, 147, kind, 255]), 2));
  return g;
}

test('packed normal, pigmentation and finish bytes round-trip in the current vertex stride', () => {
  const g = part(30);
  const { data } = packGeometry(g);
  assert.equal(data.length, 16);
  assert.equal(data[4], 0xffffff);
  const bytes = (word) => [word & 255, (word >>> 8) & 255, word >>> 16];
  for (let i = 0; i < 2; i++) {
    const k = i * 8;
    const original = (attr) => {
      const { array, itemSize: n } = g.attributes[attr];
      return [...array.slice(i * n, i * n + n)];
    };
    assert.deepEqual([...data.slice(k, k + 3)], original('position'));
    assert.deepEqual(
      bytes(data[k + 3]).map((b) => b - 127),
      original('normal'),
    );
    assert.deepEqual(bytes(data[k + 4]), original('color'));
    assert.deepEqual(bytes(data[k + 5]).slice(0, 2), original('kind'));
    assert.deepEqual(
      [...data.slice(k + 6, k + 8)],
      original('uv').map((u) => Math.fround(u / 65535)),
    );
  }
});

test('shared figure material keeps independent texture selection and live expression uniforms', () => {
  const uniforms = {
    portrait: { value: {} },
    personal: { value: {} },
    smile: { value: 0.75 },
    glance: { value: -0.3125 },
    time: { value: 41 },
  };
  const material = { uniforms, defines: { CABBIE: 1 } };
  const head = new Mesh(part(24), material);
  const pocket = new Mesh(part(17), material);
  packGeometry(head.geometry);
  packGeometry(pocket.geometry);
  assert.equal(modeOf(material), 8);
  const draws = new Float32Array(48).fill(-1);
  assert.equal(actorPaint(head, draws, 16), uniforms.portrait.value);
  assert.equal(actorPaint(pocket, draws, 40), uniforms.personal.value);
  assert.deepEqual([...draws.slice(16, 20)], [0.75, -0.3125, 41, 1]);
  uniforms.smile.value = 0;
  uniforms.time.value += 0.5;
  assert.equal(actorPaint(head, draws, 16), uniforms.portrait.value);
  assert.deepEqual([...draws.slice(16, 20)], [0, -0.3125, 41.5, 1]);
  assert.deepEqual([...draws.slice(40, 44)], [0.75, -0.3125, 41, 1]);
  assert.equal(draws[15], -1);
  assert.equal(draws[20], -1);
});

test('ordinary meshes keep their native normal lanes', () => {
  const g = part(0);
  g.deleteAttribute('kind');
  const { data } = packGeometry(g);
  assert.deepEqual([...data.slice(3, 6)], [-1, 0, 1]);
  assert.equal(modeOf({ defines: { GROUND: 1 } }), 1);
});
