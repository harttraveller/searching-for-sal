import { createGazingBall } from './gazing-ball.js';
import { msaaEye, pairedEye } from './paired.js';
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

export async function pipelines(device, textures) {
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
      { visibility: F, texture: { sampleType: 'depth' } },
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
  // Both sample counts share two compile slots. Avoid queuing every
  // variant of the large surface shader in the driver at once.
  const slots = [Promise.resolve(), Promise.resolve()];
  let nextSlot = 0;
  function compile(descriptor) {
    const i = nextSlot++ % slots.length;
    slots[i] = slots[i].then(() => device.createRenderPipelineAsync(descriptor));
    return slots[i];
  }
  async function passes(count) {
    const color = (dstFactor, fullCoverage = false, roadPass = false) =>
      compile({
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
    const [opaque, figures, city, road, covered, alpha, add, blocker, solidDepth, prime, cutaway] = await Promise.all([
      color(),
      compile({
        ...base,
        multisample: { count },
        depthStencil: { format: depthFormat, depthWriteEnabled: true, depthCompare: 'greater-equal' },
        fragment: { module, entryPoint: 'figureOrPassage', targets: [{ format }] },
      }),
      compile({
        ...base,
        multisample: { count },
        depthStencil: { format: depthFormat, depthWriteEnabled: true, depthCompare: 'greater-equal' },
        fragment: { module, entryPoint: 'city', targets: [{ format }] },
      }),
      color(undefined, false, true),
      color(undefined, true),
      color('one-minus-src-alpha'),
      color('one'),
      compile({
        ...base,
        multisample: { count },
        depthStencil: { format: depthFormat, depthWriteEnabled: true, depthCompare: 'greater-equal' },
        fragment: { module, entryPoint: 'blocker', targets: [] },
      }),
      compile({
        ...base,
        multisample: { count },
        depthStencil: { format: depthFormat, depthWriteEnabled: true, depthCompare: 'greater-equal' },
      }),
      compile({
        ...base,
        multisample: { count },
        depthStencil: { format: depthFormat, depthWriteEnabled: true, depthCompare: 'greater-equal' },
        fragment: { module, entryPoint: 'prime', targets: [{ format, writeMask: 0 }] },
      }),
      compile({
        ...base,
        label: 'Cutaway opening',
        vertex: { ...base.vertex, entryPoint: 'cutawayVertex' },
        multisample: { count },
        depthStencil: { format: depthFormat, depthWriteEnabled: true, depthCompare: 'always' },
        fragment: { module, entryPoint: 'prime', targets: [{ format, writeMask: 0 }] },
      }),
    ]);
    return { opaque, figures, city, road, covered, alpha, add, blocker, solidDepth, prime, cutaway };
  }
  const [single, eye, visibility] = await Promise.all([
    passes(1),
    msaaEye ? passes(4) : null,
    device.createComputePipelineAsync({
      label: 'Camera visibility',
      layout: 'auto',
      compute: { module: device.createShaderModule({ label: 'Cull', code: cull }), entryPoint: 'main' },
    }),
  ]);
  return { layout, ...single, eye: { layout, ...(eye ?? single), cull: visibility }, cull: visibility };
}

const sizes = { west: [512, 288], east: [512, 288], wet: [384, 224], silver: [512, 288] };
export async function createRenderer({ graphics, scene, common, windowPanes, lightViews }) {
  const { device, context } = graphics;
  const canvas = context.canvas;
  const firstInstance = device.features.has('indirect-first-instance');
  try {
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
    const drivers = [];
    scene.traverse((o) => {
      if (!o.isMesh || o.material.colorWrite !== false) return;
      if (!o.material.depthWrite && o.renderOrder < 0) drivers.push(o);
    });
    const world = createScene(device, scene);
    const wind = createWind(device, world.vertices, world.instances, world.order);
    const billboards = createBillboards(device, format, textures);
    const exposure = createExposure(device);
    const sun = createNativeSun(device, world, textures);
    const maps = createLightMaps(device, sun, common, lightViews);
    const points = createPoints(device, format, textures, sun.view, maps.windows);
    const repeatTap = device.createSampler({
      addressModeU: 'repeat',
      addressModeV: 'repeat',
      minFilter: 'linear',
      magFilter: 'linear',
      mipmapFilter: 'linear',
      maxAnisotropy: 4,
    });
    const reflectionRepeatTap = device.createSampler({
      addressModeU: 'repeat',
      addressModeV: 'repeat',
      minFilter: 'linear',
      magFilter: 'linear',
      mipmapFilter: 'linear',
      maxAnisotropy: 1,
    });
    const lamps = createLamps(device);
    const sky = createSky(device, format, textures);
    const blank = device.createTexture({ size: [1, 1], format, usage: GPUTextureUsage.TEXTURE_BINDING });
    const post = createPost(device, output, sampler, sun.view, textures);
    const views = {};
    const state = {
      pairedEye,
      msaaEye,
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
      reflectionRepeatTap,
      blank: blank.createView(),
      revision: 0,
      firstInstance,
      pipelines: programs,
      windy: [],
      mode: new URLSearchParams(location.search).has('hiz') ? 'hiz' : 'prepass',
    };
    state.cube = createStreetscape(state, format, createView);
    state.gazingBall = createGazingBall(state, format, depthFormat, createView);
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
    function garden(common, gain) {
      lighting(common);
      state.gazingBall.capture(common, gain, frame);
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
      post.encode(encoder, views.eye, context, eye, common, pixelArt, frame);
      device.queue.submit([encoder.finish()]);
    }
    // Read indirect arguments only on explicit diagnostics, never in play.
    async function inspect(onDraw) {
      if (!queue.length) return [];
      const rows = Math.max(1, ...queue.map((v) => v.recordCount)),
        size = rows * 20;
      const read = device.createBuffer({
        size: size * queue.length,
        usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
      });
      const encoder = device.createCommandEncoder();
      const captured = queue.map((v, i) => {
        encoder.copyBufferToBuffer(v.commands, 0, read, i * size, size);
        return { id: v.id, ...v.inspectDraws(!!onDraw) };
      });
      device.queue.submit([encoder.finish()]);
      try {
        await read.mapAsync(GPUMapMode.READ);
        const words = new Uint32Array(read.getMappedRange());
        return captured.map((v, i) => {
          let instances = 0,
            triangles = 0,
            calls = 0;
          for (let j = 0; j < v.counts.length; j++) {
            const k = (i * rows + j) * 5,
              n = words[k + 1];
            if (n > v.counts[j]) throw Error('Corrupt instance count');
            if (!n) continue;
            const total = n * Math.floor(words[k] / 3);
            onDraw?.(v.id, v.meshes[j], n, total);
            calls++;
            instances += n;
            triangles += total;
          }
          return { id: v.id, calls, instances, triangles };
        });
      } finally {
        read.destroy();
      }
    }
    function destroy() {
      context.unconfigure();
      temporal?.destroy();
      for (const v of Object.values(views)) v.destroy();
      state.cube.destroy();
      state.gazingBall.destroy();
      for (const resource of [world, wind, billboards, points, sky, exposure, textures, sun, lamps, state.maps, post, blank])
        resource.destroy();
      graphics.destroy();
    }
    return {
      device,
      canvas,
      pairedEye,
      indirectSort: !new URLSearchParams(location.search).has('physical'),
      bake,
      actors: sun.actors,
      begin,
      capture,
      garden,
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
    graphics.destroy();
    throw e;
  }
}
