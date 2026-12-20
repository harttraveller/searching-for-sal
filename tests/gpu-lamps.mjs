import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, Vector3, Vector4 } from 'three';
import {
  doorwayLight,
  fixture,
  lampTable,
  quietHome,
  ridingLamp,
  switchLamp,
  updateDoorLight,
} from '../src/illumination.js';
import { createLamps } from '../src/gpu/lamps.js';

// Keep the actual building and switch logic. The fake GPU only takes
// byte copies so an in-place table edit cannot retroactively pass a test.
function lighting(t, texture) {
  const prior = Object.getOwnPropertyDescriptor(globalThis, 'GPUBufferUsage');
  Object.defineProperty(globalThis, 'GPUBufferUsage', {
    value: { STORAGE: 128, COPY_DST: 8 },
    configurable: true,
  });
  t.after(() => {
    if (prior) Object.defineProperty(globalThis, 'GPUBufferUsage', prior);
    else delete globalThis.GPUBufferUsage;
  });
  const writes = [],
    storage = new Float32Array(63 * 32 * 4 + 80);
  const buffer = {
    destroy() {
      this.destroyed = true;
    },
  };
  const lights = createLamps({
    createBuffer({ size, usage }) {
      assert.equal(size, storage.byteLength);
      assert.equal(usage, 136);
      return buffer;
    },
    queue: {
      writeBuffer(b, offset, data) {
        assert.equal(b, buffer);
        storage.set(data, offset / 4);
        writes.push([offset, data.byteLength]);
      },
    },
  });
  const common = {
    lamps: { value: texture },
    shopOpen: { value: Array(8).fill(1) },
    windowGain: { value: 1.1 },
    dayFill: { value: 0.5 },
    streetGlow: { value: 0 },
    lampPower: { value: 0 },
    lampAtlas: { value: new Vector4(16, 20, 160, 1) },
    lampSides: { value: new Vector4(8, 32, 55, 0.75) },
    lampDetail: { value: new Vector4(5, 6, 7, 8) },
    lampView: { value: new Matrix4().fromArray(Array.from({ length: 16 }, (_, i) => 11 + i)) },
    streetProjection: { value: new Vector4(123, 100, 1.01, -0.2) },
    yardLit: { value: Array(8).fill(1) },
    taxiLit: { value: 1 },
    beamGain: { value: 2.1 },
    bounceGain: { value: 1.3 },
    poolGain: { value: 1.8 },
    cityNight: { value: .42 },
    windowShare: { value: .75 },
    headhouse: { value: Array.from({ length: 8 }, (_, i) => new Vector3(i, i + 1, i + 2)) },
  };
  function update() {
    assert.equal(lights.buffer, buffer);
    lights.update(common);
    assert.deepEqual(storage.subarray(0, -80), common.lamps.value.image.data);
  }
  const at = (row, col, channel) => storage[(row * 63 + col) * 4 + channel];
  return { at, update, lights, common, writes, storage };
}

test('live light and door changes reach one stable buffer while hours can change independently', (t) => {
  const matrix = (x, y, z) => new Matrix4().makeScale(0.23, 0.18, 0.23).setPosition(x, y, z).elements;
  const desk = fixture(matrix(-7, 5.4, 2), 'bankGlass', 0xffda55, true, new Vector3(-7, 4.8, 2));
  const hall = fixture(matrix(-13, 6.5, 2), 'ball', 0xffda55);
  const door = { s: 0 };
  doorwayLight(desk.row, 0, new Vector3(-12, 4.1, 2), new Vector3(1, 0, 0), door);
  const table = lampTable();
  const { update, common, at, lights, writes, storage } = lighting(t, table);
  update();
  assert.equal(desk.row, 10);
  assert.equal(at(10, 9, 3), 2);
  assert.equal(at(10, 52, 1), 1);
  assert.equal(at(10, 8, 0), 1);
  assert.ok(at(10, 17, 3) > 0);
  assert.equal(at(10, 61, 2), 0);
  assert.deepEqual(writes, [
    [0, 32256],
    [32256, 320],
  ]);
  common.shopOpen.value[3] = 0;
  common.streetGlow.value = 0.7;
  common.lampPower.value = 0.9;
  update();
  assert.deepEqual(writes.slice(2), [[32256, 320]]);
  assert.deepEqual([...storage.slice(-80, -68)], [1, 1, 1, 0, 1, 1, 1, 1, 1.1, 0.5, 0.7, 0.9].map(Math.fround));
  door.s = 0.5;
  updateDoorLight();
  update();
  assert.equal(at(10, 61, 2), 0.5);
  quietHome(10, true);
  switchLamp(desk, false);
  switchLamp(hall, false);
  ridingLamp(2, 0, -13, 6, 3, 1.75);
  update();
  assert.equal(at(10, 0, 3), 0);
  assert.equal(at(10, 8, 0), 0);
  assert.equal(at(10, 8, 3), 1);
  assert.equal(at(10, 17, 3), 0);
  assert.equal(at(10, 21, 3), 1.75);
  assert.equal(at(10, 61, 2), 0.5);
  lights.destroy();
  assert.equal(lights.buffer.destroyed, true);
});

test('a replaced table refreshes even at the same revision and rejects incompatible texels', (t) => {
  const texture = () => ({ image: { data: new Float32Array(63 * 32 * 4), width: 63, height: 32 }, version: 1 });
  const { common, at, update } = lighting(t, texture());
  update();
  const replacement = texture();
  replacement.image.data[43] = -0.75;
  common.lamps.value = replacement;
  update();
  assert.equal(at(0, 10, 3), -0.75);
  replacement.image.width = 64;
  replacement.version++;
  assert.throws(update, /lamp table layout/);
});

test('atlas and daylight data match WGSL vector alignment across hour and bake updates', (t) => {
  const texture = { image: { data: new Float32Array(63 * 32 * 4), width: 63, height: 32 }, version: 1 };
  const { common, update, storage, writes } = lighting(t, texture);
  const tail = storage.subarray(-80);
  update();
  assert.deepEqual([...tail.slice(12, 24)], [16, 20, 160, 1, 8, 32, 55, 0.75, 5, 6, 7, 8]);
  assert.deepEqual([...tail.slice(24, 32)], [11, 17, 25, 0, 123, 100, 1.01, -0.2].map(Math.fround));
  assert.deepEqual([...tail.slice(32, 44)], [...Array(8).fill(1), 1, 2.1, 1.3, 1.8].map(Math.fround));
  for (let i = 0; i < 8; ++i) {
    assert.deepEqual([...tail.slice(44 + i * 4, 48 + i * 4)], [i, i + 1, i + 2, 0]);
  }
  common.lampAtlas.value.y = 42;
  common.yardLit.value[7] = 0;
  common.taxiLit.value = 0;
  common.beamGain.value = 0;
  common.bounceGain.value = 0.12;
  common.poolGain.value = 2.4;
  update();
  assert.deepEqual(writes.slice(2), [[32256, 320]]);
  assert.deepEqual([...tail.slice(76, 78)], [Math.fround(.42), .75]);
  assert.equal(tail[13], 42);
  assert.equal(tail[43], Math.fround(2.4));
  assert.deepEqual([...tail.slice(39, 43)], [0, 0, 0, Math.fround(0.12)]);
});
