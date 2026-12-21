// Check the whole graphics path before constructing the street. A browser
// can expose an adapter but decline the device or the canvas context.
export async function requestGraphics(canvas, onFailure, { signal, check }) {
  const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' });
  check();
  if (!adapter || adapter.info?.isFallbackAdapter || adapter.isFallbackAdapter) throw Error('No hardware WebGPU adapter available');
  const device = await adapter.requestDevice({
    // The lamp atlas and paired eye can exceed the default texture size.
    requiredLimits: { maxTextureDimension2D: adapter.limits.maxTextureDimension2D },
    requiredFeatures: adapter.features.has('indirect-first-instance') ? ['indirect-first-instance'] : [],
  });
  let stopped = false;
  function destroy() {
    if (stopped) return;
    stopped = true;
    device.destroy();
  }
  function fail(error) {
    if (stopped) return;
    destroy();
    onFailure(error);
  }
  device.lost.then(({ message }) => {
    fail(Error('WebGPU device lost: ' + message));
  });
  device.addEventListener('uncapturederror', (e) => {
    fail(e.error);
  });
  try {
    check();
    signal.addEventListener('abort', destroy, { once: true });
    const context = canvas.getContext('webgpu');
    if (!context) throw Error('This browser could not create a WebGPU canvas.');
    return { device, context, destroy };
  } catch (error) {
    destroy();
    throw error;
  }
}
