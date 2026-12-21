// The shared WebGPU meter is installed before the game requests a device.
// These are live logical bytes, excluding driver storage and the swapchain.
window.budget = () => {
  const memory = window.salGpuMeter?.memory();
  return {
    buffers: memory?.buffers.liveBytes ?? 0,
    textures: memory?.textures.liveBytes ?? 0,
    heap: performance.memory?.usedJSHeapSize,
  };
};
