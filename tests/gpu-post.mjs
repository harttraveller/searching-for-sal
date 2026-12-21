import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, PerspectiveCamera, Vector3 } from 'three';
import { lens } from '../src/lens.js';
import { hourFilm } from '../src/weather.js';
import { createPost } from '../src/gpu/post.js';

// Keep the real camera, weather and lens controls. Record GPU operations
// so the pass graph and settings can be checked without a browser.
async function stage(t) {
  for (const [name, value] of Object.entries({
    GPUTextureUsage: { TEXTURE_BINDING: 4, RENDER_ATTACHMENT: 16 },
    GPUBufferUsage: { UNIFORM: 64, COPY_DST: 8 },
  })) {
    if (!globalThis[name]) {
      globalThis[name] = value;
      t.after(() => {
        delete globalThis[name];
      });
    }
  }
  const original = { ...lens };
  t.after(() => {
    if (!('subject' in original)) delete lens.subject;
    Object.assign(lens, original);
  });
  const calls = [],
    resources = [],
    writes = [],
    instruments = [],
    acquired = [];
  const slots = {
    lighting: [0, 1, 2, 3, 4],
    blurH: [0, 3, 5],
    blurV: [0, 3, 5],
    develop: [0, 1, 2, 3, 5, 6, 7],
    measure: [0, 2, 6],
    gather: [0, 1, 2, 3, 6],
    settle: [0, 3, 7],
    instrument: [0, 1, 2],
  };
  function resource(desc) {
    const item = {
      ...desc,
      createView: () => ({ item }),
      destroy() {
        assert.ok(!item.dead);
        item.dead = true;
      },
    };
    resources.push(item);
    return item;
  }
  const device = {
    createShaderModule: ({ code }) => code,
    async createRenderPipelineAsync(desc) { return this.createRenderPipeline(desc); },
    createRenderPipeline({ vertex, fragment }) {
      const label = fragment.entryPoint;
      assert.equal(vertex.entryPoint, label === 'lighting' ? 'lightVertex' : 'vs');
      assert.equal(fragment.targets[0].format, ['develop', 'instrument'].includes(label) ? 'bgra8unorm' : 'rgba8unorm');
      return { label, getBindGroupLayout: () => label };
    },
    createTexture: resource,
    createBuffer: resource,
    createBindGroup({ layout, entries }) {
      assert.deepEqual(
        entries.map((e) => e.binding),
        slots[layout],
      );
      return Object.fromEntries(entries.map((e) => [e.binding, e.resource]));
    },
    queue: {
      writeBuffer(buffer, offset, data) {
        assert.equal(data.byteLength, buffer.size);
        assert.equal(offset, 0);
        (buffer.label === 'Instrument settings' ? instruments : writes).push(data.slice());
      },
    },
  };
  const encoder = {
    beginRenderPass({ colorAttachments: [{ view }] }) {
      const record = { view };
      calls.push(record);
      return {
        setPipeline(pipeline) {
          record.label = pipeline.label;
        },
        setBindGroup(index, group) {
          assert.ok(!Object.values(group).includes(view), 'no feedback from the current attachment');
          record.group = group;
        },
        draw(n) {
          assert.equal(n, record.label === 'lighting' ? 6 : 3);
        },
        end() {},
      };
    },
  };
  const context = {
    getCurrentTexture() {
      const current = {};
      acquired.push(current);
      return { createView: () => current };
    },
  };
  const eye = (width, height) => ({ width, height, image: { width, height }, color: {}, depth: {} });
  let view = eye(1281, 721);
  function resize(width, height) {
    view = eye(width, height);
    return view;
  }
  const camera = new PerspectiveCamera(66, view.width / view.height, 0.032, 460);
  const common = {
    sun: { value: new Vector3(1, 0, 0) },
    sunBlend: { value: 0.25 },
    sunMatrix: { value: [new Matrix4(), new Matrix4().makeScale(2, 3, 4)] },
  };
  const sun = {},
    sampler = {};
  const textures = { view: (slide) => slide.image, flush() {} };
  const post = await createPost(device, 'bgra8unorm', sampler, sun, textures);
  function frame(pixel = false) {
    calls.length = 0;
    camera.updateMatrixWorld();
    post.encode(encoder, view, context, camera, common, pixel);
    assert.equal(acquired.length, writes.length);
    assert.equal(calls.at(-1).view, acquired.at(-1));
    assert.equal(calls[0].group[1], view.color);
    assert.equal(calls[0].group[2], view.depth);
    assert.equal(calls[0].group[3], sampler);
    assert.equal(calls[0].group[4], sun);
    if (!lens.instrument?.slide) assert.equal(calls.find((c) => c.label === 'develop').group[5], calls[0].view);
    return writes.at(-1);
  }
  t.after(() => {
    post.destroy();
    assert.ok(resources.every((r) => r.dead));
  });
  return { frame, camera, common, view, resources, calls, instruments, resize };
}

test('optical instruments use the developed frame or the selected slide and release the image on exit', async (t) => {
  const { frame, calls, instruments, view } = await stage(t);
  const glass = { kind: 4, fill: .9, span: .6, rim: [.21, .15, .07] };
  lens.instrument = { view: glass, tanV: .5, turn: 0, open: 1 };
  frame();
  assert.deepEqual(calls.map((c) => c.label), ['lighting', 'blurH', 'blurV', 'develop', 'instrument']);
  const image = calls[3].view;
  assert.equal(calls[4].group[1], image);
  assert.deepEqual(image.item.size, [view.width, view.height]);
  assert.equal(instruments.at(-1)[7], 4);
  glass.kind = 3;
  const saturn = { image: { width: 512, height: 512 } };
  lens.instrument.slide = saturn;
  frame();
  assert.deepEqual(calls.map((c) => c.label), ['lighting', 'blurH', 'blurV', 'instrument']);
  assert.equal(calls[3].group[1], saturn.image);
  assert.equal(instruments.at(-1)[7], 3);
  assert.equal(instruments.at(-1)[10], 1);
  lens.instrument = null;
  frame();
  assert.ok(image.item.dead);
  assert.deepEqual(calls.map((c) => c.label), ['lighting', 'blurH', 'blurV', 'develop']);
});

test('the moving camera transforms both sun maps and the light vector, with one shared mask', async (t) => {
  const { frame, camera, common, calls, resources, view, resize } = await stage(t);
  camera.position.set(4, 3, -2);
  camera.rotation.y = 0.64;
  const data = frame();
  assert.deepEqual(
    calls.map((c) => c.label),
    ['lighting', 'blurH', 'blurV', 'develop'],
  );
  assert.equal(resources.length, 3);
  const mask = calls[0].view.item;
  assert.deepEqual(mask.size, [705, 397]);
  for (const [i, sun] of common.sunMatrix.value.entries()) {
    const expected = new Matrix4().multiplyMatrices(sun, camera.matrixWorld);
    assert.deepEqual(data.slice(i * 16, i * 16 + 16), Float32Array.from(expected.elements));
  }
  const range = 2 * Math.tan((camera.fov * Math.PI) / 360);
  assert.deepEqual(
    data.slice(32, 38),
    Float32Array.from([camera.near, camera.far, range * camera.aspect, range, 1 / view.width, 1 / view.height]),
  );
  const dir = common.sun.value.clone().transformDirection(camera.matrixWorldInverse);
  assert.deepEqual(
    data.slice(40, 48),
    Float32Array.from([...dir.toArray(), 0.25, ...hourFilm.edges.value, hourFilm.shafts.value, 1]),
  );
  const group = calls[3].group;
  assert.equal(frame(true)[47], 2);
  assert.equal(calls[3].group, group);
  resize(1920, 1080);
  assert.equal(frame(true)[47], 4);
  assert.ok(mask.dead);
  assert.deepEqual(calls[0].view.item.size, [1056, 594]);
});

test('close focus measures the subject, alternates history, and bypasses blur at low quality', async (t) => {
  const { frame, calls, resources } = await stage(t);
  lens.height = 0.07;
  lens.subject = { visible: true, position: new Vector3(0, -0.21, -2), scale: new Vector3(1, 1, 1) };
  const data = frame();
  assert.deepEqual(
    calls.map((c) => c.label),
    ['lighting', 'blurH', 'blurV', 'measure', 'gather', 'settle', 'develop'],
  );
  assert.deepEqual(data.slice(48, 56), Float32Array.from([(3.4 * 721) / 760, 0.07, 721 / 760, 1, 0.5, 0.5, 2, 1]));
  const measured = calls[3].view,
    previous = calls[3].group[6];
  assert.deepEqual(measured.item.size, [1, 1]);
  assert.deepEqual(calls[4].view.item.size, [641, 361]);
  assert.equal(calls[4].group[6], measured);
  assert.equal(calls[5].group[7], calls[4].view);
  assert.equal(calls[6].group[7], calls[5].view);
  assert.equal(calls[6].group[6], measured);
  lens.subject.visible = false;
  assert.equal(frame()[55], 0);
  assert.equal(calls[3].group[6], measured);
  assert.equal(calls[3].view, previous);
  lens.quality = 0.8;
  assert.equal(frame()[48], 0);
  assert.deepEqual(
    calls.map((c) => c.label),
    ['lighting', 'blurH', 'blurV', 'develop'],
  );
  lens.quality = 1;
  assert.equal(frame()[51], 1);
  assert.equal(resources.length, 7);
});

test('switching shading grids preserves film pixel size and reuses both light masks until resize', async (t) => {
  const { frame, calls, resources, resize } = await stage(t);
  const eye = resize(1920, 1080);
  const full = { ...eye };
  const reduced = { image: { width: 1600, height: 1080 }, color: {}, depth: {} };
  const groups = new Map();
  for (const target of [full, reduced, full, reduced]) {
    Object.assign(eye, target);
    const params = frame();
    const w = target.image.width;
    assert.deepEqual(params.slice(36, 40), Float32Array.from([1 / w, 1 / 1080, Math.ceil(w * 0.55), 594]));
    assert.deepEqual(params.slice(56, 58), Float32Array.from([1 / 1920, 1 / 1080]));
    assert.equal(calls[3].group[1], target.color);
    assert.equal(calls[3].group[2], target.depth);
    if (groups.has(w)) assert.equal(calls[3].group, groups.get(w));
    groups.set(w, calls[3].group);
  }
  assert.equal(resources.length, 5);
  assert.ok(resources.every(r => !r.dead));
  resize(1024, 768);
  frame();
  assert.ok(resources.slice(1, 5).every(r => r.dead));
});
