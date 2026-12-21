import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, PlaneGeometry } from 'three';
import { createHiZ, prepareHiZ } from '../src/gpu/hiz.js';
import { createAperture, prepareAperture } from '../src/gpu/aperture.js';
import { pairedResolve, preparePairedResolve } from '../src/gpu/paired.js';
import { pipelines } from '../src/gpu/pipelines.js';

const format = 'rgba8unorm';
const pipeline = { getBindGroupLayout() {} };

function recorder() {
  const events = [], sync = [], asyncDescriptors = [];
  function compile(d) {
    sync.push(d);
    return pipeline;
  }
  async function compileAsync(d) {
    asyncDescriptors.push(d);
    events.push('begin ' + d.label);
    await Promise.resolve();
    events.push('end ' + d.label);
    return pipeline;
  }
  async function checkpoint(label) {
    await Promise.resolve();
    events.push('ready ' + label);
  }
  const device = {
    createShaderModule(d) { events.push('module ' + d.label); return d; },
    createComputePipeline: compile, createRenderPipeline: compile,
    createComputePipelineAsync: compileAsync, createRenderPipelineAsync: compileAsync,
    createTexture: () => ({ createView() {}, destroy() {} }),
    createBuffer: () => ({ destroy() {} }),
    createBindGroup() {},
  };
  return { device, checkpoint, events, sync, asyncDescriptors };
}

function createViews(device, samples) {
  createHiZ(device, 32, 16, samples).destroy();
  createHiZ(device, 12, 12).destroy();
  const pane = { geometry: new PlaneGeometry(1, 1), base: new Matrix4() };
  createAperture(device, 'west', 12, 12, [pane]).destroy();
  if (samples === 2) pairedResolve(device, format, {}, {});
}

test('warm views reuse the same descriptors as isolated views, one compile at a time', async (t) => {
  for (const name of ['GPUBufferUsage', 'GPUTextureUsage']) {
    if (!globalThis[name]) {
      globalThis[name] = { VERTEX: 1, COPY_DST: 2, TEXTURE_BINDING: 4, STORAGE_BINDING: 8 };
      t.after(() => delete globalThis[name]);
    }
  }
  for (const samples of [1, 2, 4]) {
    const cold = recorder();
    createViews(cold.device, samples);
    const { device, checkpoint, events, sync, asyncDescriptors } = recorder();
    for (let i = 0; i < 2; i++) {
      await prepareHiZ(device, samples, checkpoint);
      await prepareAperture(device, checkpoint);
      if (samples === 2) await preparePairedResolve(device, format, checkpoint);
      createViews(device, samples);
    }
    assert.deepEqual(sync, []);
    assert.deepEqual(asyncDescriptors, cold.sync);
    assert.deepEqual(events, cold.sync.flatMap(({ label }) =>
      ['ready ', 'module ', 'begin ', 'end '].map((s) => s + label)));
  }
});

test('frontage shares eye alpha state and adds only one serial compile', async (t) => {
  if (!globalThis.GPUShaderStage) {
    globalThis.GPUShaderStage = { VERTEX: 1, FRAGMENT: 2 };
    t.after(() => delete globalThis.GPUShaderStage);
  }
  const { device, events, checkpoint, asyncDescriptors, sync } = recorder();
  device.createBindGroupLayout = device.createPipelineLayout = (d) => d;
  const programs = await pipelines(device, { layout: {} }, checkpoint);
  assert.equal(programs.frontage, null);
  assert.ok(programs.eye.frontage);
  const draws = asyncDescriptors.filter((d) => d.fragment);
  const panes = draws.filter((d) => d.fragment.entryPoint === 'frontage');
  assert.equal(panes.length, 1);
  const [pane] = panes;
  const alpha = draws.find((d) => d.fragment.constants?.blended && !d.fragment.constants.reflectionPass &&
    d.fragment.targets[0].blend.color.dstFactor === 'one-minus-src-alpha');
  assert.deepEqual(pane.fragment.constants, { fullCoverage: true, reflectionPass: false });
  assert.deepEqual(pane.vertex, alpha.vertex);
  assert.deepEqual(pane.depthStencil, alpha.depthStencil);
  assert.deepEqual(pane.multisample, alpha.multisample);
  assert.deepEqual(pane.fragment.targets, alpha.fragment.targets);
  assert.deepEqual(sync, []);
  const progress = events.filter((s) => s.startsWith('ready Street shaders'));
  const count = asyncDescriptors.filter((d) => d.vertex).length;
  assert.equal(progress.length, count);
  assert.equal(progress.at(-1), `ready Street shaders · ${count} of ${count}`);
  for (const [i, event] of events.entries()) {
    if (event.startsWith('begin ')) assert.equal(events[i + 1], event.replace('begin ', 'end '));
  }
});

test('a stopped checkpoint or failed pipeline never queues the next variant', async () => {
  const { device, events } = recorder();
  const stop = async () => { throw Error('Stopped'); };
  await assert.rejects(prepareHiZ(device, 4, stop), /Stopped/);
  await assert.rejects(prepareAperture(device, stop), /Stopped/);
  await assert.rejects(preparePairedResolve(device, format, stop), /Stopped/);
  assert.deepEqual(events, []);
  device.createComputePipelineAsync = async () => { throw Error('Failed'); };
  await assert.rejects(prepareHiZ(device, 2), /Failed/);
  assert.deepEqual(events, ['module Hi-Z depth']);
});
