import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BufferAttribute,
  BufferGeometry,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  ShaderMaterial,
} from 'three';
import { createPoints } from '../src/gpu/points.js';

async function fixture(t) {
  for (const [name, value] of Object.entries({
    GPUShaderStage: { VERTEX: 1, FRAGMENT: 2 },
    GPUBufferUsage: { VERTEX: 32, UNIFORM: 64, COPY_DST: 8 },
  })) {
    const prior = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { value, configurable: true });
    t.after(() => (prior ? Object.defineProperty(globalThis, name, prior) : delete globalThis[name]));
  }
  const sun = {},
    windows = {},
    buffers = [],
    draws = [];
  const textures = { layout: {}, get: (image, frame) => ({ image, frame }) };
  const device = {
    createShaderModule: (d) => d,
    createBindGroupLayout: (d) => d,
    createPipelineLayout: (d) => d,
    createRenderPipelineAsync(d) {
      assert.equal(d.layout.bindGroupLayouts[1], textures.layout);
      assert.equal(d.primitive.topology, 'triangle-strip');
      assert.equal(d.vertex.buffers[0].stepMode, 'instance');
      assert.deepEqual(d.depthStencil, {
        format: 'depth32float',
        depthCompare: 'greater-equal',
        depthWriteEnabled: false,
      });
      return d.fragment.targets[0].blend.color.dstFactor;
    },
    createBuffer({ size }) {
      const b = {
        size,
        writes: 0,
        destroyed: 0,
        destroy() {
          this.destroyed++;
        },
      };
      buffers.push(b);
      return b;
    },
    createBindGroup({ entries }) {
      assert.equal(entries[1].resource, sun);
      assert.equal(entries[2].resource, windows);
      return entries[0].resource.buffer;
    },
    queue: {
      writeBuffer(b, offset, data) {
        assert.equal(offset, 0);
        assert.equal(data.byteLength, b.size);
        b.data = data.slice();
        b.writes++;
      },
    },
  };
  const pass = {
    setPipeline(p) {
      this.blend = p;
    },
    setBindGroup(i, resource) {
      this[i] = resource;
    },
    setVertexBuffer(_, buffer) {
      this.vertex = buffer;
    },
    draw(...args) {
      draws.push({ args, blend: this.blend, data: this[0].data, image: this[1].image, vertex: this.vertex });
    },
  };
  const points = await createPoints(device, 'rgba16float', textures, sun, windows);
  const camera = new PerspectiveCamera(60, 1.6, 0.01, 400);
  camera.position.set(0, 1, 4);
  camera.updateMatrixWorld();
  return { camera, points, pass, buffers, draws };
}

function seeds() {
  return new BufferGeometry().setAttribute(
    'position',
    new BufferAttribute(new Float32Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), 3),
  );
}

test('clue trail honors draw range, strength updates, depth projection, and disappearing views', async (t) => {
  const { camera, points, pass, buffers, draws } = await fixture(t);
  const g = seeds(),
    hint = new BufferAttribute(new Float32Array([0, 0.5, 0.75, 0]), 1);
  g.setAttribute('hint', hint);
  g.setDrawRange(1, 2);
  const mesh = new Points(g, new ShaderMaterial({ uniforms: { scale: { value: 0.625 } } }));
  points.begin('eye', 1280, 720);
  points.prepare('eye', camera, mesh, 1);
  points.draw(pass, 'eye');
  assert.deepEqual(draws[0].args, [4, 2, 0, 1]);
  assert.equal(draws[0].blend, 'one');
  assert.equal(draws[0].data[39], 0.625);
  assert.equal(draws[0].vertex.data[11], 0.5);
  const a = draws[0].data;
  const z = (distance) => (-distance * a[10] + a[14]) / distance;
  assert.ok(Math.abs(z(camera.near) - 1) < 1e-6);
  assert.ok(Math.abs(z(camera.far)) < 1e-6);
  hint.setX(1, 0.25);
  hint.needsUpdate = true;
  points.begin('eye', 960, 540);
  points.prepare('eye', camera, mesh, 2);
  points.draw(pass, 'eye');
  assert.equal(draws[1].vertex.data[11], 0.25);
  assert.equal(draws[1].data[36], Math.fround(2 / 960));
  points.begin('eye', 960, 540);
  points.draw(pass, 'eye');
  assert.equal(draws.length, 2);
  assert.equal(buffers.length, 2);
  points.destroy();
  assert.ok(buffers.every((b) => b.destroyed === 1));
});

test('smoke draws the emission records as alpha-blended quads with body scale', async (t) => {
  const { camera, points, pass, draws } = await fixture(t);
  const g = new InstancedBufferGeometry().copy(new PlaneGeometry());
  const origin = new InstancedBufferAttribute(new Float32Array(54 * 4), 4);
  origin.setXYZW(32, 45, 1618, 23, 3.25);
  g.setAttribute('origin', origin);
  g.instanceCount = 54;
  const uniforms = { mist: { value: {} }, clock: { value: 3.5 } };
  const mesh = new Mesh(g, new ShaderMaterial({ uniforms }));
  mesh.scale.setScalar(0.001);
  mesh.updateMatrixWorld();
  points.begin('eye', 1280, 720);
  points.prepare('eye', camera, mesh, 2);
  points.draw(pass, 'eye');
  assert.deepEqual(draws[0].args, [4, 54, 0, 0]);
  assert.equal(draws[0].blend, 'one-minus-src-alpha');
  assert.equal(draws[0].image, uniforms.mist.value);
  assert.equal(draws[0].data[35], 3.5);
  assert.equal(draws[0].data[39], Math.fround(0.001));
  assert.deepEqual([...draws[0].vertex.data.slice(256, 260)], [45, 1618, 23, 3.25]);
});

test('static dust seeds upload once across cameras while viewport and view transforms stay separate', async (t) => {
  const { camera, points, pass, draws } = await fixture(t);
  const mesh = new Points(seeds(), new PointsMaterial({ size: 0.016, opacity: 0.61 }));
  points.begin('eye', 1280, 720);
  points.prepare('eye', camera, mesh, 7);
  camera.projectionMatrix.elements[2] = 0.75;
  camera.position.x = -3;
  camera.updateMatrixWorld();
  points.begin('west', 344, 216);
  points.prepare('west', camera, mesh, 7);
  points.draw(pass, 'west');
  points.draw(pass, 'eye');
  assert.equal(draws[0].vertex, draws[1].vertex);
  assert.equal(draws[0].vertex.writes, 1);
  assert.equal(draws[0].data[2], -0.375);
  assert.equal(draws[0].data[32], -3);
  assert.equal(draws[1].data[32], 0);
  assert.equal(draws[1].data[39], Math.fround(0.016 * 360));
  assert.equal(draws[1].data[43], Math.fround(0.61));
});

test('window dust follows the room while close air keeps both sun transforms', async (t) => {
  const { camera, points, pass, draws } = await fixture(t);
  const daylight = { value: {} };
  const air = new Points(
    seeds(),
    new ShaderMaterial({
      uniforms: {
        daylight,
        h: { value: 0.0625 },
        time: { value: 14 },
        sunBlend: { value: 0.375 },
        sunMatrix: { value: [new Matrix4(), new Matrix4().makeTranslation(2, 3, 4)] },
      },
    }),
  );
  const indoors = new Points(seeds(), new ShaderMaterial({ uniforms: { daylight, clock: { value: 2 } } }));
  indoors.position.set(-4, 4.1, -8);
  indoors.updateMatrixWorld();
  points.begin('eye', 1280, 720);
  points.prepare('eye', camera, indoors, 1);
  points.prepare('eye', camera, air, 1);
  points.draw(pass, 'eye');
  assert.equal(draws.length, 2);
  assert.equal(draws[0].blend, 'one');
  assert.deepEqual([...draws[0].data.slice(16, 32)], camera.matrixWorldInverse.elements);
  assert.equal(draws[0].data[35], 2);
  assert.equal(draws[0].data[38], 5);
  assert.deepEqual([...draws[0].data.slice(40, 43)], [-4, Math.fround(4.1), -8]);
  assert.equal(draws[1].data[35], 14);
  assert.equal(draws[1].data[39], 0.0625);
  assert.equal(draws[1].data[43], 0.375);
  assert.deepEqual([...draws[1].data.slice(72)], [2, 3, 4, 1]);
  indoors.position.set(15.35, 0, 12);
  indoors.updateMatrixWorld();
  points.begin('eye', 1280, 720);
  points.prepare('eye', camera, indoors, 2);
  points.draw(pass, 'eye');
  assert.deepEqual([...draws[2].data.slice(40, 43)], [Math.fround(15.35), 0, 12]);
  assert.equal(draws[2].vertex, draws[0].vertex);
  assert.equal(draws[2].vertex.writes, 1);
});


test('each paired particle viewport preserves the original draw range', async (t) => {
  const { camera, points, pass, draws } = await fixture(t);
  const geometry = seeds();
  geometry.setDrawRange(1, 2);
  const mesh = new Points(geometry, new PointsMaterial({ size: 0.016, opacity: 0.61 }));
  points.begin('eye', 987, 653);
  points.prepare('eye', camera, mesh, 1);
  points.draw(pass, 'eye', 4);
  points.draw(pass, 'eye', 8);
  assert.deepEqual(draws.map((d) => d.args), [[4, 2, 4, 1], [4, 2, 8, 1]]);
});
