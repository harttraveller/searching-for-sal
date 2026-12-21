import assert from 'node:assert/strict';
import test from 'node:test';
import { createExposure } from '../src/gpu/exposure.js';

// Record the actual resource and dispatch contract. No map, readback,
// explicit submit or synchronization API is available on the stub.
async function fixture(t) {
  const usage = { UNIFORM: 64, STORAGE: 128, COPY_DST: 8 };
  const prior = Object.getOwnPropertyDescriptor(globalThis, 'GPUBufferUsage');
  Object.defineProperty(globalThis, 'GPUBufferUsage', { value: usage, configurable: true });
  t.after(() => {
    if (prior) Object.defineProperty(globalThis, 'GPUBufferUsage', prior);
    else delete globalThis.GPUBufferUsage;
  });
  const buffers = [],
    groups = [],
    passes = [];
  const layout = {};
  const pipeline = {
    getBindGroupLayout(i) {
      assert.equal(i, 0);
      return layout;
    },
  };
  const device = {
    createShaderModule({ code }) {
      return { code };
    },
    createSampler(opts) {
      return opts;
    },
    createComputePipelineAsync({ compute }) {
      assert.match(compute.module.code, new RegExp('fn ' + compute.entryPoint + '\\('));
      return { ...pipeline, label: compute.entryPoint };
    },
    createBuffer(desc) {
      const b = {
        ...desc,
        writes: [],
        destroyed: 0,
        destroy() {
          this.destroyed++;
        },
      };
      buffers.push(b);
      return b;
    },
    createBindGroup({ layout: actual, entries }) {
      assert.equal(actual, layout);
      const group = Object.fromEntries(entries.map((e) => [e.binding, e.resource]));
      groups.push(group);
      return group;
    },
    queue: {
      writeBuffer(buffer, offset, data) {
        assert.equal(offset, 0);
        assert.equal(buffer.size, data.byteLength);
        buffer.writes.push([...data]);
      },
    },
  };
  const encoder = {
    beginComputePass() {
      const calls = [];
      passes.push(calls);
      return {
        setPipeline(p) {
          calls.push(p.label);
        },
        setBindGroup(slot, group) {
          assert.equal(slot, 0);
          calls.push(group);
        },
        dispatchWorkgroups(...args) {
          calls.push(args);
        },
        end() {
          calls.push('end');
        },
      };
    },
  };
  const exposure = await createExposure(device);
  const settings = buffers.find((b) => b.usage & usage.UNIFORM);
  return { exposure, encoder, settings, groups, passes, buffers, usage };
}

test('gain starts at one, remains on the GPU, and survives a resized scene', async (t) => {
  const { exposure, encoder, settings, groups, passes, buffers, usage } = await fixture(t);
  const a = {},
    b = {};
  assert.equal(exposure.buffer.size, 16);
  assert.equal(exposure.buffer.usage, usage.STORAGE | usage.COPY_DST);
  let now = 0;
  for (const view of [a, a, b]) {
    now += 100;
    exposure.adapt(encoder, { now });
    passes.push('draw');
    exposure.encode(encoder, view, now);
  }
  assert.deepEqual(exposure.buffer.writes, [[1, Math.fround(0.3), 1, 0]]);
  assert.equal(groups.length, 3);
  const [policy, frameA, frameB] = groups;
  assert.equal(policy[2].buffer, settings);
  assert.equal(policy[3].buffer, exposure.buffer);
  for (const [i, g] of [frameA, frameB].entries()) {
    assert.equal(g[0], i ? b : a);
    assert.equal(g[1].minFilter, 'linear');
    assert.equal(g[1].magFilter, 'linear');
    assert.equal(g[3].buffer, exposure.buffer);
  }
  assert.deepEqual(
    passes,
    [frameA, frameA, frameB].flatMap((g) => [['adapt', policy, [1], 'end'], 'draw', ['meter', g, [1], 'end']]),
  );
  exposure.destroy();
  assert.deepEqual(
    buffers.map((b) => b.destroyed),
    [1, 1],
  );
});

test('adapt every frame, remeasure only past 90 ms, and cap paused time at 250 ms', async (t) => {
  const { exposure, encoder, settings, passes } = await fixture(t);
  const view = {};
  for (const now of [90, 91, 181, 182, 1000]) {
    exposure.adapt(encoder, { now });
    exposure.encode(encoder, view, now);
  }
  assert.deepEqual(
    passes.map((p) => p[0]),
    ['adapt', 'adapt', 'meter', 'adapt', 'adapt', 'meter', 'adapt', 'meter'],
  );
  assert.deepEqual(
    settings.writes,
    [90, 1, 90, 1, 250].map((dt) => [1, 1, 1 - Math.exp(-dt / 900), 1 - Math.exp(-dt / 300)].map(Math.fround)),
  );
});

test('a camera jump changes the gain on that same draw and preserves the meter cadence', async (t) => {
  const { exposure, encoder, settings, passes } = await fixture(t);
  const view = {};
  const steps = [
    { now: 10000, height: 1.75, within: 1, night: 0 },
    { now: 10050, height: 0.008, within: 1.31, night: 1 },
    { now: 10100, height: 0.008, within: 2.55, night: 1 },
    { now: 10150, height: 1.75, within: 1.125, night: 1 },
    { now: 10200, height: 1.75, within: 1, night: 0 },
  ];
  for (const step of steps) {
    exposure.adapt(encoder, { ...step, jump: true });
    exposure.encode(encoder, view, step.now);
  }
  assert.deepEqual(
    settings.writes,
    [
      [1, 1, 1, 1],
      [2.22, 0.62, 1, 1],
      [1.5, 1, 1, 1],
      [1.625, 0.81, 1, 1],
      [1, 1, 1, 1],
    ].map((row) => row.map(Math.fround)),
  );
  assert.deepEqual(
    passes.map((p) => p[0]),
    ['adapt', 'meter', 'adapt', 'adapt', 'meter', 'adapt', 'adapt', 'meter'],
  );
});
