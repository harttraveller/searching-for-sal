import { createAperture } from './aperture.js';
import { pairLayout, pairedResolve } from './paired.js';
import { deferFinish, fullCoverage, opaqueAfterOpenings } from './finishes.js';
import { belowFlags } from './below.js';
import { actorPaint } from './actors.js';
import { BackSide, DoubleSide, Frustum, Matrix4, Sphere, Vector3 } from 'three';
import { createHiZ } from './hiz.js';
import { DRAW_WORDS, VISIBILITY_RANGE } from './scene.js';
import { afterOpening } from './visibility.js';
import { hiddenPrint } from '../print-visibility.js';
import { distantEnough } from '../geometry-detail.js';

// photography.js and mirrors.js resolve to 8-bit UNORM before the next
// pass reads the image. Match their clipping, blending and quantization.
export const format = 'rgba8unorm';
export const depthFormat = 'depth32float';

// Pre-sized draw ranges keep an unchanged address in the command buffer
// when a room disappears, a newspaper changes texture or a leaf switches LOD.
export function createView(state, id, width, height) {
  const { device, world, pipelines: programs, textures, wind, exposure, sampler, sun, sky, firstInstance } = state;
  const buffer = (label, size, usage) => device.createBuffer({ label: id + ' ' + label, size, usage });
  const eye = id === 'eye', street = id === 'streetscape';
  const probe = street || id === 'garden' || id === 'mural';
  const detailView = eye || id === 'west' || id === 'east' || id === 'wet';
  const detailCenter = new Vector3(), instanceWorld = new Matrix4(), instanceSphere = new Sphere();
  const pipelines = eye ? programs.eye : programs;
  const pair = eye && state.pairedEye ? pairLayout(width, height) : null;
  const sampleCount = eye && state.msaaEye && !pair ? 4 : 1;
  const target = (format, mipLevelCount, samples, size) =>
    device.createTexture({
      label: id,
      size,
      format,
      mipLevelCount,
      sampleCount: samples,
      usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING |
        (samples === 1 ? GPUTextureUsage.COPY_SRC : 0),
    });
  // Include both sides of the coarsest trilinear lookup. Glass uses
  // LOD <= 0.87, silver <= 1.33 (glass.js) and wet paving <= 2.76
  // (road.js). Keep all probe levels for the roughness lookup.
  const levels = { west: 2, east: 2, silver: 3, wet: 3 };
  const mipCount = probe ? 1 + Math.floor(Math.log2(Math.max(width, height))) : (levels[id] ?? 4);
  const data = new Uint32Array(world.limit * DRAW_WORDS);
  const floats = new Float32Array(data.buffer);
  const meta = buffer('draws', data.byteLength, GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST);
  const activeIds = buffer('active', world.limit * 4, GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST);
  const dispatchList = new Uint32Array(world.limit);
  // Per phase, put small draws first so a single workgroup can handle
  // 64 independent commands. Only the dispatch order changes. Render
  // bundles keep their original indirect offsets and blend ordering.
  const queues = [[], [], [], []];
  const groups = [0, 0];
  const dirtyList = [];
  let dispatchCount = 0,
    dirtyMin = world.limit,
    dirtyMax = 0,
    lastMetaBytes = 0;
  function markDirty(rec) {
    const index = rec.index;
    if (rec.dirtyFrame !== frame) {
      rec.dirtyFrame = frame;
      dirtyList.push(index);
    }
    if (index < dirtyMin) dirtyMin = index;
    if (index + 1 > dirtyMax) dirtyMax = index + 1;
  }
  const uniforms = [0, 1].map(() => buffer('camera', 384, GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST));
  const commands = buffer(
    'commands',
    world.limit * 20,
    GPUBufferUsage.STORAGE | GPUBufferUsage.INDIRECT | GPUBufferUsage.COPY_SRC,
  );
  const sharedBuf = eye || probe ? state.sharedVisible : null;
  const ownsVisible = !sharedBuf;
  const visible = ownsVisible
    ? buffer('visible', world.slots * 8, GPUBufferUsage.STORAGE | GPUBufferUsage.VERTEX)
    : sharedBuf;
  const cameraData = new Float32Array(96),
    controls = new Uint32Array(cameraData.buffer, 320, 4);
  // Capture in hourTick(), before draw() applies the next room's
  // exposure and white point. The probe also reads the last metered GPU
  // gain. Pair it with the same frame's base gain, even across a resize.
  const response = cameraData.subarray(32, 36);
  const previousEye = (state.previousEye ??= new Float32Array([1, 1, 1, 1]));
  const vp = new Matrix4(),
    proj = new Matrix4(),
    volume = new Frustum();
  const rect = [0, 0, width, height];
  const aperture = id === 'west' || id === 'east'
    ? createAperture(device, id, width, height, state.windowPanes) : null;
  let masked = false;
  const batches = [[], []],
    records = [];
  let active = [],
    prevActive = [];
  const transparent = [];
  const glass = { members: [], bundle: null };
  const cutaways = { members: [] };
  // The sun also makes geometry resident in rooms this camera never
  // sees. Keep a dense, stable command index for this view alone. The
  // physical instance slots stay shared across all views and sun bakes.
  let recordCount = 0;
  const projected = new Vector3(),
    glView = new Matrix4();
  let revision = -1,
    shading,
    hasSky,
    frame;
  // Only the eye can change its sample grid. Keep the display dimensions
  // for geometry selection and window apertures. Each grid owns its depth
  // pyramid but shares all draw records, commands and bundles.
  function surfaces(w) {
    const size = [w, height];
    const image = target(format, eye ? 1 : mipCount, 1, size);
    const eyeColor = eye && (sampleCount > 1 || pair) ? target(format, 1, sampleCount, pair?.size ?? size) : null;
    const z = target(depthFormat, 1, sampleCount, pair?.size ?? size);
    const color = image.createView();
    const attachment = eyeColor ? eyeColor.createView() : image.createView({ mipLevelCount: 1 });
    const finishColor = pair
      ? pairedResolve(device, format, attachment, color)
      : eye ? null : textures.mipChain(image);
    const pyramid = createHiZ(device, w, height, pair ? 2 : sampleCount);
    const culling = uniforms.map((u) => bind(pipelines.cull.getBindGroupLayout(0), [
      u, world.instances, meta, commands, visible, pyramid.view, world.order, activeIds,
    ]));
    return {
      image, color, attachment, depth: z.createView(), pyramid, culling, finishColor,
      destroy(keepImage) {
        if (!keepImage) image.destroy();
        eyeColor?.destroy();
        z.destroy();
        pyramid.destroy();
      },
    };
  }
  const full = surfaces(width);
  let surface = full, reduced;
  function setReduced(active) {
    // Round up so small or odd-sized displays never lose more than one column in six.
    surface = active ? (reduced ??= surfaces(Math.ceil(width * 5 / 6))) : full;
    rect[2] = surface.image.width;
  }
  function bind(layout, values, extra = []) {
    return device.createBindGroup({
      layout,
      entries: values.map((v, binding) => ({ binding, resource: v instanceof GPUBuffer ? { buffer: v } : v })).concat(extra),
    });
  }

  // Group adjacent objects by room and blend state. Visibility determines
  // which groups run. Compute writes zero instances for absent members.
  const tails = new Map();
  function include(row) {
    const mesh = row.mesh;
    const material = mesh.material;
    const blend = material.transparent ? (material.blending === 2 ? 'add' : 'alpha') : 'opaque';
    const [kind, , mode, room] = mesh.name.split(':');
    const large =
      mode === 'slab' ||
      mode === 'ground' ||
      mode === 'tar' ||
      (kind === 'box' && mesh.boundingSphere?.radius > 2);
    const phase = blend !== 'opaque' ? 2 : mesh.renderOrder >= 5 ? 3 : large && material.depthWrite ? 0 : 1;
    if (recordCount >= world.limit) throw Error('WebGPU view capacity exceeded');
    const index = recordCount++;
    if (phase >= 2) {
      return (records[row.id] = { batch: { phase, pipeline: pipelines[blend] }, row, index });
    }
    const key = phase + '-' + blend + '-' + room;
    let batch = tails.get(key);
    // Range splits must not move later meshes into a different bundle.
    // Interleaved rooms can have coplanar surfaces whose draw order matters.
    if (!batch || batch.members.length - batch.extraRanges >= 32) {
      batch = { members: [], extraRanges: 0, phase, pipeline: pipelines[blend] };
      batches[phase].push(batch);
      tails.set(key, batch);
    }
    const rec = { batch, row, index };
    batch.members.push(rec);
    batch.mask = batch.bundle = null;
    records[row.id] = rec;
    return rec;
  }

  // All planar cameras see the same reflectedDetail() snapshot. Reuse
  // its traversal, world bounds and packed records until eyeDetail()
  // changes counts and shapes. Eye and cube always use their own scene.
  const shared = eye || probe ? null : (state.mirrorList ??= { items: [], length: 0 });
  // A few parked cars share each panel draw. The closest visible instance
  // can require full detail even when the batch centre is far away.
  function distantBatch(mesh, camera, focal, previous, error) {
    const { geometry, count, userData } = mesh;
    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    for (let i = 0; i < count; i++) {
      mesh.getMatrixAt(userData.slotOrder?.[i] ?? i, instanceWorld);
      instanceWorld.premultiply(mesh.matrixWorld);
      const scale = instanceWorld.getMaxScaleOnAxis();
      instanceSphere.copy(geometry.boundingSphere);
      instanceSphere.center.applyMatrix4(instanceWorld);
      instanceSphere.radius *= scale;
      if (!volume.intersectsSphere(instanceSphere)) continue;
      detailCenter.copy(instanceSphere.center).applyMatrix4(camera.matrixWorldInverse);
      if (!distantEnough(detailCenter, instanceSphere.radius, scale, focal, previous, error)) return false;
    }
    return true;
  }

  // Keep stable, adjacent indirect commands. A dormant suffix is
  // zeroed by the same inactive-record pass as a hidden mesh.
  function splitRange(rec, k, length, distant) {
    const { batch, row } = rec;
    const start = data[k + 12] + length;
    let tail = rec.next;
    if (!tail) {
      if (recordCount >= world.limit) throw Error('WebGPU view capacity exceeded');
      tail = rec.next = { row, batch, index: recordCount++ };
      batch.members.splice(batch.members.indexOf(rec) + 1, 0, tail);
      if (!distant) batch.extraRanges++;
      batch.mask = batch.bundle = null;
    }
    if (tail.paint !== rec.paint || tail.program !== rec.program || (!firstInstance && tail.start !== start))
      batch.mask = batch.bundle = null;
    tail.paint = rec.paint;
    tail.program = rec.program;
    tail.start = start;
    tail.draw = rec.draw;
    tail.seen = frame;
    const f = tail.index * DRAW_WORDS;
    data.copyWithin(f, k, k + DRAW_WORDS);
    data[f] -= length;
    data[k] = length;
    if (distant) {
      data[f + 1] = rec.draw.shape.distantCount;
      data[f + 2] = rec.draw.shape.distantBase;
    }
    data[f + 12] = start;
    markDirty(rec);
    markDirty(tail);
    active.push(tail);
    return tail;
  }
  function gather(mesh) {
    if (!mesh.material?.visible || mesh.count === 0) return;
    const i = shared.length++;
    const entry = (shared.items[i] ??= { sphere: new Sphere() });
    entry.mesh = mesh;
    entry.bounded = false;
    entry.prepared = null;
  }

  // Partition scene.children once into unsectioned objects + per-section direct meshes
  // (plus Layer-1 subsets for outdoor reflections) so traversal skips hidden rooms
  // and Layer-0-only interior meshes without reparenting.
  function traverseSceneVisible(fn, layer1Only = false) {
    const scene = state.scene;
    const sections = scene.userData?.sections;
    if (!sections) {
      scene.traverseVisible(fn);
      return;
    }
    let cache = scene.userData._visCache;
    if (!cache || cache.childCount !== scene.children.length) {
      const inSection = new Set();
      const entries = [],
        entriesL1 = [];
      for (let s = 0; s < sections.length; s++) {
        const sec = sections[s],
          direct = [],
          directL1 = [];
        for (let j = 0; j < sec.meshes.length; j++) {
          const m = sec.meshes[j];
          if (m.parent === scene) {
            inSection.add(m);
            direct.push(m);
            if ((m.layers.mask & 2) !== 0 || m.children.length > 0) directL1.push(m);
          }
        }
        if (direct.length) entries.push({ sec, direct });
        if (directL1.length) entriesL1.push({ sec, direct: directL1 });
      }
      const unsectioned = [],
        unsectionedL1 = [];
      for (let i = 0; i < scene.children.length; i++) {
        const o = scene.children[i];
        if (!inSection.has(o)) {
          unsectioned.push(o);
          if ((o.layers.mask & 2) !== 0 || o.children.length > 0) unsectionedL1.push(o);
        }
      }
      cache = scene.userData._visCache = {
        childCount: scene.children.length,
        unsectioned,
        entries,
        unsectionedL1,
        entriesL1,
      };
    }
    const unsectioned = layer1Only ? cache.unsectionedL1 : cache.unsectioned;
    const entries = layer1Only ? cache.entriesL1 : cache.entries;
    for (let i = 0; i < unsectioned.length; i++) {
      const o = unsectioned[i];
      if (!o.visible) continue;
      if (o.children.length) o.traverseVisible(fn);
      else fn(o);
    }
    for (let s = 0; s < entries.length; s++) {
      const { sec, direct } = entries[s];
      // The street probe restores exterior meshes behind the player for
      // its six directions. Section visibility belongs to the player's view.
      if (!street && !sec.shown) continue;
      for (let j = 0; j < direct.length; j++) {
        const m = direct[j];
        if (!m.visible) continue;
        if (m.children.length) m.traverseVisible(fn);
        else fn(m);
      }
    }
  }

  function collect(camera, viewport, pass, n) {
    frame = n;
    hasSky = false;
    const swap = prevActive;
    prevActive = active;
    active = swap;
    active.length = transparent.length = cutaways.members.length = dirtyList.length = 0;
    dirtyMin = world.limit;
    dirtyMax = 0;
    lastMetaBytes = 0;
    vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    glView.copy(vp);
    if (eye) state.eyeClip = glView;
    volume.setFromProjectionMatrix(vp);
    proj.copy(camera.projectionMatrix);
    // Avoid subtracting nearly equal values for the eye's very distant
    // far plane. Mirrors use the full oblique row with depth in [-w,w].
    const p = proj.elements;
    if (eye) {
      p[10] = camera.near / (camera.far - camera.near);
      p[14] = (camera.near * camera.far) / (camera.far - camera.near);
    } else {
      for (let j = 2; j < 16; j += 4) p[j] = (p[j + 1] - p[j]) * 0.5;
    }
    vp.multiplyMatrices(proj, camera.matrixWorldInverse).toArray(cameraData);
    if (viewport) {
      rect[0] = viewport.x;
      rect[1] = height - viewport.y - viewport.w;
      rect[2] = viewport.z;
      rect[3] = viewport.w;
    }
    cameraData.set([rect[0] / width, rect[1] / height, rect[2] / surface.image.width, rect[3] / height], 16);
    camera.position.toArray(cameraData, 20);
    cameraData[23] = pass;
    // A small planar target can cover the whole display. Undo the viewport
    // crop and bound the error in the larger of target and displayed pixels.
    const screen = state.views.eye;
    const displayWidth = eye ? width : rect[2];
    const focal = 0.5 * Math.max(
      Math.abs(p[0]) * displayWidth * Math.max(1, (screen?.width ?? width) / width),
      Math.abs(p[5]) * rect[3] * Math.max(1, (screen?.height ?? height) / height),
    );
    state.billboards.begin(id);
    state.points.begin(id, displayWidth, rect[3]);
    const layer1Only = camera.layers.mask === 2;
    if (shared) {
      if (shared.frame !== frame || (shared.layer1Only && !layer1Only)) {
        shared.length = 0;
        shared.layer1Only = layer1Only;
        traverseSceneVisible(gather, layer1Only);
        shared.frame = frame;
      }
      for (let i = 0; i < shared.length; i++) {
        const entry = shared.items[i];
        visit(entry.mesh, entry);
      }
    } else traverseSceneVisible(visit, layer1Only);

    // Clear stale commands before any bundle (including depth) can use
    // them. Leave them at the front of the first phase's small draws.
    dispatchCount = 0;
    for (let i = 0; i < prevActive.length; i++) {
      const rec = prevActive[i];
      if (rec.seen === frame) continue;
      const k = rec.index * DRAW_WORDS;
      data.fill(0, k, k + DRAW_WORDS);
      rec.cached = false;
      markDirty(rec);
      dispatchList[dispatchCount++] = rec.index;
    }
    dispatchCount += active.length;

    function visit(mesh, entry) {
      if (!mesh.layers.test(camera.layers) || !mesh.material?.visible || mesh.count === 0) return;
      let kind = mesh.userData._gpuKind;
      if (kind === undefined) {
        if (mesh.isPoints || mesh.geometry?.attributes?.origin) kind = 1;
        else if (!mesh.isMesh) kind = -1;
        else if (mesh.geometry?.attributes?.source && mesh.geometry.attributes.extent) kind = 2;
        else if (mesh.material.uniforms?.skyMix && mesh.material.uniforms.noiseTex) kind = 3;
        else kind = 0;
        if (mesh.geometry) mesh.userData._gpuKind = kind;
      }
      if (kind !== 0) {
        if (kind === 1) state.points.prepare(id, camera, mesh, frame);
        else if (kind === 2) state.billboards.prepare(id, camera, mesh, frame);
        else if (kind === 3) {
          sky.prepare(id, camera, mesh.material, frame);
          hasSky = true;
        }
        return;
      }
      if (mesh.material.colorWrite === false && !mesh.userData.cutaway?.(camera)) return;
      // Broad phase only. Individual instance visibility, depth and the
      // final command counts belong to the compute stage.
      if (mesh.frustumCulled) {
        if (!entry) {
          let idWorld = mesh.userData._idWorld;
          if (idWorld === undefined && !mesh.matrixWorldAutoUpdate && mesh.boundingSphere) {
            const e = mesh.matrixWorld.elements;
            idWorld = mesh.userData._idWorld =
              e[0] === 1 && e[5] === 1 && e[10] === 1 && e[12] === 0 && e[13] === 0 && e[14] === 0;
          }
          if (idWorld && mesh.boundingSphere) {
            if (!volume.intersectsSphere(mesh.boundingSphere)) return;
          } else if (!volume.intersectsObject(mesh)) return;
        } else {
          if (!entry.bounded) {
            const source = mesh.boundingSphere !== undefined ? mesh : mesh.geometry;
            if (!source.boundingSphere) source.computeBoundingSphere();
            entry.sphere.copy(source.boundingSphere).applyMatrix4(mesh.matrixWorld);
            entry.bounded = true;
          }
          if (!volume.intersectsSphere(entry.sphere)) return;
        }
      }
      if (eye && mesh.userData.printBounds && hiddenPrint(mesh, camera, volume)) return;
      if (pass === 1 && (mesh.material.defines?.GROUND || mesh.material.defines?.TAR)) return;
      const prepared = entry?.prepared;
      const { row, draw } = prepared ?? world.enter(mesh, frame);
      const { shape } = draw;
      const range = mesh.geometry.drawRange;
      const n = Math.min(range.count, shape.nIndices - range.start);
      if (n < 3) return;
      const rec = records[row.id] ?? include(row);
      const { batch } = rec;
      batch.frame = frame;
      rec.seen = frame;
      const k = rec.index * DRAW_WORDS;
      let program, paint, count;
      if (prepared && prepared.batch.phase === batch.phase && prepared !== rec) {
        // Mesh order, frustum, transparent depth and bundle ownership
        // remain local to the camera. Only the draw payload is shared.
        data.set(prepared.words, k);
        rec.cached = false;
        markDirty(rec);
        paint = prepared.paint;
        program = prepared.program;
        count = data[k];
      } else {
        const u = mesh.material.uniforms;
        const ink = u?.ink?.value;
        const mode = row.mode;
        const first = shape.indexBase + range.start;
        count = mesh.isInstancedMesh ? mesh.count : 1;
        if (!Number.isSafeInteger(count) || count < 0 || count > row.capacity)
          throw Error('Instance count exceeds allocated slots');
        const map = mode === 8 ? actorPaint(mesh, floats, k + 16) : (u?.diffuseTex?.value ?? mesh.material.map);
        paint = textures.get(map, frame);
        const mapOpaque = !!map?.userData?.opaque;
        const cutaway = !!mesh.userData.cutaway;
        const inkOpaque = ink ? ink[0].w >= 0.5 && ink[1].w >= 0.5 : false;
        // Only the eye has a specialized pane pipeline. The base map must
        // prove coverage. Ink, tiling or a finish can change the normal or
        // discard a pixel, even on a previously eligible material.
        const plainPane = eye && mode === 2 && batch.pipeline === pipelines.alpha &&
          map?.userData?.opaque === true && !ink && (u?.tiling?.value ?? 0) === 0 &&
          row.finish === 0 && !belowFlags(mesh.material);
        const cacheable = mode !== 8 && mode !== 57 && mode !== 58;
        if (
          cacheable &&
          rec.cached &&
          rec.draw === draw &&
          rec.bounds === shape.bounds &&
          rec.n === n &&
          rec.first === first &&
          rec.map === map &&
          rec.mapOpaque === mapOpaque &&
          rec.plainPane === plainPane &&
          rec.cutaway === cutaway &&
          rec.inkOpaque === inkOpaque &&
          rec.meshMat === mesh.material &&
          rec.finish === row.finish &&
          rec.mode === mode
        ) {
          if (data[k] !== count) {
            data[k] = count;
            markDirty(rec);
          }
          if (mode === 60 || mode === 61) {
            const v = u?.dusk?.value ?? u?.fade?.value ?? 1;
            if (floats[k + 16] !== v) {
              floats[k + 16] = v;
              markDirty(rec);
            }
          } else if (ink) {
            const a = ink[0],
              b = ink[1];
            if (
              floats[k + 16] !== a.x ||
              floats[k + 17] !== a.y ||
              floats[k + 18] !== a.z ||
              floats[k + 19] !== a.w ||
              floats[k + 20] !== b.x ||
              floats[k + 21] !== b.y ||
              floats[k + 22] !== b.z ||
              floats[k + 23] !== b.w
            ) {
              a.toArray(floats, k + 16);
              b.toArray(floats, k + 20);
              markDirty(rec);
            }
          }
          program = rec.cachedProgram;
        } else {
          data[k] = count;
          data[k + 1] = n;
          data[k + 2] = first;
          data[k + 3] = draw.vertexBase;
          floats.set(shape.bounds, k + 4);
          data[k + 7] = row.instanceBase;
          data[k + 12] = 0;
          data[k + 13] = mode;
          floats[k + 14] = u?.tiling?.value ?? 0;
          data[k + 15] =
            (ink ? 1 : 0) |
            (batch.phase === 0 ? 2 : 0) |
            (batch.phase === 3 ? afterOpening : 0) |
            belowFlags(mesh.material) |
            row.finish |
            ((u?.editionRows?.value ?? 10) << 8);
          if (batch.phase === 0 && opaqueAfterOpenings(mode, data[k + 15], map)) data[k + 15] |= deferFinish;
          program = plainPane ? pipelines.frontage : batch.pipeline;
          if (batch.phase !== 2) {
            if (cutaway) program = pipelines.cutaway;
            else if (mode === 8 || (mode >= 57 && mode <= 61) || (data[k + 15] & 4)) program = pipelines.figures;
            else if (mode === 5 || (mode >= 52 && mode <= 56)) program = pipelines.city;
            else if (mode === 1) program = pipelines.road;
            else if (fullCoverage(mode, data[k + 15], map, ink)) program = pipelines.covered;
          }
          if (mode === 60 || mode === 61) {
            floats[k + 16] = u?.dusk?.value ?? u?.fade?.value ?? 1;
          } else if (mode === 58) {
            floats.set(mesh.material.userData.compartment, k + 16);
            floats[k + 18] = mesh.material.defines.FLEECE ? 1 : 0;
          } else if (mode === 57) {
            // Basic paint uses these two vectors for colour, alpha test and
            // face orientation. With per-instance colour, Three multiplies
            // by the material colour. Otherwise that is already the tint.
            const material = mesh.material;
            if (mesh.instanceColor) material.color.toArray(floats, k + 16);
            else floats.fill(1, k + 16, k + 19);
            floats[k + 19] = material.alphaTest;
            const back = (material.side === BackSide) !== (mesh.matrixWorld.determinant() < 0);
            floats[k + 20] = material.side === DoubleSide ? 0 : back ? -1 : 1;
          } else if (ink) {
            ink[0].toArray(floats, k + 16);
            ink[1].toArray(floats, k + 20);
          }
          rec.bounds = shape.bounds;
          rec.cached = cacheable;
          rec.n = n;
          rec.first = first;
          rec.map = map;
          rec.mapOpaque = mapOpaque;
          rec.plainPane = plainPane;
          rec.cutaway = cutaway;
          rec.inkOpaque = inkOpaque;
          rec.meshMat = mesh.material;
          rec.finish = row.finish;
          rec.mode = mode;
          rec.cachedProgram = program;
          markDirty(rec);
        }
        if (entry) {
          rec.words ??= data.subarray(k, k + DRAW_WORDS);
          entry.prepared = rec;
        }
      }
      // Planar cameras share appearance records, but have different projected
      // errors. Restore the full range even for a mirror copying a distant draw.
      if (shape.distantCount && (row.mode === 8 || mesh.geometry.userData.sceneryError)) {
        const whole = detailView && range.start === 0 && n === shape.nIndices;
        if (row.mode === 8) {
          if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
          const sphere = mesh.geometry.boundingSphere;
          detailCenter.copy(sphere.center).applyMatrix4(mesh.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
          const scale = mesh.matrixWorld.getMaxScaleOnAxis();
          rec.distant = whole && !state.fullFigures &&
            distantEnough(detailCenter, sphere.radius * scale, scale, focal, rec.distant);
        } else {
          const error = mesh.geometry.userData.sceneryError;
          rec.distant = whole && !state.fullScenery && batch.phase < 2 && mesh.isInstancedMesh && error &&
            distantBatch(mesh, camera, focal, rec.distant, error);
        }
        const indices = rec.distant ? shape.distantCount : n;
        const first = rec.distant ? shape.distantBase : shape.indexBase + range.start;
        // Static records can otherwise stay cached through a level switch.
        if (data[k + 1] !== indices || data[k + 2] !== first) {
          data[k + 1] = indices;
          data[k + 2] = first;
          markDirty(rec);
        }
      }
      if (batch.phase === 1 && program === pipelines.covered) batch.solidFrame = frame;
      if (rec.paint !== paint || rec.program !== program) {
        rec.program = program;
        rec.paint = paint;
        if (batch.phase === 2) glass.bundle = null;
        else batch.mask = batch.bundle = null;
      }
      if (batch.phase === 3) cutaways.members.push(rec);
      if (batch.phase === 2) {
        // Glass can reverse order as the player turns. Preserve the
        // camera's current back-to-front ordering outside opaque bundles.
        const holder = mesh.boundingSphere !== undefined ? mesh : mesh.geometry;
        if (!holder.boundingSphere) holder.computeBoundingSphere();
        rec.z = projected.copy(holder.boundingSphere.center).applyMatrix4(mesh.matrixWorld).applyMatrix4(glView).z;
        let group = mesh.parent;
        while (group && !group.isGroup) group = group.parent;
        rec.group = group?.renderOrder ?? 0;
        transparent.push(rec);
      }
      rec.draw = draw;
      active.push(rec);
      // Leave magnified views on their original detail policy. Even the
      // lowest zoom setting narrows the 66-degree eye to under 25 degrees.
      if (shape.distantCount && eye && camera.fov >= 45 && !state.fullScenery && batch.phase < 2 && !draw.animated) {
        const split = mesh.userData.fineCount;
        if (split > 0 && split < count && range.start === 0 && n === shape.nIndices)
          splitRange(rec, k, split, true);
      } else if (eye && !state.originalVisibility && state.mode === 'prepass' &&
                 batch.phase < 2 && count > VISIBILITY_RANGE && !shape.distantCount) {
        // The eye owns its metadata. Planar views share a source record
        // and must not see a truncated range from another camera.
        let part = rec;
        while (data[part.index * DRAW_WORDS] > VISIBILITY_RANGE)
          part = splitRange(part, part.index * DRAW_WORDS, VISIBILITY_RANGE, false);
      }
      if (!draw.animated || !wind) return;
      if (draw.windFrame !== frame) {
        draw.windFrame = frame;
        draw.windCount = count;
        state.windy.push(draw);
      } else draw.windCount = Math.max(draw.windCount, count);
    }
  }

  function schedule(stats, packed, clears) {
    const phases = hiz ? 2 : 1;
    const totals = stats.visibility ??= { wholeListGroups: 0, groups: 0, small: 0, deferred: 0 };
    totals.wholeListGroups += dispatchCount * phases;
    let start = 0;
    for (let i = 0; i < phases; i++) {
      const prefix = i === 0 ? clears : 0;
      const small = packed ? prefix + queues[2 * i].length : 0;
      const large = packed ? queues[2 * i + 1].length : dispatchCount;
      if (packed) {
        dispatchList.set(queues[2 * i], start + prefix);
        dispatchList.set(queues[2 * i + 1], start + small);
      }
      groups[i] = large + Math.ceil(small / 64);
      totals.groups += groups[i];
      totals.small += small;
      // The low bits keep the culling mode and phase. The upper bits
      // hold the small command count and the phase's first list index.
      controls[0] = small * 4 + (hiz ? 2 : state.mode === 'frustum' ? 1 : 0);
      controls[1] = start * 2 + i;
      device.queue.writeBuffer(uniforms[i], 0, cameraData);
      if (packed) start += small + large;
    }
  }
  function dispatch(encoder, phase) {
    if (!groups[phase]) return;
    const c = encoder.beginComputePass({ label: id + ' visibility' });
    c.setPipeline(pipelines.cull);
    c.setBindGroup(0, surface.culling[phase]);
    c.dispatchWorkgroups(groups[phase]);
    c.end();
  }

  function record(pass, batch, mask = false) {
    if (mask) batch.maskDraws = 0;
    pass.setBindGroup(0, shading);
    pass.setVertexBuffer(0, world.vertices);
    if (firstInstance) pass.setVertexBuffer(1, visible);
    pass.setIndexBuffer(world.indices, world.indexFormat ?? 'uint32');
    let last, pipeline;
    for (const rec of batch.members) {
      const { row, index, program } = rec;
      if (rec.paint?.lifetime?.retired) {
        // Direct draws can also replace an inactive member's binding while
        // its cached bundles are dormant.
        batch.mask = batch.bundle = null;
        rec.paint = textures.get(null, frame);
      }
      const paint = rec.paint;
      let next = program;
      if (mask) {
        if (batch.phase === 1 && program !== pipelines.covered) continue;
        batch.maskDraws++;
        next = batch.phase === 1 ? pipelines.prime :
          program === pipelines.covered ? pipelines.solidDepth : pipelines.blocker;
      }
      if (next !== pipeline) {
        pipeline = next;
        pass.setPipeline(pipeline);
      }
      if (paint !== last) {
        pass.setBindGroup(1, paint);
        last = paint;
      }
      if (!firstInstance) pass.setVertexBuffer(1, visible, 8 * (row.instanceBase + (rec.start ?? 0)));
      pass.drawIndexedIndirect(commands, 20 * index);
    }
  }

  function recorded(batch, stats, mask = false) {
    if (batch.revision !== revision) batch.mask = batch.bundle = null;
    // View bindings are unchanged by texture eviction. Check dormant
    // members on the next use, once per eviction, even for zero draws.
    if (batch.paintRevision !== state.paintRevision) {
      if ((batch.mask || batch.bundle) && batch.members.some((r) => r.paint?.lifetime?.retired)) {
        batch.mask = batch.bundle = null;
      }
      batch.paintRevision = state.paintRevision;
    }
    let bundle = mask ? batch.mask : batch.bundle;
    if (!bundle) {
      const b = device.createRenderBundleEncoder({
        sampleCount,
        colorFormats: mask && batch.phase === 0 ? [] : [format],
        depthStencilFormat: depthFormat,
      });
      record(b, batch, mask);
      bundle = b.finish();
      if (mask) batch.mask = bundle;
      else batch.bundle = bundle;
      batch.revision = revision;
      stats.recorded++;
    }
    return bundle;
  }

  function render(encoder, start, end, stats, prepass) {
    const loadOp = start === 0 ? 'clear' : 'load';
    const mask = prepass && end === 1;
    // Keep the early color samples live across Hi-Z. Resolve only the
    // final pass, including sky, alpha, steam, glints and point sprites.
    const resolve = eye && sampleCount > 1 && end === 3;
    const pass = encoder.beginRenderPass({
      label: id + (mask ? ' depth' : ' color'),
      colorAttachments: mask ? [] : [{
        view: surface.attachment, resolveTarget: resolve ? surface.color : undefined,
        loadOp: prepass ? 'clear' : loadOp, storeOp: resolve ? 'discard' : 'store', clearValue: state.clearColor ?? [0.56, 0.68, 0.81, 1],
      }],
      depthStencilAttachment: { view: surface.depth, depthLoadOp: loadOp, depthStoreOp: 'store', depthClearValue: masked && mask ? 1 : 0 },
    });
    // Visibility and the indirect draw list are shared. Both fractional
    // viewports use the same order and animation instant. Keep each
    // scissored to its own image even for odd-sized render targets.
    if (pair) {
      for (let i = 0; i < 2; i++) {
        pair.set(pass, i);
        // Procedural sky and particle draws reserve four corner IDs per
        // viewport. The low bits still select the same triangle or quad.
        draw(pass, start, end, stats, prepass, mask, 4 * (i + 1));
      }
    } else {
      pass.setViewport(...rect, 0, 1);
      if (masked && mask) aperture.draw(pass);
      draw(pass, start, end, stats, prepass, mask);
    }
    pass.end();
  }

  function draw(pass, start, end, stats, prepass, mask, firstVertex = 0) {
    // The standalone asset studio can draw its grid or inspect triangle edges.
    if (eye && !mask && state.drawHelpers?.(pass, uniforms[0], active)) return;
    const bundles = [];
    // Visibility has already rejected detail behind large blockers.
    // Prime depth for surviving solids inside this pass so they can
    // reject expensive shading too, without another attachment load.
    if (end === 3 && state.mode === 'prepass' && !probe) {
      for (const batch of batches[1]) {
        if (batch.solidFrame !== frame) continue;
        bundles.push(recorded(batch, stats, true));
        stats.commands += batch.maskDraws;
      }
    }
    // Phase zero's commands and compacted instance slots survive the
    // second dispatch. Reuse them unmodified, including tie ordering.
    for (let i = prepass ? 0 : start; i < Math.min(end, 2); i++) {
      for (const batch of batches[i]) {
        if (batch.frame !== frame) continue;
        stats.commands += batch.members.length;
        if (state.mode === 'direct') {
          record(pass, batch);
          continue;
        }
        bundles.push(recorded(batch, stats, mask));
      }
    }
    if (bundles.length) pass.executeBundles(bundles);
    stats.bundles += bundles.length;
    if (end === 3) {
      // Draw the mask at far depth, the objects behind it and finally
      // the lid. None can write depth in the earlier opaque prepass.
      if (cutaways.members.length) {
        cutaways.members.sort((a, b) => a.row.mesh.renderOrder - b.row.mesh.renderOrder);
        record(pass, cutaways);
        stats.commands += cutaways.members.length;
      }
      if (hasSky) sky.draw(pass, id, firstVertex);
      if (eye) state.gazingBall?.draw(pass, uniforms[0]);
      if (transparent.length) {
        transparent.sort(
          (a, b) =>
            a.group - b.group ||
            a.row.mesh.renderOrder - b.row.mesh.renderOrder ||
            b.z - a.z ||
            a.row.mesh.id - b.row.mesh.id,
        );
        if (state.mode === 'direct') record(pass, { members: transparent });
        else {
          if (transparent.length !== glass.members.length || transparent.some((r, i) => r !== glass.members[i])) {
            glass.bundle = null;
            glass.members = transparent.slice();
          }
          pass.executeBundles([recorded(glass, stats)]);
          stats.bundles++;
        }
        stats.commands += transparent.length;
      }
      state.billboards.draw(pass, id, firstVertex);
      state.points.draw(pass, id, firstVertex);
    }
  }

  let hiz, prepass;
  function prepare(encoder, common, gain, stats) {
    if (revision !== state.revision) {
      revision = state.revision;
      const mirrors = ['west', 'east', 'wet', 'silver'].map((k) =>
        eye ? (state.views[k]?.color ?? state.blank) : state.blank,
      );
      const entries = [
        [0, uniforms[0]],
        [1, world.instances],
        [2, meta],
        [4, exposure.buffer],
        [5, sun.view],
        [6, mirrors[0]],
        [7, mirrors[1]],
        [8, mirrors[2]],
        [9, mirrors[3]],
        [10, sampler],
        [11, state.lamps.buffer],
        [12, state.grain],
        [13, eye ? state.repeatTap : (state.reflectionRepeatTap ?? state.repeatTap)],
        [14, state.ao[0]],
        [15, state.ao[1]],
        [16, state.ao[2]],
        [17, state.ao[3]],
        [18, state.ao[4]],
        [19, state.relief],
        [20, sun.actorView],
        [21, sun.actorBuffer],
        [24, probe ? state.cube.blank : (state.cube.view ?? state.cube.blank)],
        [25, state.maps.sampler],
      ];
      if (wind?.outputBuffer) entries.splice(3, 0, [3, wind.outputBuffer]);
      if (sun.ranges) entries.splice(entries.length - 2, 0, [22, sun.ranges]);
      shading = device.createBindGroup({
        layout: pipelines.layout,
        entries: entries.map(([binding, v]) => ({ binding, resource: v instanceof GPUBuffer ? { buffer: v } : v })),
      });
    }
    const fullPrepass = state.mode === 'prepass';
    hiz = state.mode === 'hiz' || fullPrepass;
    prepass = fullPrepass || (hiz && !eye && !probe);
    const packed = hiz && !state.originalVisibility;
    const clears = dispatchCount - active.length;
    if (packed) for (const q of queues) q.length = 0;
    let deferred = 0;
    for (let i = 0; i < active.length; i++) {
      const rec = active[i];
      const k = rec.index * DRAW_WORDS;
      if (packed) {
        const phase = rec.batch.phase === 0 ? 0 : 2;
        queues[phase + (data[k] > 4 ? 1 : 0)].push(rec.index);
      } else dispatchList[clears + i] = rec.index;
      if (data[k + 15] & deferFinish) deferred++;
      const wb = rec.draw.windBase;
      if (data[k + 11] !== wb) {
        data[k + 11] = wb;
        markDirty(rec);
      }
      stats.instances += data[k];
      stats.triangles += Math.floor(data[k + 1] / 3) * data[k];
    }
    const { sunGain, skyGain, sunHue, skyHue, fogHue, eyeWhite, sunMatrix, reflectionsOn } = common;
    common.sun.value.toArray(cameraData, 24);
    cameraData[27] = sunGain.value;
    cameraData.set(skyHue.value, 28);
    cameraData[31] = skyGain.value;
    if (street) response.set(previousEye);
    else {
      eyeWhite.value.toArray(response);
      response[3] = gain;
      if (eye) previousEye.set(response);
    }
    cameraData.set(fogHue.value, 36);
    cameraData[39] = common.hazeNear.value;
    cameraData.set(sunHue.value, 40);
    cameraData[43] = common.hazeSun.value;
    cameraData.set([common.sunBlend.value, common.roomBase.value, common.lampGain.value, common.night.value], 44);
    sunMatrix.value[0].toArray(cameraData, 48);
    sunMatrix.value[1].toArray(cameraData, 64);
    reflectionsOn.value.toArray(cameraData, 84);
    cameraData[87] = common.silverImage.value ? 1 : 0;
    cameraData.set([surface.image.width, height, common.time.value, common.shadeCool.value], 88);
    // The eye resolves once, after all transparent draws. An early
    // depth-only pass keeps occluded surfaces out of the lighting pass
    // and avoids storing and loading four color samples between passes.
    masked = fullPrepass && aperture && state.eyeClip && state.views.eye &&
      aperture.project(state.eyeClip, rect, state.views.eye.width, state.views.eye.height);
    const defer = prepass && !state.originalVisibility;
    controls[2] = (firstInstance ? 1 : 0) | (sampleCount === 1 && !pair ? 2 : 0) | (defer ? 4 : 0);
    controls[3] = probe || !state.cube.view ? 1 : 0;
    if (probe) cameraData.fill(0, 84, 88);
    common.silverCenter.value.toArray(cameraData, 92);
    cameraData[95] = common.sunSpec.value;
    schedule(stats, packed, clears);
    if (defer) stats.visibility.deferred += deferred;
    lastMetaBytes = 0;
    if (dirtyList.length > 0 && dirtyList.length <= 64) {
      if (dirtyList.length > 1) dirtyList.sort((a, b) => a - b);
      let runStart = dirtyList[0],
        runEnd = runStart + 1;
      for (let i = 1; i <= dirtyList.length; i++) {
        const idx = i < dirtyList.length ? dirtyList[i] : -1;
        if (idx === runEnd) {
          runEnd++;
          continue;
        }
        const words = (runEnd - runStart) * DRAW_WORDS;
        device.queue.writeBuffer(meta, runStart * DRAW_WORDS * 4, data, runStart * DRAW_WORDS, words);
        lastMetaBytes += words * 4;
        runStart = idx;
        runEnd = idx + 1;
      }
    } else if (dirtyMin < dirtyMax) {
      const words = (dirtyMax - dirtyMin) * DRAW_WORDS;
      device.queue.writeBuffer(meta, dirtyMin * DRAW_WORDS * 4, data, dirtyMin * DRAW_WORDS, words);
      lastMetaBytes = words * 4;
    }
    if (dispatchCount) device.queue.writeBuffer(activeIds, 0, dispatchList, 0, dispatchCount);
    dispatch(encoder, 0);
  }
  function blockers(encoder, stats) {
    if (hiz) render(encoder, 0, 1, stats, prepass);
  }
  function refine(encoder) {
    if (!hiz) return;
    surface.pyramid.encode(encoder, surface.depth);
    dispatch(encoder, 1);
  }
  function shade(encoder, stats) {
    render(encoder, hiz ? 1 : 0, 3, stats, prepass);
    surface.finishColor?.(encoder);
    stats.views.push(id);
  }

  function destroy(keepImage = false) {
    aperture?.destroy();
    full.destroy(keepImage);
    reduced?.destroy();
    if (ownsVisible) visible.destroy();
    for (const resource of [meta, activeIds, commands, ...uniforms]) resource.destroy();
  }
  return {
    collect,
    setReduced,
    finishColor: full.finishColor,
    prepare,
    blockers,
    refine,
    shade,
    encode(encoder, common, gain, stats) {
      prepare(encoder, common, gain, stats);
      blockers(encoder, stats);
      refine(encoder);
      shade(encoder, stats);
    },
    destroy,
    commands,
    get color() { return surface.color; },
    get image() { return surface.image; },
    get depth() { return surface.depth; },
    width,
    height,
    data,
    id,
    // Snapshot the submitted count before asynchronous readback. The next
    // animation frame can reuse and change this view's draw records.
    inspectDraws(detail) {
      const counts = new Uint32Array(recordCount);
      const meshes = detail ? [] : null;
      for (let i = 0; i < recordCount; i++) counts[i] = data[i * DRAW_WORDS];
      if (detail) for (const rec of records) if (rec) {
        meshes[rec.index] = rec.row.mesh;
        for (let part = rec.next; part; part = part.next) meshes[part.index] = rec.row.mesh;
      }
      return { counts, meshes };
    },
    get recordCount() {
      return recordCount;
    },
    get dispatchCount() {
      return dispatchCount;
    },
    get metaBytes() {
      return lastMetaBytes;
    },
  };
}

// The prepass can run independently for every camera. Queue enough
// independent depth work to fill the gap while the GPU finishes earlier
// tiles. The final loop preserves the mirror-to-eye color dependency.
export function encodeViews(views, encoder, common, gain, stats, mode) {
  if (mode !== 'prepass') {
    for (const view of views) view.encode(encoder, common, gain, stats);
    return;
  }
  for (const view of views) view.prepare(encoder, common, gain, stats);
  for (const view of views) view.blockers(encoder, stats);
  for (const view of views) view.refine(encoder);
  for (const view of views) view.shade(encoder, stats);
}
