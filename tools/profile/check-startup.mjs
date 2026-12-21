// Exercise the playable file with WebGL blocked. No shader timing or forced
// device loss in the player's own browser. Launch a fresh headless instance.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(new URL('../claude/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const executablePath = process.env.CLAUDE_CHROME || [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].find(existsSync);
if (!executablePath) throw Error('Set CLAUDE_CHROME to a Chrome or Chromium executable');
const source = pathToFileURL(resolve(process.argv[2] ?? 'index.html'));
const browser = await puppeteer.launch({
  executablePath, pipe: true, headless: true, protocolTimeout: 60000,
  defaultViewport: { width: 1280, height: 720 },
  args: ['--enable-gpu', '--mute-audio', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])],
});
try {
  for (const scenario of ['missing', 'no-adapter', 'software', 'denied', 'device-denied', 'native']) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('error', (e) => console.error(scenario, e.message));
    await page.evaluateOnNewDocument((scenario) => {
      window.contexts = [];
      window.surface = { requests: 0, pending: 0, peak: 0, modules: {} };
      if (scenario === 'native' && window.GPUDevice) {
        const original = GPUDevice.prototype.createRenderPipelineAsync;
        GPUDevice.prototype.createRenderPipelineAsync = async function (descriptor) {
          const label = descriptor.vertex.module.label;
          if (!label.startsWith('Street ')) return original.call(this, descriptor);
          surface.modules[label] = (surface.modules[label] ?? 0) + 1;
          surface.requests++;
          surface.peak = Math.max(surface.peak, ++surface.pending);
          try {
            return await original.call(this, descriptor);
          } finally {
            surface.pending--;
          }
        };
      }
      for (const proto of [HTMLCanvasElement.prototype, OffscreenCanvas.prototype]) {
        const context = proto.getContext;
        proto.getContext = function (type, ...args) {
          if (type !== '2d') window.contexts.push(type);
          if (/webgl/i.test(type)) throw Error('Unexpected ' + type + ' request');
          return context.call(this, type, ...args);
        };
      }
      if (scenario !== 'native') {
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
      }
    }, scenario);
    await page.goto(source.href, { timeout: 180000 });
    await page.waitForFunction(() => document.querySelector('.graphics-error') ||
      (!document.querySelector('#loading') && window.salGPU?.stats?.frame > 1), { timeout: 180000 });
    const status = await page.evaluate(() => ({
      elapsedMs: Math.round(performance.now()), message: document.querySelector('.graphics-error')?.innerText,
      contexts, surface, canvas: window.salGPU?.canvas.id, vendor: window.salGPU?.device.adapterInfo?.vendor,
    }));
    console.log(scenario, status);
    if (scenario !== 'native') {
      assert.match(status.message, /WebGPU is required/);
      assert.match(status.message, /hardware acceleration/);
      assert.deepEqual(status.contexts, []);
      assert.equal(status.canvas, undefined);
    } else {
      assert.equal(status.canvas, 'view');
      for (const name of ['surfaces', 'depth', 'figures', 'horizon', 'covered'])
        assert.ok(status.surface.modules['Street ' + name] > 0, 'Missing pipeline for ' + name);
      assert.ok(status.surface.peak <= 2);
      assert.equal(status.surface.pending, 0);
      assert.deepEqual(status.contexts, ['webgpu']);
      await page.keyboard.press('ArrowRight');
      for (const [width, height] of [[987, 653], [1920, 1080]]) {
        await page.setViewport({ width, height });
        await page.waitForFunction((w, h) => salGPU.canvas.width === w && salGPU.canvas.height === h,
          { timeout: 15000 }, width, height);
        assert.equal(await page.evaluate(() => document.querySelectorAll('canvas').length), 1);
        console.log('Resized', width, height);
      }
      await page.evaluate(() => salGPU.device.destroy());
      await page.waitForSelector('.graphics-error button', { timeout: 10000 });
      assert.match(await page.evaluate(() => document.querySelector('.graphics-error').innerText), /WebGPU device lost/);
      assert.deepEqual(await page.evaluate(() => contexts), ['webgpu']);
      console.log('Device loss showed the reload prompt');
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
console.log('Startup checks passed');
