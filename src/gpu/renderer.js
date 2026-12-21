import { pairedEye } from './paired.js';
import { createLightMaps } from './light-maps.js';
import { createStreetscape } from './streetscape.js';
import { createScene, DRAW_WORDS } from './scene.js';
import { createView, encodeViews, format, depthFormat } from './view.js';
import { createTextures } from './textures.js';
import { createLamps } from './lamps.js';
import { createNativeSun } from './native-sun.js';
import { createExposure } from './exposure.js';
import { createPoints } from './points.js';
import { createBillboards } from './billboards.js';
import { createWind } from './animation.js';
import { createSky } from './sky.js';
import { cull } from './visibility.js';
import { createPost } from './post.js';
import { surface } from './surface.js';
import { createReprojection } from './temporal.js';

async function pipelines(device, textures) {
  const { VERTEX: V, FRAGMENT: F } = GPUShaderStage;
  const storage = (visibility) => ({ visibility, buffer: { type: 'read-only-storage' } });
  const layout = device.createBindGroupLayout({
    entries: [
      { visibility: V | F, buffer: {} },
      storage(V),
      storage(V | F),
      storage(V),
      storage(F),
      { visibility: F, texture: { sampleType: 'uint' } },
      ...Array.from({ length: 4 }, () => ({ visibility: F, texture: {} })),
      { visibility: F, sampler: {} },
      storage(F),
      { visibility: F, texture: {} },
      { visibility: F, sampler: {} },
      { visibility: F, texture: {} },
      { visibility: F, texture: { viewDimension: '2d-array' } },
      { visibility: F, texture: {} },
      { visibility: F, texture: { sampleType: 'depth' } },
      { visibility: F, texture: { sampleType: 'uint' } },
      { visibility: F, texture: {} },
      { visibility: F, texture: { sampleType: 'depth' } },
      { visibility: F, buffer: {} },
      storage(F),
    ].map((entry, binding) => ({ ...entry, binding })).concat([
      { binding: 24, visibility: F, texture: { viewDimension: 'cube' } },
      { binding: 25, visibility: F, sampler: { type: 'comparison' } },
    ]),
  });
  const module = device.createShaderModule({ label: 'Street surfaces', code: surface });
  const base = {
    layout: device.createPipelineLayout({ bindGroupLayouts: [layout, textures.layout] }),
    vertex: {
      module,
      entryPoint: 'vertex',
      buffers: [
        {
          arrayStride: 32,
          attributes: [
            { shaderLocation: 0, format: 'float32x3', offset: 0 },
            { shaderLocation: 1, format: 'float32x3', offset: 12 },
            { shaderLocation: 2, format: 'float32x2', offset: 24 },
          ],
        },
        {
          arrayStride: 8,
          stepMode: 'instance',
          attributes: [{ shaderLocation: 3, format: 'uint32x2', offset: 0 }],
        },
      ],
    },
  };
  async function passes(count) {
    const color = (dstFactor, fullCoverage = false, roadPass = false) =>
      device.createRenderPipelineAsync({
        ...base,
        multisample: { count },
        depthStencil: { format: depthFormat, depthWriteEnabled: !dstFactor, depthCompare: 'greater-equal' },
        fragment: {
          module,
          entryPoint: 'fragment',
          constants: { roadPass, fullCoverage, blended: !!dstFactor },
          targets: [
            {
              format,
              blend: dstFactor && {
                color: { srcFactor: 'src-alpha', dstFactor },
                alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' },
              },
            },
          ],
        },
      });
    const [opaque, figures, city, road, covered, alpha, add, blocker, solidDepth, prime] = await Promise.all([
      color(),
      device.createRenderPipelineAsync({
        ...base,
        multisample: { count },
        depthStencil: { format: depthFormat, depthWriteEnabled: true, depthCompare: 'greater-equal' },
        fragment: { module, entryPoint: 'figureOrPassage', targets: [{ format }] },
      }),
      device.createRenderPipelineAsync({
        ...base,
        multisample: { count },
        depthStencil: { format: depthFormat, depthWriteEnabled: true, depthCompare: 'greater-equal' },
        fragment: { module, entryPoint: 'city', targets: [{ format }] },
      }),
      color(undefined, false, true),
      color(undefined, true),
      color('one-minus-src-alpha'),
      color('one'),
      device.createRenderPipelineAsync({
        ...base,
        multisample: { count },
        depthStencil: { format: depthFormat, depthWriteEnabled: true, depthCompare: 'greater-equal' },
        fragment: { module, entryPoint: 'blocker', targets: [] },
      }),
      device.createRenderPipelineAsync({
        ...base,
        multisample: { count },
        depthStencil: { format: depthFormat, depthWriteEnabled: true, depthCompare: 'greater-equal' },
      }),
      device.createRenderPipelineAsync({
        ...base,
        multisample: { count },
        depthStencil: { format: depthFormat, depthWriteEnabled: true, depthCompare: 'greater-equal' },
        fragment: { module, entryPoint: 'prime', targets: [{ format, writeMask: 0 }] },
      }),
    ]);
    return { opaque, figures, city, road, covered, alpha, add, blocker, solidDepth, prime };
  }
  const [single, eye, visibility] = await Promise.all([
    passes(1),
    pairedEye ? null : passes(4),
    device.createComputePipelineAsync({
      label: 'Camera visibility',
      layout: 'auto',
      compute: { module: device.createShaderModule({ label: 'Cull', code: cull }), entryPoint: 'main' },
    }),
  ]);
  return { layout, ...single, eye: { layout, ...(eye ?? single), cull: visibility }, cull: visibility };
}

const sizes = { west: [716, 416], east: [716, 416], wet: [584, 336], silver: [604, 344] };
export async function createRenderer({ scene, renderer, common, windowPanes, onFailure }) {
  const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' });
  if (!adapter || adapter.info?.isFallbackAdapter) throw Error('No hardware WebGPU adapter');
  const firstInstance = adapter.features.has('indirect-first-instance');
  const device = await adapter.requestDevice({
    // A paired eye needs twice the width plus a guard for derivatives.
    // Allow wide screens on adapters that support larger attachments.
    requiredLimits: {
      maxTextureDimension2D: pairedEye
        ? adapter.limits.maxTextureDimension2D
        : Math.max(8192, common.lampShade.value.image.height),
    },
    requiredFeatures: firstInstance ? ['indirect-first-instance'] : [],
  });
  let stopped = false;
  const fail = (e) => {
    if (!stopped) onFailure(e);
  };
  device.lost.then((x) => fail(Error('WebGPU device lost: ' + x.message)));
  device.addEventListener('uncapturederror', (e) => fail(e.error));
  try {
    const canvas = document.createElement('canvas');
    canvas.id = 'gpu-view';
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    const context = canvas.getContext('webgpu');
    const output = navigator.gpu.getPreferredCanvasFormat();
    context.configure({ device, format: output, alphaMode: 'opaque' });
    const textures = createTextures(device);
    const sampler = device.createSampler({ minFilter: 'linear', magFilter: 'linear', mipmapFilter: 'linear' });
    // Compile the warp alongside surface shaders, before movement begins.
    const [programs, temporal] = await Promise.all([
      pipelines(device, textures),
      new URLSearchParams(location.search).has('fullReflections') ? null : createReprojection(device, sampler, format),
    ]);
    // These zero-area meshes schedule flight poses before the first camera.
    // A camera must never see matrices from two different animation times.
    const drivers = [],
      portals = [];
    scene.traverse((o) => {
      if (!o.isMesh || o.material.colorWrite !== false) return;
      if (o.material.depthWrite && o.material.uniforms?.farZ) portals.push(o);
      else if (!o.material.depthWrite && o.renderOrder < 0) drivers.push(o);
    });
    const world = createScene(device, scene);
    const wind = createWind(device, world.vertices, world.instances, world.order);
    const billboards = createBillboards(device, format, textures);
    const exposure = createExposure(device);
    const sun = createNativeSun(device, world, textures);
    const maps = createLightMaps(device, renderer, common);
    const points = createPoints(device, format, textures, sun.view, maps.windows);
    const repeatTap = device.createSampler({
      addressModeU: 'repeat',
      addressModeV: 'repeat',
      minFilter: 'linear',
      magFilter: 'linear',
      mipmapFilter: 'linear',
      maxAnisotropy: Math.max(1, Math.min(16, renderer.capabilities.getMaxAnisotropy())),
    });
    const lamps = createLamps(device);
    const sky = createSky(device, format, textures);
    const blank = device.createTexture({ size: [1, 1], format, usage: GPUTextureUsage.TEXTURE_BINDING });
    const post = createPost(device, output, sampler, sun.view);
    const views = {};
    const state = {
      pairedEye,
      device,
      scene,
      windowPanes,
      world,
      views,
      wind,
      billboards,
      points,
      exposure,
      sun,
      sky,
      textures,
      sampler,
      lamps,
      maps,
      repeatTap,
      blank: blank.createView(),
      revision: 0,
      firstInstance,
      pipelines: programs,
      windy: [],
      mode: new URLSearchParams(location.search).has('hiz') ? 'hiz' : 'prepass',
    };
    state.cube = createStreetscape(state, format, createView);
    const queue = [];
    let reuse = !!temporal;
    let frame = 0,
      stats,
      eye;
    function setMode(mode) {
      if (!['direct', 'bundle', 'frustum', 'hiz', 'prepass'].includes(mode)) throw Error('Unknown WebGPU mode: ' + mode);
      if (state.mode !== mode) temporal?.invalidate();
      state.mode = mode;
    }
    // Optical instruments composite into the WebGL canvas. Cutaways
    // likewise need the original ordered mask pass. Expose that canvas
    // for the whole frame and resume this renderer when the view clears.
    function available(needsOptics) {
      canvas.hidden = needsOptics || portals.some((o) => o.visible);
      if (canvas.hidden) temporal?.invalidate();
      return !canvas.hidden;
    }
    function begin(width, height, jump) {
      for (const driver of drivers) if (driver.visible) driver.onBeforeRender();
      frame++;
      queue.length = state.windy.length = 0;
      scene.updateMatrixWorld();
      if (jump || sunBytes) temporal?.invalidate();
      if (!views.eye || canvas.width !== width || canvas.height !== height) {
        temporal?.invalidate();
        canvas.width = width;
        canvas.height = height;
        views.eye?.destroy();
        views.eye = createView(state, 'eye', width, height);
      }
    }
    function collect(id, camera, viewport, pass, plane, moving) {
      if (id === 'eye') eye = camera;
      const view = (views[id] ??= createView(state, id, ...sizes[id]));
      if (reuse && (id === 'west' || id === 'east' || id === 'wet') && state.mode === 'prepass' &&
          temporal.stage(view, camera, viewport, frame, common.time.value, plane, moving)) return true;
      view.collect(camera, viewport, pass, frame);
      queue.push(view);
    }
    let sunMs = 0,
      sunBytes = 0,
      sunMips = 0;
    function bake(...args) {
      const now = window.realTime ?? performance.now.bind(performance);
      const t = now();
      const counts = sun.bake(...args);
      sunBytes += counts.uploaded;
      sunMips += counts.mipPasses;
      sunMs += now() - t;
    }
    function lighting(common) {
      lamps.update(common);
      if (!state.ao) {
        state.relief = textures.view(common.reliefMap.value, frame);
        state.grain = textures.view(common.grain.value, frame);
        state.ao = [
          textures.view(common.aoTex.value, frame),
          state.maps.floors,
          textures.view(common.detailAO.value, frame),
          state.maps.view,
          state.maps.windows,
        ];
      }
    }
    let captureStats;
    function capture(common, gain, sections) {
      temporal?.invalidate();
      const now = window.realTime ?? performance.now.bind(performance);
      const t = now();
      lighting(common);
      captureStats = state.cube.capture(common, gain, sections, frame);
      captureStats.cpuMs = now() - t;
    }
    function finish(common, gain, options, pixelArt) {
      stats = {
        frame,
        mode: state.mode,
        sunMs,
        instances: 0,
        triangles: 0,
        bundles: 0,
        commands: 0,
        recorded: 0,
        views: [],
        temporal: reuse && state.mode === 'prepass',
        reused: [],
        uploaded: sunBytes + world.flush(),
        viewBytes: queue.reduce((bytes, v) => bytes + v.recordCount * DRAW_WORDS * 4, 0),
      };
      for (const id in sizes) views[id] ??= createView(state, id, ...sizes[id]);
      if (world.additions.length && wind.prepare(world.additions)) state.revision++;
      world.additions.length = 0;
      if (!captureStats) lighting(common);
      stats.mipPasses = sunMips + textures.flush();
      sunMs = sunBytes = sunMips = 0;
      const encoder = device.createCommandEncoder({ label: 'Hudson Street' });
      if (!captureStats) sun.encodeActors(encoder);
      stats.streetscape = captureStats;
      captureStats = undefined;
      stats.windVertices = wind.encode(encoder, common.time.value, state.windy);
      exposure.adapt(encoder, options);
      temporal?.encode(encoder, stats);
      encodeViews(queue, encoder, common, gain, stats, state.mode);
      exposure.encode(encoder, views.eye.color);
      post.encode(encoder, views.eye, context, eye, common, pixelArt);
      device.queue.submit([encoder.finish()]);
      if (!canvas.isConnected) renderer.domElement.after(canvas);
    }
    // Read indirect arguments only on explicit diagnostics, never in play.
    async function inspect() {
      if (!queue.length) return [];
      const rows = Math.max(1, ...queue.map((v) => v.recordCount)),
        size = rows * 20;
      const read = device.createBuffer({
        size: size * queue.length,
        usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
      });
      const encoder = device.createCommandEncoder();
      const captured = queue.slice();
      captured.forEach((v, i) => encoder.copyBufferToBuffer(v.commands, 0, read, i * size, size));
      device.queue.submit([encoder.finish()]);
      try {
        await read.mapAsync(GPUMapMode.READ);
        const words = new Uint32Array(read.getMappedRange());
        return captured.map((v, i) => {
          let instances = 0,
            triangles = 0,
            calls = 0;
          for (let j = 0; j < v.recordCount; j++) {
            const k = (i * rows + j) * 5,
              n = words[k + 1];
            if (n > v.data[j * DRAW_WORDS]) throw Error('Corrupt instance count');
            if (n) calls++;
            instances += n;
            triangles += n * Math.floor(words[k] / 3);
          }
          return { id: v.id, calls, instances, triangles };
        });
      } finally {
        read.destroy();
      }
    }
    function destroy() {
      stopped = true;
      canvas.remove();
      context.unconfigure();
      temporal?.destroy();
      for (const v of Object.values(views)) v.destroy();
      state.cube.destroy();
      for (const resource of [world, wind, billboards, points, sky, exposure, textures, sun, lamps, state.maps, post, blank])
        resource.destroy();
      device.destroy();
    }
    return {
      device,
      canvas,
      available,
      pairedEye,
      indirectSort: !new URLSearchParams(location.search).has('physical'),
      bake,
      actors: sun.actors,
      begin,
      capture,
      collect,
      finish,
      inspect,
      setMode,
      toggleReflections: temporal && (() => {
        temporal.invalidate();
        reuse = !reuse;
        return reuse;
      }),
      destroy,
      get stats() {
        return stats;
      },
    };
  } catch (e) {
    stopped = true;
    device.destroy();
    throw e;
  }
}
