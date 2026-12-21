// The studio draws one production eye view. No street, metering, mirrors,
// shadow bakes or photographic post-processing are needed to inspect a model.
import { createScene, packGeometry } from '../../src/gpu/scene.js';
import { pipelines } from '../../src/gpu/pipelines.js';
import { createView, format, depthFormat } from '../../src/gpu/view.js';
import { msaaEye, pairedEye } from '../../src/gpu/paired.js';
import { createTextures } from '../../src/gpu/textures.js';
import { types } from '../../src/gpu/visibility.js';
import { createExposure } from '../../src/gpu/exposure.js';
import { createLamps } from '../../src/gpu/lamps.js';
import { createPoints } from '../../src/gpu/points.js';
import { createBillboards } from '../../src/gpu/billboards.js';
import { createSky } from '../../src/gpu/sky.js';

// The same shader bindings as the street, with neutral visibility for every
// light and floor. Don't allocate a multi-megapixel atlas for an empty room.
function emptyRoom(device, white) {
  const texture = (format, layers = 1, usage = 0) =>
    device.createTexture({ format, size: [1, 1, layers], usage: GPUTextureUsage.TEXTURE_BINDING | usage });
  const floors = texture('r8unorm', 4, GPUTextureUsage.COPY_DST);
  device.queue.writeTexture({ texture: floors }, new Uint8Array(4).fill(255), { bytesPerRow: 1, rowsPerImage: 1 }, [1, 1, 4]);
  // Use the first sun layer for bindings that expect a single 2D depth view.
  const sun = texture('depth16unorm', 2, GPUTextureUsage.RENDER_ATTACHMENT);
  const layers = [0, 1].map(baseArrayLayer =>
    sun.createView({ dimension: '2d', baseArrayLayer, arrayLayerCount: 1 }));
  const encoder = device.createCommandEncoder();
  for (const view of layers) encoder.beginRenderPass({
    colorAttachments: [],
    depthStencilAttachment: { view, depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'store' },
  }).end();
  device.queue.submit([encoder.finish()]);
  const depth = layers[0];
  const blank = texture(format).createView();
  return {
    ao: [white, floors.createView(), white, depth, depth],
    maps: { sampler: device.createSampler({ compare: 'less-equal' }), windows: depth },
    sun: {
      view: sun.createView({ dimension: '2d-array' }),
      actorView: depth,
      actorBuffer: device.createBuffer({ size: 1024, usage: GPUBufferUsage.UNIFORM }),
    },
    views: { west: { color: blank }, east: { color: blank }, wet: { color: blank }, silver: { color: blank } },
    cube: { blank: texture(format, 6).createView({ dimension: 'cube' }) },
  };
}

// Keep triangle edges indexed so a moving part only needs its normal
// transform upload. Grid lines share this pass and its depth buffer.
function helpers(device, world, grid) {
  // Reuse the production camera and packed instance layout for outlines.
  const module = device.createShaderModule({ code: types + `
    struct V { @builtin(position) position: vec4f, @location(0) color: vec4f }
    @vertex fn vertex(@location(0) p: vec3f, @location(1) color: vec3f, @builtin(instance_index) i: u32) -> V {
      if (i == ${world.slots}u) { return V(camera.vp * vec4f(p, 1), vec4f(color, 0.4)); }
      return V(camera.vp * instanceWorld(items[i]) * vec4f(p, 1), vec4f(0.96, 0.675, 0.22, 1));
    }
    @fragment fn fragment(v: V) -> @location(0) vec4f { return v.color; }
  ` });
  const pipeline = device.createRenderPipeline({
    label: 'Studio grid and wireframe',
    layout: 'auto',
    vertex: {
      module, entryPoint: 'vertex',
      buffers: [{ arrayStride: 32, attributes: [0, 1].map(shaderLocation => ({
        shaderLocation, offset: 12 * shaderLocation, format: 'float32x3',
      })) }],
    },
    fragment: {
      module, entryPoint: 'fragment',
      targets: [{ format, blend: { color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha' }, alpha: {} } }],
    },
    primitive: { topology: 'line-list' },
    depthStencil: { format: depthFormat, depthWriteEnabled: true, depthCompare: 'greater-equal' },
    multisample: { count: msaaEye ? 4 : 1 },
  });
  function upload(array, usage) {
    const buffer = device.createBuffer({ size: array.byteLength, usage: usage | GPUBufferUsage.COPY_DST });
    device.queue.writeBuffer(buffer, 0, array);
    return buffer;
  }
  const geo = grid.geometry.clone().translate(...grid.position.toArray());
  geo.setAttribute('normal', geo.attributes.color);
  const lines = upload(packGeometry(geo).data, GPUBufferUsage.VERTEX);
  const edges = new WeakMap();
  function outline(g) {
    let cached = edges.get(g);
    if (cached && cached.version === g.index?.version) return cached.buffer;
    const count = (g.index ?? g.attributes.position).count;
    const indices = new Uint32Array(count * 2);
    const at = i => g.index?.getX(i) ?? i;
    for (let i = 0; i + 2 < count; i += 3) {
      const a = at(i), b = at(i + 1), c = at(i + 2);
      indices.set([a, b, b, c, c, a], i * 2);
    }
    cached?.buffer.destroy();
    const buffer = upload(indices, GPUBufferUsage.INDEX);
    edges.set(g, { version: g.index?.version, buffer });
    return buffer;
  }
  let camera, group;
  return function drawHelpers(pass, uniform, active) {
    if (!grid.visible && !this.wire) return false;
    if (camera !== uniform) {
      camera = uniform;
      group = device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [camera, world.instances].map((buffer, binding) => ({ binding, resource: { buffer } })),
      });
    }
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, group);
    if (grid.visible) {
      pass.setVertexBuffer(0, lines);
      pass.draw(geo.attributes.position.count, 1, 0, world.slots);
    }
    if (!this.wire) return false;
    pass.setVertexBuffer(0, world.vertices);
    for (const { draw } of active) {
      const { mesh, geometry, shape, instanceBase } = draw;
      const { start, count } = geometry.drawRange;
      pass.setIndexBuffer(outline(geometry), 'uint32');
      pass.drawIndexed(2 * Math.min(count, shape.nIndices - start), mesh.count ?? 1, start * 2, shape.vertexBase, instanceBase);
    }
    return true;
  };
}

export async function createStudio(canvas, scene, common, art, grid) {
  const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' });
  if (!adapter) throw Error('Please use a browser with WebGPU and hardware acceleration enabled to open the asset studio.');
  const device = await adapter.requestDevice();
  device.lost.then(reason => { throw Error('WebGPU device lost: ' + reason.message); });
  device.addEventListener('uncapturederror', event => { throw Error(event.error.message); });
  const context = canvas.getContext('webgpu');
  if (!context) throw Error('This browser could not create a WebGPU canvas.');
  context.configure({ device, format, usage: GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT });
  const textures = createTextures(device);
  const programs = await pipelines(device, textures);
  const world = createScene(device, scene);
  const room = emptyRoom(device, textures.view(art.white, 0));
  const lamps = createLamps(device);
  const filters = { minFilter: 'linear', magFilter: 'linear', mipmapFilter: 'linear' };
  const state = {
    ...room, device, scene, world, textures, lamps, pairedEye, msaaEye,
    exposure: await createExposure(device),
    billboards: await createBillboards(device, format, textures),
    points: await createPoints(device, format, textures, room.sun.view, room.maps.windows),
    sky: await createSky(device, format, textures),
    sampler: device.createSampler(filters),
    repeatTap: device.createSampler({ ...filters, addressModeU: 'repeat', addressModeV: 'repeat', maxAnisotropy: 16 }),
    grain: textures.view(common.grain.value, 0),
    relief: textures.view(common.reliefMap.value, 0),
    pipelines: programs,
    revision: 0, mode: 'direct',
    drawHelpers: helpers(device, world, grid),
  };
  let eye, frame = 0;
  state.render = (camera) => {
    const { width, height } = canvas;
    if (width !== eye?.width || height !== eye?.height) {
      eye?.destroy();
      eye = createView(state, 'eye', width, height);
    }
    state.clearColor = [...scene.background.clone().convertLinearToSRGB().toArray(), 1];
    camera.updateMatrixWorld();
    scene.updateMatrixWorld(true);
    eye.collect(camera, null, 0, ++frame);
    world.flush();
    world.additions.length = 0;
    lamps.update(common);
    textures.flush();
    const encoder = device.createCommandEncoder();
    eye.encode(encoder, common, 1, { commands: 0, instances: 0, triangles: 0, views: [] });
    encoder.copyTextureToTexture({ texture: eye.image }, { texture: context.getCurrentTexture() }, [width, height]);
    device.queue.submit([encoder.finish()]);
  };
  return state;
}
