// Run the game with a fixed simulation clock and the browser's real frame
// scheduler. Capture and GPU counter readback stay outside the timed block.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import { confirmLoad } from './exact.mjs';
import { pixelDelta } from './live-pixels.mjs';
import { distribution } from './stats.mjs';
import { installGpuMeter, summarizeGpuMeter } from './gpu-meter.mjs';

const { values } = parseArgs({
  options: {
    'full-game': { type: 'boolean' },
    browser: { type: 'string', default: 'chrome' },
    views: { type: 'string' },
    'opening-turn': { type: 'boolean' },
    laps: { type: 'string', default: '1' },
    modes: { type: 'string' },
    'webgl-reference': { type: 'string' },
    frames: { type: 'string' },
    'step-ms': { type: 'string' },
    size: { type: 'string', default: '1280x720' },
    out: { type: 'string' },
    'capture-only': { type: 'boolean' },
    'gpu-meter': { type: 'boolean' },
    paired: { type: 'boolean' },
    msaa: { type: 'boolean' },
    'compact-windows': { type: 'boolean' },
    'full-reflections': { type: 'boolean' },
    'full-geometry': { type: 'boolean' },
    'original-visibility': { type: 'boolean' },
    'full-lighting': { type: 'boolean' },
    'full-shading': { type: 'boolean' },
    'full-scenery': { type: 'boolean' },
    help: { type: 'boolean' },
  },
});
if (values.help) {
  console.log(
    'node tools/profile/live-gpu.mjs [--full-game] [--browser chrome|firefox] [--views street,mail | --views views.json] [--modes prepass] [--frames 60] [--laps 1] [--step-ms 50] [--size 1280x720] [--capture-only] [--gpu-meter] [--paired | --msaa] [--full-reflections] [--compact-windows] [--full-geometry] [--full-scenery] [--full-shading] [--full-lighting] [--original-visibility] [--out NEW_DIR]',
  );
  console.log('--laps repeats the selected views in order without reloading or clearing caches.');
  console.log('--opening-turn runs one prepass lap from spawn, 8 stationary frames then a full turn. Defaults to 240 frames at 16.666667 ms. Omit --views.');
  console.log('--msaa selects four-sample eye rendering. The default uses single-sample rendering with FXAA.');
  console.log('--paired uses two fractional WebGPU viewports to match the reference sample positions. WebGL is unchanged.');
  console.log('--full-reflections disables temporal reuse of moving WebGPU reflections for baseline comparisons.');
  console.log('--full-geometry disables adaptive figure detail for baseline comparisons.');
  console.log('--original-visibility restores the preceding whole-list dispatch and depth materials.');
  console.log('--full-lighting disables sun draw caching and invalidates reflections on sun uploads. Moving shadow fixes stay active.');
  console.log('--full-shading keeps the eye at display resolution during movement.');
  console.log('--full-scenery uses the original scenery detail levels and leaves figure detail unchanged.');
  console.log('--gpu-meter estimates WebGPU allocations and samples pass timestamps on supported timed runs. Use a separate unmetered run for frame pacing.');
  console.log(
    'Use --webgl-reference OLD_EXACT_HTML only with an archived profiler build for mode webgl. Native modes are direct, bundle, frustum, hiz, prepass and physical (hiz with buffer reordering). Default frustum,hiz. The first mode is the pixel reference. Capture-only saves canvas and composed images every step (default 3).',
  );
  process.exit();
}
if (values.msaa && values.paired) throw Error('Choose either --msaa or --paired');
const captureOnly = !!values['capture-only'];
const gpuMeter = !!values['gpu-meter'];
if (!['chrome', 'firefox'].includes(values.browser)) throw Error('Expected chrome or firefox');
const firefox = values.browser === 'firefox';
const openingTurn = !!values['opening-turn'];
const stillFrames = openingTurn ? 8 : 0;
const stepMs = Number(values['step-ms'] ?? (openingTurn ? 16.666667 : 50));
if (!(stepMs > 0 && stepMs <= 75)) throw Error('Simulation step must be in (0, 75] ms');
const frames = Number(values.frames ?? (openingTurn ? 240 : captureOnly ? 3 : 60));
if (!Number.isSafeInteger(frames) || frames < (captureOnly ? 1 : 2)) throw Error('Invalid frame count');
const laps = Number(values.laps);
if (!Number.isSafeInteger(laps) || laps < 1) throw Error('Expected a positive whole number of laps');
const modes = (values.modes ?? (openingTurn ? 'prepass' : 'frustum,hiz')).split(',');
if (openingTurn && (values.views !== undefined || laps !== 1 || modes.length !== 1 || modes[0] !== 'prepass'))
  throw Error('--opening-turn requires one prepass lap without --views');
if (openingTurn && frames < stillFrames + 2) throw Error('--opening-turn requires at least 10 frames');
const legacy = values['webgl-reference'] && resolve(values['webgl-reference']);
if (modes.includes('webgl') && (!legacy || !existsSync(legacy)))
  throw Error('The game is WebGPU-only. Supply --webgl-reference with an archived exact.html or compare saved captures with live-diff.mjs.');
const allowed = ['webgl', 'direct', 'bundle', 'frustum', 'hiz', 'prepass', 'physical'];
if (modes.some((m) => !allowed.includes(m)) || new Set(modes).size !== modes.length)
  throw Error('Expected distinct modes from ' + allowed.join(','));
const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const replay = read(join(import.meta.dirname, 'replay.json'));
const selected = values.views?.endsWith('.json')
  ? read(values.views)
  : (values.views ?? 'street').split(',').map((name) => replay.find((v) => v.name === name));
if (
  !Array.isArray(selected) ||
  !selected.length ||
  selected.some(
    (v) =>
      !v ||
      ![v.x, v.z, v.pitch, v.yaw, v.level].every(Number.isFinite) ||
      ![0, 1, 2, 3].includes(v.n) ||
      ['pan', 't', 'hour', 'peopleTime', 'eyeY', 'zoom'].some((k) => k in v && !Number.isFinite(v[k])) ||
      ('panFrames' in v && (!Number.isInteger(v.panFrames) || v.panFrames < 1 || v.panFrames > frames)) ||
      ['motion', 'walk', 'pixel', 'focus'].some((k) => k in v && typeof v[k] !== 'boolean'),
  )
)
  throw Error('Expected names from replay.json or a JSON file of replay views');
const route = openingTurn
  ? [{ name: 'opening-turn', pan: Math.PI * 2, stillFrames }]
  : selected.map((v) => ({ t: 35.2, hour: 17.18, motion: true, pixel: false, ...v }));
const views = laps === 1 ? route : Array.from({ length: laps }, (_, i) =>
  route.map((v, j) => ({ ...v, name: (v.name ?? 'view-' + j) + '-' + (i + 1) })),
).flat();
const [width, height] = values.size.split('x').map(Number);
if (!/^\d+x\d+$/.test(values.size) || !width || !height || width * height > 2150000)
  throw Error('Expected WIDTHxHEIGHT within the game’s 2,150,000 pixel limit');
const out = values.out && resolve(values.out);
process.chdir(resolve(import.meta.dirname, '../..'));
const require = createRequire(resolve('tools/claude/package.json'));
const puppeteer = require('puppeteer-core');
const sharp = require('sharp');
const executablePath = firefox
  ? process.env.SAL_FIREFOX ||
    ['/Applications/Firefox.app/Contents/MacOS/firefox', '/usr/bin/firefox', '/usr/bin/firefox-esr'].find(
      existsSync,
    )
  : process.env.CLAUDE_CHROME ||
    [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/usr/bin/google-chrome',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/opt/pw-browsers/chromium',
    ].find(existsSync);
if (!executablePath)
  throw Error(firefox ? 'Set SAL_FIREFOX to Firefox' : 'Set CLAUDE_CHROME to Chrome or Chromium');
mkdirSync('.local/gpu-work', { recursive: true });
const dir = out ?? mkdtempSync(resolve('.local/gpu-work/live-'));
if (out) mkdirSync(dir);
console.log(dir);
const html = join(dir, 'exact.html');
const viewport = { width, height, deviceScaleFactor: 1 };
const report = {
  modes,
  paired: !!values.paired,
  msaa: !!values.msaa,
  compactWindows: !!values['compact-windows'],
  fullReflections: !!values['full-reflections'],
  fullGeometry: !!values['full-geometry'],
  originalVisibility: !!values['original-visibility'],
  fullLighting: !!values['full-lighting'],
  fullShading: !!values['full-shading'],
  fullScenery: !!values['full-scenery'],
  laps,
  frames,
  stepMs,
  captureOnly,
  gpuMeter,
  views,
  viewport,
  runs: [],
  complete: false,
  timing: captureOnly
    ? null
    : 'Real rAF gaps and synchronous submissions. WebGL calls cover all Three draws. WebGPU commands count scene draws and uploads count packed vertices, indices, slots and transforms only.',
};
const save = () => writeFileSync(join(dir, 'live-gpu.json'), JSON.stringify(report, null, 2));

async function setup(page, mode) {
  if (gpuMeter && mode !== 'webgl') await page.evaluateOnNewDocument(installGpuMeter, !captureOnly);
  await page.evaluateOnNewDocument(() => {
    window.exactTime = 10000;
    window.realTime = performance.now.bind(performance);
    performance.now = () => window.exactTime;
    window.addEventListener('error', (e) => (window.profileFailure ??= e.message));
    window.addEventListener('unhandledrejection', (e) => (window.profileFailure ??= String(e.reason)));
    // Firefox BiDi can lose an exception's stack and substitute a protocol
    // error. Return the actual failure across the automation boundary.
    window.liveTask = async (job) => {
      try {
        return await job();
      } catch (error) {
        return { failure: window.profileFailure || String(error) };
      }
    };
  });
  const params = ['webgl', 'physical', 'prepass'].includes(mode) ? [mode] : [];
  if (values.msaa && mode !== 'webgl') params.push('msaa');
  if (values.paired && mode !== 'webgl') params.push('paired');
  if (values['compact-windows'] && mode !== 'webgl') params.push('compactWindows');
  if (values['full-reflections'] && mode !== 'webgl') params.push('fullReflections');
  if (values['full-geometry'] && mode !== 'webgl') params.push('fullGeometry');
  if (values['original-visibility'] && mode !== 'webgl') params.push('originalVisibility');
  if (values['full-lighting'] && mode !== 'webgl') params.push('fullLighting');
  if (values['full-shading'] && mode !== 'webgl') params.push('fullShading');
  if (values['full-scenery'] && mode !== 'webgl') params.push('fullScenery');
  const query = params.length ? '?' + params.join('&') : '';
  await page.goto(pathToFileURL(mode === 'webgl' ? legacy : html).href + query, { timeout: 900000 });
  await page.waitForFunction(
    () =>
      window.profileFailure ||
      !!window.salProfile ||
      document.querySelector('#loading')?.textContent.includes('Could not'),
    { timeout: 900000 },
  );
  await confirmLoad(page, values['full-game']);
  await page.addStyleTag({ content: '* { transition: none !important; animation: none !important }' });
  return page.evaluate(
    (mode, firefox, viewport, gpuMeter) =>
      window.liveTask(async () => {
        const game = window.salProfile;
        if (!game || window.profileFailure)
          throw Error(
            window.profileFailure || document.querySelector('#loading')?.textContent || 'Missing profiler',
          );
        const webgl = mode === 'webgl';
        if (!webgl && !navigator.gpu)
          throw Error('WebGPU unavailable. Use a browser with hardware WebGPU enabled.');
        const { renderer, reduced } = await game.ready();
        const gpu = window.salGPU;
        const software = /swiftshader|software|llvmpipe|lavapipe|warp\b/i;
        if (!renderer || software.test(renderer)) throw Error('Unverified or fallback renderer ' + renderer);
        const { width, height, deviceScaleFactor } = viewport;
        if (innerWidth !== width || innerHeight !== height || devicePixelRatio !== deviceScaleFactor)
          throw Error(
            'Unexpected browser viewport ' + innerWidth + 'x' + innerHeight + ' at DPR ' + devicePixelRatio,
          );
        window.checkRenderer = () => {
          if (window.profileFailure) throw Error(window.profileFailure);
          if (webgl) {
            if (window.salGPU) throw Error('Expected the original WebGL renderer');
          } else if (!gpu?.device || window.salGPU !== gpu || !gpu.canvas?.isConnected || gpu.canvas.hidden) {
            throw Error('WebGPU renderer unavailable during ' + mode);
          }
        };
        window.checkRenderer();
        if (webgl) return { renderer, reduced };
        const params = new URLSearchParams(location.search);
        if (gpu.pairedEye !== params.has('paired') || gpu.msaaEye !== params.has('msaa'))
          throw Error('Wrong WebGPU sample pattern');
        if (gpuMeter && window.salGpuMeter?.device !== gpu.device) throw Error('WebGPU meter did not attach');
        if (!gpu.device.adapterInfo) throw Error('Missing WebGPU adapter identity');
        const { vendor, architecture, device, description, isFallbackAdapter } = gpu.device.adapterInfo;
        const adapter = { vendor, architecture, device, description, isFallbackAdapter };
        // Firefox can redact identifying fields, even with working hardware.
        if (
          (!vendor && !(firefox && isFallbackAdapter === false)) ||
          isFallbackAdapter ||
          software.test(JSON.stringify(adapter))
        )
          throw Error('Unverified or fallback WebGPU adapter ' + JSON.stringify(adapter));
        gpu.device.addEventListener(
          'uncapturederror',
          (e) => (window.profileFailure ??= 'WebGPU error: ' + e.error.message),
        );
        gpu.device.lost.then((e) => (window.profileFailure ??= 'WebGPU device lost: ' + e.message));
        if (gpu.indirectSort === (mode === 'physical')) throw Error('Wrong distance ordering strategy');
        gpu.setMode(mode === 'physical' ? 'hiz' : mode);
        await gpu.device.queue.onSubmittedWorkDone();
        window.checkRenderer();
        return { ...adapter, renderer, reduced };
      }),
    mode,
    firefox,
    viewport,
    gpuMeter,
  );
}

// This function runs entirely in the page. Browser automation and image
// encoding never intervene between consecutive timed frames.
function render(mode, pan, n, timed, stepMs, view, still, stop) {
  return window.liveTask(async () => {
    const { salGPU: gpu, salProfile: game, realTime: now, checkRenderer } = window;
    const webgl = mode === 'webgl',
      gl = game.webgl;
    const expected = mode === 'physical' ? 'hiz' : mode;
    const temporal = expected === 'prepass' && !new URLSearchParams(location.search).has('fullReflections');
    const readStats = () => (webgl ? gl.stats() : gpu.stats);
    const drain = () => (webgl ? gl.drain() : gpu.device.queue.onSubmittedWorkDone());
    checkRenderer();
    if (view) {
      game.prepare(view, timed);
      checkRenderer();
      await drain();
      checkRenderer();
    }
    const canvas = webgl ? gl.canvas : gpu.canvas;
    const native = webgl ? null : window.salGpuMeter;
    native?.begin(n);
    const submissions = [],
      gaps = [],
      counters = [];
    let first,
      prev,
      end,
      stats,
      prior = readStats()?.frame ?? 0;
    for (let i = 0; i < n; i++) {
      if (timed) {
        await new Promise(requestAnimationFrame);
        checkRenderer();
        const start = now();
        if (i) gaps.push(start - prev);
        else first = start;
        prev = start;
      }
      native?.frame(i);
      game.liveFrame(i < still || i >= stop ? 0 : pan, stepMs);
      if (timed) {
        end = now();
        submissions.push(end - prev);
      }
      checkRenderer();
      stats = readStats();
      if (stats?.mode !== expected || !(stats.frame > prior) || !(stats.commands > 0))
        throw Error('Missing submission in ' + mode + ' at step ' + (i + 1));
      if (!webgl && (stats.temporal !== temporal || (!temporal && stats.reused.length)))
        throw Error('Unexpected reflection mode in ' + mode + ' at step ' + (i + 1));
      const { uploaded, viewBytes, recorded = 0, commands, bundles = 0, sunMs, windVertices, mipPasses } = stats;
      counters.push(
        webgl
          ? { calls: stats.calls, triangles: stats.triangles, commands, bundles, recorded }
          : {
              uploaded, viewBytes, recorded, commands, bundles, sunMs, windVertices, mipPasses,
              streetscape: stats.streetscape, reused: stats.reused, shading: stats.shading, sunlight: stats.sunlight,
              visibility: stats.visibility,
            },
      );
      prior = stats.frame;
    }
    const { width, height } = canvas;
    if (
      !canvas.isConnected ||
      !width ||
      !height ||
      !(stats.triangles > 0) ||
      (!webgl && !(stats.instances > 0)) ||
      Object.values(stats).some((x) => typeof x === 'number' && !Number.isFinite(x))
    )
      throw Error('Invalid ' + mode + ' frame counters or empty canvas');

    // Copy before yielding to the compositor. WebGL uses the same bottom-up
    // bytes as the exact profiler. WebGPU's opaque 2D snapshot is top-down.
    let pixels;
    if (!timed) {
      if (webgl) {
        const read = gl.pixels();
        if (read.width !== width || read.height !== height)
          throw Error('WebGL drawing buffer size differs from canvas');
        pixels = read.pixels;
      } else {
        const ctx = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true });
        if (!ctx) throw Error('Cannot copy WebGPU canvas');
        ctx.drawImage(canvas, 0, 0);
        pixels = new Uint8Array(ctx.getImageData(0, 0, width, height).data.buffer);
      }
    }
    const meter = await drain();
    const done = timed ? now() : 0;
    checkRenderer();
    const metrics = native ? await native.finish() : null;
    const inspect = webgl ? null : await gpu.inspect();
    if (!webgl && !inspect?.some((v) => v.id === 'eye' && v.triangles > 0))
      throw Error('No visible WebGPU geometry');
    await new Promise(requestAnimationFrame);
    checkRenderer();
    const controls = game.controls();
    const result = {
      stats: { bundles: 0, recorded: 0, ...stats },
      counters,
      inspect,
      width,
      height,
      controls,
      quality: controls.quality,
    };
    if (metrics) result.gpuMeter = metrics;
    if (webgl)
      Object.assign(result, { meter, calls: stats.calls, triangles: stats.triangles, empty: stats.empty });
    if (timed) Object.assign(result, { submissions, gaps, drainMs: done - end, elapsedMs: done - first });
    else {
      // Typed arrays otherwise expand to millions of protocol properties.
      if (pixels.toBase64) result.pixels = pixels.toBase64();
      else {
        const chunks = [];
        for (let i = 0; i < pixels.length; i += 24576)
          chunks.push(btoa(String.fromCharCode(...pixels.subarray(i, i + 24576))));
        result.pixels = chunks.join('');
      }
    }
    return result;
  });
}

const digest = (data) => createHash('sha256').update(data).digest('hex');
async function readRGBA(input) {
  const { info, data } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (info.width !== width || info.height !== height || info.channels !== 4)
    throw Error('Unexpected image dimensions ' + info.width + 'x' + info.height);
  return data;
}

async function compare(mode, view, step, data, canvas) {
  const name = (m) => m + '-' + view + '-' + step + (canvas ? '-canvas.png' : '.png');
  const file = name(mode);
  const channels = canvas ? 4 : 3; // Keep the established RGB screenshot metric.
  if (data.every((v, i) => v === data[i % 4])) throw Error('Uniform image ' + file);
  if (canvas)
    await sharp(data, { raw: { width, height, channels: 4 } })
      .png()
      .toFile(join(dir, file));
  if (mode === modes[0]) return { file };
  const reference = name(modes[0]);
  const ref = await readRGBA(join(dir, reference));
  return { file, reference, ...pixelDelta(ref, data, channels) };
}

async function capture(page, mode, view, step, row) {
  const reference =
    mode === modes[0] ? null : report.runs.find((r) => r.mode === modes[0] && r.view === view && r.step === step);
  if (mode !== modes[0] && (!reference || !isDeepStrictEqual(reference.controls, row.controls)))
    throw Error('Different replay controls at view ' + view + ', step ' + step);
  const path = join(dir, mode + '-' + view + '-' + step + '.png');
  const screen = await readRGBA(await page.screenshot({ path }));
  row.screen = digest(screen);
  row.image = await compare(mode, view, step, screen, false);
  if (!captureOnly) return;
  let data = Buffer.from(row.pixels, 'base64');
  delete row.pixels;
  if (data.length !== width * height * 4) throw Error('Incomplete canvas readback');
  if (mode === 'webgl') {
    // Preserve the exact suite hash before normalizing the origin for
    // comparisons against WebGPU and saving an upright image.
    row.rgba = digest(data);
    data = await sharp(data, { raw: { width, height, channels: 4 } })
      .flip()
      .raw()
      .toBuffer();
  }
  row.canvasHash = digest(data);
  row.canvas = await compare(mode, view, step, data, true);
  if (reference) row.image.sameCanvas = row.canvasHash === reference.canvasHash;
}

execFileSync(process.execPath, ['build.mjs', '--profile', dir, 'exact', '--webgpu'], { stdio: 'inherit' });
let browser;
try {
  browser = await puppeteer.launch({
    executablePath,
    browser: values.browser,
    headless: !firefox,
    pipe: !firefox,
    protocolTimeout: 900000,
    defaultViewport: viewport,
    args: firefox ? [] : ['--enable-gpu', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])],
  });
  report.browser = await browser.version();
  if (!firefox) report.chrome = report.browser;
  for (const mode of modes) {
    const page = await browser.newPage(),
      faults = [];
    page.on('pageerror', (e) => faults.push(String(e)));
    page.on('console', (m) => {
      if (m.type() === 'error') {
        console.error(m.text());
        faults.push(m.text());
      }
    });
    function check(result) {
      if (!result) faults.push('Missing page response');
      if (result?.failure) faults.push(result.failure);
      if (faults.length) throw Error(values.browser + ' ' + mode + ' failed: ' + faults.join('\n'));
    }
    const adapter = await setup(page, mode);
    check(adapter);
    if (openingTurn) {
      // No retake, lighting seek, resume, or warm-up draw. Match the other
      // routes' hidden instructions even in a long capture-only session.
      views[0].start = await page.evaluate(() => {
        const start = window.salProfile.controls();
        if (window.salGPU.stats.frame !== 1 || start.clock !== 0 || start.peopleTime !== 0)
          throw Error('The opening view has already advanced');
        document.querySelector('#opening').hidden = true;
        return start;
      });
    }
    console.log(
      mode,
      adapter.vendor
        ? [adapter.vendor, adapter.architecture].join(' ')
        : mode === 'webgl'
          ? adapter.renderer
          : 'hardware WebGPU (identity redacted)',
    );
    for (const [i, view] of views.entries()) {
      const steps = captureOnly ? frames : 1;
      for (let j = 0; j < steps; j++) {
        const step = captureOnly ? j + 1 : frames;
        const row = await page.evaluate(
          render,
          mode,
          (view.pan || 0) / (view.panFrames ?? (frames - stillFrames)),
          captureOnly ? 1 : frames,
          !captureOnly,
          stepMs,
          !openingTurn && j === 0 ? view : null,
          Math.max(0, stillFrames - j),
          (view.panFrames ?? frames) - j,
        );
        check(row);
        if (openingTurn) {
          const yaw = view.start.yaw - view.pan * Math.max(0, step - stillFrames) / (frames - stillFrames);
          if (Math.abs(row.controls.yaw - yaw) > 1e-7 || row.stats.frame !== step + 1)
            throw Error('Unexpected opening turn at step ' + step);
        }
        if (row.width !== width || row.height !== height || row.quality !== 1)
          throw Error(
            'Unexpected ' + mode + ' resolution ' + row.width + 'x' + row.height + ' at quality ' + row.quality,
          );
        await capture(page, mode, i, step, row);
        check(
          await page.evaluate(() =>
            window.liveTask(() => {
              window.checkRenderer();
              return true;
            }),
          ),
        );
        if (!captureOnly) {
          row.submitMs = distribution(row.submissions);
          row.gapMs = distribution(row.gaps);
          if (row.submitMs?.n !== frames || row.gapMs?.n !== frames - 1 || !(row.gapMs.mean > 0))
            throw Error('Incomplete or invalid animation timing');
          row.fps = 1000 / row.gapMs.mean;
          row.over20 = row.gaps.filter((ms) => ms > 20).length;
          row.over34 = row.gaps.filter((ms) => ms > 34).length;
          row.msPerFrame = row.elapsedMs / frames;
          if (openingTurn) {
            for (const [summary, series] of [[row.submitMs, row.submissions], [row.gapMs, row.gaps]]) {
              summary.first = series[0];
              summary.worstFrame = series.indexOf(summary.max) + 1;
            }
          }
        }
        summarizeGpuMeter(row, distribution);
        report.runs.push({ mode, adapter, view: i, step, ...row });
        console.log(
          mode,
          view.name ?? i,
          'step',
          step,
          ...(captureOnly
            ? []
            : [
                'fps',
                row.fps.toFixed(1),
                'gap p95',
                row.gapMs.p95.toFixed(2),
                'CPU median',
                row.submitMs.median.toFixed(2),
                'ms/frame incl drain',
                row.msPerFrame.toFixed(2),
                ...(openingTurn ? [
                  'CPU first/p95/max ms',
                  [row.submitMs.first, row.submitMs.p95, row.submitMs.max].map(v => v.toFixed(2)).join('/'),
                  'max at frame', row.submitMs.worstFrame,
                  'gap first/max ms',
                  [row.gapMs.first, row.gapMs.max].map(v => v.toFixed(2)).join('/'),
                  'max after frame', row.gapMs.worstFrame,
                ] : []),
              ]),
          'bundles',
          row.stats.bundles,
          ...(row.gpuMeter ? [
            'GPU timestamps', row.gpuMeter.status,
            'eye p95', row.gpuMeter.ms?.eye?.p95?.toFixed(2) ?? 'n/a',
            'live/peak MiB', [row.gpuMeter.memory.liveBytes, row.gpuMeter.memory.peakBytes]
              .map(bytes => (bytes / 1048576).toFixed(1)).join('/'),
          ] : []),
          row.image.reference ? row.image.changed + ' composed pixels changed' : 'reference',
          ...(row.canvas?.reference ? [row.canvas.changed + ' canvas pixels changed'] : []),
        );
        save();
      }
    }
    await page.close();
  }
  report.complete = true;
  save();
} catch (error) {
  report.error = String(error);
  save();
  throw error;
} finally {
  try {
    await browser?.close();
  } finally {
    unlinkSync(html);
  }
}
await new Promise((resolve) => process.stdout.write('', resolve));
process.exit(process.exitCode ?? 0);
