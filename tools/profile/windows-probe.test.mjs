import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { surface } from '../../src/gpu/surface.js';
import { probeHtml } from './windows-probe.mjs';

// Exercise the script in the actual standalone file. The mock has no queue,
// canvas, game code, network, texture, buffer or synchronous pipeline API.
const html = await probeHtml();
const [, script] = html.match(/<script>([\s\S]+)<\/script>/);
function open() {
  const ui = {}, events = {}, calls = [];
  let now = 0, tick, lose;
  const addEventListener = (name, listener) => { events[name] = listener; };
  const device = {
    addEventListener,
    lost: new Promise((resolve) => { lose = resolve; }),
    createBindGroupLayout: (d) => d,
    createPipelineLayout: (d) => d,
    createShaderModule(d) { calls.push('module'); return d; },
    createRenderPipelineAsync(d) { calls.push('compile'); this.pipeline = d; return Promise.resolve(); },
    destroy() { calls.push('destroy'); },
  };
  const adapter = {
    info: { vendor: 'test' }, limits: { maxTextureDimension2D: 8192 }, features: new Set(),
    requestDevice() { calls.push('device'); return device; },
  };
  const gpu = { requestAdapter() { calls.push('adapter'); return adapter; } };
  const document = { addEventListener, getElementById: (id) => ui[id] ??= {} };
  runInNewContext(script, {
    document, window: { addEventListener }, navigator: { gpu },
    performance: { now: () => now },
    setInterval(fn) { tick = fn; }, clearInterval() { tick = undefined; },
  });
  return {
    adapter, gpu, device, lose, calls, events, document, ui,
    check: ui.check.onclick, compile: ui.compile.onclick,
    report: () => JSON.parse(ui.report.value),
    advance(ms, fire = true) { now += ms; if (fire) tick?.(); },
  };
}

test('idle file, explicit device check, one real street pipeline, then no more work', async () => {
  assert.match(html, /default-src 'none'/);
  assert.doesNotMatch(html, /<canvas|<script src=/i);
  const p = open();
  assert.equal(p.ui.compile.disabled, true);
  await p.compile();
  assert.deepEqual(p.calls, []);
  await Promise.all([p.check(), p.check()]);
  assert.deepEqual(p.calls, ['adapter', 'device']);
  assert.equal(p.ui.compile.disabled, false);
  await Promise.all([p.compile(), p.compile()]);
  await p.check();
  await p.compile();
  assert.deepEqual(p.calls, ['adapter', 'device', 'module', 'compile', 'destroy']);
  assert.match(p.report().message, /One pipeline compiled/);
  const { vertex, fragment, layout, multisample } = p.device.pipeline;
  assert.equal(vertex.module, fragment.module);
  assert.equal(vertex.module.code, surface);
  assert.deepEqual([vertex.entryPoint, fragment.entryPoint], ['vertex', 'fragment']);
  assert.deepEqual({ ...fragment.constants }, { roadPass: false, fullCoverage: false, blended: false, reflectionPass: false });
  assert.equal(multisample.count, 1);
  assert.equal(layout.bindGroupLayouts.length, 2);
});

test('missing, fallback, denied, or slow adapter ends the check before a compile', async () => {
  for (const option of ['none', 'software', 'denied', 'slow']) {
    const p = open();
    if (option === 'none') p.gpu.requestAdapter = () => null;
    if (option === 'software') p.adapter.info.isFallbackAdapter = true;
    if (option === 'denied') p.adapter.requestDevice = () => Promise.reject(Error('denied'));
    const checking = p.check();
    if (option === 'slow') p.advance(1200, false);
    await checking;
    await p.compile();
    assert.equal(p.report().state, 'finished');
    assert.equal(p.report().compileRequests, 0);
    assert.ok(!p.calls.includes('module'));
  }
});

test('a device received after a timeout is immediately released', async () => {
  const p = open();
  p.adapter.requestDevice = () => { p.advance(10001); return p.device; };
  await p.check();
  await p.compile();
  assert.match(p.report().message, /Time limit/);
  assert.deepEqual(p.calls, ['adapter', 'destroy']);
});

test('stop, timeout, visibility, device loss and errors all win over late completion', async () => {
  for (const option of ['stop', 'timeout', 'hidden', 'lost', 'error', 'reject']) {
    const p = open();
    await p.check();
    let resolve, reject;
    p.device.createRenderPipelineAsync = () => new Promise((ok, fail) => { resolve = ok; reject = fail; });
    const pending = p.compile();
    if (option === 'stop') p.ui.stop.onclick();
    if (option === 'timeout') p.advance(10001);
    if (option === 'hidden') { p.document.hidden = true; p.events.visibilitychange(); }
    if (option === 'lost') p.lose({ message: 'lost' });
    if (option === 'error') p.events.uncapturederror({ error: Error('GPU error') });
    if (option === 'reject') reject(Error('compiler failure'));
    resolve();
    await pending;
    await p.compile();
    assert.equal(p.report().state, 'finished', option);
    assert.doesNotMatch(p.report().message, /One pipeline compiled/, option);
    assert.equal(p.report().compileRequests, 1);
    assert.deepEqual(p.calls, ['adapter', 'device', 'module', 'destroy']);
  }
});

test('an expired device or blocked shader module cannot enqueue a pipeline', async () => {
  for (const option of ['expired', 'blocked']) {
    const p = open();
    await p.check();
    if (option === 'expired') p.advance(61000, false);
    else p.device.createShaderModule = () => p.advance(1200, false);
    await p.compile();
    assert.equal(p.report().compileRequests, 0);
    assert.deepEqual(p.calls, ['adapter', 'device', 'destroy']);
    if (option === 'blocked') assert.equal(p.report().compiling.maxHeartbeatGapMs, 1200);
  }
});
