import { msaaEye } from './paired.js';
import { format, depthFormat } from './view.js';
import { cull } from './visibility.js';
import { depthSurface, citySurface, figuresSurface, coveredSurface, surface } from './surface.js';

export async function pipelines(device, textures, checkpoint) {
  const { VERTEX: V, FRAGMENT: F } = GPUShaderStage;
  const storage = (visibility) => ({ visibility, buffer: { type: 'read-only-storage' } });
  const layout = device.createBindGroupLayout({
    entries: [
      { binding: 0, visibility: V | F, buffer: {} },
      { binding: 1, ...storage(V) },
      { binding: 2, ...storage(V | F) },
      { binding: 4, ...storage(F) },
      { binding: 5, visibility: F, texture: { sampleType: 'depth', viewDimension: '2d-array' } },
      { binding: 6, visibility: F, texture: {} },
      { binding: 7, visibility: F, texture: {} },
      { binding: 8, visibility: F, texture: {} },
      { binding: 9, visibility: F, texture: {} },
      { binding: 10, visibility: F, sampler: {} },
      { binding: 11, ...storage(F) },
      { binding: 12, visibility: F, texture: {} },
      { binding: 13, visibility: F, sampler: {} },
      { binding: 14, visibility: F, texture: {} },
      { binding: 15, visibility: F, texture: { viewDimension: '2d-array' } },
      { binding: 16, visibility: F, texture: {} },
      { binding: 17, visibility: F, texture: { sampleType: 'depth' } },
      { binding: 18, visibility: F, texture: { sampleType: 'depth' } },
      { binding: 19, visibility: F, texture: {} },
      { binding: 20, visibility: F, texture: { sampleType: 'depth' } },
      { binding: 21, visibility: F, buffer: {} },
      { binding: 24, visibility: F, texture: { viewDimension: 'cube' } },
      { binding: 25, visibility: F, sampler: { type: 'comparison' } },
    ],
  });
  const pipelineLayout = device.createPipelineLayout({ bindGroupLayouts: [layout, textures.layout] });
  const vertexBuffers = [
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
  ];
  const baseFor = (mod, entryPoint) => ({
    layout: pipelineLayout,
    vertex: { module: mod, entryPoint, buffers: vertexBuffers },
  });
  // Create each shader module at first use. Even createShaderModule can
  // start work in the browser before it sees a pipeline descriptor.
  let module, depthMod, cityMod, figuresMod, coveredMod;
  async function shader(label, code) {
    const result = device.createShaderModule({ label, code });
    // A slow synchronous front end can starve the timer. Check the elapsed
    // time and let the player stop before requesting the pipeline itself.
    await checkpoint?.(label);
    return result;
  }
  let index = 0;
  async function next() {
    await checkpoint?.(`Street shaders · ${++index} of ${msaaEye ? 23 : 18}`);
  }
  async function passes(count, reflectionPass, shared) {
    async function color({ dstFactor, roadPass = false, entryPoint = 'fragment' } = {}) {
      await next();
      module ??= await shader('Street surfaces', surface);
      return device.createRenderPipelineAsync({
        ...baseFor(module, 'vertex'),
        multisample: { count },
        depthStencil: { format: depthFormat, depthWriteEnabled: !dstFactor, depthCompare: 'greater-equal' },
        fragment: {
          module,
          entryPoint,
          constants: entryPoint === 'frontage'
            ? { fullCoverage: true, reflectionPass }
            : { roadPass, fullCoverage: false, blended: !!dstFactor, reflectionPass },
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
    }
    const opaque = await color();
    await next();
    figuresMod ??= await shader('Street figures', figuresSurface);
    const figures = await device.createRenderPipelineAsync({
      ...baseFor(figuresMod, 'figureVertex'),
      multisample: { count },
      depthStencil: { format: depthFormat, depthWriteEnabled: true, depthCompare: 'greater-equal' },
      fragment: {
        module: figuresMod,
        entryPoint: 'figureOrPassage',
        constants: { reflectionPass },
        targets: [{ format }],
      },
    });
    let city = shared?.city;
    if (!city) {
      await next();
      cityMod ??= await shader('Street horizon', citySurface);
      city = await device.createRenderPipelineAsync({
        ...baseFor(cityMod, 'cityVertex'),
        multisample: { count },
        depthStencil: { format: depthFormat, depthWriteEnabled: true, depthCompare: 'greater-equal' },
        fragment: { module: cityMod, entryPoint: 'city', targets: [{ format }] },
      });
    }
    const road = await color({ roadPass: true });
    await next();
    coveredMod ??= await shader('Street covered', coveredSurface);
    const covered = await device.createRenderPipelineAsync({
      ...baseFor(coveredMod, 'coveredVertex'),
      multisample: { count },
      depthStencil: { format: depthFormat, depthWriteEnabled: true, depthCompare: 'greater-equal' },
      fragment: {
        module: coveredMod,
        entryPoint: 'fragment',
        constants: { fullCoverage: true, reflectionPass },
        targets: [{ format }],
      },
    });
    const alpha = await color({ dstFactor: 'one-minus-src-alpha' });
    const add = await color({ dstFactor: 'one' });
    const frontage = reflectionPass ? null : await color({ dstFactor: 'one-minus-src-alpha', entryPoint: 'frontage' });
    let blocker = shared?.blocker;
    if (!blocker) {
      await next();
      blocker = await device.createRenderPipelineAsync({
        ...baseFor(module, 'vertex'),
        multisample: { count },
        depthStencil: { format: depthFormat, depthWriteEnabled: true, depthCompare: 'greater-equal' },
        fragment: { module, entryPoint: 'blocker', constants: { reflectionPass: true }, targets: [] },
      });
    }
    let solidDepth = shared?.solidDepth;
    if (!solidDepth) {
      await next();
      depthMod ??= await shader('Street depth', depthSurface);
      solidDepth = await device.createRenderPipelineAsync({
        ...baseFor(depthMod, 'depthVertex'),
        multisample: { count },
        depthStencil: { format: depthFormat, depthWriteEnabled: true, depthCompare: 'greater-equal' },
      });
    }
    let prime = shared?.prime;
    if (!prime) {
      await next();
      prime = await device.createRenderPipelineAsync({
        ...baseFor(depthMod, 'depthVertex'),
        multisample: { count },
        depthStencil: { format: depthFormat, depthWriteEnabled: true, depthCompare: 'greater-equal' },
        fragment: { module: depthMod, entryPoint: 'prime', targets: [{ format, writeMask: 0 }] },
      });
    }
    let cutaway = shared?.cutaway;
    if (!cutaway) {
      await next();
      cutaway = await device.createRenderPipelineAsync({
        ...baseFor(depthMod, 'cutawayVertex'),
        label: 'Cutaway opening',
        multisample: { count },
        depthStencil: { format: depthFormat, depthWriteEnabled: true, depthCompare: 'always' },
        fragment: { module: depthMod, entryPoint: 'prime', targets: [{ format, writeMask: 0 }] },
      });
    }
    return { opaque, figures, city, road, covered, alpha, add, frontage, blocker, solidDepth, prime, cutaway };
  }
  let single, eye;
  if (msaaEye) {
    single = await passes(1, true);
    eye = await passes(4, false);
  } else {
    eye = await passes(1, false);
    single = await passes(1, true, eye);
  }
  await checkpoint?.('Camera visibility');
  const visibility = await device.createComputePipelineAsync({
    label: 'Camera visibility',
    layout: 'auto',
    compute: { module: device.createShaderModule({ label: 'Cull', code: cull }), entryPoint: 'main' },
  });
  return { layout, ...single, eye: { layout, ...eye, cull: visibility }, cull: visibility };
}
