import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import * as T from 'three';
import { modeOf, modes, packGeometry, packInstances, INSTANCE_FLOATS, VERTEX_FLOATS } from '../src/gpu/scene.js';

// Run the real detail builders without opening the browser renderer.
const renderer = import.meta.resolve('../src/render.js');
const hook = registerHooks({
  load(url, context, next) {
    if (url !== renderer) return next(url, context);
    return {
      shortCircuit: true,
      format: 'module',
      source: `
        import { Scene, ShaderMaterial } from 'three';
        export const scene = new Scene(), add = null, box = null, plane = null, point = null;
        export const material = (_, mode) => new ShaderMaterial({
          defines: { [mode.toUpperCase()]: 1 }, uniforms: { diffuseTex: { value: null } },
        });`,
    };
  },
});
const [{ scene, material }, { striping }, { groundLife, rememberSurface }] = await Promise.all([
  import(renderer),
  import('../src/striping.js'),
  import('../src/ground-life.js'),
]).finally(() => hook.deregister());

test('tiny ground materials select distinct shader branches alongside raised paint', () => {
  const names = ['SCATTER', 'PILE', 'FORAGER', 'BRYUM', 'GOSSAMER', 'DEW', 'FILM', 'RAINPOOL', 'PRISM'];
  for (const [index, name] of names.entries()) {
    const mode = modeOf({ defines: { [name]: 1 } });
    assert.equal(mode, 26 + index);
    assert.deepEqual(
      Object.keys(modes).filter((k) => modes[k] === mode),
      [name],
    );
  }
});

test('a raised lane stripe keeps its world position and normal when the grid recentres', () => {
  const update = striping();
  const [mesh] = scene.children;
  assert.equal(modeOf(mesh.material), 24);
  const p = new T.Vector3(2.861, -0.109, 0);
  update(p, -0.1173);
  assert.ok(mesh.visible);
  const { geometry } = mesh;
  const stride = geometry.parameters.widthSegments + 1;
  const centre = Math.floor(geometry.attributes.position.count / 2);
  const sample = (i) => packGeometry(geometry).data.slice(i * VERTEX_FLOATS, i * VERTEX_FLOATS + 6);
  const before = sample(centre);
  assert.ok(before[1] > -0.119); // Raised paint over the road at −.12.
  const version = geometry.attributes.position.version;
  p.z += 32 * mesh.userData.step;
  update(p, -0.1173);
  assert.ok(geometry.attributes.position.version > version);
  assert.deepEqual(sample(centre - 32 * stride), before);
});

test('rug tufts keep their texture coordinates and unclipped yarn brightness in instance RGB', () => {
  const room = new T.Scene(),
    rug = new T.Texture();
  const mat = new T.Matrix4().makeScale(2, 0.002, 2).setPosition(-5, 0.001, 12);
  rememberSurface('box', 'persianBlue', 'lit', mat.elements);
  const update = groundLife(room, { box: new T.BoxGeometry() }, material, { persianBlue: rug });
  update(new T.Vector3(-5, 0.009, 12), 0.002);
  const pile = room.children.find((m) => modeOf(m.material) === 27);
  assert.ok(pile?.visible && pile.count > 0);
  assert.equal(pile.material.uniforms.diffuseTex.value, rug);
  const packed = new Float32Array(pile.count * INSTANCE_FLOATS);
  packInstances(pile, packed, 0, pile.count);
  const rgb = pile.instanceColor.array.subarray(0, pile.count * 3);
  assert.ok(rgb.some((v, i) => i % 3 === 2 && v > 1));
  for (let i = 0; i < pile.count; i++) {
    const k = i * INSTANCE_FLOATS + 16;
    assert.deepEqual(packed.subarray(k, k + 3), rgb.subarray(i * 3, i * 3 + 3));
  }
});
