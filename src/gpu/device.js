// Check the whole graphics path before constructing the street. A browser
// can expose an adapter but decline the device or the canvas context.
export async function requestGraphics(canvas, onFailure) {
  const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' });
  if (!adapter || adapter.info?.isFallbackAdapter) throw Error('No hardware WebGPU adapter available');
  const device = await adapter.requestDevice({
    // The lamp atlas and paired eye can exceed the default texture size.
    requiredLimits: { maxTextureDimension2D: adapter.limits.maxTextureDimension2D },
    requiredFeatures: adapter.features.has('indirect-first-instance') ? ['indirect-first-instance'] : [],
  });
  let stopped = false;
  function destroy() {
    stopped = true;
    device.destroy();
  }
  device.lost.then(({ message }) => {
    if (!stopped) onFailure(Error('WebGPU device lost: ' + message));
  });
  device.addEventListener('uncapturederror', (e) => {
    if (!stopped) onFailure(e.error);
  });
  try {
    const context = canvas.getContext('webgpu');
    if (!context) throw Error('This browser could not create a WebGPU canvas.');
    return { device, context, destroy };
  } catch (error) {
    destroy();
    throw error;
  }
}
