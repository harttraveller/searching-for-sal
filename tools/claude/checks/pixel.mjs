// Run against the standalone game with node tools/claude/checks/pixel.mjs [index.html].
// Compare variation within a pixel block to the variation across its edge.
import assert from 'node:assert/strict';
import { connect, root, until, patience, reviewURL } from '../lib.mjs';
import path from 'node:path';

const browser = await connect();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });

async function check(label, enabled, size) {
  const result = await page.evaluate(async (size) => {
    const view = document.querySelector('#view');
    // Read the current canvas after the game draws and before presentation.
    for (let n = 0; n < 3; n++) await new Promise(requestAnimationFrame);
    const { width: w, height: h } = view;
    const copy = document.createElement('canvas');
    copy.width = w;
    copy.height = h;
    const ctx = copy.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(view, 0, 0);
    const { data } = ctx.getImageData(0, 0, w, h);
    let inside = 0, edge = 0;
    for (let y = 0; y + size < h; y += size) {
      for (let x = 0; x + size < w; x += size) {
        for (let channel = 0; channel < 3; channel++) {
          // develop() aligns the grid to the bottom of the canvas.
          const i = ((h - 1 - y) * w + x) * 4 + channel;
          for (const step of [4, -w * 4]) {
            inside += Math.abs(data[i] - data[i + step]);
            edge += Math.abs(data[i] - data[i + size * step]);
          }
        }
      }
    }
    return { width: w, height: h, ratio: inside / edge, active: view.classList.contains('pixel-art') };
  }, size);
  console.log(label, result);
  assert.equal(result.active, enabled);
  assert.ok(enabled ? result.ratio < 0.1 : result.ratio > 0.25, label);
}
try {
  await page.setViewport({ width: 960, height: 600 });
  await page.goto(reviewURL(process.argv[2] || path.join(root, 'index.html')) + '?pixel', { waitUntil: 'domcontentloaded', timeout: patience });
  await until(page, () => !document.querySelector('#loading'), patience);
  await check('URL', true, 2);
  await page.keyboard.press('KeyP');
  await check('Keyboard', false, 2);
  await page.keyboard.press('Escape');
  const selector = '[data-do="pixel"]';
  assert.equal(await page.$eval(selector, (e) => e.textContent), 'Pixel art · Off');
  await page.click(selector);
  assert.equal(await page.$eval(selector, (e) => e.textContent), 'Pixel art · On');
  await page.click('[data-do="play"]');
  await check('Menu', true, 2);
  await page.setViewport({ width: 740, height: 460, deviceScaleFactor: 2 });
  await check('High density', true, 3);
  assert.deepEqual(errors, []);
} finally {
  await page.close();
  browser.disconnect();
}
