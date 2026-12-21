import assert from 'node:assert/strict';
import test from 'node:test';
import { createSunBundles } from '../src/gpu/sun-bundles.js';

function fixture() {
  const pipeline = {}, world = { vertices: {}, indices: {}, indexFormat: 'uint16' };
  const begin = createSunBundles({
    createRenderBundleEncoder({ colorFormats, depthStencilFormat }) {
      assert.deepEqual(colorFormats, []);
      assert.equal(depthStencilFormat, 'depth16unorm');
      const bindings = [], commands = [];
      return {
        setPipeline(p) { assert.equal(p, pipeline); },
        setVertexBuffer(slot, buffer) { assert.equal(slot, 0); assert.equal(buffer, world.vertices); },
        setIndexBuffer(buffer, format) { assert.equal(buffer, world.indices); assert.equal(format, 'uint16'); },
        setBindGroup(slot, group, offsets) {
          if (!slot) assert.deepEqual([...offsets], [0]);
          bindings[slot] = group;
        },
        drawIndexed(...args) { commands.push([...bindings, ...args]); },
        finish() { return commands; },
      };
    },
  }, world, pipeline);
  const list = {};
  function run(pages, key = list) {
    const batch = begin(key);
    for (const [i, page] of pages.entries()) {
      if (i) batch.endPage();
      for (const draw of page) batch.draw(...draw);
    }
    let bundles = [];
    const stats = batch.finish({ executeBundles(value) { bundles = value; } });
    assert.deepEqual(bundles.flat(), pages.flat());
    return { ...stats, bundles };
  }
  return { run, begin, list };
}

test('sun bundles reuse complete pages independently when a caster disappears or returns', () => {
  const { run } = fixture();
  const a = [{}, {}, {}, 9, 2, 1, 2, 3], b = [...a.slice(0, 3), 18, 5, 4, 3, 2];
  const initial = run([[a, b], [b]]);
  assert.equal(initial.recorded, 3);
  assert.equal(run([[a, b], [b]], {}).saved, 0, 'lists have independent histories');
  assert.equal(run([[a, b], [b]]).saved, 3);
  const short = run([[a], [b]]);
  assert.equal(short.recorded, 1);
  assert.equal(short.bundles[1], initial.bundles[1]);
  assert.equal(run([[], [b]]).bundles[0], initial.bundles[1]);
  assert.equal(run([[a], [b]]).saved, 1);
  assert.deepEqual(run([]).bundles, []);
  assert.equal(run([[a], [b]]).recorded, 2);
});

test('each binding and indexed draw argument participates in sun page reuse', () => {
  const { run } = fixture();
  const args = [{}, {}, {}, 36, 3, 4, 5, 6];
  run([[args]]);
  for (let i = 0; i < args.length; i++) {
    args[i] = i < 3 ? {} : args[i] + 1;
    assert.equal(run([[args]]).recorded, 1);
    assert.equal(run([[args]]).saved, 1);
  }
});

test('an interrupted sun page cannot replay stale commands on retry', () => {
  const { run, begin, list } = fixture();
  const a = [{}, {}, {}, 12, 8, 6, 4, 2];
  run([[a]]);
  const changed = [...a.slice(0, -1), 9];
  begin(list).draw(...changed);
  assert.equal(run([[changed]]).recorded, 1);
});
