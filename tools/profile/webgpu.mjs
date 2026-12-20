// Three.js backend feasibility test. This times a frozen unlit draw list,
// not the game. See webgpu.md for the restrictions on interpreting results.
import { build, stop } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { distribution } from './stats.mjs';

function compareRGB(a, b) {
  let changed = 0, total = 0, max = 0;
  for (let j = 0; j < a.length; j += 3) {
    let delta = 0;
    for (let c = j; c < j + 3; c++) {
      const d = Math.abs(a[c] - b[c]);
      total += d;
      delta = Math.max(delta, d);
    }
    if (delta) changed++;
    max = Math.max(max, delta);
  }
  return { changed, max, meanAbsoluteChannelError: total / a.length };
}

const { values } = parseArgs({ options: { frames: { type: 'string' }, out: { type: 'string' },
  help: { type: 'boolean' }, unpaced: { type: 'boolean', default: false } } });
if (values.help) {
  console.log('node tools/profile/webgpu.mjs [--frames 24] [--unpaced] [--out NEW_DIR]');
  process.exit();
}
const frames = Number(values.frames ?? 24);
if (!Number.isSafeInteger(frames) || frames < 2) throw Error('Expected at least two frames');
const out = values.out && resolve(values.out);
process.chdir(resolve(import.meta.dirname, '../..'));
const require = createRequire(resolve('tools/claude/package.json'));
const puppeteer = require('puppeteer-core');
const sharp = require('sharp');
const executablePath = process.env.CLAUDE_CHROME || [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome',
  '/usr/bin/chromium', '/usr/bin/chromium-browser', '/opt/pw-browsers/chromium',
].find(existsSync);
if (!executablePath) throw Error('Set CLAUDE_CHROME to Chrome or Chromium');
mkdirSync('.local/gpu-work', { recursive: true });
const dir = out ?? mkdtempSync(resolve('.local/gpu-work/run-'));
if (out) mkdirSync(dir);
console.log(dir);
const entry = join(import.meta.dirname, 'webgpu-browser.js');
const proxy = await build({ entryPoints: [entry], bundle: true, minify: true, target: 'es2022', write: false }).finally(stop);
const view = { t: 35.2, hour: 17.18, motion: true, pixel: false, ...JSON.parse(readFileSync('tools/profile/replay.json', 'utf8'))[0] };
const html = join(dir, 'exact.html');
execFileSync(process.execPath, ['build.mjs', '--profile', dir, 'exact'], { stdio: 'inherit' });
let browser;
try {
  browser = await puppeteer.launch({
    executablePath, pipe: true, protocolTimeout: 900000,
    defaultViewport: { width: 1280, height: 720, deviceScaleFactor: 1 },
    args: ['--enable-gpu', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])],
  });
  const page = await browser.newPage();
  const faults = [];
  page.on('pageerror', e => { console.error(e.message); faults.push(e.message); });
  page.on('console', m => {
    if (m.type() === 'error') { console.error(m.text().slice(0, 400)); faults.push(m.text()); }
  });
  await page.evaluateOnNewDocument(() => {
    // Observe the game's renderer through Three's existing devtools hook.
    window.__THREE_DEVTOOLS__ = new EventTarget();
    window.__THREE_DEVTOOLS__.addEventListener('observe', e => {
      if (e.detail.isWebGLRenderer) window.gameRenderer ??= e.detail;
    });
    window.exactTime = 10000;
    window.realTime = performance.now.bind(performance);
    performance.now = () => window.exactTime;
    window.addEventListener('error', e => window.profileFailure = e.message);
  });
  await page.goto(pathToFileURL(html).href, { timeout: 900000 });
  await page.waitForFunction(() => window.profileFailure || window.salProfile ||
    document.querySelector('#loading')?.textContent.includes('Could not'), { timeout: 900000 });
  const source = await page.evaluate(async () => {
    if (!window.salProfile || !window.gameRenderer) throw Error(window.profileFailure || 'Missing game renderer');
    return window.salProfile.ready();
  });
  await page.addScriptTag({ content: proxy.outputFiles[0].text });
  const setup = await page.evaluate(view => window.gpuTest.setup(view), view);
  const report = {
    benchmark: 'Frozen unlit scene submissions, single sample. Excludes game shaders, simulation, post and presentation.',
    chrome: await browser.version(), frames, view, source, ...setup, runs: [], comparisons: [], complete: false,
    pacing: values.unpaced ? 'queue drain every four replays' : 'requestAnimationFrame',
  };
  const save = () => writeFileSync(join(dir, 'webgpu.json'), JSON.stringify(report, null, 2));
  console.log(setup.renderers, setup.passes.map(p => [p.width, p.height, p.counts]));
  if (faults.length) throw Error(faults[0]);
  for (const name of ['webgl', 'webgpu', 'webgpu', 'webgl']) {
    const row = await page.evaluate((n, f, u) => window.gpuTest.measure(n, f, u), name, frames, values.unpaced);
    if (faults.length) throw Error(faults[0]);
    row.submitMs = distribution(row.submissions);
    row.gapMs = distribution(row.gaps);
    row.msPerFrame = row.elapsedMs / frames;
    report.runs.push(row);
    console.log(name, report.pacing, 'ms per replay including drain', row.msPerFrame.toFixed(2),
      'submission median/p95', row.submitMs.median.toFixed(2), row.submitMs.p95.toFixed(2));
    save();
  }
  for (const [i, pass] of setup.passes.entries()) {
    const { width, height } = pass;
    const images = {};
    for (const name of ['game', 'webgl', 'webgpu']) {
      const base64 = await page.evaluate(async (name, index) => {
        const bytes = await window.gpuTest.image(name, index);
        if (bytes.toBase64) return bytes.toBase64();
        let binary = '';
        for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
        return btoa(binary);
      }, name, i);
      const raw = { width, height, channels: 4 };
      const data = Buffer.from(base64, 'base64');
      if (data.length !== width * height * 4) throw Error('Bad image byte count');
      const img = sharp(data, { raw });
      if (name !== 'webgpu') img.flip();
      const rgb = await img.removeAlpha().raw().toBuffer();
      if (rgb.every((v, j) => v === rgb[j % 3])) throw Error('Uniform image for pass ' + i);
      images[name] = rgb;
      await sharp(rgb, { raw: { width, height, channels: 3 } }).png().toFile(join(dir, name + '-' + i + '.png'));
    }
    report.comparisons.push({
      pass: i, pixels: width * height,
      proxyWebGLvsWebGPU: compareRGB(images.webgl, images.webgpu),
      gameVsWebGLProxy: compareRGB(images.game, images.webgl),
    });
  }
  if (faults.length) throw Error(faults[0]);
  console.log(report.comparisons);
  report.complete = true;
  save();
} finally {
  try {
    await browser?.close();
  } finally {
    unlinkSync(html);
  }
}
// Chrome can leave a debugging pipe referenced on macOS. At this point the
// files are complete and the browser has exited. Flush the CLI before leaving.
await new Promise(resolve => process.stdout.write('', resolve));
process.exit(process.exitCode ?? 0);
