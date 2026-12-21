import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { createBillboards } from '../src/gpu/billboards.js';

function layer(steam) {
  const count = steam ? 22 : 2;
  const geometry = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry());
  geometry.instanceCount = count;
  const source = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4);
  const extent = new T.InstancedBufferAttribute(new Float32Array(count * 2), 2);
  for (let i = 0; i < count; i++) {
    source.setXYZW(i, 1, 2, -3, steam ? i : -i);
    extent.setXY(i, 1, 0.5);
  }
  geometry.setAttribute('source', source);
  geometry.setAttribute('extent', extent);
  return new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      uniforms: {
        time: { value: 12.5 },
        lampPower: { value: 0.375 },
        tone: { value: new T.Color(steam ? 0xffecd8 : 0xffc576) },
        diffuse: { value: steam ? 'mist' : 'pool' },
      },
      defines: steam ? { STEAM: 1 } : {},
    }),
  );
}

async function stage(t) {
  for (const [name, value] of Object.entries({
    GPUShaderStage: { VERTEX: 1, FRAGMENT: 2 },
    GPUBufferUsage: { VERTEX: 32, UNIFORM: 64, COPY_DST: 8 },
  })) {
    if (globalThis[name]) continue;
    globalThis[name] = value;
    t.after(() => {
      delete globalThis[name];
    });
  }
  const buffers = [],
    uploads = [],
    draws = [];
  const textures = { layout: {}, get: (map, frame) => [map, frame] };
  const device = {
    createShaderModule: (d) => d,
    createBindGroupLayout: (d) => d,
    createPipelineLayout: (d) => d,
    createRenderPipelineAsync(desc) {
      assert.equal(desc.layout.bindGroupLayouts[1], textures.layout);
      assert.deepEqual(desc.depthStencil, {
        format: 'depth32float',
        depthCompare: 'greater-equal',
        depthWriteEnabled: false,
      });
      assert.equal(desc.primitive.topology, 'triangle-strip');
      assert.deepEqual(desc.vertex.constants, desc.fragment.constants);
      assert.deepEqual(
        desc.vertex.buffers.map((b) => [b.arrayStride, b.stepMode]),
        [
          [16, 'instance'],
          [8, 'instance'],
        ],
      );
      return desc;
    },
    createBuffer(desc) {
      const buffer = {
        ...desc,
        destroy() {
          assert.ok(!buffer.dead);
          buffer.dead = true;
        },
      };
      buffers.push(buffer);
      return buffer;
    },
    createBindGroup: ({ entries }) => entries[0].resource.buffer,
    queue: {
      writeBuffer(buffer, offset, data) {
        assert.equal(offset, 0);
        assert.equal(buffer.size, data.byteLength);
        buffer.data = data.slice();
        if (buffer.usage & GPUBufferUsage.VERTEX) uploads.push(buffer);
      },
    },
  };
  let pipeline;
  const groups = [],
    vertices = [];
  const pass = {
    setPipeline(p) {
      pipeline = p;
    },
    setBindGroup(i, group) {
      groups[i] = group;
    },
    setVertexBuffer(i, buffer) {
      vertices[i] = buffer;
    },
    draw(n, count, firstVertex) {
      assert.equal(n, 4);
      draws.push({ pipeline, count, firstVertex, camera: groups[0], map: groups[1], source: vertices[0], extent: vertices[1] });
    },
  };
  const sprites = await createBillboards(device, 'rgba16float', textures);
  const eye = new T.PerspectiveCamera(66, 16 / 9, 0.032, 460);
  eye.position.set(3, 1.75, -1);
  eye.updateMatrixWorld();
  t.after(() => {
    sprites.destroy();
    assert.ok(buffers.every((buffer) => buffer.dead));
  });
  return { eye, sprites, buffers, pass, uploads, draws };
}

test('glints precede steam with separate textures, blend factors and full instance counts', async (t) => {
  const { eye, sprites, pass, uploads, draws } = await stage(t);
  const mist = layer(true),
    glints = layer(false);
  sprites.begin('eye');
  sprites.prepare('eye', eye, mist, 1);
  sprites.prepare('eye', eye, glints, 1);
  sprites.draw(pass, 'eye', 4);
  assert.deepEqual(
    draws.map((d) => [d.map, d.count]),
    [
      [['pool', 1], 2],
      [['mist', 1], 22],
    ],
  );
  const [light, steam] = draws;
  assert.equal(light.firstVertex, 4);
  assert.equal(steam.firstVertex, 4);
  for (const [draw, dstFactor] of [
    [light, 'one'],
    [steam, 'one-minus-src-alpha'],
  ]) {
    assert.deepEqual(draw.pipeline.fragment.targets[0].blend, {
      color: { srcFactor: 'src-alpha', dstFactor },
      alpha: { srcFactor: 'one', dstFactor },
    });
  }
  assert.deepEqual(steam.source.data, mist.geometry.attributes.source.array);
  const camera = light.camera.data;
  assert.deepEqual(camera.slice(16, 32), Float32Array.from(eye.matrixWorldInverse.elements));
  assert.deepEqual(
    camera.slice(32),
    Float32Array.from([3, 1.75, -1, 12.5, ...glints.material.uniforms.tone.value.toArray(), 0.375]),
  );
  const z = (distance) => (-camera[10] * distance + camera[14]) / distance;
  assert.ok(Math.abs(z(eye.near) - 1) < 1e-6 && Math.abs(z(eye.far)) < 1e-9);
  assert.equal(uploads.length, 4);
  sprites.begin('eye');
  sprites.draw(pass, 'eye');
  assert.equal(draws.length, 2, 'an empty view must not replay the last frame');
});

test('cropped mirrors capture oblique planes independently and share lamp size updates', async (t) => {
  const { eye, sprites, buffers, pass, uploads, draws } = await stage(t);
  const mesh = layer(false),
    extent = mesh.geometry.attributes.extent;
  const p = eye.projectionMatrix.elements;
  p[2] = 0.3;
  p[6] = 0.125;
  p[8] = -0.4;
  const original = p.slice();
  sprites.begin('east');
  sprites.prepare('east', eye, mesh, 1);
  assert.deepEqual(p, original);
  p[2] = -0.71;
  sprites.begin('west');
  sprites.prepare('west', eye, mesh, 1);
  sprites.draw(pass, 'west');
  sprites.draw(pass, 'east');
  assert.equal(uploads.length, 2);
  assert.equal(draws[0].source, draws[1].source);
  assert.notEqual(draws[0].camera, draws[1].camera);
  for (let i = 2; i < 16; i += 4) {
    assert.equal(draws[1].camera.data[i], Math.fround((original[i + 1] - original[i]) * 0.5));
    assert.equal(draws[0].camera.data[i], Math.fround((p[i + 1] - p[i]) * 0.5));
  }
  assert.equal(draws[1].camera.data[8], Math.fround(original[8]));
  extent.setXY(1, 0, 0);
  extent.needsUpdate = true;
  for (const id of ['west', 'east']) {
    sprites.begin(id);
    sprites.prepare(id, eye, mesh, 2);
    sprites.draw(pass, id);
  }
  assert.equal(buffers.length, 4);
  assert.equal(uploads.length, 3);
  assert.equal(uploads[2], draws[0].extent);
  assert.deepEqual([...uploads[2].data], [1, 0.5, 0, 0]);
  assert.equal(draws[2].camera, draws[0].camera);
});
