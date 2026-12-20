import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, PerspectiveCamera, PlaneGeometry, Vector4 } from 'three';
import { createAperture } from '../src/gpu/aperture.js';

function trial(t) {
  if (!globalThis.GPUBufferUsage) {
    globalThis.GPUBufferUsage = { VERTEX: 1, COPY_DST: 2 };
    t.after(() => delete globalThis.GPUBufferUsage);
  }
  let rectangles;
  const device = {
    createBuffer: () => ({ destroy() {} }),
    createShaderModule: () => ({}),
    createRenderPipeline: () => ({}),
    queue: { writeBuffer: (_, start, data, offset, n) => { rectangles = data.slice(offset, offset + n); } },
  };
  function inside(x, y) {
    for (let k = 0; k < rectangles.length; k += 4) {
      if (rectangles[k] <= x && x <= rectangles[k + 2] && rectangles[k + 1] <= y && y <= rectangles[k + 3]) return true;
    }
    return false;
  }
  return { device, inside };
}

test('window depth apertures cover moving sashes, angled panes, mip taps and cropped viewports', (t) => {
  const { device, inside } = trial(t);
  const width = 716, height = 416;
  const camera = new PerspectiveCamera(66, 1280 / 720, 0.01, 460);
  const geometry = new PlaneGeometry(1.278, 1.04);
  let checks = 0;
  for (const side of [-1, 1])
    for (const angle of [0.2, 0.7, 1.57]) {
      const pivot = new Matrix4().makeRotationY(angle).setPosition(side * 4, 4, 0);
      const motion = { travel: [0, 0.62, -0.012], pivot, inverse: pivot.clone().invert() };
      const base = pivot.clone().multiply(new Matrix4().makeTranslation(0, 0.52, 0));
      const aperture = createAperture(device, side === 1 ? 'east' : 'west', width, height, [{ geometry, base, motion }]);
      for (const [x, y, z] of [[0, 2, 10], [1, 5, -10], [-7, 4, 3], [7, 2, 2], [3, 12, 0]]) {
        camera.position.set(x, y, z);
        camera.lookAt(side * 4, 4, 0);
        camera.updateMatrixWorld(true);
        const vp = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        for (const rect of [[0, 0, width, height], [286, 187, 223, 171]]) {
          const [ox, oy, w, h] = rect;
          assert.ok(aperture.project(vp, rect, 1280, 720));
          assert.equal(inside(-0.99, -0.99) && inside(0.99, 0.99), false);
          for (const step of [0, 0.33, 0.8, 1])
            for (const u of [-0.639, 0, 0.639])
              for (const v of [0, 0.52, 1.04]) {
                const p = new Vector4(u, v + step * 0.62, -step * 0.012, 1).applyMatrix4(pivot).applyMatrix4(vp);
                for (const sx of [-1, 1])
                  for (const sy of [-1, 1]) {
                    const a = ((1 - p.x / p.w) * width + 12 * sx - 2 * ox) / w - 1;
                    const b = 1 - ((1 - p.y / p.w) * height + 12 * sy - 2 * oy) / h;
                    if (Math.abs(a) < 1 && Math.abs(b) < 1) {
                      checks++;
                      assert.ok(inside(a, b));
                    }
                  }
              }
        }
      }
      aperture.destroy();
    }
  assert.ok(checks > 5000);
});

test('a crossing pane disables the mask unless a single homogeneous clip plane excludes it', (t) => {
  const { device } = trial(t);
  const { projectionMatrix: vp } = new PerspectiveCamera(66, 1280 / 720, 0.01, 460);
  const geometry = new PlaneGeometry(1, 1);
  const front = { geometry, base: new Matrix4().makeTranslation(-1, 0, -4) };
  const crossing = { geometry, base: new Matrix4().makeRotationY(Math.PI / 2).setPosition(-0.1, 0, 0) };
  const project = (pane) => {
    const aperture = createAperture(device, 'west', 716, 416, [front, pane]);
    const live = aperture.project(vp, [0, 0, 716, 416], 1280, 720);
    aperture.destroy();
    return live;
  };
  assert.equal(project(crossing), false);
  crossing.base.setPosition(-4, 0, 0);
  assert.equal(project(crossing), true);
  assert.equal(createAperture(device, 'west', 716, 416, [{ ...front, motion: {} }]), null);
});
