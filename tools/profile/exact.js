// Appended to main.js for deterministic replay. Live timing keeps readback
// and the optional batch census out of the measured block.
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
function exactTrackedDraw(camera, world, geometry, material, object, group) {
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
}
renderer.info.autoReset = false;
function exactAdvance(pan, stepMs) {
  window.exactTime += stepMs;
  if (pan) look(pan, 0);
  renderer.info.reset();
  exactEmpty = 0;
  frame(window.exactTime);
  if (faults.size) throw Error('Replay frame failed in ' + [...faults].join(', '));
}
function exactPixels() {
  const gl = exactGL, width = gl.drawingBufferWidth, height = gl.drawingBufferHeight;
  const pixels = new Uint8Array(width * height * 4);
  // Read before returning control to the compositor, while the buffer is live.
  gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  if (gl.isContextLost() || gl.getError() || !renderer.info.render.calls || !pixels.some(x => x))
    throw Error('Invalid WebGL replay frame');
  return { width, height, pixels };
}
window.salProfile = {
  async ready() {
    await gameReady;
    await exactPending;
    const debug = exactGL.getExtension('WEBGL_debug_renderer_info');
    return { renderer: exactGL.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : exactGL.RENDERER), reduced };
  },
  prepare(v, timed = false) {
    // Avoid an extra JS call per WebGL draw when comparing submission time.
    renderer.renderBufferDirect = timed ? exactDraw : exactTrackedDraw;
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
  liveFrame(pan, stepMs = 50) {
    if (paused || document.hidden) throw Error('Replay was paused or the page was hidden');
    exactAdvance(pan, stepMs);
  },
  controls() {
    return {
      now: window.exactTime, clock, peopleTime: characterTime, hour: day.hour,
      eye: eye.position.toArray(), yaw, pitch, fov: eye.fov, n: size, level: feet, zoom: zoomStep,
      quality, reduced, motion: streetMotion, focus: lens.enabled, pixel: pixelArt.enabled,
    };
  },
  webgl: {
    canvas: renderer.domElement,
    pixels: exactPixels,
    stats() {
      const { frame, calls, triangles } = renderer.info.render;
      const empty = renderer.renderBufferDirect === exactTrackedDraw ? exactEmpty : undefined;
      return { mode: 'webgl', frame, calls, triangles, commands: calls, bundles: 0, recorded: 0, empty };
    },
    async drain() {
      // Finish outstanding draws without copying a pixel or waiting inside
      // the rAF loop. A WebGL fence can only signal after yielding to the browser.
      const gl = exactGL, sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) throw Error('Cannot create WebGL frame fence');
      try {
        gl.flush();
        const start = window.realTime();
        for (;;) {
          await new Promise(resolve => setTimeout(resolve, 0));
          const state = gl.clientWaitSync(sync, 0, 0);
          if (state === gl.ALREADY_SIGNALED || state === gl.CONDITION_SATISFIED) break;
          if (state === gl.WAIT_FAILED || window.realTime() - start > 30000)
            throw Error('WebGL frame fence failed or timed out');
        }
      } finally {
        gl.deleteSync(sync);
      }
      await exactPending;
      if (gl.isContextLost() || gl.getError()) throw Error('WebGL context lost or failed during replay');
      return { ...exactMeter };
    },
  },
  async step(pan) {
    exactAdvance(pan, 50);
    const { width, height, pixels } = exactPixels();
    const hash = await crypto.subtle.digest('SHA-256', pixels);
    await exactPending;
    return {
      width, height, quality, meter: { ...exactMeter },
      rgba: Array.from(new Uint8Array(hash), x => x.toString(16).padStart(2, '0')).join(''),
      empty: exactEmpty, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
    };
  },
};
