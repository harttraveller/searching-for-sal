// Full game regression check, including deliberately stalled pipeline promises.
// For the isolated, no-game diagnostic use windows-probe.mjs instead.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { installGpuMeter } from './gpu-meter.mjs';

const args = process.argv.slice(2);
if (process.platform === 'win32' && !args.includes('--full-game')) {
  throw Error('This check loads the full game. Use windows-probe.mjs first. Only use --full-game on a cleared test PC.');
}
const require = createRequire(new URL('../claude/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const executablePath = process.env.CLAUDE_CHROME || [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].find(existsSync);
if (!executablePath) throw Error('Set CLAUDE_CHROME to a Chrome or Chromium executable');
const source = pathToFileURL(resolve(args.find(a => !a.startsWith('--')) ?? 'index.html'));
const browser = await puppeteer.launch({
  executablePath, pipe: true, headless: true, protocolTimeout: 90000,
  defaultViewport: { width: 1280, height: 720 },
  args: ['--enable-gpu', '--mute-audio', '--disable-gpu-shader-disk-cache',
    ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])],
});

function observe(scenario, unsupported) {
  window.contexts = [];
  window.boot = {
    pending: 0, peak: 0, sync: 0, requests: 0, modules: {}, destroyed: 0,
    submits: 0, drains: 0, peakSubmits: 0, peakImages: 0, peakImageBytes: 0, largeAllocations: 0,
  };
  for (const proto of [HTMLCanvasElement.prototype, OffscreenCanvas.prototype]) {
    const context = proto.getContext;
    proto.getContext = function (type, ...args) {
      if (type !== '2d') window.contexts.push(type);
      if (/webgl/i.test(type)) throw Error('Unexpected ' + type + ' request');
      return context.call(this, type, ...args);
    };
  }
  if (unsupported) {
    const gpu = scenario === 'missing' ? undefined : {
      async requestAdapter() {
        if (scenario === 'denied') throw Error('Access denied');
        if (scenario === 'device-denied') return {
          features: new Set(), limits: { maxTextureDimension2D: 8192 },
          async requestDevice() { throw Error('Device denied'); },
        };
        return scenario === 'software' ? { info: { isFallbackAdapter: true } } : null;
      },
    };
    Object.defineProperty(navigator, 'gpu', { value: gpu });
    return;
  }
  if (scenario === 'cancel' || scenario === 'limited') {
    // Exercise the actual opt-in UI on macOS too. This does not simulate a Windows driver.
    Object.defineProperty(navigator, 'userAgentData', { value: { platform: 'Windows' } });
  }
  const device = GPUDevice.prototype, queue = GPUQueue.prototype;
  const loading = () => !!document.querySelector('#loading');
  if (window.scheduler?.yield) {
    boot.taskYields = 0;
    const resume = scheduler.yield.bind(scheduler);
    scheduler.yield = () => {
      if (loading()) boot.taskYields++;
      return resume();
    };
  }
  function wrap(proto, key, wrapper) {
    const original = proto[key];
    proto[key] = function (...args) {
      return wrapper.call(this, () => original.apply(this, args), ...args);
    };
  }
  wrap(navigator.gpu, 'requestAdapter', (run) => {
    boot.adapters = (boot.adapters ?? 0) + 1;
    return run();
  });
  if (scenario === 'slow-module') {
    const now = performance.now.bind(performance);
    wrap(device, 'createShaderModule', run => {
      const result = run();
      performance.now = () => now() + 11000;
      return result;
    });
  }
  wrap(device, 'destroy', (run) => { boot.destroyed++; return run(); });
  wrap(device, 'createBuffer', (run, d) => {
    if (d.size > 1 << 20) boot.largeAllocations++;
    return run();
  });
  for (const type of ['Render', 'Compute']) {
    const key = 'create' + type + 'Pipeline';
    wrap(device, key, (run) => {
      if (loading()) boot.sync++;
      return run();
    });
    wrap(device, key + 'Async', async function (run, descriptor) {
      if (!loading()) return run();
      const label = (descriptor.vertex ?? descriptor.compute).module.label;
      boot.modules[label] = (boot.modules[label] ?? 0) + 1;
      boot.peak = Math.max(boot.peak, ++boot.pending);
      boot.requests++;
      try {
        if (boot.requests === 1 && ['cancel', 'loss'].includes(scenario)) {
          if (scenario === 'loss') this.destroy();
          return await new Promise(resolve => window.resumeCompile = resolve);
        }
        return await run();
      } finally {
        boot.pending--;
      }
    });
  }
  let submits = 0, images = 0, bytes = 0;
  wrap(queue, 'submit', (run) => {
    if (loading()) {
      boot.submits++;
      boot.peakSubmits = Math.max(boot.peakSubmits, ++submits);
    }
    return run();
  });
  wrap(queue, 'copyExternalImageToTexture', (run, _source, _target, size) => {
    if (loading()) {
      bytes += size[0] * size[1] * 4;
      boot.peakImages = Math.max(boot.peakImages, ++images);
      boot.peakImageBytes = Math.max(boot.peakImageBytes, bytes);
      if (images > 1 && bytes > 8 << 20) throw Error('Oversized artwork batch');
    }
    return run();
  });
  wrap(queue, 'onSubmittedWorkDone', async (run) => {
    await run();
    if (loading()) {
      boot.drains++;
      submits = images = bytes = 0;
      if (scenario === 'slow-lighting' && boot.drains === 1) {
        // Hold the first drain at 80%. Cross the old total deadline too,
        // without spending an extra minute waiting in the test.
        const now = performance.now.bind(performance);
        performance.now = () => now() + 60000;
        await new Promise(resolve => window.resumeLighting = resolve);
      }
    }
  });
}

try {
  const unsupported = ['missing', 'no-adapter', 'software', 'denied', 'device-denied'];
  for (const scenario of [...unsupported, 'cancel', 'loss', 'slow-module', 'slow-lighting', 'limited', 'native']) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('error', (e) => errors.push(e.message));
    if (scenario === 'limited' || scenario === 'native') await page.setViewport({ width: 1920, height: 1080 });
    await page.evaluateOnNewDocument(installGpuMeter, false);
    await page.evaluateOnNewDocument(observe, scenario, unsupported.includes(scenario));
    await page.goto(source.href, { timeout: 90000 });
    await page.waitForSelector('#load-game, #stop-loading, .graphics-error');
    if (scenario === 'cancel' || scenario === 'limited') assert.ok(await page.$('#load-game'));
    if (await page.$('#load-game')) {
      assert.equal(await page.evaluate(() => boot.adapters ?? 0), 0);
      if (scenario === 'limited') await page.click('#loading input');
      await page.click('#load-game');
    }
    if (scenario === 'cancel') {
      await page.waitForFunction(() => window.resumeCompile);
      await page.click('#stop-loading');
    } else if (scenario === 'slow-module') {
      await page.waitForFunction(() => document.querySelector('#loading small')?.textContent === 'Street surfaces');
      await page.keyboard.press('Escape');
    } else if (scenario === 'slow-lighting') {
      await page.waitForFunction(() => window.resumeLighting);
      assert.equal(await page.$eval('#loading b', node => node.style.transform), 'scaleX(0.8)');
      const before = await page.evaluate(() => [boot.requests, boot.submits, boot.drains]);
      await page.waitForFunction(() => document.querySelector('#loading small')?.textContent.startsWith('Still loading'));
      assert.deepEqual(await page.evaluate(() => [boot.requests, boot.submits, boot.drains]), before);
      await page.evaluate(() => window.resumeLighting());
    }
    await page.waitForFunction(() => document.querySelector('.graphics-error') ||
      (!document.querySelector('#loading') && window.salGPU?.stats?.frame > 1), { timeout: 90000 });
    if (await page.evaluate(() => !!window.resumeCompile)) {
      // A late resolution must not send another shader to the driver.
      await page.evaluate(async () => {
        window.resumeCompile({});
        await new Promise(done => setTimeout(done, 50));
      });
    }
    const status = await page.evaluate(() => ({
      elapsedMs: Math.round(performance.now()), message: document.querySelector('.graphics-error')?.innerText,
      contexts, boot, canvas: window.salGPU?.canvas.id, vendor: window.salGPU?.device.adapterInfo?.vendor,
      peakBytes: window.salGpuMeter?.memory().peakBytes,
    }));
    console.log(scenario, JSON.stringify(status));
    assert.deepEqual(errors, []);
    if (unsupported.includes(scenario)) {
      assert.match(status.message, /WebGPU is required/);
      assert.match(status.message, /hardware acceleration/);
      assert.deepEqual(status.contexts, []);
      assert.equal(status.canvas, undefined);
    } else if (scenario === 'slow-module') {
      assert.match(status.message, /Loading stopped/);
      assert.equal(status.boot.requests, 0);
      assert.equal(status.boot.destroyed, 1);
    } else if (['cancel', 'loss'].includes(scenario)) {
      assert.match(status.message, { cancel: /Loading stopped/, loss: /device lost/ }[scenario]);
      assert.equal(status.boot.requests, 1);
      assert.equal(status.boot.largeAllocations, 0);
      assert.equal(status.boot.submits, 0);
      assert.ok(status.boot.destroyed);
      if (scenario === 'cancel') {
        await page.reload();
        await page.waitForSelector('#load-game');
        assert.match(await page.$eval('#loading p', node => node.textContent), /last load/);
        assert.equal(await page.evaluate(() => boot.adapters ?? 0), 0);
      }
    } else {
      assert.equal(status.canvas, 'view');
      for (const name of ['surfaces', 'depth', 'figures', 'horizon', 'covered'])
        assert.ok(status.boot.modules['Street ' + name] > 0, 'Missing pipeline for ' + name);
      assert.equal(status.boot.peak, 1);
      assert.equal(status.boot.pending, 0);
      assert.equal(status.boot.sync, 0);
      assert.equal(status.boot.peakSubmits, 1);
      assert.ok(status.boot.peakImages > 0 && status.boot.peakImages <= 32);
      assert.deepEqual(status.contexts, ['webgpu']);
      // A simulated Windows prompt should retain timer pacing, even on
      // a browser supporting task yields. Never skip a queue drain.
      if (scenario === 'limited') assert.equal(status.boot.taskYields ?? 0, 0);
      if (scenario === 'native' && status.boot.taskYields !== undefined && process.platform !== 'win32') {
        assert.ok(status.boot.taskYields > 0 && status.boot.taskYields <= status.boot.drains);
      }
      if (scenario === 'limited') {
        assert.deepEqual(await page.evaluate(() => [salGPU.canvas.width, salGPU.canvas.height]), [1280, 720]);
      } else if (scenario === 'native') {
        assert.deepEqual(await page.evaluate(() => [salGPU.canvas.width, salGPU.canvas.height]), [1920, 1080]);
        await page.keyboard.press('ArrowRight');
        for (const [width, height] of [[987, 653], [1920, 1080]]) {
          await page.setViewport({ width, height });
          await page.waitForFunction((w, h) => salGPU.canvas.width === w && salGPU.canvas.height === h,
            { timeout: 15000 }, width, height);
          assert.equal(await page.evaluate(() => document.querySelectorAll('canvas').length), 1);
        }
        await page.evaluate(() => salGPU.device.destroy());
        await page.waitForSelector('.graphics-error button', { timeout: 10000 });
        assert.match(await page.evaluate(() => document.querySelector('.graphics-error').innerText), /WebGPU device lost/);
        assert.deepEqual(await page.evaluate(() => contexts), ['webgpu']);
      }
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
console.log('Startup checks passed');
