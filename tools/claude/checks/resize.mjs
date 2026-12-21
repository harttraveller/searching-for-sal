// Run against the standalone game with node tools/claude/checks/resize.mjs [index.html].
import assert from 'node:assert/strict';
import path from 'node:path';
import { connect, patience, reviewURL, root, until } from '../lib.mjs';

const browser = await connect();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 300));
});
const twoFrames = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

try {
  await page.setViewport({ width: 320, height: 180, deviceScaleFactor: 1 });
  await page.goto(reviewURL(process.argv[2] || path.join(root, 'index.html')), {
    waitUntil: 'domcontentloaded',
    timeout: patience,
  });
  await page.bringToFront();
  await until(page, () => !document.querySelector('#loading'), patience);
  await page.evaluate(() => {
    const view = document.querySelector('#view');
    const copy = document.createElement('canvas');
    copy.width = copy.height = 16;
    const ctx = copy.getContext('2d', { willReadFrequently: true });
    const probe = window.resizeProbe = { frames: 0, changes: [] };
    const raf = window.requestAnimationFrame.bind(window);
    let previous, now = performance.now();
    // Exercise the actual adaptive loop on fast and slow machines alike.
    // All callbacks in one browser frame receive the same timestamp.
    window.requestAnimationFrame = (callback) => raf((time) => {
      if (time !== previous) {
        previous = time;
        probe.frames++;
        now += 50;
      }
      const width = view.width, before = window.salGPU.stats.frame;
      callback.call(window, now);
      if (view.width === width) return;
      // Resizing after a draw clears the canvas. Read it here,
      // before presentation or a later callback can hide a blank frame.
      const { width: w, height: h } = view;
      ctx.drawImage(view, (w - 16) >> 1, (h - 16) >> 1, 16, 16, 0, 0, 16, 16);
      const pixels = ctx.getImageData(0, 0, 16, 16).data;
      let colored = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i] || pixels[i + 1] || pixels[i + 2]) colored++;
      }
      probe.changes.push({ frame: probe.frames, w, h, colored, submitted: window.salGPU.stats.frame > before });
    });
  });

  await page.keyboard.down('KeyW');
  await twoFrames();
  await page.keyboard.up('KeyW');
  // Each step requires 86 consecutive slow frames and one more draw.
  await until(page, () => resizeProbe.changes.length >= 3 || resizeProbe.frames >= 280, patience);
  const changes = await page.evaluate(() => resizeProbe.changes);
  console.log('Adaptive resize', changes);
  assert.deepEqual(changes.map(({ w, h }) => [w, h]), [[268, 151], [225, 127], [189, 106]]);
  function check({ frame, colored, submitted }) {
    assert.ok(submitted && colored > 0, 'Expected a visible street in the WebGPU canvas on frame ' + frame);
  }
  changes.forEach(check);

  await page.keyboard.press('Escape');
  await page.setViewport({ width: 400, height: 225, deviceScaleFactor: 1 });
  await twoFrames();
  assert.ok(await page.$eval('#panel', (panel) => panel.open), 'Expected a paused game');
  assert.deepEqual(await page.$eval('#view', (view) => [view.width, view.height]), [189, 106], 'Resize cleared the paused view');
  await page.$eval('[data-do="play"]', (button) => button.click());
  await twoFrames();
  const resumed = await page.evaluate(() => resizeProbe.changes.slice(3));
  console.log('Resize on resume', resumed);
  assert.deepEqual(resumed.map(({ w, h }) => [w, h]), [[237, 133]]);
  resumed.forEach(check);
  assert.deepEqual(errors, []);
} finally {
  await page.close();
  browser.disconnect();
}
