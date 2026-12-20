import test from 'node:test';
import assert from 'node:assert/strict';
import { installGpuMeter, summarizeGpuMeter } from './gpu-meter.mjs';
import { distribution } from './stats.mjs';

// Test the serialized preload function with a WebGPU recorder. A timestamp
// starts above Number.MAX_SAFE_INTEGER to catch loss of precision.
async function recorder({ timed = true, supported = true, failMap = false } = {}) {
  const usage = { MAP_READ: 1, COPY_SRC: 4, COPY_DST: 8, QUERY_RESOLVE: 512 };
  const pages = [], copies = [], buffers = [], passes = [];
  const events = [];
  function resource(desc) {
    return { ...desc, destroy() { this.destroyed = true; } };
  }
  let desc;
  const baseline = 2n ** 60n;
  let now = baseline;
  function begin(pass) {
    passes.push(pass);
    const w = pass.timestampWrites;
    if (!w) return;
    const { querySet: set, beginningOfPassWriteIndex: a, endOfPassWriteIndex: b } = w;
    assert.equal(b, a + 1);
    assert.ok(a >= 0 && b < set.count);
    assert.equal(set.payload[a], 0n);
    set.payload[a] = pass.start !== undefined ? baseline + pass.start : now;
    set.payload[b] = set.payload[a] + (pass.duration ?? 1000000n);
    now = set.payload[b];
  }
  const device = {
    createBuffer(descriptor) {
      const b = resource({
        ...descriptor, payload: new ArrayBuffer(descriptor.size),
        async mapAsync(mode) {
          assert.equal(mode, 1);
          events.push('map');
          if (failMap) throw Error('map failed');
          this.mapState = 'mapped';
        },
        getMappedRange() { return this.payload; },
        unmap() { this.mapState = 'unmapped'; },
      });
      buffers.push(b);
      return b;
    },
    createTexture(options) {
      const [width, height = 1, depthOrArrayLayers = 1] = options.size;
      return resource({ width, height, depthOrArrayLayers, mipLevelCount: 1, sampleCount: 1, ...options });
    },
    createQuerySet(descriptor) {
      assert.equal(descriptor.type, 'timestamp');
      const page = resource({ ...descriptor, payload: new BigUint64Array(descriptor.count) });
      pages.push(page);
      return page;
    },
    createCommandEncoder() {
      return {
        beginComputePass: begin, beginRenderPass: begin,
        resolveQuerySet(page, first, count, buffer, offset) {
          assert.equal(offset % 256, 0);
          assert.equal(buffer.usage, usage.QUERY_RESOLVE | usage.COPY_SRC);
          assert.ok(count <= page.count);
          copies.push([first, count, offset]);
          new BigUint64Array(buffer.payload, offset).set(page.payload.subarray(first, first + count));
        },
        copyBufferToBuffer(src, a, dst, b, bytes) {
          assert.equal(dst.usage, usage.COPY_DST | usage.MAP_READ);
          new Uint8Array(dst.payload, b).set(new Uint8Array(src.payload, a, bytes));
        },
        finish() { return {}; },
      };
    },
    queue: { submit() { events.push('submit'); } },
  };
  class GPUAdapter {
    features = new Set(supported ? ['timestamp-query'] : []);
    async requestDevice(options) {
      desc = options;
      device.features = new Set(desc.requiredFeatures);
      return device;
    }
  }
  const scope = { GPUAdapter, GPUBufferUsage: usage, GPUMapMode: { READ: 1 } };
  const preload = Function('return (' + installGpuMeter.toString() + ')')();
  preload(timed, scope);
  const features = Object.freeze(['indirect-first-instance']);
  await new GPUAdapter().requestDevice({ requiredFeatures: features, requiredLimits: { maxBindGroups: 3 } });
  assert.deepEqual(desc.requiredLimits, { maxBindGroups: 3 });
  assert.deepEqual(desc.requiredFeatures, supported && timed ? [...features, 'timestamp-query'] : features);
  assert.equal(scope.salGpuMeter.device, device);
  return { meter: scope.salGpuMeter, device, pages, copies, events, buffers, passes };
}

test('camera phases, pyramids and mip passes retain their owner with one asynchronous read per block', async () => {
  const { meter, device, pages, copies, events, buffers } = await recorder();
  const target = Object.freeze({ colorAttachments: [{}] });
  meter.begin(2);
  for (let i = 0; i < 2; i++) {
    meter.frame(i);
    const e = device.createCommandEncoder({ label: 'Hudson Street' });
    e.beginComputePass({ label: 'west visibility' });
    e.beginRenderPass({ label: 'west depth', colorAttachments: [], depthStencilAttachment: {} });
    e.beginComputePass({ label: 'Hi-Z' });
    e.beginComputePass({ label: 'west visibility' });
    e.beginRenderPass({ label: 'west color' });
    for (let mip = 1; mip < 4; mip++) e.beginRenderPass(target);
    e.beginComputePass({ label: 'eye visibility' });
    e.beginRenderPass({ label: 'eye color', duration: 2000001n });
    e.beginComputePass({ label: 'meter' });
    e.beginRenderPass({ label: 'develop' });
    assert.deepEqual(events, []);
  }
  const row = { counters: [{}, {}], gpuMeter: await meter.finish() };
  assert.equal(row.gpuMeter.sampled, 24);
  assert.equal(row.gpuMeter.memory.liveBytes, 0);
  assert.equal(row.gpuMeter.memory.created, 0);
  assert.deepEqual(events, ['submit', 'map']);
  assert.deepEqual(copies, [[0, 48, 0]]);
  assert.ok([...buffers, ...pages].every(b => b.destroyed));
  assert.equal(buffers[1].mapState, 'unmapped');
  summarizeGpuMeter(row, values => values.filter(Number.isFinite));
  assert.deepEqual(row.gpuMeter.ms['west/depth'], [1, 1]);
  assert.deepEqual(row.gpuMeter.ms['west/Hi-Z'], [1, 1]);
  assert.deepEqual(row.gpuMeter.ms['west/visibility-2'], [1, 1]);
  assert.deepEqual(row.gpuMeter.ms['west/color-1'], [1, 1]);
  assert.deepEqual(row.gpuMeter.ms['west/mipmaps'], [3, 3]);
  assert.deepEqual(row.gpuMeter.ms['eye/color-1'], [2.000001, 2.000001]);
  assert.deepEqual(row.counters[0].gpuMs, {
    west: 8, eye: 3.000001, exposure: 1, post: 1, covered: 13.000001, span: 13.000001, overlap: 0,
  });
  assert.equal(target.timestampWrites, undefined);
});

test('attribute a reprojected view and its mip chain separately from the freshly shaded view', async () => {
  const { device, meter } = await recorder();
  meter.begin(1);
  meter.frame(0);
  const encoder = device.createCommandEncoder({ label: 'Hudson Street' });
  encoder.beginRenderPass({ label: 'east reproject' });
  encoder.beginRenderPass({ colorAttachments: [{}] });
  encoder.beginRenderPass({ label: 'wet color' });
  const row = { counters: [{}], gpuMeter: await meter.finish() };
  summarizeGpuMeter(row, values => values.filter(Number.isFinite));
  assert.deepEqual(row.gpuMeter.ms['east/reproject'], [1]);
  assert.deepEqual(row.gpuMeter.ms['east/mipmaps'], [1]);
  assert.deepEqual(row.gpuMeter.ms['wet/color-1'], [1]);
  assert.equal(row.counters[0].gpuMs.east, 2);
});

test('six streetscape faces contribute one sample on refresh frames and leave eye timings separate', async () => {
  const { device, meter } = await recorder();
  meter.begin(2);
  meter.frame(0);
  const depth = { colorAttachments: [], depthStencilAttachment: {} };
  for (let i = 0; i < 6; i++) {
    const e = device.createCommandEncoder({ label: 'Street reflection ' + i });
    if (!i) e.beginRenderPass(depth); // Moving shadows are encoded once, before the first face.
    e.beginComputePass({ label: 'Wind' });
    e.beginComputePass({ label: 'streetscape visibility' });
    e.beginRenderPass({ ...depth, label: 'streetscape depth' });
    e.beginComputePass({ label: 'Hi-Z' });
    e.beginComputePass({ label: 'streetscape visibility' });
    e.beginRenderPass({ label: 'streetscape color' });
    for (let mip = 1; mip < 9; mip++) e.beginRenderPass({ colorAttachments: [{}] });
  }
  for (let i = 0; i < 2; i++) {
    meter.frame(i);
    const e = device.createCommandEncoder({ label: 'Hudson Street' });
    e.beginComputePass({ label: 'eye visibility' });
    e.beginRenderPass({ ...depth, label: 'eye depth', duration: 2000000n });
    e.beginComputePass({ label: 'Hi-Z' });
    e.beginComputePass({ label: 'eye visibility' });
    e.beginRenderPass({ label: 'eye color' });
  }
  const row = { counters: [{}, {}], gpuMeter: await meter.finish() };
  summarizeGpuMeter(row, distribution);
  const { ms } = row.gpuMeter;
  for (const phase of ['visibility-1', 'depth', 'Hi-Z', 'visibility-2', 'color-1'])
    assert.deepEqual(ms['streetscape/' + phase], distribution([6]));
  assert.deepEqual(ms['streetscape/mipmaps'], distribution([48]));
  assert.deepEqual(ms.streetscape, distribution([78]));
  assert.deepEqual(ms['sun/moving'], distribution([1]));
  assert.deepEqual(ms['animation/wind'], distribution([6]));
  assert.deepEqual(ms['eye/depth'], distribution([2, 2]));
  assert.deepEqual(ms.eye, distribution([6, 6]));
  assert.equal(row.counters[0].gpuMs.streetscape, 78);
  assert.equal(row.counters[1].gpuMs.streetscape, undefined);
});

test('an empty camera starts at depth and does not inherit the preceding camera or shadow label', async () => {
  const { device, meter } = await recorder();
  meter.begin(1);
  meter.frame(0);
  const depth = { colorAttachments: [], depthStencilAttachment: {} };
  const sun = device.createCommandEncoder({ label: 'Sun bake' });
  sun.beginRenderPass(depth);
  sun.beginComputePass({ label: 'Sun D16 bounds' });
  const e = device.createCommandEncoder({ label: 'Hudson Street' });
  e.beginRenderPass({ label: 'east color' });
  // The renderer skips both visibility dispatches if the camera has no draw records.
  e.beginRenderPass({ ...depth, label: 'silver depth' });
  e.beginComputePass({ label: 'Hi-Z' });
  e.beginRenderPass({ label: 'silver color' });
  e.beginRenderPass({ colorAttachments: [{}] });
  const { frames } = await meter.finish();
  assert.deepEqual(frames[0], {
    'sun/bake': 2, sun: 2, 'east/color-1': 1, east: 1,
    'silver/depth': 1, 'silver/Hi-Z': 1, 'silver/color-1': 1, 'silver/mipmaps': 1, silver: 4,
    covered: 7, span: 7, overlap: 0,
  });
});

test('overlapping passes are counted once within each label, camera and combined GPU coverage', async () => {
  const { device, meter } = await recorder();
  meter.begin(1);
  meter.frame(0);
  const e = device.createCommandEncoder();
  e.beginRenderPass({ label: 'west color', start: 0n, duration: 5000000n });
  e.beginRenderPass({ colorAttachments: [{}], start: 3000000n, duration: 3000000n });
  e.beginRenderPass({ colorAttachments: [{}], start: 2000000n, duration: 2000000n });
  e.beginRenderPass({ label: 'eye color', start: 4000000n, duration: 5000000n });
  e.beginRenderPass({ label: 'develop', start: 10000000n, duration: 1000000n });
  const result = await meter.finish();
  assert.equal(result.overlapping, 3);
  assert.deepEqual(result.frames[0], {
    'west/color-1': 5, 'west/mipmaps': 4, west: 6, 'eye/color-1': 5, eye: 5,
    'post/develop': 1, post: 1, covered: 10, span: 11, overlap: 6,
  });
});

test('long mip chains cross aligned query pages and invalid or quantized results are explicit', async () => {
  const { device, meter, copies, pages } = await recorder();
  meter.begin(1);
  meter.frame(0);
  const e = device.createCommandEncoder({label:'Diffuse mipmaps'});
  for (let i = 0; i < 1025; i++) e.beginRenderPass({});
  const camera = device.createCommandEncoder();
  camera.beginRenderPass({label:'eye color',duration:-1n});
  camera.beginComputePass({label:'Wind',duration:0n});
  const report = await meter.finish();
  assert.equal(report.status, 'partial');
  assert.deepEqual(copies, [[0,2048,0],[0,6,16384]]);
  assert.equal(report.sampled, 1026);
  assert.equal(report.invalid, 1);
  assert.equal(report.zero, 1);
  assert.equal(report.frames[0]['textures/mipmaps'], 1025);
  assert.equal(report.frames[0]['eye/color-1'], null);
  assert.equal(report.frames[0]['animation/wind'], 0);
  assert.ok(pages.every(p => p.destroyed));
});

test('existing timestamps remain intact and suppress incomplete frame totals even if all passes are omitted', async () => {
  const { device, meter, events, pages } = await recorder();
  const ownQuery = device.createQuerySet({ type: 'timestamp', count: 4 });
  const existing = (i) => ({
    querySet: ownQuery, beginningOfPassWriteIndex: i, endOfPassWriteIndex: i + 1,
  });
  meter.begin(1);
  meter.frame(0);
  device.createCommandEncoder().beginRenderPass({ label: 'eye depth', timestampWrites: existing(0) });
  const empty = await meter.finish();
  assert.equal(empty.status, 'partial');
  assert.equal(empty.omittedFrames, 1);
  assert.equal(empty.sampled, 0);
  assert.deepEqual(events, []);
  assert.ok(ownQuery.payload[0] > 0n);

  meter.begin(2);
  meter.frame(0);
  const e = device.createCommandEncoder();
  e.beginRenderPass({ label: 'eye depth', timestampWrites: existing(2) });
  e.beginRenderPass({ label: 'eye color' });
  meter.frame(1);
  device.createCommandEncoder().beginRenderPass({ label: 'eye color', duration: 2000000n });
  const row = { counters: [{}, {}], gpuMeter: await meter.finish() };
  summarizeGpuMeter(row, distribution);
  assert.equal(row.gpuMeter.status, 'partial');
  assert.equal(row.gpuMeter.omitted, 1);
  assert.deepEqual(row.counters[0].gpuMs, {});
  assert.deepEqual(row.gpuMeter.ms.eye, distribution([2]));
  assert.equal(ownQuery.destroyed, undefined);
  assert.ok(pages.slice(1).every(p => p.destroyed));
});

test('allocation estimates account for odd mips, arrays, volumes, samples and explicit release', async () => {
  const { meter, device, events, pages } = await recorder({ supported:false });
  const buffer = device.createBuffer({ label:'world', size:200, usage:128 });
  const array = device.createTexture({ label:'pages', size:[5,3,4], format:'rgba8unorm', mipLevelCount:3 });
  const volume = device.createTexture({ size:[4,4,4], format:'r16float', mipLevelCount:3, dimension:'3d' });
  const bytes = 200 + 4 * (15+2+1) * 4 + (64+8+1) * 2;
  meter.begin(1);
  meter.frame(0);
  buffer.destroy();
  buffer.destroy();
  const depth = device.createTexture({ size:[3,3], format:'depth32float', sampleCount:4 });
  device.createBuffer({ size:1024, usage:9 });
  device.createTexture({ size:[5,5], format:'depth24plus' });
  const { status, memory } = await meter.finish();
  assert.equal(status,'unsupported');
  assert.equal(memory.beforeBytes,bytes);
  assert.equal(memory.peakBytes,bytes);
  assert.equal(memory.liveBytes,bytes-200+144);
  assert.equal(memory.buffers.destroyed,1);
  assert.equal(memory.textures.created,4);
  assert.equal(memory.top[0].label,'textures/(unlabelled)');
  assert.deepEqual(memory.unknownFormats,['depth24plus']);
  assert.deepEqual(events,[]);
  assert.deepEqual(pages,[]);
  meter.begin(1);
  array.destroy(); volume.destroy(); depth.destroy();
  const next = await meter.finish();
  assert.equal(next.memory.liveBytes,0);
  assert.equal(next.memory.peakBytes,bytes);
  assert.equal(memory.textures.destroyed,0);
});

test('capture only leaves the device feature list and pass descriptors alone', async () => {
  const { meter, device, passes, events } = await recorder({timed:false});
  meter.begin(1); meter.frame(0);
  device.createCommandEncoder().beginRenderPass({});
  assert.equal((await meter.finish()).status, 'capture-only');
  assert.deepEqual(passes,[{}]);
  assert.deepEqual(events,[]);
});

test('failed maps free all profiler resources', async () => {
  const { meter, device, pages, buffers } = await recorder({ failMap:true });
  meter.begin(1); meter.frame(0);
  device.createCommandEncoder().beginRenderPass({label:'eye color'});
  await assert.rejects(meter.finish(), /map failed/);
  assert.ok([...pages,...buffers].every(b => b.destroyed));
});
