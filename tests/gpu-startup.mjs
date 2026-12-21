import assert from 'node:assert/strict';
import test from 'node:test';
import { requestGraphics } from '../src/gpu/device.js';
import { guardedStartup } from '../src/gpu/startup.js';

const run = (work, opts = {}) => guardedStartup(work, {
  report() {}, drain() {}, page: new EventTarget(), ...opts,
});

test('a task yield follows a completed drain only, and Stop still wins during the yield', async () => {
  const events = [];
  let cancel;
  await assert.rejects(run(async ({ checkpoint, stop }) => {
    cancel = stop;
    await checkpoint('Compile');
    await checkpoint('Lighting', true);
    events.push('next draw');
  }, {
    report(name) { events.push(name); },
    async drain() {
      events.push('drain');
      await new Promise(setImmediate);
      events.push('finished');
    },
    async yieldAfterDrain() {
      events.push('yield');
      await new Promise(setImmediate);
      cancel(Error('Stopped'));
    },
  }), /Stopped/);
  assert.deepEqual(events, ['Compile', 'Lighting', 'drain', 'finished', 'yield']);
});

test('a slow queue reports its stage and waits without submitting extra work', async () => {
  const events = [];
  const { promise: wait, resolve: release } = Promise.withResolvers();
  const { promise: notice, resolve: notified } = Promise.withResolvers();
  const pending = run(async ({ checkpoint }) => {
    await checkpoint('Lighting', true);
    events.push('next draw');
  }, {
    slowMs: 10,
    drain() { events.push('wait'); return wait; },
    report(label) {
      events.push(label);
      if (label.startsWith('Still loading')) notified();
    },
  });
  await notice;
  assert.deepEqual(events, ['Lighting', 'wait', 'Still loading · Lighting']);
  release();
  await pending;
  assert.deepEqual(events.slice(3), ['Lighting', 'next draw']);
});

test('a stalled queue can be cancelled without requiring the driver to respond', async () => {
  const events = [];
  let release, stop;
  const wait = new Promise(resolve => release = resolve);
  const pending = run(async ({ signal, checkpoint, stop: cancel }) => {
    stop = cancel;
    signal.addEventListener('abort', () => events.push('destroy'));
    await checkpoint('Lighting', true);
    events.push('next draw');
  }, { slowMs: 10, drain: () => wait, report(name) {
    if (name.startsWith('Still loading')) stop(Error('Stopped'));
  } });
  await assert.rejects(pending, /Stopped/);
  release();
  await new Promise(setImmediate);
  assert.deepEqual(events, ['destroy']);
});

test('a load making progress can run past a minute', async () => {
  let now = 0;
  const labels = [];
  await run(async ({ checkpoint }) => {
    for (let i = 0; i < 14; i++) {
      await checkpoint('Lighting ' + i);
      now += 6000;
    }
  }, { now: () => now, report: name => labels.push(name) });
  assert.equal(labels.length, 14);
  assert.equal(labels.at(-1), 'Lighting 13');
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
