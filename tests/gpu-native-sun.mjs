import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { createNativeSun } from '../src/gpu/native-sun.js';
import { createScene } from '../src/gpu/scene.js';
import { sunWidth, sunHeight } from '../src/sunlight.js';
import { actorWidth, footfallUniforms } from '../src/footfalls.js';

// Exercise the real scene allocator, the queue boundary and every upload.
// This recorder deliberately has no mapAsync(), CPU read or texture upload.
async function stage(t, checkpoint) {
  for (const [key, value] of Object.entries({
    GPUShaderStage: { VERTEX: 1, FRAGMENT: 2 },
    GPUTextureUsage: { COPY_SRC: 1, COPY_DST: 2, TEXTURE_BINDING: 4, RENDER_ATTACHMENT: 16 },
    GPUBufferUsage: { COPY_SRC: 4, COPY_DST: 8, INDEX: 16, VERTEX: 32, UNIFORM: 64, STORAGE: 128 },
  })) {
    if (key in globalThis) continue;
    globalThis[key] = value;
    t.after(() => delete globalThis[key]);
  }
  const resources = [],
    passes = [],
    copies = [],
    events = [],
    pipelines = [];
  function resource(desc) {
    const item = {
      ...desc,
      destroy() {
        assert.ok(!this.destroyed);
        this.destroyed = true;
      },
    };
    resources.push(item);
    return item;
  }
  const rangeLayout = {};
  const device = {
    limits: { maxStorageBufferBindingSize: 128 << 20 },
    createBuffer: resource,
    createTexture(desc) {
      const texture = resource(desc);
      texture.createView = (viewDesc = {}) => ({ texture, ...viewDesc });
      return texture;
    },
    createBindGroupLayout: (d) => d,
    createPipelineLayout: (d) => d,
    createShaderModule: (d) => d,
    async createRenderPipelineAsync(d) {
      pipelines.push('start ' + d.label);
      await Promise.resolve();
      pipelines.push('end ' + d.label);
      return d;
    },
    createComputePipeline: (d) => ({ ...d, getBindGroupLayout: () => rangeLayout }),
    createBindGroup: (d) => d.entries.map((e) => (d.layout === rangeLayout ? e.resource : e.resource.buffer)),
    queue: {
      writeBuffer(b, offset, data, first = 0, n = data.length - first) {
        assert.ok((b.usage & GPUBufferUsage.COPY_DST) !== 0);
        assert.equal((n * data.BYTES_PER_ELEMENT) % 4, 0);
        assert.ok(offset + n * data.BYTES_PER_ELEMENT <= b.size);
        b.written = data.slice(first, first + n);
      },
      submit() {
        events.push('submit');
      },
    },
    createCommandEncoder() {
      return {
        beginRenderPass({ depthStencilAttachment: depth, colorAttachments }) {
          assert.deepEqual(colorAttachments, []);
          assert.equal(depth.depthClearValue, 1);
          assert.equal(depth.depthStoreOp, 'store');
          assert.equal(depth.view.texture.format, 'depth16unorm');
          const entry = { depth, draws: [], vertices: [] };
          const groups = [];
          passes.push(entry);
          return {
            setPipeline(p) {
              assert.deepEqual(p.depthStencil, {
                format: 'depth16unorm',
                depthCompare: 'less-equal',
                depthWriteEnabled: true,
              });
              assert.equal(p.primitive.frontFace, 'cw');
            },
            setVertexBuffer(i, b) {
              entry.vertices[i] = b;
            },
            setIndexBuffer(b, type) {
              entry.indexType = type;
            },
            setViewport(...viewport) {
              entry.viewport = viewport;
            },
            setScissorRect(...scissor) {
              assert.deepEqual(entry.viewport, [...scissor, 0, 1]);
            },
            setBindGroup(i, g, offsets) {
              if (i === 0) entry.offset = offsets[0];
              groups[i] = g;
            },
            drawIndexed(...args) {
              const { viewport, offset } = entry;
              entry.draws.push({ args, groups: groups.slice(), viewport, offset });
            },
            end() {
              entry.done = true;
            },
          };
        },
        copyTextureToBuffer({ texture, aspect }, words, size) {
          assert.equal(aspect, 'depth-only');
          assert.equal(texture, passes.at(-1).depth.view.texture);
          assert.equal(passes.at(-1).done, true);
          assert.equal(texture.usage, 17);
          assert.deepEqual(size, texture.size);
          assert.deepEqual(size, [sunWidth, sunHeight]);
          assert.equal(words.bytesPerRow % 256, 0);
          assert.equal(words.bytesPerRow, 2 * sunWidth);
          assert.equal(words.buffer.size, sunHeight * words.bytesPerRow);
          assert.equal(words.buffer.usage, 12 | GPUBufferUsage.STORAGE);
          this.words = words;
        },
        copyBufferToTexture(words, destination, size) {
          assert.deepEqual(words, this.words);
          assert.deepEqual(size, [sunWidth, sunHeight]);
          copies.push(destination);
          this.cellTile = destination.origin[1] / sunHeight;
        },
        beginComputePass() {
          assert.ok(this.cellTile === 0 || this.cellTile === 1, 'publish depth before bounds');
          const encoder = this;
          const bytes = (sunWidth * sunHeight) / 4;
          return {
            setPipeline(p) {
              assert.equal(p.getBindGroupLayout(0), rangeLayout);
            },
            setBindGroup(i, [input, output]) {
              assert.equal(i, 0);
              assert.equal(input.buffer, encoder.words.buffer);
              assert.equal(output.buffer, sun.ranges);
              assert.equal(output.offset, bytes * encoder.cellTile);
              assert.equal(output.offset % 256, 0);
              assert.equal(output.size, bytes);
              assert.equal(output.buffer.size, 2 * bytes);
            },
            dispatchWorkgroups(x, y) {
              assert.deepEqual([x * 32, y * 32], [sunWidth, sunHeight]);
              encoder.reduced = true;
            },
            end() {
              assert.equal(encoder.reduced, true);
              delete encoder.cellTile;
            },
          };
        },
        finish() {
          assert.equal(this.cellTile, undefined);
          assert.equal(!!this.words, !!this.reduced);
          return {};
        },
      };
    },
  };
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-32, 32, 18, -18, 1, 112);
  camera.position.set(0, 0, 58);
  const world = createScene(device, scene);
  const textures = {
    layout: {},
    get(image) {
      return image ?? 'white';
    },
    async flushStartup() { return this.flush(); },
    flush() {
      events.push('mips');
    },
  };
  const sun = await createNativeSun(device, world, textures, checkpoint);
  t.after(() => {
    sun.destroy();
    assert.ok(!world.instances.destroyed);
    world.destroy();
    assert.ok(resources.every((r) => r.destroyed));
  });
  return { device, scene, camera, world, sun, passes, copies, events, pipelines };
}

test('shadow shaders compile serially and moving shadows are ready before the first frame', async (t) => {
  const stages = [];
  const { pipelines, device, world } = await stage(t, async name => stages.push(name));
  assert.deepEqual(stages, ['Shadow casters', 'Moving shadows', 'Shadow maps']);
  assert.deepEqual(pipelines, [
    'start Shadow casters', 'end Shadow casters', 'start Moving shadows', 'end Moving shadows',
  ]);
  pipelines.length = 0;
  await assert.rejects(createNativeSun(device, world, { layout: {} }, async name => {
    if (name === 'Moving shadows') throw Error('Stopped');
  }), /Stopped/);
  assert.deepEqual(pipelines, ['start Shadow casters', 'end Shadow casters']);
});

test('a seek forgets unfinished lists and renders directly into each D16 atlas layer', async (t) => {
  const { scene, camera, sun, passes, events } = await stage(t);
  assert.equal(sun.view.texture.format, 'depth16unorm');
  assert.equal(sun.view.dimension, '2d-array');
  assert.deepEqual(sun.view.texture.size, [sunWidth, sunHeight, 2]);
  const bake = (tile, first, last) => sun.bake(scene, camera, tile, first, last, 1.25);
  bake(0, true, true);
  for (let i = 0; i < 4; i++) bake(1, i === 0, false);
  assert.throws(() => bake(0, false, true), /Incomplete/);
  for (let i = 0; i < 12; i++) bake(1, i === 0, i === 11);
  bake(0, true, true);
  assert.deepEqual(
    passes.map((p) => p.depth.depthLoadOp),
    ['clear', 'clear', 'load', 'load', 'load', 'clear', ...Array(11).fill('load'), 'clear'],
  );
  assert.ok(passes.every((p) => p.depth.view.texture === sun.view.texture));
  assert.deepEqual(
    passes.map((p) => p.depth.view.baseArrayLayer),
    [0, 1, 1, 1, 1, ...Array(12).fill(1), 0],
  );
  assert.deepEqual(
    events,
    passes.flatMap(() => ['mips', 'submit']),
  );
});

test('sun projection, room visibility, active ranges and physical slots survive camera culling', async (t) => {
  const { scene, camera, world, sun, passes } = await stage(t);
  const box = new T.BoxGeometry(),
    plain = new T.MeshBasicMaterial();
  const mesh = () => new T.Mesh(box, plain);
  const wall = mesh(),
    parked = mesh(),
    masked = mesh(),
    glass = mesh(),
    distant = mesh();
  const hiddenRoom = new T.InstancedMesh(new T.PlaneGeometry(), plain, 3);
  hiddenRoom.geometry.setDrawRange(3, 3);
  hiddenRoom.visible = parked.visible = false;
  hiddenRoom.userData.slotOrder = Uint32Array.of(2, 0, 1);
  hiddenRoom.setMatrixAt(1, new T.Matrix4().makeTranslation(1, 2, 3));
  masked.layers.set(1);
  glass.material = new T.MeshBasicMaterial({ depthWrite: false });
  distant.position.x = 150;
  scene.add(wall, hiddenRoom, parked, masked, glass, distant);
  const section = new Set([hiddenRoom]);
  sun.bake(scene, camera, 0, true, true, 12.5, section);
  const { draws, indexType } = passes[0];
  assert.equal(indexType, 'uint16');
  assert.deepEqual(
    draws.map((d) => d.args),
    [
      [36, 1, 0, 0, 0],
      [3, 3, 39, 24, 1],
    ],
  );
  assert.equal(hiddenRoom.visible, false);
  assert.equal(parked.visible, false);
  assert.deepEqual([...world.order.written], [0, 2, 0, 1]);
  assert.deepEqual(
    [world.instances.written[2 * 16 + 3], world.instances.written[2 * 16 + 7], world.instances.written[2 * 16 + 11]],
    [1, 2, 3],
  );
  const [light, instances] = draws[0].groups[0];
  assert.equal(instances, world.instances);
  assert.deepEqual([...light.written.slice(16)], [0, 0, 58, 12.5]);
  const vp = new T.Matrix4().fromArray(light.written);
  // Check both frustum endpoints against the bottom-up map convention,
  // converted into WebGPU viewport coordinates with Y reflected once.
  for (const [x, y, z, expected] of [
    [-32, -18, 57, [0, 0, 0]],
    [32, 18, -54, [sunWidth, sunHeight, 65535]],
  ]) {
    const q = new T.Vector3(x, y, z).applyMatrix4(vp);
    const pixel = [((q.x + 1) * sunWidth) / 2, ((1 - -q.y) * sunHeight) / 2, ((q.z + 1) * 65535) / 2];
    pixel.forEach((v, i) => assert.ok(Math.abs(v - expected[i]) < 0.01));
  }
  assert.ok(world.rows[1].frame < 0);
  hiddenRoom.setMatrixAt(1, new T.Matrix4().makeTranslation(4, 5, 6));
  hiddenRoom.instanceMatrix.needsUpdate = true;
  world.enter(hiddenRoom, 1);
  world.flush();
  assert.deepEqual(
    [world.instances.written[1 * 16 + 3], world.instances.written[1 * 16 + 7], world.instances.written[1 * 16 + 11]],
    [4, 5, 6],
  );
  sun.bake(scene, camera, 1, true, true, 12.75);
  assert.equal(passes[1].draws.length, 1);
});

test('transparent ink uses its real coverage texture, opaque ink avoids an upload', async (t) => {
  const { scene, camera, sun, passes } = await stage(t);
  const print = new T.Texture(),
    ink = [new T.Vector4(0, 0, 0, 0), new T.Vector4(1, 1, 1, 1)];
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    defines: { EDITION: 1, INK: true },
    uniforms: { diffuseTex: { value: print }, ink: { value: ink }, editionRows: { value: 14 } },
  });
  const paper = new T.Mesh(new T.PlaneGeometry(), material);
  scene.add(paper);
  sun.bake(scene, camera, 0, true, true, 0);
  ink[0].w = 1;
  sun.bake(scene, camera, 1, true, true, 0);
  const [[masked], [solid]] = passes.map((p) => p.draws);
  assert.equal(masked.groups[1], print);
  assert.equal(solid.groups[1], 'white');
  assert.equal(masked.groups[0][2].written[1], 14);
  assert.equal(masked.groups[0][2].written[3], Math.fround(0.018));
  assert.notEqual(masked.groups[0], solid.groups[0]);
  const opaqueMap = new T.Texture();
  opaqueMap.userData.opaque = true;
  const brick = new T.Mesh(
    new T.PlaneGeometry(),
    new T.ShaderMaterial({ uniforms: { diffuseTex: { value: opaqueMap } } }),
  );
  scene.add(brick);
  sun.bake(scene, camera, 0, true, true, 0);
  assert.equal(passes.at(-1).draws[1].groups[1], 'white');
});

test('interior art casts the same shadow before and after painting without sampling ink decals', async (t) => {
  const { scene, camera, sun, passes } = await stage(t);
  const art = new T.Texture(), lettering = new T.Texture();
  art.userData.opaque = true;
  lettering.userData.interiorDecal = true;
  art.userData.ensure = lettering.userData.ensure = () => assert.fail('unexpected paint');
  const ink = [new T.Vector4(0, 0, 0, 0), new T.Vector4(1, 1, 1, 1)];
  scene.add(
    new T.Mesh(new T.PlaneGeometry(), new T.ShaderMaterial({ uniforms: { diffuseTex: { value: art } } })),
    new T.Mesh(new T.PlaneGeometry(), new T.ShaderMaterial({
      transparent: true,
      uniforms: { diffuseTex: { value: lettering }, ink: { value: ink } },
    })),
  );
  sun.bake(scene, camera, 0, true, true, 0);
  delete art.userData.ensure;
  delete lettering.userData.ensure;
  sun.bake(scene, camera, 1, true, true, 0);
  for (const { draws } of passes) {
    assert.equal(draws.length, 1);
    assert.equal(draws[0].groups[1], 'white');
  }
});

function cloneFootfalls() {
  const clone = T.UniformsUtils.clone(footfallUniforms);
  // Three shares vectors nested in array uniforms in some versions.
  for (const u of Object.values(clone)) if (Array.isArray(u.value)) u.value = u.value.map((v) => v.clone());
  return clone;
}

test('moving strip keeps WGSL matrix padding, both shoes and all eight actors, then clears stale counts', async (t) => {
  const { sun, passes, device } = await stage(t);
  const uniforms = cloneFootfalls();
  const proxies = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), new T.MeshBasicMaterial(), 8 * 13);
  const encoder = device.createCommandEncoder();
  uniforms.movingCount.value = uniforms.soleCount.value = 8;
  uniforms.movingView.value.set(1, 2, 3, 4, 5, 6, 7, 8, 9);
  uniforms.movingCentre.value[7].set(10, 11, 12, 13);
  uniforms.soleBase.value[7].set(14, 15, 16, 17);
  uniforms.soleHeel.value[14].set(18, 19, 20, 21);
  uniforms.soleAxis.value[15].set(22, 23, 24, 25);
  proxies.setMatrixAt(103, new T.Matrix4().makeTranslation(7, 8, 9));
  sun.actors(proxies, uniforms);
  sun.encodeActors(encoder);
  sun.encodeActors(encoder);
  assert.equal(passes.length, 1, 'garden, street and eye share one depth draw per pose');
  sun.actors(proxies, uniforms);
  sun.encodeActors(encoder);
  assert.equal(passes.length, 2, 'the following frame refreshes the pose');
  const data = sun.actorBuffer.written;
  assert.equal(data.byteLength, 1024);
  assert.deepEqual([...data.slice(0, 16)], [8, 8, 0, 0, 1, 4, 7, 0, 2, 5, 8, 0, 3, 6, 9, 0]);
  assert.deepEqual([...data.slice(44, 48)], [10, 11, 12, 13]);
  assert.deepEqual([...data.slice(76, 80)], [14, 15, 16, 17]);
  assert.deepEqual([...data.slice(136, 140)], [18, 19, 20, 21]);
  assert.deepEqual([...data.slice(204, 208)], [22, 23, 24, 25]);
  assert.deepEqual(passes[0].depth.view.texture.size, [actorWidth, 2 * sunHeight]);
  assert.equal(passes[0].indexType, 'uint16');
  assert.deepEqual(passes[0].draws[0].args, [proxies.geometry.index.count, 104]);
  assert.deepEqual([...passes[0].vertices[1].written.slice(-4)], [7, 8, 9, 1]);
  proxies.count = uniforms.movingCount.value = 0;
  sun.actors(proxies, uniforms);
  sun.encodeActors(encoder);
  assert.deepEqual([...sun.actorBuffer.written.slice(0, 2)], [8, 0]);
  uniforms.soleCount.value = 0;
  sun.actors(proxies, uniforms);
  sun.encodeActors(encoder);
  assert.deepEqual([...sun.actorBuffer.written.slice(0, 2)], [0, 0]);
  assert.ok(sun.actorBuffer.written.subarray(208).every((v) => v === 0));
  assert.equal(passes.length, 2);
});

test('contact and projected shadow masks keep overlaps, cell edges and outlying actors', async (t) => {
  const { sun } = await stage(t);
  const u = cloneFootfalls();
  u.movingCount.value = u.soleCount.value = 8;
  const centres = [-75, -20, -12, -0.00001, 4.01, 20, 92, 3.99999];
  for (const [i, x] of centres.entries()) {
    u.soleBase.value[i].set(x, 7, -x, 1 + i);
    u.movingCentre.value[i].set(-x, x, 8, 0.5 + i);
  }
  function refresh() {
    sun.actors({ count: 0 }, u);
    const masks = new Uint32Array(sun.actorBuffer.written.buffer, 208 * 4);
    const cell = (x) => Math.max(0, Math.min(11, Math.trunc(Math.fround(Math.fround(x) * 0.25 + 6))));
    return (a, b, axis) => masks[4 * cell(a) + axis] & masks[4 * cell(b) + axis + 1];
  }
  const hits = refresh();
  for (const [i, x] of centres.entries()) {
    for (const s of [-1, 1]) {
      const delta = s * Math.sqrt(0.94) / (1 + i);
      assert.ok(hits(x + delta, -x, 0) & (1 << i));
      assert.ok(hits(x, -x + delta, 0) & (1 << i));
      assert.ok(hits(-x + s * 0.69 / (0.5 + i), x - s * 0.96 / (0.5 + i), 2) & (1 << i));
    }
  }
  assert.equal(hits(4, -4, 0), (1 << 4) | (1 << 7));
  assert.equal(hits(-4, 4, 2), (1 << 4) | (1 << 7));
  assert.equal(hits(16, 16, 0), 0);
  assert.equal(hits(16, 16, 2), 0);
  u.movingCount.value = 0;
  u.soleCount.value = 1;
  u.soleBase.value[0].set(4, 0, -4, 1);
  const moved = refresh();
  assert.equal(moved(4, -4, 0), 1);
  assert.equal(moved(-4, 4, 2), 0);
  assert.equal(moved(-75, 75, 0), 0);
});

test('light cameras share the caster pipeline and keep every D16 tile through batch boundaries', async (t) => {
  const { sun, passes, copies } = await stage(t);
  const target = { texture: { format: 'depth16unorm' } };
  const box = new T.Mesh(new T.BoxGeometry(), new T.MeshBasicMaterial());
  // A visible section in the lamp view may be hidden in the eye camera.
  box.visible = false;
  const views = Array.from({ length: 67 }, (_, i) => ({
    vp: new T.Matrix4(),
    eye: new T.Vector3(1, 2, i),
    meshes: [box],
    viewport: [(i % 16) * 160, (i >> 4) * 160, 160, 160],
  }));
  await sun.bakeViews(target, views, 3.75);
  assert.deepEqual(passes.map((pass) => pass.depth.depthLoadOp), ['clear', 'load']);
  assert.deepEqual(passes.flatMap((p) => p.draws.map((d) => d.viewport.slice(0, 4))), views.map((v) => v.viewport));
  assert.equal(copies.length, 0);
  for (const pass of passes) {
    assert.equal(pass.depth.view, target);
    pass.draws.forEach((d, i) => assert.equal(d.offset, 256 * i));
  }
  const data = passes[1].draws[0].groups[0][0].written;
  for (let i = 0; i < 3; i++)
    assert.deepEqual([...data.slice(64 * i + 16, 64 * i + 20)], [1, 2, 64 + i, 3.75]);
});

test('guarded light batches can resume a single heavy camera without dropping or duplicating draws', async (t) => {
  const { sun, passes, events } = await stage(t);
  const target = { texture: { format: 'depth16unorm' } };
  const box = new T.Mesh(new T.BoxGeometry(), new T.MeshBasicMaterial());
  const many = new T.InstancedMesh(new T.PlaneGeometry(1, 1, 16, 16), box.material, 4096);
  many.frustumCulled = false;
  const culled = new T.Mesh();
  culled.material.visible = false;
  const views = Array.from({ length: 20 }, (_, i) => ({
    vp: new T.Matrix4(), eye: new T.Vector3(1, 2, i),
    meshes: i ? [box] : [box, ...Array(4095).fill(culled), many, box],
    viewport: [0, 32 * i, 32, 32],
  }));
  await sun.bakeViews(target, views, 1.5);
  const project = p => p.draws.map(d => [d.args, d.viewport]);
  const reference = passes.flatMap(project);
  passes.length = events.length = 0;
  const checkpoints = [];
  await sun.bakeViews(target, views, 1.5, false, async (name, drain) => {
    assert.equal(drain, true);
    assert.equal(events.at(-1), 'submit');
    const before = passes.length;
    await Promise.resolve();
    assert.equal(passes.length, before);
    checkpoints.push(name);
  });
  assert.deepEqual(passes.flatMap(project), reference);
  assert.deepEqual(passes.map(p => p.depth.depthLoadOp), ['clear', 'load', 'load', 'load']);
  assert.deepEqual(checkpoints, [
    'Window shadows 1/20', 'Window shadows 1/20', 'Window shadows 16/20', 'Window shadows 20/20',
  ]);
});

test('guarded light batches skip empty lists and stop submitting when the drain fails', async (t) => {
  const { sun, passes } = await stage(t);
  const target = { texture: { format: 'depth16unorm' } };
  const view = { vp: new T.Matrix4(), eye: new T.Vector3(), meshes: [], viewport: [0, 0, 16, 16] };
  const checkpoint = async (name, drain) => {
    assert.equal(drain, true);
    assert.equal(name, 'Lamp shadows 16/20');
    throw Error('Lost device');
  };
  await sun.bakeViews(target, [], 0, true, checkpoint);
  assert.equal(passes.length, 0);
  await assert.rejects(sun.bakeViews(target, Array(20).fill(view), 0, true, checkpoint), /Lost device/);
  assert.equal(passes.length, 1);
});
