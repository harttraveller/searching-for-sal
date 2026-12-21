import { cutawayMask } from '../src/photography.js';
import { afterOpening } from '../src/gpu/visibility.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { createScene, DRAW_WORDS, VISIBILITY_RANGE } from '../src/gpu/scene.js';
import { registerPrint } from '../src/print-visibility.js';
import { createView, depthFormat, encodeViews, format } from '../src/gpu/view.js';

// Record the upload, dispatch and execution offsets, including replays
// of earlier bundles. Use real scene slots to exercise hidden sun casters.
function stage(t, firstInstance = true) {
  const noop = () => {};
  for (const [name, value] of Object.entries({
    GPUBuffer: class {
      constructor(desc) {
        Object.assign(this, desc);
      }
      destroy() {}
    },
    GPUTextureUsage: { COPY_SRC: 1, TEXTURE_BINDING: 4, STORAGE_BINDING: 8, RENDER_ATTACHMENT: 16 },
    GPUBufferUsage: { COPY_SRC: 4, COPY_DST: 8, INDEX: 16, VERTEX: 32, UNIFORM: 64, STORAGE: 128, INDIRECT: 256 },
  })) {
    if (name in globalThis) continue;
    globalThis[name] = value;
    t.after(() => delete globalThis[name]);
  }
  const uploads = [],
    dispatches = [],
    events = [],
    passes = [];
  const pipeline = { getBindGroupLayout: noop };
  function renderPass(desc, bundle = false) {
    const calls = [],
      bundles = [];
    const viewports = [], scissors = [];
    const mask = (bundle ? desc.colorFormats : desc.colorAttachments).length === 0;
    if (!bundle) {
      events.push(mask ? 'depth' : 'color');
      passes.push({ ...desc, calls, bundles, viewports, scissors });
    }
    let base = 0,
      program,
      shading,
      paint;
    return {
      setViewport(...rect) { viewports.push(rect); },
      setScissorRect(...rect) { scissors.push(rect); },
      draw(n, instances) {
        if (program === 'Window apertures') {
          assert.equal(n, 4);
          passes.at(-1).apertures = instances;
        } else assert.equal(n, 3);
      },
      setPipeline(p) {
        assert.equal(p === 'blocker' || p === 'solidDepth' || p === 'Window apertures', mask);
        program = p;
      },
      setBindGroup(i, group) {
        if (i === 0) shading = group;
        else paint = group;
      },
      setIndexBuffer: noop,
      end: noop,
      setVertexBuffer(i, buffer, offset = 0) {
        if (i === 1) base = offset;
      },
      drawIndexedIndirect(commands, offset) {
        assert.ok(offset + 20 <= commands.size);
        assert.ok(program && shading && paint);
        calls.push({ offset, base, program, shading, paint });
      },
      finish: () => ({ desc, calls }),
      executeBundles(list) {
        for (const b of list) {
          assert.deepEqual(b.desc.colorFormats, mask ? [] : [format]);
          assert.equal(b.desc.depthStencilFormat, depthFormat);
          assert.equal(b.desc.sampleCount, desc.depthStencilAttachment.view.description.sampleCount);
          bundles.push(b);
          calls.push(...b.calls);
        }
      },
    };
  }
  let response;
  const device = {
    limits: { maxStorageBufferBindingSize: 128 << 20 },
    createBuffer: (desc) => new GPUBuffer(desc),
    createTexture: (description) => ({
      width: description.size[0],
      height: description.size[1],
      createView: () => ({ description }),
      destroy: noop,
    }),
    createComputePipeline: () => pipeline,
    createRenderPipeline: ({ label }) => label === 'Window apertures' ? label : pipeline,
    createShaderModule: noop,
    createBindGroup: ({ entries }) => entries.map((e) => e.resource),
    createRenderBundleEncoder: (desc) => renderPass(desc, true),
    queue: {
      writeBuffer(buffer, offset, data, start = 0, n = data.length - start) {
        assert.ok(offset + n * 4 <= buffer.size);
        if (buffer.label.endsWith(' draws')) uploads.push(n * 4);
        if (buffer.label.endsWith(' active')) buffer.ids = data.slice(start, start + n);
        if (buffer.label.endsWith(' camera')) {
          response = [...data.subarray(32, 36)];
          buffer.screen = [...data.subarray(88, 90)];
          buffer.viewport = [...data.subarray(16, 20)];
        }
        if (buffer.label.endsWith(' camera')) buffer.controls = [...new Uint32Array(data.buffer, 320, 4)];
      },
    },
  };
  const encoder = {
    beginRenderPass: (desc) => renderPass(desc),
    beginComputePass({ label }) {
      const visibility = label.endsWith(' visibility');
      if (!visibility) events.push(label);
      let bindings;
      return {
        setPipeline: noop,
        setBindGroup(i, group) {
          bindings = group;
        },
        end: noop,
        dispatchWorkgroups(count) {
          if (!visibility) return;
          const [x, y] = bindings[0].buffer.controls;
          const small = x >>> 2, start = y >>> 1;
          const size = small + count - Math.ceil(small / 64);
          assert.ok(size > 0 && count > 0);
          const ids = [...bindings[7].buffer.ids.slice(start, start + size)];
          assert.equal(ids.length, size);
          dispatches.push({ count, ids, small, phase: y & 1 });
          events.push(['visibility', x & 3, y & 1]);
        },
      };
    },
  };
  const camera = new T.PerspectiveCamera(60, 1, 0.01, 100);
  const scene = new T.Scene(),
    geometry = new T.PlaneGeometry();
  const world = createScene(device, scene);
  t.after(() => world.destroy());
  function mesh(count = 1, transparent = false) {
    const m = new T.InstancedMesh(geometry, new T.ShaderMaterial({ transparent }), count);
    m.frustumCulled = false;
    scene.add(m);
    return m;
  }
  for (let i = 0; i < 5; i++) {
    const hidden = mesh(7);
    hidden.visible = false;
    world.enter(hidden, -1);
  }
  world.flush();
  const state = {
    device,
    world,
    scene,
    firstInstance,
    revision: 0,
    mode: 'hiz',
    views: {},
    windy: [],
    pipelines: { cull: pipeline, solidDepth: 'blocker', blocker: 'blocker', opaque: 'opaque', covered: 'covered', prime: 'prime', alpha: 'alpha', add: 'add' },
    textures: { get: (map) => map ?? geometry, mipChain: () => noop },
    wind: {},
    exposure: {},
    cube: { view: {}, blank: {} },
    sun: {},
    lamps: {},
    maps: {},
    ao: Array(5).fill({}),
    billboards: { begin: noop, draw: noop },
    points: { begin: noop, draw: noop },
  };
  state.pipelines.eye = state.pipelines;
  for (const k of ['west', 'east', 'wet', 'silver']) state.views[k] = { color: {} };
  const vector = new T.Vector3();
  const common = new Proxy(
    {
      sunMatrix: { value: [new T.Matrix4(), new T.Matrix4()] },
    },
    { get: (obj, key) => obj[key] ?? { value: vector } },
  );
  function view(id, width = 8, height = 8) {
    const v = createView(state, id, width, height);
    t.after(() => v.destroy());
    return v;
  }
  function run(v, frame, gain = 1) {
    v.collect(camera, null, v.id === 'eye' || v.id === 'streetscape' ? 0 : 2, frame);
    world.flush();
    const stats = { commands: 0, instances: 0, triangles: 0, recorded: 0, bundles: 0, views: [] };
    v.encode(encoder, common, gain, stats);
    const eye = v.id === 'eye';
    assert.equal(v.color.description.sampleCount, 1);
    const hardware = eye && state.msaaEye && !state.pairedEye;
    assert.equal(v.depth.description.sampleCount, hardware ? 4 : 1);
    for (const p of passes) {
      if (p.label === 'Eye pair resolve') {
        assert.equal(p.colorAttachments[0].view, v.color);
        assert.equal(p, passes.at(-1));
        continue;
      }
      assert.equal(p.depthStencilAttachment.view, v.depth);
      const [color] = p.colorAttachments;
      if (!color) continue;
      assert.equal(color.view.description.sampleCount, hardware ? 4 : 1);
      const resolve = hardware && p === passes.at(-1);
      assert.equal(color.resolveTarget, resolve ? v.color : undefined);
      assert.equal(color.storeOp, resolve ? 'discard' : 'store');
    }
    const bytes = v.metaBytes,
      count = v.dispatchCount;
    assert.equal(uploads.splice(0).reduce((a, b) => a + b, 0), bytes);
    const work = dispatches.splice(0);
    const hierarchical = ['hiz', 'prepass'].includes(state.mode);
    if (hierarchical && !state.originalVisibility) {
      const ids = work.flatMap((pass) => pass.ids);
      assert.equal(ids.length, count);
      assert.equal(new Set(ids).size, count);
      for (const { ids, phase, small } of work) {
        for (const [lane, id] of ids.entries()) {
          const k = id * DRAW_WORDS;
          assert.equal(phase, !v.data[k] || (v.data[k + 15] & 2) ? 0 : 1);
          assert.equal(lane < small, v.data[k] <= 4);
        }
      }
    } else assert.deepEqual(work.map((d) => d.count), !count ? [] : hierarchical ? [count, count] : [count]);
    const draws = passes.flatMap((p) => p.calls.map((c) => [c.offset, c.base]));
    assert.equal(stats.commands, draws.length);
    assert.equal(stats.bundles, passes.flatMap((p) => p.bundles).length);
    return { draws, stats, response, passes: passes.splice(0), events: events.splice(0), work };
  }
  return { state, world, view, mesh, run, common, camera };
}

test('sun-only residency stays out of both camera passes and hidden bundle members become empty', (t) => {
  const { world, view, mesh, run } = stage(t);
  const eye = view('eye');
  assert.deepEqual(run(eye, 1).draws, []);
  assert.equal(eye.recordCount, 0);
  const a = mesh(3),
    glass = mesh(1, true),
    b = mesh(2);
  world.enter(b, -2).draw.windBase = 87;
  const first = run(eye, 2);
  assert.equal(world.rows.length, 8);
  assert.equal(eye.recordCount, 3);
  assert.deepEqual(first.draws, [
    [0, 0],
    [40, 0],
    [20, 0],
  ]);
  assert.equal(first.stats.instances, 6);
  assert.equal(eye.data[7], 37);
  assert.equal(eye.data[2 * DRAW_WORDS + 7], 35);
  assert.equal(eye.data[2 * DRAW_WORDS + 11], 87);
  a.visible = false;
  const second = run(eye, 3);
  assert.deepEqual(second.draws, first.draws);
  assert.equal(second.stats.recorded, 0);
  assert.equal(second.stats.instances, 3);
  assert.equal(eye.data[0], 0);
  assert.equal(eye.recordCount, 3);
  glass.visible = b.visible = false;
  assert.equal(run(eye, 4).stats.instances, 0);
  assert.ok(eye.data.every((v) => v === 0));
});

test('diagnostics retain the submitted mesh and instance counts during asynchronous readback', (t) => {
  const { view, mesh, run } = stage(t);
  const eye = view('eye');
  const wall = mesh(3), pane = mesh(1, true), table = mesh(2);
  run(eye, 1);
  const shot = eye.inspectDraws(true);
  wall.visible = false;
  run(eye, 2);
  assert.deepEqual(shot.meshes, [wall, pane, table]);
  assert.deepEqual([...shot.counts], [3, 1, 2]);
  const next = eye.inspectDraws(false);
  assert.equal(next.meshes, null);
  assert.deepEqual([...next.counts], [0, 1, 2]);
});

test('two view orders preserve physical slot offsets without indirect first-instance support', (t) => {
  const { state, view, mesh, run } = stage(t, false);
  state.mode = 'direct';
  const eye = view('eye'),
    west = view('west');
  const a = mesh(3),
    b = mesh(2);
  a.visible = false;
  assert.deepEqual(run(west, 1).draws, [[0, 35 * 8]]);
  a.visible = true;
  assert.deepEqual(run(eye, 1).draws, [
    [0, 37 * 8],
    [20, 35 * 8],
  ]);
  assert.equal(west.recordCount, 1);
  assert.deepEqual(run(west, 2).draws, [
    [0, 35 * 8],
    [20, 37 * 8],
  ]);
  assert.equal(west.recordCount, 2);
  assert.equal(eye.data[0], 3);
  assert.equal(west.data[0], 2);
  b.visible = false;
  assert.equal(run(west, 3).stats.instances, 3);
  assert.equal(west.data[0], 0);
});

test('a one-command arena fits a high scene ID and rejects a second distinct record', (t) => {
  const { world, view, mesh, run } = stage(t);
  world.limit = 1;
  const eye = view('eye');
  mesh();
  assert.deepEqual(run(eye, 1).draws, [[0, 0]]);
  assert.deepEqual(run(eye, 2).draws, [[0, 0]]);
  mesh(1, true);
  assert.throws(() => run(eye, 3), /view capacity/);
  assert.equal(eye.recordCount, 1);
});

test('visibility packs partial groups separately per phase and clears hidden commands before depth', (t) => {
  const { state, view, mesh, run } = stage(t);
  state.mode = 'prepass';
  const eye = view('eye');
  const detail = Array.from({ length: 65 }, () => mesh(4));
  mesh(5);
  mesh(3).name = 'box:white:slab:street';
  mesh(9).name = 'box:white:slab:street';
  const first = run(eye, 1);
  assert.deepEqual(first.work.map((p) => p.count), [2, 3]);
  assert.deepEqual(first.stats.visibility, { wholeListGroups: 136, groups: 5, small: 66, deferred: 0 });
  detail[0].visible = false;
  const second = run(eye, 2);
  assert.ok(second.work[0].ids.includes(0));
  assert.deepEqual(second.work.map((p) => p.count), [2, 2]);
  state.originalVisibility = true;
  assert.deepEqual(run(eye, 3).work.map((p) => p.count), [67, 67]);
  state.originalVisibility = false;
  detail[0].visible = true;
  assert.deepEqual(run(eye, 4).draws, first.draws);
});

for (const firstInstance of [false, true]) {
  test(`large eye batches preserve physical offsets and clear inactive tails, firstInstance=${firstInstance}`, (t) => {
    const { state, view, mesh, run } = stage(t, firstInstance);
    state.mode = 'prepass';
    const eye = view('eye'), west = view('west');
    const n = VISIBILITY_RANGE, total = 2 * n + 3, boxes = mesh(total);
    const first = run(eye, 1);
    assert.equal(first.stats.instances, total);
    assert.deepEqual([...eye.inspectDraws(false).counts], [n, n, 3]);
    assert.deepEqual(eye.inspectDraws(true).meshes, [boxes, boxes, boxes]);
    assert.deepEqual([0, 1, 2].map((i) => eye.data[i * DRAW_WORDS + 12]), [0, n, 2 * n]);
    const base = eye.data[7];
    for (const [offset, vertex] of first.draws)
      assert.equal(vertex, firstInstance ? 0 : 8 * (base + offset / 20 * n));
    run(west, 1);
    assert.deepEqual([...west.inspectDraws(false).counts], [total]);
    boxes.count = n;
    assert.deepEqual(run(eye, 2).draws, first.draws);
    assert.deepEqual([...eye.inspectDraws(false).counts], [n, 0, 0]);
    boxes.count = total;
    assert.equal(run(eye, 3).stats.instances, total);
    state.originalVisibility = true;
    run(eye, 4);
    assert.deepEqual([...eye.inspectDraws(false).counts], [total, 0, 0]);
    state.originalVisibility = false;
    run(eye, 5);
    assert.deepEqual([...eye.inspectDraws(false).counts], [n, n, 3]);
  });
}

test('extra ranges never push the last mesh of a room behind another room', (t) => {
  const { state, view, mesh, run } = stage(t);
  state.mode = 'prepass';
  const eye = view('eye');
  mesh(VISIBILITY_RANGE + 1).name = 'box:white:lit:a';
  for (let i = 0; i < 30; i++) mesh().name = 'box:white:lit:a';
  mesh().name = 'box:white:lit:b';
  mesh().name = 'box:white:lit:a';
  const { passes } = run(eye, 1);
  // The first source owns slots 0 and 1. B arrives before A's final
  // source, but the entire first room still draws before B.
  assert.deepEqual(passes[1].calls.slice(-2).map((c) => c.offset / 20), [33, 32]);
});

test('a cached ground draw reevaluates eligibility when texture coverage changes', (t) => {
  const { state, view, mesh, run } = stage(t);
  state.mode = 'prepass';
  const eye = view('eye'), ground = mesh();
  state.pipelines.road = 'road';
  ground.name = 'box:stone:ground:street';
  ground.material.defines.GROUND = true;
  const map = { userData: { opaque: true } };
  ground.material.uniforms.diffuseTex = { value: map };
  const deferred = (frame) => run(eye, frame).stats.visibility.deferred;
  assert.equal(deferred(1), 1);
  map.userData.opaque = false;
  assert.equal(deferred(2), 0);
  map.userData.opaque = true;
  assert.equal(deferred(3), 1);
  state.originalVisibility = true;
  assert.equal(deferred(4), 0);
});

test('only planar reflections defer blocker lighting in hiz mode', (t) => {
  const { view, mesh, run } = stage(t);
  mesh().name = 'box:white:slab:street';
  mesh();
  for (const id of ['eye', 'streetscape', 'wet', 'west', 'east', 'silver']) {
    const [first, second] = run(view(id), 1).passes;
    const planar = id !== 'eye' && id !== 'streetscape';
    assert.equal(first.colorAttachments.length, planar ? 0 : 1);
    assert.equal(second.colorAttachments[0].loadOp, planar ? 'clear' : 'load');
    assert.equal(second.depthStencilAttachment.depthLoadOp, 'load');
    assert.deepEqual(first.calls.map((c) => c.offset), [0]);
    assert.deepEqual(second.calls.map((c) => c.offset), planar ? [0, 20] : [20]);
  }
});

test('the eye prepass shades in the same opaque and transparent order as a single pass', (t) => {
  const { state, view, mesh, run } = stage(t);
  state.mode = 'prepass';
  const eye = view('eye');
  mesh();
  const glass = mesh(1, true);
  glass.name = 'box:white:slab:street';
  glass.renderOrder = 2;
  mesh(2).name = 'box:white:slab:street';
  const thin = mesh();
  thin.name = 'box:white:slab:street';
  thin.material.depthWrite = false;
  const glow = mesh(1, true);
  glow.material.blending = T.AdditiveBlending;
  mesh(3).name = 'plane:white:ground:street';

  const first = run(eye, 1);
  const [depth, color] = first.passes;
  assert.deepEqual(first.events, [['visibility', 2, 0], 'depth', 'Hi-Z', ['visibility', 2, 1], 'color']);
  assert.equal(depth.depthStencilAttachment.view, eye.depth);
  assert.equal(depth.depthStencilAttachment.depthLoadOp, 'clear');
  assert.equal(depth.depthStencilAttachment.depthClearValue, 0);
  assert.equal(depth.depthStencilAttachment.depthStoreOp, 'store');
  assert.equal(color.depthStencilAttachment.view, eye.depth);
  assert.equal(color.depthStencilAttachment.depthLoadOp, 'load');
  assert.equal(color.colorAttachments[0].loadOp, 'clear');
  const order = (pass) => pass.calls.map((c) => [c.program, c.offset / 20]);
  assert.deepEqual(order(depth), [['blocker', 2], ['blocker', 5]]);
  assert.deepEqual(order(color), [
    ['prime', 0], ['prime', 3],
    ['covered', 2], ['covered', 5], ['covered', 0], ['covered', 3], ['add', 4], ['alpha', 1],
  ]);
  const flags = Array.from({ length: 6 }, (_, i) => eye.data[i * DRAW_WORDS + 15] & 2);
  assert.deepEqual(flags, [0, 0, 2, 0, 0, 2]);
  assert.equal(first.stats.instances, 9);
  assert.equal(first.stats.triangles, 18);

  let frame = 1;
  for (const mode of ['direct', 'bundle', 'frustum']) {
    state.mode = mode;
    const result = run(eye, ++frame);
    assert.deepEqual(result.events, [['visibility', mode === 'frustum' ? 1 : 0, 0], 'color']);
    const [single] = result.passes;
    assert.equal(single.depthStencilAttachment.depthLoadOp, 'clear');
    assert.deepEqual(order(single), order(color).filter(([program]) => program !== 'prime'));
    assert.equal(result.stats.bundles, mode === 'direct' ? 0 : color.bundles.length - 2);
  }
});

test('depth and color bundles share current draw bindings and invalidate together across mode switches', (t) => {
  const { state, view, mesh, run } = stage(t, false);
  const west = view('west');
  const slab = () => {
    const m = mesh(2);
    m.name = 'box:white:slab:street';
    return m;
  };
  const a = slab();
  slab();
  const first = run(west, 1);
  assert.equal(first.stats.recorded, 2);
  assert.deepEqual(first.draws, [
    [0, 35 * 8], [20, 37 * 8],
    [0, 35 * 8], [20, 37 * 8],
  ]);
  a.visible = false;
  const replay = run(west, 2);
  assert.equal(replay.stats.recorded, 0);
  assert.equal(west.data[0], 0);
  for (const i of [0, 1]) assert.equal(replay.passes[i].bundles[0], first.passes[i].bundles[0]);

  a.visible = true;
  a.material.map = new T.Texture();
  const paint = run(west, 3);
  assert.equal(paint.stats.recorded, 2);
  for (const pass of paint.passes) assert.equal(pass.calls[0].paint, a.material.map);

  // A revision during a single-pass frame must also retire the dormant
  // depth bundle. It may refer to a wind buffer that no longer exists.
  state.mode = 'frustum';
  state.wind.outputBuffer = new GPUBuffer({ size: 256 });
  state.revision++;
  const single = run(west, 4);
  assert.equal(single.stats.recorded, 1);
  state.mode = 'hiz';
  const resumed = run(west, 5);
  assert.equal(resumed.stats.recorded, 1);
  assert.equal(resumed.passes[1].bundles[0], single.passes[0].bundles[0]);
  for (const pass of resumed.passes) assert.equal(pass.calls[0].shading[3].buffer, state.wind.outputBuffer);

  slab();
  const grown = run(west, 6);
  assert.equal(grown.stats.recorded, 2);
  for (const pass of grown.passes) assert.deepEqual(pass.calls.map((c) => c.offset), [0, 20, 40]);
});


test('a simultaneous room and hour change bakes all six faces under the last eye response', (t) => {
  const { view, run, common } = stage(t);
  const probe = view('streetscape'), eye = view('eye'), mirror = view('west');
  common.eyeWhite = { value: new T.Vector3(1, 0.75, 1.25) };
  assert.deepEqual(run(probe, 1.125, 1.5).response, [1, 1, 1, 1]);
  assert.deepEqual(run(eye, 1, 1.5).response, [1, 0.75, 1.25, 1.5]);
  common.eyeWhite.value.set(0.75, 1, 1.125);
  const resized = view('eye');
  assert.deepEqual(run(mirror, 2, 2.5).response, [0.75, 1, 1.125, 2.5]);
  for (let i = 1; i <= 6; ++i) {
    assert.deepEqual(run(probe, 2 + i / 8, 2.5).response, [1, 0.75, 1.25, 1.5]);
  }
  assert.deepEqual(run(resized, 2, 2.5).response, [0.75, 1, 1.125, 2.5]);
  assert.deepEqual(run(probe, 3.125, 1).response, [0.75, 1, 1.125, 2.5]);
});

test('eviction replaces just the affected depth and color bundles when a hidden group returns', (t) => {
  const { state, view, mesh, run } = stage(t);
  const west = view('west');
  const slab = (room) => {
    const m = mesh();
    m.name = 'box:white:slab:' + room;
    m.material.map = { lifetime: { retired: false } };
    return m;
  };
  const wall = slab('flat'), dormant = slab('flat'), street = slab('street');
  const first = run(west, 1);
  assert.equal(first.stats.recorded, 4);
  wall.visible = dormant.visible = false;
  dormant.material.map.lifetime.retired = true;
  state.paintRevision = 1;
  assert.equal(run(west, 2).stats.recorded, 0);
  wall.visible = true;
  const back = run(west, 3);
  assert.equal(back.stats.recorded, 2);
  for (const [i, pass] of back.passes.entries()) {
    assert.notEqual(pass.bundles[0], first.passes[i].bundles[0]);
    assert.equal(pass.bundles[1], first.passes[i].bundles[1]);
    assert.notEqual(pass.calls[1].paint, dormant.material.map);
    assert.equal(pass.calls[2].paint, street.material.map);
  }
  assert.equal(run(west, 4).stats.recorded, 0);
  dormant.material.map = new T.Texture();
  dormant.visible = true;
  assert.equal(run(west, 5).stats.recorded, 2);
});

test('replacing retired paint in direct mode also retires both cached passes', (t) => {
  const { state, view, mesh, run } = stage(t);
  const west = view('west');
  const hidden = mesh();
  hidden.name = mesh().name = 'box:white:slab:flat';
  hidden.material.map = { lifetime: { retired: false } };
  const cached = run(west, 1);
  assert.equal(cached.stats.recorded, 2);
  hidden.visible = false;
  hidden.material.map.lifetime.retired = true;
  state.paintRevision = 1;
  state.mode = 'direct';
  assert.equal(run(west, 2).stats.recorded, 0);
  state.mode = 'hiz';
  const back = run(west, 3);
  assert.equal(back.stats.recorded, 2);
  for (const [i, pass] of back.passes.entries()) {
    assert.notEqual(pass.bundles[0], cached.passes[i].bundles[0]);
    assert.notEqual(pass.calls[0].paint, hidden.material.map);
  }
  assert.equal(run(west, 4).stats.recorded, 0);
});

test('a back-facing sign skips eye uploads while a mirror and a changed instance still get the paint', (t) => {
  const { state, view, mesh, run } = stage(t);
  const sign = mesh();
  const matrix = new T.Matrix4().makeScale(-1, 1, 1).setPosition(0, 0, -3);
  sign.setMatrixAt(0, matrix);
  sign.geometry.computeBoundingBox();
  sign.computeBoundingSphere();
  sign.frustumCulled = true;
  sign.matrixWorldAutoUpdate = false;
  sign.material.defines.SIGN = 1;
  sign.material.map = new T.Texture();
  registerPrint(sign, {}, matrix, 'sign');
  const eye = view('eye'), mirror = view('silver');
  let requested = 0;
  state.textures.get = (map) => {
    if (map === sign.material.map) requested++;
    return map;
  };
  run(eye, 1);
  assert.equal(requested, 0);
  run(mirror, 2);
  assert.equal(requested, 1);
  sign.setMatrixAt(0, new T.Matrix4().makeTranslation(0, 0, -3));
  sign.instanceMatrix.needsUpdate = true;
  run(eye, 3);
  assert.equal(requested, 2);
});

test('only plain glass facing the eye uses the frontage shader, including cached draws', (t) => {
  const { state, view, mesh, run } = stage(t);
  state.pipelines.frontage = 'frontage';
  const eye = view('eye'), west = view('west');
  const map = new T.Texture();
  map.userData.opaque = true;
  const uniforms = { diffuseTex: { value: map }, ink: { value: null }, tiling: { value: 0 } };
  const pane = mesh(1, true);
  pane.material = new T.ShaderMaterial({ transparent: true, defines: { FRONTAGE: 1 }, uniforms });
  const programs = (v, frame) => run(v, frame).passes.at(-1).calls.map((c) => c.program);
  assert.deepEqual(programs(eye, 1), ['frontage']);
  assert.deepEqual(programs(west, 2), ['alpha']);
  assert.equal(run(eye, 3).stats.recorded, 0);
  uniforms.tiling.value = 0.5;
  assert.deepEqual(programs(eye, 4), ['alpha']);
  uniforms.tiling.value = 0;
  assert.deepEqual(programs(eye, 5), ['frontage']);
  uniforms.ink.value = [new T.Vector4(1, 1, 1, 1), new T.Vector4(0, 0, 0, 0)];
  assert.deepEqual(programs(eye, 6), ['alpha']);
  uniforms.ink.value = null;
  assert.deepEqual(programs(eye, 7), ['frontage']);
  map.userData.opaque = false;
  assert.deepEqual(programs(eye, 8), ['alpha']);
  map.userData.opaque = true;
  assert.deepEqual(programs(eye, 9), ['frontage']);
  // Blend groups are assigned when a mesh first enters the view.
  pane.visible = false;
  const glow = mesh(1, true);
  glow.material = new T.ShaderMaterial({ transparent: true, defines: { FRONTAGE: 1 }, uniforms, blending: T.AdditiveBlending });
  assert.deepEqual(programs(eye, 10), ['add']);
});

test('in-place ink changes invalidate the opaque pipeline without changing draw order', (t) => {
  const { state, view, mesh, run } = stage(t);
  state.pipelines.covered = 'covered';
  const mirror = view('west');
  const prop = mesh();
  const sign = mesh();
  const ink = [new T.Vector4(1, 1, 1, 1), new T.Vector4(0, 0, 0, 1)];
  sign.material = new T.ShaderMaterial({ uniforms: { ink: { value: ink } } });
  const map = new T.Texture();
  prop.material.map = map;
  mesh(1, true);
  const shaders = (frame) => run(mirror, frame).passes.at(-1).calls.map((c) => c.program);
  assert.deepEqual(shaders(1), ['opaque', 'covered', 'alpha']);
  map.userData.opaque = true;
  ink[1].w = 0;
  assert.deepEqual(shaders(2), ['covered', 'opaque', 'alpha']);
  assert.equal(run(mirror, 3).stats.recorded, 0);
});

test('the special pipeline follows transport flags, actor paint, blend state and material changes', (t) => {
  const { state, view, mesh, run } = stage(t);
  state.pipelines.figures = 'figures';
  state.pipelines.road = 'road';
  const mirror = view('west');
  const actor = mesh();
  actor.material = new T.ShaderMaterial({
    uniforms: { portrait: { value: null }, personal: { value: null }, smile: { value: 0 }, glance: { value: 0 }, time: { value: 1 } },
  });
  const tunnel = mesh();
  const transit = new T.ShaderMaterial({ defines: { PASSAGE: true } });
  tunnel.material = transit;
  mesh(1, true).material.defines.PASSAGE = true;
  const paving = mesh();
  paving.material = new T.ShaderMaterial({ defines: { GROUND: 1 } });
  const programs = (frame) => run(mirror, frame).passes.at(-1).calls.map((c) => c.program);
  assert.deepEqual(programs(1), ['figures', 'figures', 'road', 'alpha']);
  tunnel.material = new T.ShaderMaterial();
  paving.material = transit;
  assert.deepEqual(programs(2), ['figures', 'covered', 'figures', 'alpha']);
  assert.equal(run(mirror, 3).stats.recorded, 0);
});

test('the flocks and jet use animated shading, with the fading trails drawn last', (t) => {
  const { state, view, mesh, run } = stage(t);
  state.pipelines.figures = 'figures';
  const eye = view('eye');
  mesh(1, true).material.defines.CONTRAIL = 1;
  mesh().material.defines.GEESE = 1;
  const dusk = { value: 0.25 }, fade = { value: 0.5 };
  mesh().material = new T.ShaderMaterial({ defines: { TUMBLER: 1 }, uniforms: { dusk } });
  mesh().material = new T.ShaderMaterial({ defines: { AIRLINER: 1 }, uniforms: { fade } });
  for (const frame of [1, 2]) {
    const calls = run(eye, frame).passes.at(-1).calls;
    const offsets = calls.map(c => c.offset / 20 * DRAW_WORDS);
    const floats = new Float32Array(eye.data.buffer);
    assert.deepEqual(calls.map(c => c.program), ['figures', 'figures', 'figures', 'alpha']);
    assert.deepEqual(offsets.map(i => eye.data[i + 13]), [59, 60, 61, 62]);
    assert.equal(floats[offsets[1] + 16], dusk.value);
    assert.equal(floats[offsets[2] + 16], fade.value);
    dusk.value += 0.25;
    fade.value += 0.25;
  }
});

test('a cutaway opens after the wall and before the bay, lid and glass, including when paired', (t) => {
  const { state, view, mesh, run } = stage(t);
  state.mode = 'prepass';
  state.pipelines.cutaway = 'cutaway';
  state.pipelines.figures = 'figures';
  // Insert in reverse order, including a sealed bay with its own lights.
  mesh(1, true);
  const lid = mesh();
  lid.renderOrder = 7;
  const bay = mesh();
  bay.material.userData.compartment = [1, 2];
  bay.material.defines.FLEECE = 1;
  bay.renderOrder = 6;
  let open = true;
  const mask = cutawayMask(new T.PlaneGeometry(), () => open);
  mask.visible = true;
  state.scene.add(mask);
  const wall = mesh();
  wall.name = 'box:white:slab:street';
  for (const paired of [false, true]) {
    state.pairedEye = paired;
    const eye = view('eye');
    const passes = run(eye, paired ? 3 : 1).passes;
    const repeat = (expected) => paired ? [...expected, ...expected] : expected;
    assert.deepEqual(passes[0].calls.map((c) => c.program), repeat(['blocker']));
    const calls = passes[1].calls;
    assert.deepEqual(calls.map((c) => c.program), repeat(['covered', 'cutaway', 'figures', 'covered', 'alpha']));
    const offset = calls[2].offset / 20 * DRAW_WORDS;
    assert.ok(eye.data[offset + 15] & afterOpening);
    assert.deepEqual([...new Float32Array(eye.data.buffer, (offset + 16) * 4, 3)], [1, 2, 1]);
    open = false;
    assert.ok(!run(eye, paired ? 4 : 2).passes.at(-1).calls.some((c) => c.program === 'cutaway'));
    open = true;
  }
});

test('only guaranteed coverage draws use the vertex-only depth prepass', (t) => {
  const { state, view, mesh, run } = stage(t);
  state.pipelines.covered = 'covered';
  state.pipelines.solidDepth = 'solidDepth';
  const mirror = view('west');
  const prop = mesh(); prop.name = 'box:white:slab:street';
  const map = new T.Texture();
  prop.material.map = map;
  const order = (frame) => run(mirror, frame).passes.map((p) => p.calls.map((c) => c.program));
  assert.deepEqual(order(1), [['blocker'], ['opaque']]);
  map.userData.opaque = true;
  assert.deepEqual(order(2), [['solidDepth'], ['covered']]);
  assert.equal(run(mirror, 3).stats.recorded, 0);
  map.userData.opaque = false;
  assert.deepEqual(order(4), [['blocker'], ['opaque']]);
});

test('city buildings and distant terrain use the horizon pipeline in eye and mirror views', (t) => {
  const { state, view, mesh, run } = stage(t);
  state.pipelines.city = 'city';
  const eye = view('eye'), mirror = view('east');
  const modes = ['CITY', 'LEDGE', 'TENEMENT', 'CURTAINWALL', 'CROWN', 'FARLAND'];
  for (const name of modes) mesh().material = new T.ShaderMaterial({ defines: { [name]: 1 } });
  mesh();
  for (const [i, camera] of [eye, mirror].entries()) {
    const colors = run(camera, i + 1).passes.at(-1).calls;
    assert.deepEqual(colors.map((c) => c.program), [...modes.map(() => 'city'), 'covered']);
  }
});

test('planar targets retain the full mip range sampled by each material', (t) => {
  const { view } = stage(t);
  for (const [id, lod] of Object.entries({ west: 0.67, east: 0.67, silver: 1.33, wet: 2.0 })) {
    assert.equal(view(id).color.description.mipLevelCount, 1 + Math.ceil(lod));
  }
});

test('only the full depth prepass may move the eye before mirror colors', () => {
  const log = [];
  const views = ['west', 'wet', 'eye'].map((id) => ({
    id,
    ...Object.fromEntries(['prepare', 'blockers', 'refine', 'shade', 'encode'].map((phase) => [
      phase, () => log.push(phase + ' ' + id),
    ])),
  }));
  encodeViews(views, {}, {}, 1, {}, 'prepass');
  assert.deepEqual(log.splice(0), [
    'prepare west', 'prepare wet', 'prepare eye',
    'blockers west', 'blockers wet', 'blockers eye',
    'refine west', 'refine wet', 'refine eye',
    'shade west', 'shade wet', 'shade eye',
  ]);
  for (const mode of ['hiz', 'frustum', 'bundle', 'direct']) {
    encodeViews(views, {}, {}, 1, {}, mode);
    assert.deepEqual(log.splice(0), ['encode west', 'encode wet', 'encode eye']);
  }
});

test('decline oversized visible indices before allocating scene arenas', (t) => {
  const { state } = stage(t);
  const tooMany = { traverse: (visit) => visit({ isMesh: true, instanceMatrix: { count: 2 ** 21 } }) };
  assert.throws(() => createScene(state.device, tooMany), /visible index capacity/);
});


test('paired eye keeps GL coverage aligned through odd resizes with one cull and one resolve', (t) => {
  const { state, view, mesh, run } = stage(t);
  state.mode = 'prepass';
  state.pairedEye = true;
  const points = [], billboards = [];
  state.points.draw = (_, id, offset) => points.push([id, offset]);
  state.billboards.draw = (_, id, offset) => billboards.push([id, offset]);
  mesh();
  mesh(3, true);
  for (const [i, width] of [1280, 987, 1].entries()) {
    const height = 653;
    const eye = view('eye', width, height);
    const { passes, events } = run(eye, 10 + i);
    for (const records of [points, billboards]) {
      assert.deepEqual(records.splice(0), [['eye', 4], ['eye', 8]]);
    }
    assert.deepEqual(passes.map((p) => p.label), ['eye depth', 'eye color', 'Eye pair resolve']);
    assert.equal(events.filter((e) => e === 'Hi-Z').length, 1);
    const stride = width + (width & 1);
    assert.deepEqual(eye.color.description.size, [width, height]);
    assert.deepEqual(eye.depth.description.size, [width + stride + 4, height + 4]);
    for (const pass of passes.slice(0, 2)) {
      assert.deepEqual(pass.scissors, [[2, 2, width, height], [2 + stride, 2, width, height]]);
      for (const [index, [x, y, w, h]] of pass.viewports.entries()) {
        const [left, top] = pass.scissors[index];
        assert.equal(left % 2, 0);
        assert.equal(top % 2, 0);
        assert.deepEqual([left + 0.5 - x, top + 0.5 - y], index ? [0.25, 0.75] : [0.75, 0.25]);
        assert.ok(x >= 0 && x + w <= eye.depth.description.size[0]);
        assert.ok(y >= 0 && y + h <= eye.depth.description.size[1]);
      }
      const half = pass.calls.length / 2;
      assert.deepEqual(pass.calls.slice(0, half), pass.calls.slice(half));
    }
  }
  const mirror = run(view('west'), 20);
  assert.deepEqual(points, [['west', 0]]);
  assert.deepEqual(billboards, [['west', 0]]);
  assert.equal(mirror.passes.length, 2);
  assert.ok(mirror.passes.every((p) => p.viewports.length === 1 && !p.scissors.length));
});

test('in-pass depth follows current coverage, visibility and material changes', (t) => {
  const { state, view, mesh, run } = stage(t);
  state.mode = 'prepass';
  const eye = view('eye');
  const prop = mesh(), neighbor = mesh();
  const map = new T.Texture();
  prop.material.map = map;
  neighbor.material.map = new T.Texture();
  const programs = (frame) => run(eye, frame).passes.at(-1).calls.map((c) => c.program);
  assert.deepEqual(programs(1), ['opaque', 'opaque']);
  map.userData.opaque = true;
  assert.deepEqual(programs(2), ['prime', 'covered', 'opaque']);
  assert.equal(run(eye, 3).stats.recorded, 0);
  prop.visible = false;
  assert.ok(!programs(4).includes('prime'));
  prop.visible = true;
  assert.deepEqual(programs(5), ['prime', 'covered', 'opaque']);
  map.userData.opaque = false;
  assert.deepEqual(programs(6), ['opaque', 'opaque']);
});

test('basic paint respects side, reflection, leaf alpha test, tint and pass selection', (t) => {
  const { state, view, mesh, run } = stage(t);
  state.pipelines.figures = 'figures';
  state.mode = 'prepass';
  const eye = view('eye');
  const outer = mesh(), inner = mesh(), leaves = mesh(2), blended = mesh(1, true);
  outer.material = new T.MeshBasicMaterial({ color: 0xe2d1b3 });
  inner.material = new T.MeshBasicMaterial({ side: T.BackSide });
  leaves.material = new T.MeshBasicMaterial({ side: T.DoubleSide, alphaTest: 0.48, color: 0xff8034 });
  leaves.setColorAt(0, new T.Color(0xff8834));
  leaves.name = 'box:foliage:slab';
  blended.material = new T.MeshBasicMaterial({ transparent: true, opacity: 0.5 });
  const colors = (n) => run(eye, n).passes.map((p) => p.calls.map((c) => c.program));
  assert.deepEqual(colors(1), [['blocker'], ['figures', 'figures', 'figures', 'alpha']]);
  const data = new Float32Array(eye.data.buffer);
  const face = (i) => data[i * DRAW_WORDS + 20];
  for (let i = 0; i < 4; ++i) assert.equal(eye.data[i * DRAW_WORDS + 13], 57);
  assert.deepEqual([face(0), face(1), face(2)], [1, -1, 0]);
  assert.deepEqual([...data.slice(16, 20)], [1, 1, 1, 0]);
  const offset = 2 * DRAW_WORDS + 16;
  assert.deepEqual([...data.slice(offset, offset + 4)], [...leaves.material.color.toArray(), 0.48].map(Math.fround));
  inner.matrixWorld.makeScale(-1, 1, 1);
  leaves.material.alphaTest = 0.5;
  colors(2);
  assert.equal(face(1), 1);
  assert.equal(data[offset + 3], 0.5);
});

test('only a window depth prepass with a usable eye projection opens apertures', (t) => {
  const { state, view, run } = stage(t);
  const pane = (x) => ({ geometry: new T.PlaneGeometry(), base: new T.Matrix4().makeTranslation(x, 0, -4) });
  state.windowPanes = [pane(-1), pane(1), pane(-0.3)];
  state.mode = 'prepass';
  const west = view('west', 716, 416), wet = view('wet');
  const first = (v, n) => run(v, n).passes[0];
  assert.equal(first(west, 1).depthStencilAttachment.depthClearValue, 0);
  state.views.eye = view('eye', 1280, 720);
  first(state.views.eye, 2);
  const masked = first(west, 2);
  assert.equal(masked.depthStencilAttachment.depthClearValue, 1);
  assert.equal(masked.apertures, 2);
  assert.equal(first(wet, 2).depthStencilAttachment.depthClearValue, 0);
  state.mode = 'direct';
  const normal = first(west, 3);
  assert.equal(normal.depthStencilAttachment.depthClearValue, 0);
  assert.equal(normal.apertures, undefined);
});

test('planar cameras share only the current reflection snapshot', (t) => {
  const { state, world, view, mesh, run } = stage(t);
  const west = view('west'), east = view('east'), eye = view('eye');
  const shared = mesh(3), detail = mesh(), hidden = mesh(2);
  detail.layers.set(1);
  hidden.visible = false;
  shared.frustumCulled = true;
  shared.boundingSphere = new T.Sphere(new T.Vector3(), 1);
  shared.matrixWorld.makeTranslation(0, 0, -3);
  let walks = 0, enters = 0;
  const traverse = state.scene.traverseVisible.bind(state.scene);
  state.scene.traverseVisible = (cb) => { walks++; traverse(cb); };
  const enter = world.enter.bind(world);
  world.enter = (...args) => { enters++; return enter(...args); };
  assert.equal(run(west, 1).stats.instances, 3);
  assert.equal(run(east, 1).stats.instances, 3);
  assert.equal(walks, 1);
  assert.equal(enters, 1);
  assert.deepEqual(west.data.subarray(0, DRAW_WORDS), east.data.subarray(0, DRAW_WORDS));
  shared.count = 1;
  detail.layers.enable(0);
  assert.equal(run(eye, 1).stats.instances, 2);
  assert.equal(walks, 2);
  assert.equal(enters, 3);
  detail.visible = false;
  shared.matrixWorld.makeTranslation(100, 0, -3);
  hidden.visible = true;
  assert.equal(run(east, 2).stats.instances, 2);
  assert.equal(run(west, 2).stats.instances, 2);
  assert.equal(walks, 3);
  assert.equal(enters, 4);
  assert.equal(west.data[0], 0);
  assert.equal(east.data[0], 0);
  assert.deepEqual(west.data.subarray(DRAW_WORDS, 2 * DRAW_WORDS), east.data.subarray(DRAW_WORDS, 2 * DRAW_WORDS));
});

test('actor detail follows each camera even when mirrors share the same prepared appearance', (t) => {
  const { state, view, run, camera } = stage(t);
  state.mode = 'prepass';
  state.pipelines.figures = 'figures';
  const geometry = new T.PlaneGeometry(100, 100, 2, 1);
  geometry.userData.distantIndices = new Uint16Array([0, 3, 2, 3, 5, 2]);
  const uniforms = {
    portrait: { value: {} }, personal: { value: {} },
    smile: { value: 0.75 }, glance: { value: -0.25 }, time: { value: 41 },
  };
  const actor = new T.Mesh(geometry, new T.ShaderMaterial({ uniforms }));
  actor.scale.setScalar(0.001);
  actor.updateMatrixWorld();
  state.scene.add(actor);
  const eye = view('eye', 1280, 720), west = view('west', 716, 416), east = view('east', 716, 416);
  function draw(v, frame, distance) {
    camera.position.z = distance;
    camera.updateMatrixWorld();
    const [call] = run(v, frame).passes.at(-1).calls;
    assert.equal(call.program, 'figures');
    assert.equal(call.paint, uniforms.personal.value);
    assert.equal(v.data[13], 8);
    assert.deepEqual([...new Float32Array(v.data.buffer, 16 * 4, 4)], [0.75, -0.25, 41, 0]);
    return [v.data[1], v.data[2]];
  }
  const full = draw(eye, 1, 0.3), distant = draw(eye, 2, 40);
  assert.equal(full[0], geometry.index.count);
  assert.equal(distant[0], geometry.userData.distantIndices.length);
  assert.notEqual(distant[1], full[1]);
  assert.deepEqual(draw(west, 3, 40), distant);
  assert.deepEqual(draw(east, 3, 0.3), full);
  assert.deepEqual(draw(west, 4, 0.3), full);
  assert.deepEqual(draw(east, 4, 40), distant);
  const silver = view('silver', 512, 288);
  assert.deepEqual(draw(west, 5, 40), distant);
  assert.deepEqual(draw(silver, 5, 40), full);
  // At 8 m the displacement spans 0.25 target pixels, but 0.45 pixels
  // when the reflection fills the display. Even a previously distant
  // record must restore full detail as the player approaches the window.
  assert.deepEqual(draw(west, 6, 8), distant);
  state.views.eye = eye;
  assert.deepEqual(draw(west, 7, 8), full);
  state.fullFigures = true;
  assert.deepEqual(draw(eye, 8, 40), full);
  state.fullFigures = false;
  geometry.setDrawRange(3, 9);
  assert.deepEqual(draw(eye, 9, 40), [9, full[1] + 3]);
});

test('static panel draws follow the nearest visible slot and update cached commands', (t) => {
  const { state, view, run, mesh, camera } = stage(t);
  const cars = mesh(2);
  cars.geometry = new T.PlaneGeometry(1, 1, 2, 1);
  cars.geometry.userData.distantIndices = new Uint16Array([0, 3, 2, 3, 5, 2]);
  cars.geometry.userData.sceneryError = 0.0015;
  cars.setMatrixAt(0, new T.Matrix4().makeTranslation(0, 0, -2));
  cars.setMatrixAt(1, new T.Matrix4().makeTranslation(0, 0, -40));
  const eye = view('eye', 1280, 720);
  run(eye, 1);
  assert.equal(eye.data[1], 12);
  camera.position.z = 20;
  camera.updateMatrixWorld();
  run(eye, 2);
  assert.equal(eye.data[1], 6);
  assert.ok(eye.metaBytes);
  run(eye, 3);
  assert.equal(eye.metaBytes, 0);
  camera.position.z = 0;
  camera.updateMatrixWorld();
  run(eye, 4);
  assert.equal(eye.data[1], 12);
  assert.ok(eye.metaBytes);
  cars.count = 1;
  cars.userData.slotOrder = new Uint32Array([1, 0]);
  cars.userData.slotVersion = 1;
  run(eye, 5);
  assert.equal(eye.data[1], 6);
  state.fullScenery = true;
  run(eye, 6);
  assert.equal(eye.data[1], 12);
});

for (const indirect of [true, false]) {
  test('split scenery reuses the same slots and clears dormant draws, firstInstance=' + indirect, (t) => {
    const { state, view, run, mesh, camera } = stage(t, indirect);
    const leaves = mesh(6);
    leaves.geometry = new T.PlaneGeometry(1, 1, 2, 1);
    leaves.geometry.userData.coarse = new T.PlaneGeometry();
    leaves.geometry.userData.distantIndices = new Uint16Array([0, 3, 2, 3, 5, 2]);
    leaves.userData.slotOrder = new Uint32Array([4, 1, 0, 3, 5, 2]);
    leaves.userData.fineCount = 2;
    const eye = view('eye');
    const first = run(eye, 1);
    const base = eye.data[7];
    assert.equal(first.stats.instances, 6);
    assert.equal(first.stats.triangles, 16);
    assert.deepEqual([...eye.inspectDraws().counts], [2, 4]);
    assert.deepEqual(eye.inspectDraws(true).meshes, [leaves, leaves]);
    assert.equal(eye.data[DRAW_WORDS + 7], base);
    assert.equal(eye.data[DRAW_WORDS + 12], 2);
    assert.equal(first.draws.at(-1)[1], indirect ? 0 : 8 * (base + 2));
    leaves.userData.fineCount = 4;
    const next = run(eye, 2);
    assert.equal(next.stats.triangles, 20);
    assert.equal(next.draws.at(-1)[1], indirect ? 0 : 8 * (base + 4));
    assert.equal(run(view('west'), 2).stats.triangles, 24);
    state.fullScenery = true;
    assert.equal(run(eye, 3).stats.triangles, 24);
    assert.deepEqual([...eye.inspectDraws().counts], [6, 0]);
    state.fullScenery = false;
    run(eye, 4);
    leaves.visible = false;
    run(eye, 5);
    assert.deepEqual([...eye.inspectDraws().counts], [0, 0]);
    leaves.visible = true;
    assert.equal(run(eye, 6).stats.triangles, 20);
    camera.fov = 24;
    camera.updateProjectionMatrix();
    assert.equal(run(eye, 7).stats.triangles, 24);
    assert.deepEqual([...eye.inspectDraws().counts], [6, 0]);
  });
}

test('sharing reflected data preserves camera-local layers, frusta, passes and draw indices', (t) => {
  const { view, mesh } = stage(t);
  const west = view('west'), east = view('east'), wet = view('wet');
  const inside = mesh(11), street = mesh(12), ground = mesh(13), shared = mesh(14);
  street.layers.set(1);
  ground.layers.enable(1);
  shared.layers.enable(1);
  ground.material.defines = { GROUND: 1 };
  const distant = mesh(15);
  distant.layers.enable(1);
  distant.frustumCulled = true;
  distant.boundingSphere = new T.Sphere(new T.Vector3(10, 0, -3), 1);
  const camera = new T.PerspectiveCamera(60, 1, 0.01, 100);
  const counts = (v) => Array.from({ length: v.recordCount }, (_, i) => v.data[i * DRAW_WORDS]);
  west.collect(camera, null, 2, 1);
  camera.position.x = 10;
  camera.updateMatrixWorld();
  camera.layers.set(1);
  east.collect(camera, null, 2, 1);
  wet.collect(camera, null, 1, 1);
  assert.deepEqual(counts(west), [11, 13, 14]);
  assert.deepEqual(counts(east), [12, 13, 14, 15]);
  assert.deepEqual(counts(wet), [12, 14, 15]);
  assert.deepEqual(west.data.subarray(2 * DRAW_WORDS, 3 * DRAW_WORDS), wet.data.subarray(DRAW_WORDS, 2 * DRAW_WORDS));
});

test('a recentered striping mesh refreshes cached culling bounds without replacing the draw', (t) => {
  const { view, mesh, run } = stage(t);
  const eye = view('eye'), stripe = mesh();
  stripe.material.defines = { STRIPING: true };
  stripe.geometry = stripe.geometry.clone();
  run(eye, 1);
  const bounds = new Float32Array(eye.data.buffer, eye.data.byteOffset + 4 * 4, 3);
  assert.deepEqual([...bounds], [0, 0, 0]);
  stripe.geometry.translate(2.875, -0.125, 1.5);
  run(eye, 2);
  assert.equal(eye.recordCount, 1);
  assert.deepEqual([...bounds], [2.875, -0.125, 1.5]);
  assert.ok(eye.metaBytes > 0);
  run(eye, 3);
  assert.equal(eye.metaBytes, 0);
});

test('the street probe can see restored exterior meshes in sections hidden from the eye', (t) => {
  const { state, view, mesh, run } = stage(t);
  const front = mesh(), inside = mesh();
  inside.visible = false;
  state.scene.userData.sections = [{ shown: false, meshes: [front, inside] }];
  assert.equal(run(view('eye'), 1).stats.instances, 0);
  assert.equal(run(view('streetscape'), 1).stats.instances, 1);
});

test('switching the eye grid reuses bundles, keeps point sizes and binds the corresponding depth', (t) => {
  const { state, view, mesh, run } = stage(t);
  state.mode = 'prepass';
  mesh();
  const eye = state.views.eye = view('eye', 1919, 1079);
  const full = eye.image, depth = eye.depth;
  const sizes = [];
  state.points.begin = (id, w, h) => sizes.push([id, w, h]);
  let small;
  for (const [n, reduced] of [false, true, false, true, false].entries()) {
    eye.setReduced(reduced);
    const { passes, stats } = run(eye, n + 1);
    const w = reduced ? 1600 : 1919;
    assert.equal(eye.width, 1919);
    assert.deepEqual(sizes.pop(), ['eye', 1919, 1079]);
    assert.deepEqual(eye.depth.description.size, [w, 1079]);
    assert.deepEqual(eye.color.description.size, [w, 1079]);
    assert.equal(eye.depth === depth, !reduced);
    if (reduced) small ??= eye.image;
    assert.equal(eye.image, reduced ? small : full);
    if (n) assert.equal(stats.recorded, 0);
    const camera = passes.at(-1).calls[0].shading[0].buffer;
    assert.deepEqual(camera.screen, [w, 1079]);
    assert.deepEqual(camera.viewport, [0, 0, 1, 1]);
  }
});
