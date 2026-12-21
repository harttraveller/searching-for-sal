import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { createLightViews } from '../src/gpu/light-cameras.js';
import { createLightMaps } from '../src/gpu/light-maps.js';

function settings() {
  return {
    time: { value: 1.25 },
    lampAtlas: { value: new T.Vector4() },
    lampSides: { value: new T.Vector4() },
    lampDetail: { value: new T.Vector4() },
    streetProjection: { value: new T.Vector4() },
    lampView: { value: new T.Matrix4() },
  };
}

test('camera lists freeze room, window and lantern casters without changing scene visibility', () => {
  const scene = new T.Scene(), common = settings();
  const wall = new T.Mesh(), curtain = new T.Mesh(), furniture = new T.Mesh(), train = new T.Mesh();
  wall.layers.enable(1);
  curtain.layers.enable(1);
  curtain.userData.heart = {};
  furniture.visible = false;
  scene.add(wall, curtain, furniture, train);
  const sections = [
    { x: -4, z: 12, level: 'shop', meshes: [furniture, wall] },
    { x: -4, z: 12, level: 0, meshes: [curtain] },
    { level: 'train', meshes: [train] },
  ];
  const lamps = [
    { at: [-10, 3, 12], row: 0, tile: 0, strong: true },
    { at: [-9, 2, 11], row: 0, tile: 1, detail: 0 },
  ];
  const plan = createLightViews(scene, sections, common, 8192, lamps);
  assert.equal(furniture.visible, false);
  assert.equal(scene.children.length, 4);
  scene.add(new T.Mesh());
  curtain.visible = false;
  assert.equal(plan.time, 1.25);
  assert.equal(plan.width, 2048);
  assert.equal(plan.height, (1 + 1 + 2 + 2 + 16) * 128);
  assert.deepEqual(common.lampAtlas.value.toArray(), [16, 22, 128, 1]);
  assert.equal(plan.windows.size[0], 2304);
  assert.equal(plan.windows.size[1], 1600);
  for (const [i, { meshes, viewport, vp }] of plan.windows.views.entries()) {
    assert.deepEqual(meshes, [wall, curtain]);
    assert.deepEqual(viewport, [0, 800 * i, 2304, 800]);
    const intercept = new T.Vector3(i ? 15.35 : -4, 7, -3).applyMatrix4(vp);
    assert.ok(intercept.distanceTo(new T.Vector3(0, 0, -0.6)) < 1e-12);
  }
  const { views } = plan;
  assert.equal(views.length, 2 + 4 + 8 + 64);
  assert.deepEqual(views.map((v) => v.viewport).slice(0, 6), [
    [0, 0, 128, 128], [0, 256, 256, 256],
    [0, 128, 64, 64], [64, 128, 64, 64], [0, 192, 64, 64], [64, 192, 64, 64],
  ]);
  assert.deepEqual(views[0].eye.toArray(), lamps[0].at);
  assert.deepEqual(views[1].eye.toArray(), lamps[1].at);
  assert.deepEqual(views[0].meshes, [wall, curtain, furniture]);
  assert.deepEqual(views[6].meshes, [wall]);
  assert.deepEqual(views[14].meshes, [wall, curtain, furniture]);
  assert.deepEqual(views[15].meshes, [wall, curtain, furniture]);
  assert.deepEqual(views[14].viewport, [0, 1792, 256, 256]);
  assert.deepEqual(views[15].viewport, [0, 768, 256, 256]);
  assert.deepEqual(views[14].eye.toArray(), [-9.55, 1.8, 12]);
  assert.deepEqual(views[15].eye.toArray(), [-9.55, 0.03, 12]);
});

test('the device limit reserves floor coverage before extra lamp faces and close work lights', () => {
  const common = settings();
  const casters = Array.from({ length: 128 }, (_, i) => ({ at: [-9, 2, 12], row: 0, tile: i, detail: i }));
  const plan = createLightViews(new T.Scene(), [], common, 2048, casters);
  assert.deepEqual(common.lampAtlas.value.toArray(), [16, 16, 128, 0]);
  assert.equal(common.lampSides.value.y, 0);
  assert.equal(common.lampDetail.value.y, 0);
  assert.equal(plan.height, 2048);
  assert.equal(plan.views.length, 128 + 32);
  assert.throws(() => createLightViews(new T.Scene(), [], common, 1536, casters), /atlas exceeds/);
});

test('lamps and windows render into their final depth textures and only floor AO requires upload', async (t) => {
  if (!globalThis.GPUTextureUsage) {
    globalThis.GPUTextureUsage = { COPY_DST: 2, TEXTURE_BINDING: 4, RENDER_ATTACHMENT: 16 };
    t.after(() => delete globalThis.GPUTextureUsage);
  }
  const common = settings();
  const plan = createLightViews(new T.Scene(), [], common, 8192, []);
  for (const [layer, key] of ['upperAO', 'thirdAO', 'fourthAO', 'rooftopAO'].entries()) {
    const bytes = new Uint8Array(1024 * 1024);
    bytes[0] = layer + 1;
    bytes[1024 * 1023] = 180 + layer;
    common[key] = { value: new T.DataTexture(bytes, 1024, 1024, T.RedFormat) };
  }
  const rendered = [], uploads = [], destroyed = [];
  const sun = { bakeViews(...args) { rendered.push(args); } };
  const device = {
    createTexture(spec) {
      return { ...spec, createView: () => spec, destroy: () => destroyed.push(spec.format) };
    },
    createSampler: (config) => config,
    queue: {
      writeTexture({ texture, origin }, bytes, { bytesPerRow }, [w, h]) {
        assert.equal(texture.format, 'r8unorm');
        assert.equal(bytes.byteLength, bytesPerRow * h);
        assert.deepEqual([w, h], [1024, 1024]);
        uploads.push([origin[2], bytes[0], bytes[1024 * 1023]]);
      },
    },
  };
  const maps = await createLightMaps(device, sun, common, plan);
  for (const view of [maps.view, maps.windows]) {
    assert.equal(view.format, 'depth16unorm');
    assert.equal(view.usage, GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING);
  }
  assert.deepEqual(maps.view.size, [plan.width, plan.height]);
  assert.deepEqual(maps.windows.size, plan.windows.size);
  assert.deepEqual(rendered, [
    [maps.windows, plan.windows.views, 1.25, false, undefined],
    [maps.view, plan.views, 1.25, true, undefined],
  ]);
  assert.deepEqual(maps.sampler, { compare: 'less-equal', minFilter: 'linear', magFilter: 'linear' });
  assert.deepEqual(uploads, [[0, 180, 1], [1, 181, 2], [2, 182, 3], [3, 183, 4]]);
  assert.equal(common.upperAO.value.image.data[0], 1);
  maps.destroy();
  assert.deepEqual(destroyed, ['depth16unorm', 'depth16unorm', 'r8unorm']);

  const stages = [];
  uploads.length = 0;
  const guarded = await createLightMaps(device, {
    async bakeViews(view, views, time, skipDecals, checkpoint) {
      assert.equal(uploads.length, 0);
      assert.equal(stages.length, skipDecals ? 1 : 0);
      await checkpoint(skipDecals ? 'Lamps' : 'Windows', true);
    },
  }, common, plan, async (name, drain) => {
    assert.equal(drain, true);
    await Promise.resolve();
    stages.push([name, uploads.length]);
  });
  assert.deepEqual(stages, [['Windows', 0], ['Lamps', 0], ['Floor shadows', 4]]);
  guarded.destroy();
});

test('stopping during a window batch releases partial maps and skips lamps and floors', async (t) => {
  if (!globalThis.GPUTextureUsage) {
    globalThis.GPUTextureUsage = { TEXTURE_BINDING: 4, RENDER_ATTACHMENT: 16 };
    t.after(() => delete globalThis.GPUTextureUsage);
  }
  let allocated = 0, destroyed = 0, calls = 0;
  const device = {
    createTexture(spec) {
      allocated++;
      return { createView: () => spec, destroy: () => destroyed++ };
    },
  };
  const plan = createLightViews(new T.Scene(), [], settings(), 8192, []);
  const sun = {
    async bakeViews(view, views, time, skipDecals, checkpoint) {
      calls++;
      assert.equal(views, plan.windows.views);
      await checkpoint('Window shadows', true);
    },
  };
  await assert.rejects(createLightMaps(device, sun, {}, plan, async () => { throw Error('Stopped'); }), /Stopped/);
  assert.deepEqual([calls, allocated, destroyed], [1, 2, 2]);
});
