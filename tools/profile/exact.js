// Appended to main.js for deterministic replay. Read back the canvas
// before yielding to the compositor. Exclude diagnostics from live timing.
const batchesByView = [];
let exactBatches;
function exactAdvance(pan, stepMs) {
  if (paused || document.hidden) throw Error('Replay was paused or the page was hidden');
  window.exactTime += stepMs;
  if (pan) look(pan, 0);
  frame(window.exactTime);
  if (faults.size || graphicsFailed) throw Error('Replay frame failed in ' + [...faults].join(', '));
}
window.salProfile = {
  async ready() {
    await gameReady;
    const gpu = window.salGPU;
    const info = gpu.device.adapterInfo;
    return { renderer: ['WebGPU', info.vendor, info.architecture, info.description].filter(Boolean).join(' '), reduced };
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
  liveFrame(pan, stepMs = 50) {
    exactAdvance(pan, stepMs);
  },
  controls() {
    return {
      now: window.exactTime, clock, peopleTime: characterTime, hour: day.hour,
      eye: eye.position.toArray(), yaw, pitch, fov: eye.fov, n: size, level: feet, zoom: zoomStep,
      quality, reduced, motion: streetMotion, focus: lens.enabled, pixel: pixelArt.enabled,
    };
  },
  async step(pan) {
    exactAdvance(pan, 50);
    const gpu = window.salGPU;
    const { width, height } = gpu.canvas;
    const ctx = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true });
    ctx.drawImage(gpu.canvas, 0, 0);
    const pixels = ctx.getImageData(0, 0, width, height).data;
    if (!pixels.some((x, i) => i % 4 !== 3 && x)) throw Error('Empty WebGPU frame');
    const hash = await crypto.subtle.digest('SHA-256', pixels);
    const views = await gpu.inspect(exactBatches && ((id, mesh, instances, triangles) => {
      const entry = exactBatches[mesh.name || '(unnamed)'] ??= {
        eyeCalls: 0, eyeTriangles: 0, otherCalls: 0, otherTriangles: 0,
      };
      const key = id === 'eye' ? 'eye' : 'other';
      entry[key + 'Calls']++;
      entry[key + 'Triangles'] += triangles;
    }));
    return {
      width, height, quality,
      rgba: Array.from(new Uint8Array(hash), x => x.toString(16).padStart(2, '0')).join(''),
      calls: views.reduce((n, v) => n + v.calls, 0),
      triangles: views.reduce((n, v) => n + v.triangles, 0),
    };
  },
};
