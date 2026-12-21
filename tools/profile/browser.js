// Appended to main.js only in the disposable profiling build.
import { textures as perfTextures } from './render.js';

const perfStages = [];
let perfRun, perfRow;

function perfMemory() {
  const images = Object.entries(perfTextures).map(([name, { image }]) => ({
    name, bytes: image && !image.data ? image.width * image.height * 4 : 0,
  }));
  const allocation = window.salGpuMeter?.memory();
  return {
    ...window.budget(), audio: audio.bytes(),
    textureCount: allocation ? allocation.textures.created - allocation.textures.destroyed : 0,
    peakGpuBytes: allocation?.peakBytes ?? 0,
    imageBytes: images.reduce((n, i) => n + i.bytes, 0),
    largestImages: images.sort((a, b) => b.bytes - a.bytes).slice(0, 10),
  };
}
function perfStage(name) {
  perfStages.push({ name, memory: perfMemory() });
}
function perfMeasure(part, run) {
  if (!perfRow) return run();
  const start = performance.now();
  run();
  perfRow.parts[part] = performance.now() - start;
}
function perfBegin(now) {
  if (!perfRun) return;
  const { rows, count, pan, resolve } = perfRun;
  if (rows.length) rows.at(-1).intervalMs = now - rows.at(-1).now;
  if (rows.length === count) {
    paused = true;
    perfRun = null;
    resolve();
    return;
  }
  if (pan) look(pan / count, 0);
  window.salGpuMeter.frame(rows.length);
  perfRow = { now, start: performance.now(), parts: {}, passes: {} };
  rows.push(perfRow);
}
function perfEnd() {
  if (!perfRow) return;
  perfRow.workMs = performance.now() - perfRow.start;
  perfRow.heap = performance.memory?.usedJSHeapSize;
  const stats = window.salGPU.stats;
  // GPU visibility resolves the indirect instance counts later. Keep
  // diagnostic readbacks out of this timed section.
  perfRow.calls = stats.commands;
  perfRow.triangles = stats.triangles;
  perfRow.passes.scene = {
    calls: stats.commands, triangles: stats.triangles, renders: stats.views.length, ms: perfRow.parts.draw,
  };
  perfRow = null;
}
window.salProfile = {
  async ready() {
    await gameReady;
    paused = true;
    const gpu = window.salGPU;
    const info = gpu.device.adapterInfo;
    return {
      buildTimes, stages: perfStages, gpuTimer: gpu.device.features.has('timestamp-query'),
      renderer: ['WebGPU', info.vendor, info.architecture, info.description].filter(Boolean).join(' '),
      width: view.width, height: view.height, quality, reduced,
    };
  },
  async prepare(pose) {
    restoreView(pose);
    $('#opening').hidden = true;
    for (let i = 0; i < 5; i++) {
      drawView();
      await new Promise(requestAnimationFrame);
    }
    return perfMemory();
  },
  async measure(count, pan) {
    const rows = [];
    window.salGpuMeter.begin(count);
    await new Promise(resolve => {
      perfRun = { rows, count, pan, resolve };
      resume();
    });
    const gpu = await window.salGpuMeter.finish();
    if (faults.size || graphicsFailed || rows.some(r => !('draw' in r.parts)))
      throw Error('Invalid frame capture: ' + [...faults].join(', '));
    for (const [i, times] of (gpu.frames ?? []).entries()) rows[i].gpuMs = times.covered;
    return { rows, gpu, memory: perfMemory(), quality, width: view.width, height: view.height };
  },
};
