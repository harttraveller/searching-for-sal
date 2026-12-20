// Injected into a private exact replay. Keep capture, validation and readback
// outside the timed blocks. No game renderer, game loop or shader is replaced.
import * as T from 'three';
import { WebGPURenderer } from 'three/webgpu';

function counts(renderer) {
  const { calls, drawCalls, triangles, points, lines } = renderer.info.render;
  return { calls: drawCalls ?? calls, triangles, points, lines };
}

// Freeze the passes actually submitted after visibility, detail and mirror
// selection. These camera objects, viewports and batch sizes change in place.
const sourceTargets = [];
async function capture(view) {
  const game = window.gameRenderer;
  const { render, renderBufferDirect } = game;
  const passes = [];
  let current;
  window.salProfile.prepare(view);
  game.render = function (scene, camera) {
    const target = game.getRenderTarget();
    if (!scene.isScene || !camera.isPerspectiveCamera || !target || target.isWebGLCubeRenderTarget)
      return render.apply(game, arguments);
    const before = counts(game);
    current = {
      width: target.width, height: target.height, viewport: target.viewport.toArray(),
      samples: target.samples, eye: !!target.depthTexture, reversed: camera.reversedDepth,
      projection: camera.projectionMatrix.toArray(), world: camera.matrixWorld.toArray(), draws: [],
    };
    render.apply(game, arguments);
    const after = counts(game);
    for (const key in after) after[key] -= before[key];
    if (after.calls !== current.draws.length) throw Error('Uncaptured draw calls');
    current.counts = after;
    passes.push(current);
    sourceTargets.push(target);
    current = null;
  };
  game.renderBufferDirect = function (camera, world, geometry, material, object, group) {
    const before = game.info.render.calls;
    renderBufferDirect.apply(game, arguments);
    if (!current || before === game.info.render.calls) return;
    // Transparent, double-sided materials may generate two distinct draws.
    current.draws.push({
      object, geometry, material, side: material.side, group,
      matrix: object.matrixWorld.clone(), count: object.count,
    });
  };
  let frame;
  try {
    frame = await window.salProfile.step(view.pan / 60);
  } finally {
    game.render = render;
    game.renderBufferDirect = renderBufferDirect;
  }
  if (passes.length < 2 || passes.filter(p => p.eye).length !== 1) throw Error('Expected eye and reflections');
  return { frame, passes };
}

// Flat, untextured materials retain the original instance tints, sides,
// transparency classification and material sharing. Shader displacement,
// cutouts and particles driven by custom attributes are deliberately absent.
function proxy(draw, materials, geometries, instances) {
  const { object, geometry, material, side, matrix, count, group } = draw;
  const key = material.id + '/' + side + '/' + object.type;
  if (!materials.has(key)) {
    const options = {
      side, transparent: material.transparent, opacity: material.transparent ? 0.35 : 1,
      color: material.color ?? (material.uniforms?.farZ ? 0x95b7ce : 0xffffff),
      depthWrite: material.depthWrite, depthTest: material.depthTest, blending: material.blending,
      forceSinglePass: true,
    };
    materials.set(key, object.isPoints ? new T.PointsMaterial({ ...options, sizeAttenuation: false }) :
      object.isLine ? new T.LineBasicMaterial(options) : new T.MeshBasicMaterial(options));
  }
  const paint = materials.get(key);
  // A backend may repack its input attributes. Give each its own buffers.
  let shape = geometries.get(geometry);
  if (!shape || group) {
    shape = geometry.isInstancedBufferGeometry ? new T.InstancedBufferGeometry() : new T.BufferGeometry();
    if (geometry.isInstancedBufferGeometry) shape.instanceCount = geometry.instanceCount;
    shape.setAttribute('position', geometry.attributes.position.clone());
    if (geometry.index) shape.setIndex(geometry.index.clone());
    shape.setDrawRange(geometry.drawRange.start, geometry.drawRange.count);
    if (!group) geometries.set(geometry, shape);
  }
  if (group) {
    const start = Math.max(geometry.drawRange.start, group.start);
    const end = Math.min(geometry.drawRange.start + geometry.drawRange.count, group.start + group.count);
    shape.setDrawRange(start, end - start);
  }
  let mesh;
  if (object.isInstancedMesh) {
    if (!instances.has(object)) instances.set(object, {
      matrix: object.instanceMatrix.clone(), color: object.instanceColor?.clone() ?? null,
    });
    mesh = new T.InstancedMesh(shape, paint, 0);
    mesh.instanceMatrix = instances.get(object).matrix;
    mesh.instanceColor = instances.get(object).color;
    mesh.count = count;
  } else if (object.isMesh) mesh = new T.Mesh(shape, paint);
  else if (object.isPoints) mesh = new T.Points(shape, paint);
  else if (object.isLineSegments) mesh = new T.LineSegments(shape, paint);
  else if (object.isLine) mesh = new T.Line(shape, paint);
  else throw Error('Unsupported primitive ' + object.type);
  mesh.matrixAutoUpdate = mesh.frustumCulled = false;
  mesh.matrix.copy(matrix);
  mesh.matrixWorldNeedsUpdate = true;
  return mesh;
}

const software = /swiftshader|software|llvmpipe|lavapipe|warp\b/i;
const engines = {};
async function setup(name, passes) {
  const gpu = name === 'webgpu';
  const reverse = passes.some(p => p.reversed);
  const options = { powerPreference: 'high-performance', reversedDepthBuffer: reverse };
  const renderer = gpu ? new WebGPURenderer(options) : new T.WebGLRenderer(options);
  if (gpu) await renderer.init();
  const gl = gpu ? null : renderer.getContext();
  const device = renderer.backend?.device;
  let hardware;
  if (gpu) {
    if (!renderer.backend.isWebGPUBackend || !device) throw Error('Three fell back to WebGL');
    if (!device.adapterInfo) throw Error('WebGPU device cannot report adapter identity');
    const { vendor, architecture, device: model, description, isFallbackAdapter } = device.adapterInfo;
    hardware = { vendor, architecture, model, description, isFallbackAdapter };
    if (!vendor || isFallbackAdapter) throw Error('Unverified or fallback WebGPU adapter');
  } else {
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    if (!debug || reverse && !renderer.capabilities.reversedDepthBuffer) throw Error('Unsupported WebGL configuration');
    hardware = gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
  }
  if (software.test(JSON.stringify(hardware))) throw Error('Software adapter: ' + JSON.stringify(hardware));

  renderer.setClearColor(0x95b7ce, 1);
  renderer.info.autoReset = renderer.sortObjects = false;
  const materials = new Map(), geometries = new Map(), instances = new Map();
  const work = passes.map(p => {
    const scene = new T.Scene();
    for (const draw of p.draws) scene.add(proxy(draw, materials, geometries, instances));
    const camera = new T.PerspectiveCamera();
    camera.coordinateSystem = renderer.coordinateSystem;
    camera._reversedDepth = reverse;
    camera.matrixAutoUpdate = false;
    camera.matrix.fromArray(p.world);
    // A root camera with auto-update disabled has no parent to invalidate
    // its cached world matrix. Install the inverse view before the first draw.
    camera.updateMatrixWorld(true);
    const a = p.projection.slice();
    // Preserve off-axis crop/oblique clipping. Original reversed eye uses
    // [1,0] depth. Normal WebGL mirrors use [-1,1]. WebGPU uses [0,1].
    if (!p.reversed && (gpu || reverse)) {
      for (let i = 2; i < 16; i += 4) a[i] = (a[i + 1] + (reverse ? -a[i] : a[i])) / 2;
    }
    camera.projectionMatrix.fromArray(a);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    const target = new T.WebGLRenderTarget(p.width, p.height, {
      depthTexture: new T.DepthTexture(p.width, p.height, T.FloatType),
    });
    const [x, y, w, h] = p.viewport;
    target.viewport.set(x, gpu ? p.height - y - h : y, w, h);
    return { scene, camera, target, expected: p.counts, projection: camera.projectionMatrix.clone() };
  });
  function draw(validate = false) {
    renderer.info.reset();
    for (const { scene, camera, target, expected, projection } of work) {
      if (validate) renderer.info.reset();
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      if (validate) {
        if (!camera.matrixWorld.equals(camera.matrix) || !projection.equals(camera.projectionMatrix))
          throw Error(name + ' camera changed during replay');
        if (scene.children.some(m => !m.matrixWorld.equals(m.matrix))) throw Error(name + ' mesh transform changed');
        const actual = counts(renderer);
        for (const key in expected) if (actual[key] !== expected[key])
          throw Error(name + ' ' + key + ' ' + actual[key] + ' expected ' + expected[key]);
      }
    }
  }
  async function drain() {
    if (gpu) return device.queue.onSubmittedWorkDone();
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    let status;
    while ((status = gl.clientWaitSync(sync, 0, 0)) === gl.TIMEOUT_EXPIRED)
      await new Promise(resolve => setTimeout(resolve, 0));
    gl.deleteSync(sync);
    if (status === gl.WAIT_FAILED || gl.getError() || gl.isContextLost()) throw Error('WebGL error');
  }
  engines[name] = { draw, drain, renderer, work };
  draw(true);
  await drain();
  return { hardware, materials: materials.size, reversedDepth: reverse };
}

window.gpuTest = {
  async setup(view) {
    const { frame, passes } = await capture(view);
    performance.now = window.realTime;
    const renderers = {};
    for (const name of ['webgl', 'webgpu']) renderers[name] = await setup(name, passes);
    return { frame, renderers, passes: passes.map(({ draws, ...rest }) => rest) };
  },
  async measure(name, frames, unpaced) {
    const { draw, drain } = engines[name];
    const next = () => new Promise(requestAnimationFrame);
    for (let i = 0; i < 5; i++) {
      await next();
      draw();
    }
    await drain();
    const submissions = [], gaps = [];
    await next();
    const start = performance.now();
    let previous = start;
    for (let i = 0; i < frames; i++) {
      const t = performance.now();
      draw();
      submissions.push(performance.now() - t);
      if (!unpaced) await next();
      else if ((i + 1) % 4 === 0 && i + 1 < frames) await drain();
      const now = performance.now();
      gaps.push(now - previous);
      previous = now;
    }
    const end = performance.now();
    await drain();
    const done = performance.now();
    return { name, submissions, gaps, elapsedMs: done - start, tailMs: done - end };
  },
  async image(name, index) {
    const renderer = name === 'game' ? window.gameRenderer : engines[name].renderer;
    const target = name === 'game' ? sourceTargets[index] : engines[name].work[index].target;
    const { width, height } = target;
    if (name === 'webgpu') {
      const data = await renderer.readRenderTargetPixelsAsync(target, 0, 0, width, height);
      return new Uint8Array(data.buffer);
    }
    const data = new Uint8Array(width * height * 4);
    renderer.readRenderTargetPixels(target, 0, 0, width, height, data);
    if (renderer.getContext().getError()) throw Error('WebGL readback failed');
    return data;
  },
};
