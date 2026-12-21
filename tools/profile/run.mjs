import { confirmLoad, differences, replay } from './exact.mjs';
import { summarize, hotspots } from './stats.mjs';
import { compare, summary } from './report.mjs';
import { existsSync, readFileSync, writeFileSync, mkdirSync, mkdtempSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { createRequire, SourceMap } from 'node:module';

const { values } = parseArgs({ options: {
  'full-game': { type: 'boolean' }, 'build-only': { type: 'boolean' }, 'no-cpu': { type: 'boolean' }, frames: { type: 'string' },
  views: { type: 'string' }, out: { type: 'string' }, baseline: { type: 'string' },
  help: { type: 'boolean' }, exact: { type: 'boolean' }, 'cpu-canvas': { type: 'boolean' }, assets: { type: 'boolean' },
} });
if (values.help) {
  console.log('node tools/profile/run.mjs [--full-game] [--build-only | --exact [--cpu-canvas] [--assets]] [--no-cpu] [--frames N] [--views views.json] [--out NEW_DIR] [--baseline OLD_DIR]');
  console.log('Defaults to 90 timing frames or 6 exact frames per view.');
  process.exit();
}
if (values.exact && values['build-only']) throw Error('Exact replay needs a browser');
if (values.assets && !values.exact) throw Error('Use --assets with --exact to keep per-draw tracking out of timings');
const cpuCanvas = !!values['cpu-canvas'];
if (cpuCanvas && !values.exact) throw Error('Use --cpu-canvas only for exact replays');
const frames = Number(values.frames ?? (values.exact ? 6 : 90));
const sceneView = input => ({ t: 35.2, hour: 17.18, motion: true, pixel: false, ...input });
if (!Number.isSafeInteger(frames) || frames < 2) throw Error('Expected at least two frames');
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const views = values.views ? read(values.views) : [
  { name: 'street', x: -0.474, z: 9.43, yaw: 0, pitch: 0, n: 0, level: 0, pan: 1.2 },
  { name: 'threshold', x: -3.45, z: 12, yaw: 1.5708, pitch: -0.42, n: 1, level: 0, pan: -0.6 },
  { name: 'mail', x: -11.547, z: 7.6, yaw: 0, pitch: 0, n: 3, level: -0.155 },
];
if (!Array.isArray(views) || !views.length || views.some(v =>
  ![v.x, v.z, v.pitch, v.yaw, v.level, v.pan ?? 0].every(Number.isFinite) || ![0,1,2,3].includes(v.n)
)) throw Error('Expected a JSON array of retake views (see tools/profile/README.md)');
const baseline = values.baseline && resolve(values.baseline);
const out = values.out && resolve(values.out);
process.chdir(resolve(import.meta.dirname, '../..'));
mkdirSync('.local/profiles', { recursive: true });
const dir = out || mkdtempSync(resolve('.local/profiles/run-'));
if (out) mkdirSync(dir);
console.log(dir);
const save = (name, data) => writeFileSync(join(dir, name), JSON.stringify(data));
function build(mode) {
  execFileSync(process.execPath, ['build.mjs', '--profile', dir, mode], { stdio: 'inherit' });
}
if (values.exact) {
  const previous = baseline && read(join(baseline, 'exact.json'));
  const result = await capture();
  save('exact.json', result);
  if (previous) {
    const diff = differences(result, previous);
    save('differences.json', diff);
    console.log(diff.length, 'of', result.rows.length, 'frames differ', diff.slice(0, 5));
    if (diff.length) process.exitCode = 1;
  }
} else {
  await profile();
}

async function profile() {
  const start = performance.now();
  build('release');
  const report = { build: read(join(dir, 'build.json')), wallMs: performance.now() - start, frames, sampling: !values['no-cpu'], scenes: [] };
  unlinkSync(join(dir, 'release.html'));
  save('report.json', report);
  console.log('Packaged in ' + Math.round(report.wallMs) + ' ms');
  if (!values['build-only']) await capture(report);
  if (baseline) report.delta = await compare(report, dir, baseline);
  save('report.json', report);
  const output = summary(report);
  writeFileSync(join(dir, 'summary.txt'), output);
  console.log(output);
}

async function capture(report) {
  const require = createRequire(resolve('tools/claude/package.json'));
  const puppeteer = require('puppeteer-core');
  const executablePath = process.env.CLAUDE_CHROME || [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome',
    '/usr/bin/chromium', '/usr/bin/chromium-browser', '/opt/pw-browsers/chromium',
  ].find(existsSync);
  if (!executablePath) throw Error('Set CLAUDE_CHROME to a Chrome or Chromium executable');
  const mainLines = readFileSync('src/main.js', 'utf8').split('\n').length;
  const mode = values.exact ? 'exact' : 'runtime';
  build(mode);
  const map = report?.sampling && new SourceMap(read(join(dir, 'game.js.map')));
  const browser = await puppeteer.launch({
    executablePath, pipe: true, protocolTimeout: 900000,
    defaultViewport: { width: 1280, height: 720, deviceScaleFactor: 1 },
    args: [
      '--enable-precise-memory-info', '--enable-gpu',
      ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
      ...(cpuCanvas ? ['--disable-accelerated-2d-canvas'] : []),
    ],
  });
  try {
    const chrome = await browser.version();
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => { console.error(e); errors.push(String(e)); });
    page.on('console', m => { if (m.type() === 'error') { console.error(m.text()); errors.push(m.text()); } });
    if (values.exact) {
      const settings = { chrome, frames, views: views.map(sceneView) };
      if (cpuCanvas) settings.cpuCanvas = true;
      if (values.assets) await page.evaluateOnNewDocument(() => { window.measureBatches = true; });
      const result = await replay(page, dir, settings, errors, values['full-game']);
      if (values.assets) save('assets.json', { frames, views, batches: await page.evaluate(() => window.salProfile.assets()) });
      return result;
    }
    report.chrome = chrome;
    const cdp = await page.createCDPSession();
    await cdp.send('Profiler.enable');
    const begin = () => report.sampling && cdp.send('Profiler.start');
    async function end(name) {
      if (errors.length) throw Error(errors.join('\n'));
      if (!report.sampling) return null;
      const { profile } = await cdp.send('Profiler.stop');
      save(name + '.cpuprofile', profile);
      return hotspots(profile, map, mainLines);
    }
    await page.evaluateOnNewDocument(() => {
      window.addEventListener('error', e => window.profileFailure = e.message);
    });
    console.log('Building world in Chrome…');
    await begin();
    await page.goto(pathToFileURL(join(dir, 'runtime.html')).href, { timeout: 900000 });
    await page.waitForFunction(() => window.profileFailure || window.salProfile || document.querySelector('#loading')?.textContent.includes('Could not'), { timeout: 900000 });
    await confirmLoad(page, values['full-game']);
    report.startup = await page.evaluate(() => {
      if (!window.salProfile) throw Error(window.profileFailure || document.querySelector('#loading').textContent);
      return window.salProfile.ready();
    });
    report.startup.cpu = await end('startup');
    console.log(report.startup.renderer, report.startup.buildTimes);
    save('report.json', report);
    await page.evaluate(() => document.querySelector('#audio').click());
    for (const [i, input] of views.entries()) {
      const view = sceneView(input);
      const before = await page.evaluate(v => window.salProfile.prepare(v), view);
      await page.screenshot({ path: join(dir, i + '.png') });
      await begin();
      const scene = await page.evaluate((n, pan) => window.salProfile.measure(n, pan), frames, view.pan || 0);
      scene.cpu = await end(String(i));
      Object.assign(scene, { view, before, stats: summarize(scene.rows) });
      report.scenes.push(scene);
      save('report.json', report);
      console.log('Captured', view.name || i);
    }
  } finally {
    await browser.close();
    unlinkSync(join(dir, mode + '.html'));
  }
}
