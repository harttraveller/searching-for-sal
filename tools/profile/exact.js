// Appended to main.js only for deterministic pixel checks. Never time this build.
import { seen as exactMeter } from './photography.js';
const exactGL = renderer.getContext();
const exactDraw = renderer.renderBufferDirect;
const exactRead = renderer.readRenderTargetPixelsAsync;
let exactPending, exactEmpty;
// Optional work census on fixed poses only. A shared batch has many callers.
// Preserve its actual name and view rather than charging every builder a draw.
const batchesByView = [];
let exactBatches;
renderer.readRenderTargetPixelsAsync = function (...args) {
  return exactPending = exactRead.apply(this, args);
};
renderer.renderBufferDirect = function (camera, world, geometry, material, object, group) {
  if (world === scene && object.isInstancedMesh && object.count === 0) exactEmpty++;
  if (exactBatches && world === scene && camera.isPerspectiveCamera) {
    const stats = renderer.info.render, { calls, triangles } = stats;
    const result = exactDraw.call(this, camera, world, geometry, material, object, group);
    if (stats.calls > calls) {
      const name = object.name || '(unnamed)';
      const entry = exactBatches[name] ??= { eyeCalls: 0, eyeTriangles: 0, otherCalls: 0, otherTriangles: 0 };
      if (camera === eye) {
        entry.eyeCalls += stats.calls - calls;
        entry.eyeTriangles += stats.triangles - triangles;
      } else {
        entry.otherCalls += stats.calls - calls;
        entry.otherTriangles += stats.triangles - triangles;
      }
    }
    return result;
  }
  return exactDraw.call(this, camera, world, geometry, material, object, group);
};
renderer.info.autoReset = false;
window.salProfile = {
  async ready() {
    await gameReady;
    await exactPending;
    const debug = exactGL.getExtension('WEBGL_debug_renderer_info');
    return { renderer: exactGL.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : exactGL.RENDERER), reduced };
  },
  prepare(v) {
    exactBatches = undefined;
    restoreView(v);
    $('#opening').hidden = true;
    resume();
    if (v.walk) keys.add('KeyW');
    if (window.measureBatches) {
      exactBatches = Object.create(null);
      batchesByView.push(exactBatches);
    }
  },
  assets: () => batchesByView,
  async step(pan) {
    window.exactTime += 50;
    if (pan) look(pan, 0);
    renderer.info.reset();
    exactEmpty = 0;
    frame(window.exactTime);
    const gl = exactGL, width = gl.drawingBufferWidth, height = gl.drawingBufferHeight;
    const pixels = new Uint8Array(width * height * 4);
    // Read before returning control to the compositor, while the buffer is live.
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    if (faults.size || gl.isContextLost() || gl.getError() || !renderer.info.render.calls || !pixels.some(x => x))
      throw Error('Invalid replay frame ' + [...faults].join(', '));
    const hash = await crypto.subtle.digest('SHA-256', pixels);
    await exactPending;
    return {
      width, height, quality, meter: { ...exactMeter },
      rgba: Array.from(new Uint8Array(hash), x => x.toString(16).padStart(2, '0')).join(''),
      empty: exactEmpty, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
    };
  },
};
