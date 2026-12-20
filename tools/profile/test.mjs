import test from 'node:test';
import assert from 'node:assert/strict';
import { distribution, summarize, hotspots } from './stats.mjs';
import { compare } from './report.mjs';
import { differences } from './exact.mjs';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('exact replay rejects a changed channel, exposure, missing frame or mismatched control', () => {
  const baseline = {
    settings: { frames: 2, views: [{ name: 'street', pan: 1 }] },
    rows: [0, 1].map(i => ({ width: 2, height: 1, quality: 1, rgba: 'a', screen: 'b', meter: { stamp: i } })),
  };
  const current = structuredClone(baseline);
  current.rows[0].empty = 30;
  assert.deepEqual(differences(current, baseline), []);
  current.rows[0].screen = 'c';
  current.rows[1].rgba = 'd';
  current.rows[1].meter.stamp++;
  assert.deepEqual(differences(current, baseline), [
    { frame: 0, changed: ['screen'] }, { frame: 1, changed: ['rgba', 'meter'] },
  ]);
  current.settings.views[0].pan = 2;
  assert.throws(() => differences(current, baseline), /settings/);
  current.settings.views[0].pan = 1;
  current.rows.pop();
  assert.throws(() => differences(current, baseline), /frame count/);
});

test('frame cadence, missing queries, absent passes and ranked spikes', () => {
  assert.equal(distribution([undefined]), null);
  const s = summarize([10, 40, 10].map((intervalMs, i) => ({
    intervalMs, workMs: 8, parts: { draw: 7, movement: 1 },
    passes: i === 1 ? { secondary: { calls: 6 } } : {},
    gpuMs: i === 0 ? 5 : undefined,
  })));
  assert.equal(s.fps, 50);
  assert.equal(s.interval.median, 10);
  assert.equal(s.interval.p95, 40);
  assert.equal(s.over34ms, 1);
  assert.equal(s.gpu.n, 1);
  assert.equal(s.worst[0].index, 1);
  assert.equal(s.parts[0].name, 'draw');
  assert.equal(s.passes[0].calls.mean, 2);
});

test('native work passes through instrumentation to game caller exactly once', () => {
  const map = { findEntry: line => ({ originalSource: line ? '<stdin>' : 'src/mirrors.js', originalLine: line }) };
  const nodes = ['view', 'wrapper', 'driver'].map((functionName, id) => ({
    id, hitCount: id + 1, children: id === 2 ? [] : [id + 1],
    callFrame: { url: id === 2 ? '' : 'sal-profile.js', functionName, lineNumber: id },
  }));
  const cpu = hotspots({ nodes }, map, 1);
  assert.deepEqual(cpu.game, [['src/mirrors.js:1 view', 6]]);
  assert.deepEqual(cpu.self[0], ['driver', 3]);
});

test('comparison reports signed deltas and refuses mismatched quality', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'sal-test-'));
  t.after(() => rmSync(dir, { recursive: true }));
  const report = { wallMs: 100, build: { htmlBytes: 1000 }, startup: { buildTimes: [['In all', 240]] },
    scenes: [{ quality: 1 }] };
  writeFileSync(join(dir, 'report.json'), JSON.stringify(report));
  assert.deepEqual(await compare({ wallMs: 90, build: { htmlBytes: 1030 } }, dir, dir), { wallMs: -10, htmlBytes: 30 });
  report.scenes[0].quality = 0.84;
  await assert.rejects(compare(report, dir, dir), /resolution differs/);
});
