import assert from 'node:assert/strict';
import test from 'node:test';
import { createWind } from '../src/gpu/animation.js';

function draw(mode, vertexBase, instanceBase, stride, capacity) {
  return {
    mesh: { material: { defines: { [mode]: 1 } } },
    geometry: { attributes: { position: { count: stride } } },
    vertexBase,
    instanceBase,
    capacity,
  };
}

// Inspect the exact bytes and dispatches bound to the compute shader.
// An artificially small grid forces the 2D dispatch path on small inputs.
function fixture(t) {
  const prior = Object.getOwnPropertyDescriptor(globalThis, 'GPUBufferUsage');
  const usage = { STORAGE: 128, COPY_DST: 8, COPY_SRC: 4 };
  Object.defineProperty(globalThis, 'GPUBufferUsage', { value: usage, configurable: true });
  t.after(() => {
    if (prior) Object.defineProperty(globalThis, 'GPUBufferUsage', prior);
    else delete globalThis.GPUBufferUsage;
  });
  const buffers = [],
    calls = [],
    vertices = {},
    instances = {};
  const device = {
    limits: { maxStorageBufferBindingSize: 1 << 20, maxBufferSize: 2 << 20, maxComputeWorkgroupsPerDimension: 7 },
    createShaderModule({ code }) {
      return { code };
    },
    createComputePipeline({ compute }) {
      assert.match(compute.module.code, new RegExp('fn ' + compute.entryPoint + '\\('));
      return {
        getBindGroupLayout() {
          return {};
        },
      };
    },
    createBuffer(desc) {
      const buffer = {
        ...desc,
        destroyed: 0,
        destroy() {
          this.destroyed++;
        },
      };
      buffers.push(buffer);
      return buffer;
    },
    createBindGroup({ entries }) {
      return entries.map(({ resource }) => resource.buffer);
    },
    queue: {
      writeBuffer(buffer, offset, data, start, n) {
        assert.equal(offset, 0);
        assert.ok(buffer.usage & usage.COPY_DST);
        assert.ok(n * 4 <= buffer.size);
        buffer.words = data.slice(start, start + n);
      },
    },
  };
  const encoder = {
    beginComputePass() {
      const call = {};
      calls.push(call);
      return {
        setPipeline() {},
        setBindGroup(i, group) {
          assert.equal(i, 0);
          assert.ok(group.every((b) => !b.destroyed));
          assert.equal(group[2], vertices);
          assert.equal(group[3], instances);
          assert.equal(group[4], wind.outputBuffer);
          call.group = group;
          call.time = new Float32Array(group[0].words.buffer)[0];
          call.pages = [...group[0].words.slice(1)];
          call.jobs = [...group[1].words];
        },
        dispatchWorkgroups(x, y) {
          call.grid = [x, y];
        },
        end() {
          assert.ok(call.grid);
        },
      };
    },
  };
  const wind = createWind(device, vertices, instances, { label: 'slot order' });
  return { wind, buffers, calls, encoder };
}

test('wind shares the largest requested instance prefix between cameras and skips inactive draws', (t) => {
  const { wind, encoder, calls } = fixture(t);
  const fixed = draw('GLASS', 0, 1, 4, 1);
  const leaf = draw('LEAF', 4, 2, 27, 36);
  const mirror = { ...leaf, windCount: 20 };
  const sprig = draw('SPRIG', 31, 38, 39, 10);
  const cloth = draw('LINEN', 70, 48, 999, 1);
  const draws = [fixed, leaf, mirror, sprig, cloth];
  wind.prepare(draws);
  assert.deepEqual(
    draws.map((d) => d.windBase),
    [0xffffffff, 0, 0, 0x40000000 + 972, 0x80000000 + 1362],
  );
  assert.ok(wind.outputBuffer.size >= (1362 + 3 * 999) * 4);
  leaf.windCount = 4;
  sprig.windCount = 0;
  assert.equal(wind.encode(encoder, 1.25, [fixed, leaf, mirror, sprig]), 540);
  assert.equal(calls[0].time, 1.25);
  assert.deepEqual(calls[0].pages, [2, 0, 0]);
  assert.deepEqual(calls[0].jobs, [0, 4, 2, 27, 0, 540]);
  assert.deepEqual(calls[0].grid, [4, 2]);
  assert.equal(wind.encode(encoder, 2, [sprig, leaf, cloth]), 1107);
  assert.equal(calls[1].group, calls[0].group);
  assert.deepEqual(calls[1].pages, [3, 0, 1, 1]);
  assert.deepEqual(calls[1].jobs, [0, 4, 2, 27, 0, 108, cloth.windBase, 70, 48, 999, 1, 999]);
  assert.equal(wind.encode(encoder, 3), 972 + 390 + 999);
  assert.deepEqual(calls[2].pages, [5, 0, 0, 1, 2, 2]);
  assert.deepEqual(calls[2].grid, [7, 3]); // one padding workgroup
});

test('lazy geometry changes preserve bases and invalidate bindings only when storage grows', (t) => {
  const { wind, encoder, buffers, calls } = fixture(t);
  const low = draw('LEAF', 0, 0, 5, 100);
  const small = draw('LINEN', 5, 100, 4, 1);
  const high = draw('LEAF', 9, 0, 27, 100);
  assert.equal(wind.prepare([low]), true);
  const original = wind.outputBuffer;
  assert.equal(wind.prepare([low, small]), false);
  assert.equal(wind.outputBuffer, original);
  assert.equal(small.windBase, 0x80000000 + 500);
  assert.equal(wind.prepare([high]), true);
  assert.equal(original.destroyed, 1);
  assert.equal(high.windBase, 512);
  assert.equal(wind.prepare([small, low, high]), false);
  assert.equal(wind.encode(encoder, 8, [high, low]), 3200);
  assert.deepEqual(calls[0].jobs, [0, 0, 0, 5, 0, 500, 512, 9, 0, 27, 1, 2700]);
  wind.destroy();
  assert.ok(buffers.every((b) => b.destroyed === 1));
});

test('empty frames issue no commands and oversized ranges cannot overwrite adjacent draws', (t) => {
  const { wind, encoder, calls } = fixture(t);
  const empty = draw('LEAF', 0, 0, 4, 0);
  assert.equal(wind.prepare([empty]), false);
  assert.equal(empty.windBase, 0xffffffff);
  assert.equal(wind.encode(encoder, 0), 0);
  const sprig = draw('SPRIG', 0, 0, 39, 2);
  wind.prepare([sprig]);
  assert.equal(wind.encode(encoder, 1, []), 0);
  assert.throws(() => wind.encode(encoder, 2, [{ ...sprig, windCount: 3 }]), /Invalid wind draw/);
  assert.throws(() => wind.prepare([draw('LINEN', 39, 2, 1000, 100)]), /storage limit/);
  assert.equal(calls.length, 0);
});
