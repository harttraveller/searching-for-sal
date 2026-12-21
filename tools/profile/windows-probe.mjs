// node tools/profile/windows-probe.mjs
// Keep the browser artifact independent of the game, including its entry point.
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { pipelines } from '../../src/gpu/pipelines.js';
import { createTextures } from '../../src/gpu/textures.js';

// Record descriptors in Node. Only the default opaque eye pipeline, including
// its actual layouts, specialization constants and WGSL, goes into the file.
async function streetDescriptor() {
  const record = (descriptor) => descriptor;
  const recorder = {
    createBindGroupLayout: record,
    createPipelineLayout: record,
    createShaderModule: record,
    createRenderPipelineAsync: record,
    createComputePipelineAsync: record,
  };
  const needsStages = !globalThis.GPUShaderStage;
  if (needsStages) globalThis.GPUShaderStage = { VERTEX: 1, FRAGMENT: 2, COMPUTE: 4 };
  try {
    const { eye } = await pipelines(recorder, createTextures(recorder));
    const { vertex, fragment, layout, ...state } = eye.opaque;
    const { module, ...vs } = vertex;
    const { module: fsModule, ...fs } = fragment;
    if (module !== fsModule || !module.code || !layout.bindGroupLayouts.length) {
      throw Error('Expected one street shader module and explicit layouts');
    }
    return { module, vertex: vs, fragment: fs, layout, state };
  } finally {
    if (needsStages) delete globalThis.GPUShaderStage;
  }
}

// Inlined verbatim. No GPU access before the first button, no shader before
// the second. One attempt per page, including when driver work returns late.
function probe(input, version) {
  const byId = (id) => document.getElementById(id);
  const report = {
    version, pipeline: input.module.label + ' / opaque eye', compileRequests: 0,
    notes: 'One pipeline only. Caching can affect timing. A 100 ms heartbeat measures page responsiveness only. Success cannot establish system stability or game readiness.',
  };
  let device, timer, step, start, last, deadline;

  function show(state, message) {
    report.state = state;
    report.message = message;
    byId('check').disabled = state !== 'idle';
    byId('compile').disabled = state !== 'ready';
    byId('stop').disabled = state === 'idle' || state === 'finished';
    byId('status').textContent = message;
    byId('report').value = JSON.stringify(report, null, 2);
  }

  function measure(heartbeat = false) {
    const now = performance.now();
    step.ms = Math.round(now - start);
    step.maxHeartbeatGapMs = Math.max(step.maxHeartbeatGapMs, Math.round(now - last));
    if (heartbeat) last = now;
  }

  function finish(message) {
    if (report.state === 'finished' || report.state === 'idle') return;
    if (step) measure();
    clearInterval(timer);
    show('finished', message);
    device?.destroy();
  }

  function begin(name, message) {
    step = report[name] = { ms: 0, maxHeartbeatGapMs: 0 };
    start = last = performance.now();
    deadline = start + 10000;
    show(name, message);
  }

  // Check elapsed time after every asynchronous boundary as well as on a
  // timer. A stalled event loop can deliver a result before an overdue timer.
  function active(heartbeat = false) {
    if (report.state === 'finished') return false;
    if (step) measure(heartbeat);
    if (document.hidden) finish('Stopped because the page was hidden.');
    else if (performance.now() >= deadline) finish('Time limit reached during ' + report.state + '.');
    else if (step?.maxHeartbeatGapMs >= 1000) finish('Stopped after a long pause during ' + report.state + '.');
    return report.state !== 'finished';
  }

  byId('check').onclick = async () => {
    if (report.state !== 'idle' || document.hidden) return;
    report.browser = navigator.userAgent;
    begin('checking', 'Checking WebGPU support…');
    timer = setInterval(() => active(true), 100);
    try {
      const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' });
      if (!active()) return;
      if (!adapter) return finish('No WebGPU adapter available.');
      const { vendor, architecture, device: model, description, isFallbackAdapter } = adapter.info ?? {};
      report.adapter = { vendor, architecture, model, description, isFallbackAdapter };
      if (isFallbackAdapter || adapter.isFallbackAdapter) return finish('Skipping a software adapter.');
      const requiredLimits = { maxTextureDimension2D: adapter.limits.maxTextureDimension2D };
      const requiredFeatures = adapter.features.has('indirect-first-instance') ? ['indirect-first-instance'] : [];
      device = await adapter.requestDevice({ requiredLimits, requiredFeatures });
      if (report.state === 'finished') return device.destroy();
      device.lost.then(({ message }) => finish('Device lost. ' + message));
      device.addEventListener('uncapturederror', (e) => finish('GPU error. ' + e.error.message));
      if (!active()) return;
      report.device = { requiredFeatures, requiredLimits };
      step = null;
      deadline = performance.now() + 60000;
      show('ready', 'Device available. Stop here or choose one compile within 60 seconds.');
    } catch (error) {
      finish('Check failed. ' + error.message);
    }
  };

  byId('compile').onclick = async () => {
    if (report.state !== 'ready' || !active()) return;
    begin('compiling', 'Compiling one street pipeline…');
    try {
      const bindGroupLayouts = input.layout.bindGroupLayouts.map((d) => device.createBindGroupLayout(d));
      const layout = device.createPipelineLayout({ ...input.layout, bindGroupLayouts });
      if (!active()) return;
      const module = device.createShaderModule(input.module);
      if (!active()) return;
      report.compileRequests++;
      await device.createRenderPipelineAsync({
        ...input.state, layout, vertex: { ...input.vertex, module }, fragment: { ...input.fragment, module },
      });
      if (active()) finish('One pipeline compiled. No frames rendered.');
    } catch (error) {
      finish('Compile failed. ' + error.message);
    }
  };

  byId('stop').onclick = () => finish('Stopped by user.');
  document.addEventListener('visibilitychange', () => { if (document.hidden) finish('Page hidden.'); });
  window.addEventListener('pagehide', () => finish('Page closed.'));
  byId('select').onclick = () => byId('report').select();
  show('idle', 'Waiting for you. No GPU request made.');
}

export async function probeHtml() {
  const data = JSON.stringify(await streetDescriptor()).replaceAll('<', '\\u003c');
  const version = createHash('sha256').update(data).digest('hex').slice(0, 12);
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Searching for Sal · WebGPU diagnostic</title>
<style>
  body { max-width: 42rem; margin: 5vh auto; padding: 0 1.2rem; font: 1rem/1.45 system-ui; color: #202e37; }
  h1 { font-size: 1.6rem; margin: 0; }
  aside { padding: .75rem 1rem; background: #fff4dc; border-left: 4px solid #b96200; }
  button { font: inherit; border: 0; color: white; background: #14634e; padding: .5rem .9rem; margin: .25rem 0; border-radius: .4rem; cursor: pointer; }
  button:disabled { background: #e4e9ec; color: #56636a; cursor: default; }
  #stop:enabled { background: #9a3232; }
  textarea { width: 100%; box-sizing: border-box; padding: .75rem; border: 1px solid #aab8c0; font: .85rem/1.35 monospace; }
</style>
<h1>Searching for Sal · WebGPU diagnostic</h1>
<p>This file runs locally. It never opens the game, draws a frame or sends results anywhere.</p>
<aside><strong>Use a test machine and save your work first.</strong> Avoid machines that have already frozen.
Even one shader can stall a driver. Stop and the 10-second time limit prevent further requests.
Neither can interrupt driver work already underway.</aside>
<p>Step 1 requests a device. Step 2 is optional and compiles one opaque street pipeline.
Keep this tab visible. The test stops if the page pauses for a second during a step.</p>
<button id="check" disabled>1. Check WebGPU</button>
<button id="compile" disabled>2. Compile once</button>
<button id="stop" disabled>Stop</button>
<p role="status" id="status"></p>
<textarea id="report" rows="12" aria-label="Local diagnostic report" readonly></textarea>
<button id="select">Select report</button> Copy with Ctrl+C or ⌘C. Review browser and GPU details before sharing.
<script>(${probe})(${data}, "${version}")</script>
</html>\n`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const dir = new URL('../../.local/', import.meta.url);
  await mkdir(dir, { recursive: true });
  const file = new URL('windows-probe.html', dir);
  await writeFile(file, await probeHtml());
  console.log(file.href);
}
