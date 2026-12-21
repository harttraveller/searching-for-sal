// A pan can hide some horizontal resolution. Judge motion in displayed
// pixels per frame, independently of animations in the street or the
// processor time spent submitting a frame. A small head bob is vertical.
export function createShadingPolicy() {
  let lastX, lastZ, rightX, rightZ, resetId;
  let ready = false, moving = 0;
  return function reduced(camera, lens, pixelArt, width, height, enabled) {
    const { x, y, z } = camera.position;
    const e = camera.matrixWorld.elements;
    const eligible = enabled && width >= 1500 && height >= 850 && lens.quality === 1 &&
      lens.height === 1.75 && !lens.instrument && !lens.reading && lens.zoom === 1 &&
      !pixelArt && x >= -3.8 && x <= 15.15 && y >= 1 && y <= 2.4;
    if (!eligible) {
      ready = false;
      moving = 0;
      return false;
    }
    // The lens can stay cut until focus runs at a miniature size. Track
    // resets independently so a restored camera never inherits a pan.
    if (ready && resetId === lens.resetId) {
      const travel = Math.hypot(x - lastX, z - lastZ);
      // In the YXZ camera the right vector follows yaw alone.
      const turn = Math.hypot(e[0] - rightX, e[2] - rightZ);
      const pixels = turn * height * 0.5 * camera.projectionMatrix.elements[5];
      // Require two successive steps. Separate entry and exit thresholds
      // prevent a noisy drag from repeatedly switching the sample grid.
      const fast = moving >= 2 ? pixels >= 1.5 || travel >= 0.009 : pixels >= 3 || travel >= 0.018;
      moving = fast && travel < 0.4 && turn < 0.3 ? Math.min(2, moving + 1) : 0;
    } else moving = 0;
    ready = true;
    resetId = lens.resetId;
    lastX = x;
    lastZ = z;
    rightX = e[0];
    rightZ = e[2];
    return moving === 2;
  };
}
