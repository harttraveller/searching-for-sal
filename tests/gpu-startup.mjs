import assert from 'node:assert/strict';
import test from 'node:test';
import { requestGraphics } from '../src/gpu/device.js';
import { guardedStartup } from '../src/gpu/startup.js';

const run = (work, opts = {}) => guardedStartup(work, {
  report() {}, drain() {}, page: new EventTarget(), ...opts,
});

test('a stalled queue times out without requiring the driver to respond', async () => {
  const events = [];
  let release;
  const wait = new Promise(resolve => release = resolve);
  await assert.rejects(run(async ({ signal, checkpoint }) => {
    signal.addEventListener('abort', () => events.push('destroy'));
    await checkpoint('Lighting', true);
    events.push('next draw');
  }, { stepMs: 25, drain: () => wait }), /too long during Lighting/);
  release();
  await new Promise(setImmediate);
  assert.deepEqual(events, ['destroy']);
});

test('checks elapsed time even if a task starves the timer, including the overall ceiling', async () => {
  for (const total of [false, true]) {
    let now = 0;
    const labels = [];
    await assert.rejects(run(async ({ checkpoint }) => {
      await checkpoint('A');
      now = total ? 6000 : 11000;
      await checkpoint('B');
      now = 12000;
      await checkpoint('C');
    }, { now: () => now, totalMs: 12000, report: name => labels.push(name) }), /too long/);
    assert.deepEqual(labels, total ? ['A', 'B'] : ['A']);
  }
});

test('hidden pages pause between jobs and can still be stopped', async () => {
  for (const cancel of [true, false]) {
    const page = new EventTarget();
    page.hidden = true;
    let stop, advanced = false;
    const pending = run(async control => {
      stop = control.stop;
      await control.checkpoint('Checking');
      advanced = true;
    }, { page });
    await new Promise(done => setTimeout(done, 20));
    assert.equal(advanced, false);
    if (cancel) {
      stop(Error('Stopped'));
      await assert.rejects(pending, /Stopped/);
      assert.equal(advanced, false);
    } else {
      page.hidden = false;
      page.dispatchEvent(new Event('visibilitychange'));
      await pending;
      assert.equal(advanced, true);
    }
  }
});

test('cancellation while waiting for an adapter or device stops late work and frees the device', async t => {
  const prev = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  t.after(() => prev ? Object.defineProperty(globalThis, 'navigator', prev) : delete globalThis.navigator);
  for (const phase of ['adapter', 'device']) {
    const events = [];
    let release, stop;
    const wait = new Promise(resolve => release = resolve);
    const adapter = {
      features: new Set(), limits: { maxTextureDimension2D: 8192 },
      async requestDevice() {
        events.push('device');
        await wait;
        return { destroy: () => events.push('destroy'), lost: new Promise(() => {}),
          addEventListener() {} };
      },
    };
    const gpu = { requestAdapter: async () => {
      events.push('adapter');
      if (phase === 'adapter') await wait;
      return adapter;
    } };
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { gpu } });
    const pending = run(control => {
      stop = control.stop;
      return requestGraphics({ getContext: () => events.push('canvas') }, assert.fail, control);
    });
    await new Promise(setImmediate);
    stop(Error('Stop'));
    await assert.rejects(pending, /Stop/);
    release();
    await new Promise(setImmediate);
    assert.deepEqual(events, phase === 'adapter' ? ['adapter'] : ['adapter', 'device', 'destroy']);
  }
});

test('a GPU error stops the load and frees the device only once', async t => {
  const prev = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  t.after(() => prev ? Object.defineProperty(globalThis, 'navigator', prev) : delete globalThis.navigator);
  const device = new EventTarget();
  let destroyed = 0;
  device.destroy = () => destroyed++;
  device.lost = new Promise(() => {});
  const gpu = { requestAdapter: async () => ({
    features: new Set(), limits: { maxTextureDimension2D: 8192 },
    requestDevice: async () => device,
  }) };
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { gpu } });
  await assert.rejects(run(async control => {
    await requestGraphics({ getContext: () => ({}) }, control.stop, control);
    device.dispatchEvent(Object.assign(new Event('uncapturederror'), { error: Error('Out of memory') }));
    await control.checkpoint('More work');
  }), /Out of memory/);
  assert.equal(destroyed, 1);
});
