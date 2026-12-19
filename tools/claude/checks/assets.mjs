// Run with node tools/claude/checks/assets.mjs. Exercise the watcher in a
// disposable copy so tests never interrupt the artist's live preview.
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import path from 'node:path';
import { connect, root } from '../lib.mjs';

const port = 4800 + Math.floor(Math.random() * 100);
const url = 'http://127.0.0.1:' + port + '/';
mkdirSync(path.join(root, '.local'), { recursive: true });
const dir = mkdtempSync(path.join(root, '.local/asset-test-'));
for (const file of ['tools/asset-lab', 'tools/fonts.mjs', 'src'])
  cpSync(path.join(root, file), path.join(dir, file), { recursive: true });
symlinkSync(path.join(root, 'art'), path.join(dir, 'art'), 'dir');
const server = spawn(process.execPath, ['tools/asset-lab/serve.mjs'], {
  cwd: dir,
  env: { ...process.env, ASSET_PORT: port },
});
let browser, page;
const errors = [];
server.stderr.on('data', (chunk) => errors.push(chunk.toString()));
try {
  await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(() => {
      throw Error(errors.join(''));
    }),
  ]);
  browser = await connect();
  page = await browser.newPage();
  await page.setViewport({ width: 1100, height: 750 });
  const ready = async () => {
    await page.waitForFunction(
      () => document.querySelector('#loading').hidden && document.querySelector('#live').className === 'ready',
    );
    assert.equal(await page.$eval('#error', (e) => e.textContent), '');
  };
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto(url);
  await ready();
  const ids = await page.$$eval('#asset option', (options) => options.map((o) => o.value));
  assert(ids.includes('register') && ids.includes('sal'));
  await page.click('#drawer');
  await page.click('#grid');
  await page.mouse.move(515, 340);
  await page.mouse.down();
  await page.mouse.move(401, 410, { steps: 4 });
  await page.mouse.up();
  await page.evaluate(() => {
    // Capture the URL without touching the system clipboard.
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => {} } });
  });
  await page.click('#copy');
  const expected = page.url();
  assert(new URL(expected).searchParams.has('view'));
  await page.evaluate(() => history.replaceState(null, '', '/'));
  const file = path.join(dir, 'src/assets/cash-register.js');
  const original = readFileSync(file, 'utf8');
  const edit = async (code) => {
    const start = Date.now();
    const next = page.waitForNavigation();
    writeFileSync(file, code);
    await next;
    await ready();
    assert.equal(page.url(), expected);
    await page.evaluate(() => window.saveView());
    assert.equal(page.url(), expected);
    assert.equal(await page.$eval('#drawer', (el) => el.innerText), 'Close drawer');
    assert.equal(await page.$eval('#grid', (el) => el.getAttribute('aria-pressed')), 'true');
    console.log('Reloaded and restored view in', Date.now() - start, 'ms');
  };
  await edit(original + '\n// Simulate a save.\n');
  assert.deepEqual(errors, []);
  writeFileSync(file, original + '\nconst broken = ;');
  await page.waitForFunction(() => document.querySelector('#error').textContent.includes('cash-register.js'));
  errors.length = 0; // The expected esbuild syntax error.
  await edit(original);
  for (const id of ids) {
    await page.goto(url + '?asset=' + id + '&t=2.5');
    await ready();
    assert.equal(await page.$eval('#asset', (e) => e.value), id);
    if (await page.$eval('#pose', (e) => !e.hidden)) {
      await page.click('#play');
      await page.waitForFunction(() => document.querySelector('#time').valueAsNumber > 2.5);
      await page.click('#play');
    }
    console.log(id, await page.$eval('#stats', (el) => el.innerText));
  }
  assert.deepEqual(errors, []);
} finally {
  await page?.close();
  browser?.disconnect();
  server.kill();
  rmSync(dir, { recursive: true, force: true });
}
