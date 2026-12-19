// Appended to main.js only in the disposable profiling build.
import { textures as perfTextures } from './render.js';

const perfStages = [];
const perfGL = renderer.getContext();
const perfTimer = perfGL.getExtension('EXT_disjoint_timer_query_webgl2');
const perfPending = [];
let perfRun, perfRow;

function perfMemory() {
  const images = Object.entries(perfTextures).map(([name, { image }]) => ({
    name, bytes: image && !image.data ? image.width * image.height * 4 : 0,
  }));
  return {
    ...window.budget(), audio: audio.bytes(), geometries: renderer.info.memory.geometries, textureCount: renderer.info.memory.textures,
    imageBytes: images.reduce((n, i) => n + i.bytes, 0),
    largestImages: images.sort((a, b) => b.bytes - a.bytes).slice(0, 10),
    programs: renderer.info.programs.length,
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

// Read elapsed GPU queries only once available, never force a GPU sync.
function perfPoll() {
  const gl = perfGL;
  if (!perfPending.length) return;
  const invalid = gl.getParameter(perfTimer.GPU_DISJOINT_EXT);
  while (perfPending.length) {
    const { query, row } = perfPending[0];
    if (!invalid && !gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) break;
    if (!invalid) row.gpuMs = gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6;
    gl.deleteQuery(query);
    perfPending.shift();
  }
}
function perfBegin(now) {
  perfPoll();
  if (!perfRun) return;
  const { rows, count, pan, resolve } = perfRun;
  // Pair each callback's work with the gap until the NEXT callback.
  if (rows.length) rows.at(-1).intervalMs = now - rows.at(-1).now;
  if (rows.length === count) {
    paused = true;
    perfRun = null;
    resolve();
    return;
  }
  if (pan) look(pan / count, 0);
  renderer.info.reset();
  perfRow = { now, start: performance.now(), parts: {}, passes: {} };
  rows.push(perfRow);
  if (perfTimer && perfPending.length < 16) {
    const query = perfGL.createQuery();
    perfGL.beginQuery(perfTimer.TIME_ELAPSED_EXT, query);
    perfPending.push({ query, row: perfRow });
    perfRun.query = query;
  }
}
function perfEnd() {
  if (!perfRow) return;
  if (perfRun.query) {
    perfGL.endQuery(perfTimer.TIME_ELAPSED_EXT);
    perfRun.query = null;
  }
  perfRow.workMs = performance.now() - perfRow.start;
  perfRow.heap = performance.memory?.usedJSHeapSize;
  perfRow.calls = renderer.info.render.calls;
  perfRow.triangles = renderer.info.render.triangles;
  perfRow = null;
}
const perfRender = renderer.render;
renderer.info.autoReset = false;
renderer.render = function (world, camera, ...args) {
  if (!perfRow) return perfRender.call(this, world, camera, ...args);
  const name = world !== scene ? 'post' : camera === eye ? 'main' : 'secondary';
  const pass = perfRow.passes[name] ??= { ms: 0, calls: 0, triangles: 0, renders: 0 };
  const info = renderer.info.render;
  const { calls, triangles } = info;
  const start = performance.now();
  perfRender.call(this, world, camera, ...args);
  pass.ms += performance.now() - start;
  pass.calls += info.calls - calls;
  pass.triangles += info.triangles - triangles;
  pass.renders++;
};

window.salProfile = {
  async ready() {
    await gameReady;
    paused = true;
    const debug = perfGL.getExtension('WEBGL_debug_renderer_info');
    return {
      buildTimes, stages: perfStages, gpuTimer: !!perfTimer,
      renderer: perfGL.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : perfGL.RENDERER),
      width: perfGL.drawingBufferWidth, height: perfGL.drawingBufferHeight, quality, reduced,
    };
  },
  async prepare(view) {
    restoreView(view);
    $('#opening').hidden = true;
    for (let i = 0; i < 5; i++) {
      drawView();
      await new Promise(requestAnimationFrame);
    }
    return perfMemory();
  },
  async measure(count, pan) {
    const rows = [];
    await new Promise(resolve => {
      perfRun = { rows, count, pan, resolve };
      resume();
    });
    for (let i = 0; i < 10 && perfPending.length; i++) await new Promise(requestAnimationFrame);
    if (faults.size || perfGL.isContextLost() || rows.some(r => !('draw' in r.parts)))
      throw Error('Invalid frame capture: ' + [...faults].join(', '));
    return { rows, memory: perfMemory(), quality, width: perfGL.drawingBufferWidth, height: perfGL.drawingBufferHeight };
  },
};
