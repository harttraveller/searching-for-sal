import { createShadingPolicy } from './shading.js';
import { lens } from '../lens.js';
import { createGazingBall } from './gazing-ball.js';
import { prepareAperture } from './aperture.js';
import { prepareHiZ } from './hiz.js';
import { msaaEye, pairedEye, preparePairedResolve } from './paired.js';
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
import { createSky } from './sky.js';
import { createPost } from './post.js';
import { createReprojection } from './temporal.js';
import { adaptiveFigures, adaptiveScenery } from '../geometry-detail.js';
import { pipelines } from './pipelines.js';

const sizes = { west: [512, 288], east: [512, 288], wet: [384, 224], silver: [512, 288] };
// Try the expensive compiler path before building the world or allocating
// the geometry and shadow atlases. Never queue a second compile behind it.
export async function prepareRenderer(device, checkpoint) {
  const state = { revision: 0, paintRevision: 0 };
  const textures = createTextures(device, () => state.paintRevision++, true);
  const sampler = device.createSampler({ minFilter: 'linear', magFilter: 'linear', mipmapFilter: 'linear' });
  const programs = await pipelines(device, textures, checkpoint);
  await checkpoint('Reflections');
  const temporal = new URLSearchParams(location.search).has('fullReflections')
    ? null : await createReprojection(device, sampler, format);
  await textures.prepare(checkpoint);
  await prepareHiZ(device, pairedEye ? 2 : msaaEye ? 4 : 1, checkpoint);
  await prepareAperture(device, checkpoint);
  if (pairedEye) await preparePairedResolve(device, format, checkpoint);
  return { state, textures, sampler, programs, temporal };
}

export async function createRenderer({ graphics, scene, common, windowPanes, lightViews, prepared, checkpoint }) {
  const { device, context } = graphics;
  const canvas = context.canvas;
  const firstInstance = device.features.has('indirect-first-instance');
  const { state, textures, sampler, programs, temporal } = prepared;
  try {
    const output = navigator.gpu.getPreferredCanvasFormat();
    context.configure({ device, format: output, alphaMode: 'opaque' });
    // These zero-area meshes schedule flight poses before the first camera.
    // A camera must never see matrices from two different animation times.
    const drivers = [];
    scene.traverse((o) => {
      if (!o.isMesh || o.material.colorWrite !== false) return;
      if (!o.material.depthWrite && o.renderOrder < 0) drivers.push(o);
    });
    const world = createScene(device, scene);
    const sharedVisible = device.createBuffer({
      label: 'Shared visible',
      size: world.slots * 8,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.VERTEX,
    });
    await checkpoint('Street geometry', true);
    const billboards = await createBillboards(device, format, textures, checkpoint);
    const exposure = await createExposure(device, checkpoint);
    const sun = await createNativeSun(device, world, textures, checkpoint);
    const maps = await createLightMaps(device, sun, common, lightViews, checkpoint);
    const points = await createPoints(device, format, textures, sun.view, maps.windows, checkpoint);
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
    const sky = await createSky(device, format, textures, checkpoint);
    const blank = device.createTexture({ size: [1, 1], format, usage: GPUTextureUsage.TEXTURE_BINDING });
    const post = await createPost(device, output, sampler, sun.view, textures, checkpoint);
    await checkpoint('Reflection cameras');
    const views = {};
    Object.assign(state, {
      originalVisibility: new URLSearchParams(location.search).has('originalVisibility'),
      pairedEye,
      msaaEye,
      device,
      scene,
      windowPanes,
      world,
      sharedVisible,
      views,
      wind: null,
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
      firstInstance,
      pipelines: programs,
      windy: [],
      mode: new URLSearchParams(location.search).has('hiz') ? 'hiz' : 'prepass',
    });
    state.cube = createStreetscape(state, format, createView);
    state.gazingBall = createGazingBall(state, format, depthFormat, createView);
    const queue = [];
    let reuse = !!temporal;
    let incremental = !new URLSearchParams(location.search).has('fullLighting');
    let frame = 0,
      stats,
      eye;
    function setMode(mode) {
      if (!['direct', 'bundle', 'frustum', 'hiz', 'prepass'].includes(mode)) throw Error('Unknown WebGPU mode: ' + mode);
      if (state.mode !== mode) temporal?.invalidate();
      state.mode = mode;
    }
    let dynamicRoots = null,
      sceneChildCount = -1;
    function updateSceneMatrices() {
      if (scene.children.length !== sceneChildCount || scene.matrixWorldNeedsUpdate) {
        scene.updateMatrixWorld();
        sceneChildCount = scene.children.length;
        dynamicRoots = [];
        for (let i = 0; i < sceneChildCount; i++) {
          const o = scene.children[i];
          if (o.matrixAutoUpdate !== false || o.matrixWorldAutoUpdate !== false || o.children.length > 0)
            dynamicRoots.push(o);
        }
        return;
      }
      for (let i = 0; i < dynamicRoots.length; i++) dynamicRoots[i].updateMatrixWorld();
    }
    const reduce = createShadingPolicy();
    const singleSample = !pairedEye && !msaaEye;
    let adaptive = !new URLSearchParams(location.search).has('fullShading');
    function begin(width, height, jump, camera, pixelArt) {
      for (const driver of drivers) if (driver.visible) driver.onBeforeRender();
      frame++;
      queue.length = state.windy.length = 0;
      updateSceneMatrices();
      // The other eleven lists write only the hidden sun layer. Uploaded
      // bytes say nothing about when the completed map becomes visible.
      if (jump || (incremental ? sunPublished : sunBytes)) temporal?.invalidate();
      const resized = !views.eye || canvas.width !== width || canvas.height !== height;
      if (resized) {
        temporal?.invalidate();
        canvas.width = width;
        canvas.height = height;
        views.eye?.destroy();
        views.eye = createView(state, 'eye', width, height);
      }
      const eligible = adaptive && singleSample && !resized && state.mode === 'prepass';
      views.eye.setReduced(reduce(camera, lens, pixelArt, width, height, eligible));
    }
    function collect(id, camera, viewport, pass, plane, moving) {
      if (id === 'eye') eye = camera;
      let view = views[id];
      if (!view) {
        view = views[id] = createView(state, id, ...sizes[id]);
        if (id !== 'eye') state.revision++;
      }
      if (reuse && (id === 'west' || id === 'east' || id === 'wet') && state.mode === 'prepass' &&
          temporal.stage(view, camera, viewport, frame, common.time.value, plane, moving)) return true;
      view.collect(camera, viewport, pass, frame);
      queue.push(view);
    }
    let sunPublished = false,
      sunLists = 0, saved = 0, recorded = 0,
      sunMs = 0,
      sunBytes = 0,
      sunMips = 0;
    function bake(list, camera, tile, first, last, time, sections) {
      const now = window.realTime ?? performance.now.bind(performance);
      const t = now();
      const counts = sun.bake(list, camera, tile, first, last, time, sections, incremental);
      saved += counts.draws?.saved ?? 0;
      recorded += counts.draws?.recorded ?? 0;
      sunLists++;
      if (last) sunPublished = true;
      sunBytes += counts.uploaded;
      sunMips += counts.mipPasses;
      sunMs += now() - t;
    }
    async function bakeStartup(...args) {
      const counts = await sun.bakeStartup(...args);
      sunBytes += counts.uploaded;
      sunMips += counts.mipPasses;
    }
    function lighting(common) {
      lamps.update(common);
      if (!state.ao) {
        textures.pin(common.reliefMap.value);
        textures.pin(common.grain.value);
        textures.pin(common.aoTex.value);
        textures.pin(common.detailAO.value);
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
    function capture(common, gain, sections, immediate = true) {
      const now = window.realTime ?? performance.now.bind(performance);
      const t = now();
      lighting(common);
      captureStats = state.cube.capture(common, gain, sections, frame, immediate);
      captureStats.cpuMs = now() - t;
      if (captureStats.done !== false) temporal?.invalidate();
      return captureStats.done !== false;
    }
    async function captureStartup(common, gain, sections, checkpoint) {
      lighting(common);
      await checkpoint('Street lighting', true);
      captureStats = await state.cube.captureStartup(common, gain, sections, frame, checkpoint);
      temporal?.invalidate();
    }
    function garden(common, gain) {
      lighting(common);
      state.gazingBall.capture(common, gain, frame);
    }
    // Finish uploads before acquiring the first canvas texture. It cannot
    // be held across a yield to the browser.
    async function finishStartup(common, gain, options, pixelArt, checkpoint) {
      sunMips += await textures.flushStartup(checkpoint, true);
      await checkpoint('Drawing the first view', true);
      finish(common, gain, options, pixelArt);
    }
    function finish(common, gain, options, pixelArt) {
      stats = {
        frame,
        mode: state.mode,
        shading: { width: views.eye.image.width, height: views.eye.image.height, reduced: views.eye.image.width !== canvas.width },
        sunMs,
        sunlight: { incremental, lists: sunLists, published: sunPublished, saved, recorded },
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
      world.additions.length = 0;
      if (!captureStats) lighting(common);
      if (frame >= 180 && frame % 60 === 0) textures.evict(frame);
      stats.mipPasses = sunMips + textures.flush();
      sunPublished = false;
      saved = recorded = sunLists = sunMs = sunBytes = sunMips = 0;
      const encoder = device.createCommandEncoder({ label: 'Hudson Street' });
      if (!captureStats) sun.encodeActors(encoder);
      stats.streetscape = captureStats;
      captureStats = undefined;
      stats.windVertices = 0;
      exposure.adapt(encoder, options);
      temporal?.encode(encoder, stats);
      encodeViews(queue, encoder, common, gain, stats, state.mode);
      exposure.encode(encoder, views.eye.color);
      post.encode(encoder, views.eye, context, eye, common, pixelArt, frame);
      device.queue.submit([encoder.finish()]);
      const garbage = textures.drainRetired();
      if (garbage.length) {
        device.queue.onSubmittedWorkDone?.().then(() => {
          for (const g of garbage) g.destroy();
        });
      }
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
      for (const resource of [world, sharedVisible, billboards, points, sky, exposure, textures, sun, lamps, state.maps, post, blank])
        resource.destroy();
      graphics.destroy();
    }
    return {
      device,
      canvas,
      pairedEye,
      msaaEye,
      indirectSort: !new URLSearchParams(location.search).has('physical'),
      bake,
      bakeStartup,
      actors: sun.actors,
      begin,
      capture,
      captureStartup,
      garden,
      collect,
      finish,
      finishStartup,
      inspect,
      setMode,
      toggleVisibility() {
        state.originalVisibility = !state.originalVisibility;
        return !state.originalVisibility;
      },
      toggleIncrementalLighting() {
        temporal?.invalidate();
        return (incremental = !incremental);
      },
      toggleShading: singleSample && (() => (adaptive = !adaptive)),
      toggleSceneryDetail: adaptiveScenery && (() => {
        temporal?.invalidate();
        state.fullScenery = !state.fullScenery;
        return !state.fullScenery;
      }),
      toggleFigureDetail: adaptiveFigures && (() => {
        temporal?.invalidate();
        state.fullFigures = !state.fullFigures;
        return !state.fullFigures;
      }),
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
