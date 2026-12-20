import test from 'node:test';
import assert from 'node:assert/strict';
import { Euler, Matrix4, PerspectiveCamera, Vector3, Vector4 } from 'three';
import { createHiZ } from '../src/gpu/hiz.js';

// CPU model of the compute pass. A row/column of width one stays live
// until both dimensions are one.
function pyramid(w, h, data) {
  const levels = [{ w, h, data }];
  while (w > 1 || h > 1) {
    const width = Math.max(1, w >> 1),
      height = Math.max(1, h >> 1);
    const out = new Float32Array(width * height).fill(1);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        for (let j = 2 * y; j < Math.min(h, 2 * y + 2 + (h & 1)); j++)
          for (let i = 2 * x; i < Math.min(w, 2 * x + 2 + (w & 1)); i++)
            out[y * width + x] = Math.min(out[y * width + x], data[j * w + i]);
      }
    levels.push({ w: width, h: height, data: out });
    w = width;
    h = height;
    data = out;
  }
  return levels;
}

test('every parent includes every child with an overlapping UV footprint, including NPOT corners', () => {
  for (const [width, height] of [
    [1, 1],
    [1, 33],
    [28, 1],
    [7, 5],
    [16, 32],
    [35, 21],
  ]) {
    for (let hole = 0; hole < width * height; hole++) {
      const input = new Float32Array(width * height).fill(0.75);
      input[hole] = 0;
      const levels = pyramid(width, height, input);
      assert.equal(levels.at(-1).data[0], 0);
      for (let i = 1; i < levels.length; i++) {
        const { w, h, data } = levels[i - 1],
          out = levels[i];
        for (let k = 0; k < data.length; k++) {
          if (data[k]) continue;
          const x = k % w,
            y = Math.floor(k / w);
          // Independent reference using the normalized edges of the hole.
          for (let b = Math.floor((y * out.h) / h); b < ((y + 1) * out.h) / h; b++)
            for (let a = Math.floor((x * out.w) / w); a < ((x + 1) * out.w) / w; a++)
              assert.equal(out.data[b * out.w + a], 0);
        }
      }
    }
  }
});

// Model the integer footprint in occluded(), including the pixel guard.
function hidden(levels, lo, hi, nearest) {
  const { w, h } = levels[0];
  const dim = [w, h];
  const pixel = (uv, i) => Math.floor(Math.fround(Math.fround(uv) * dim[i]));
  const a = lo.map((v, i) => Math.max(0, pixel(v, i) - 1));
  const b = hi.map((v, i) => Math.min(dim[i] - 1, pixel(v, i) + 1));
  const span = Math.max(1, b[0] - a[0], b[1] - a[1]);
  // The first stored level is already reduced (or a single texel).
  const level = Math.min(Math.max(1, 31 - Math.clz32(Math.max(1, span - 1))), levels.length - 1);
  const cell = levels[level];
  const coord = (endpoint) => endpoint.map((v, i) => Math.min(v >> level, (i ? cell.h : cell.w) - 1));
  const [x, y] = coord(a),
    [u, v] = coord(b);
  assert.ok(u - x <= 2 && v - y <= 2);
  const z = (i, j) => cell.data[j * cell.w + i];
  const threshold = nearest + Math.max(1e-6, nearest * 1e-5);
  if (Math.min(z(x, y), z(x, v), z(u, y), z(u, v)) <= threshold) return false;
  if (u - x > 1 && Math.min(z(x + 1, y), z(x + 1, v)) <= threshold) return false;
  if (v - y > 1 && Math.min(z(x, y + 1), z(u, y + 1)) <= threshold) return false;
  return u - x < 2 || v - y < 2 || z(x + 1, y + 1) > threshold;
}

test('the depth query cannot cull any rectangle containing a clear pixel', () => {
  for (const [w, h] of [
    [1, 1],
    [1, 9],
    [6, 1],
    [8, 4],
    [8, 8],
    [7, 5],
    [15, 6],
  ]) {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const data = new Float32Array(w * h).fill(0.8);
        data[j * w + i] = 0;
        const levels = pyramid(w, h, data);
        for (let y = 0; y <= j; y++)
          for (let x = 0; x <= i; x++)
            for (let v = j + 1; v <= h; v++)
              for (let u = i + 1; u <= w; u++)
                assert.equal(hidden(levels, [x / w, y / h], [u / w, v / h], 0.2), false);
      }
  }
});

test('a three-cell span ignores a gap beyond the guard but keeps a hole in the middle cell', () => {
  const depth = new Float32Array(16 * 16).fill(0.8);
  // The guarded span [0, 4] covers three two-pixel cells on each axis.
  // A coarser query would also include (7, 7).
  const query = () => hidden(pyramid(16, 16, depth), [1 / 16, 1 / 16], [3 / 16, 3 / 16], 0.2);
  depth[7 * 16 + 7] = 0;
  assert.ok(query());
  depth[2 * 16 + 2] = 0;
  assert.equal(query(), false);
});

test('a solid wall hides farther objects but keeps ties, rounding uncertainty and nearer objects', () => {
  const levels = pyramid(17, 13, new Float32Array(17 * 13).fill(0.5));
  for (const [lo, hi] of [
    [
      [0, 0],
      [1, 1],
    ],
    [
      [0.98, 0.98],
      [1, 1],
    ],
    [
      [0, 0],
      [0.1, 0.1],
    ],
  ]) {
    assert.ok(hidden(levels, lo, hi, 0.2));
    for (const d of [0.499999, 0.5, 0.6]) assert.equal(hidden(levels, lo, hi, d), false);
  }
});

// Model keep()'s one-sample test. The shader sees a normalized viewport
// rounded to f32, while the rasterizer uses the original pixel rectangle.
function mayCover(lo, hi, screen, rect) {
  const f = Math.fround;
  return lo.every((u, i) => {
    const size = f(screen[i] * f(rect[i + 2] / screen[i]));
    return Math.ceil(f(f(f(u) * size) - 0.5625)) <= Math.floor(f(f(f(hi[i]) * size) - 0.4375));
  });
}

test('pixel-centre rejection keeps samples and the raster guard at integer viewport offsets', () => {
  for (const [screen, rect] of [
    [[1, 1], [0, 0, 1, 1]],
    [[1280, 720], [0, 0, 1280, 720]],
    [[716, 416], [137, 25, 523, 309]],
    [[584, 336], [41, 97, 39, 211]],
  ]) {
    // Probe both axes and the first and last samples, in absolute target
    // pixels. The opposite axis always passes through its first sample.
    for (let axis = 0; axis < 2; axis++) {
      const length = rect[axis + 2];
      for (let pixel = rect[axis]; pixel < rect[axis] + length; pixel++) {
        const centre = pixel + 0.5;
        for (const [a, b, keep] of [
          [0, 0, true],
          [-0.37, 0.21, true],
          [-0.3, -0.061, true],
          [0.061, 0.3, true],
          [-0.4, -0.064, false],
          [0.064, 0.4, false],
        ]) {
          const lo = [0.5 / rect[2], 0.5 / rect[3]];
          const hi = lo.slice();
          lo[axis] = (centre + a - rect[axis]) / length;
          hi[axis] = (centre + b - rect[axis]) / length;
          assert.equal(mayCover(lo, hi, screen, rect), keep);
        }
      }
    }
  }
});

// Compare a projected local box against independently transformed face
// vertices. The cheek lift depends on the already-displaced mouth.
function faceVertex(x, y, z, smile) {
  const lift = smile * Math.exp(-(((Math.abs(x) - 31) / 24) ** 2 + ((y + 62) / 19) ** 2));
  y += 6.71 * lift;
  x += Math.sign(x) * 2.63 * lift;
  const cheeks = smile * Math.exp(-(((Math.abs(x) - 43) / 18) ** 2 + ((y + 18) / 19) ** 2));
  return new Vector4(x, y + 2.96 * cheeks, z + 1.719 * cheeks, 1);
}

test('smiling actor bounds enclose every posed corner through mirrored, nonuniform joint scales', () => {
  const { projectionMatrix: vp, near, far } = new PerspectiveCamera(64, 716 / 416, 0.1, 100);
  // Reversed depth, cropped projection and an oblique clipping plane.
  vp.elements[10] = near / (far - near);
  vp.elements[14] = near * far / (far - near);
  vp.elements[8] = 0.21;
  vp.elements[9] = -0.18;
  vp.elements[2] = 0.03;
  vp.elements[6] = -0.01;
  for (const side of [-1, 1]) {
    const body = new Matrix4().makeRotationY(0.37).scale(new Vector3(side * 0.0012, 0.00096, 0.001));
    body.setPosition(0.43, -0.13, -1.7);
    for (const angle of [-1.2, -0.3, 0, 0.7, 1.5]) {
      const joint = new Matrix4().makeRotationFromEuler(new Euler(0.29, angle, -0.17));
      joint.setPosition(5, 28, 14);
      const world = body.clone().multiply(joint);
      const clip = vp.clone().multiply(world);
      const p = new Vector4(0, -40, 60, 1).applyMatrix4(clip).toArray();
      for (const smile of [-1, 0, 0.4, 1.05]) {
        const half = [43, 22, 9].map((h, i) => h + Math.abs(smile) * [2.64, 9.68, 1.72][i]);
        const r = p.map((_, i) =>
          half.reduce((sum, h, j) => {
            const k = 4 * j + i;
            return sum + Math.abs(clip.elements[k]) * h + Math.abs(vp.elements[k]) * 0.0001;
          }, 0),
        );
        const nearW = p[3] - r[3], farW = p[3] + r[3];
        assert.ok(nearW > 0.00001);
        const upperZ = ((p[2] + r[2]) / nearW) * 1.0001;
        for (const x of [-43, -31, 0, 31, 43])
          for (const y of [-62, -40, -18])
            for (const z of [51, 69]) {
              const q = faceVertex(x, y, z, smile).applyMatrix4(world).applyMatrix4(vp).toArray();
              q.forEach((v, i) => assert.ok(Math.abs(v - p[i]) <= r[i]));
              assert.ok(q[2] / q[3] <= upperZ);
              for (const i of [0, 1]) {
                const lo = p[i] - r[i], hi = p[i] + r[i];
                assert.ok(q[i] / q[3] >= Math.min(lo / nearW, lo / farW));
                assert.ok(q[i] / q[3] <= Math.max(hi / nearW, hi / farW));
              }
            }
      }
    }
  }
});

test('encode uses disjoint mip views, handles a changed input, and reuses bindings and pipelines', (t) => {
  if (!globalThis.GPUTextureUsage) {
    globalThis.GPUTextureUsage = { TEXTURE_BINDING: 4, STORAGE_BINDING: 8 };
    t.after(() => {
      delete globalThis.GPUTextureUsage;
    });
  }
  const draws = [],
    textures = [];
  let pipelines = 0,
    bindings = 0,
    destroyed = 0;
  const device = {
    createTexture(desc) {
      textures.push(desc);
      return { createView: (view = {}) => view, destroy: () => destroyed++ };
    },
    createShaderModule: ({ code }) => code,
    createComputePipeline({ compute }) {
      pipelines++;
      return { getBindGroupLayout: () => compute.module };
    },
    createBindGroup({ layout, entries }) {
      bindings++;
      return { layout, source: entries[0].resource, dest: entries[1].resource };
    },
  };
  let pipeline, group;
  const encoder = {
    beginComputePass: () => ({
      setPipeline(p) {
        pipeline = p;
      },
      setBindGroup(i, g) {
        group = g;
      },
      dispatchWorkgroups(w, h) {
        assert.equal(group.layout, pipeline.getBindGroupLayout(0));
        draws.push([group.source, group.dest, w, h]);
      },
      end() {},
    }),
  };
  assert.throws(() => createHiZ(device, 0, 3), RangeError);
  const pyramid = createHiZ(device, 35, 9);
  const a = {},
    b = {};
  pyramid.encode(encoder, a);
  assert.equal(textures[0].format, 'r32float');
  assert.deepEqual(textures[0].size, [17, 4]);
  assert.equal(textures[0].mipLevelCount, 5);
  assert.equal(draws[0][0], a);
  assert.deepEqual(
    draws.map((d) => d.slice(2)),
    [
      [3, 1],
      [1, 1],
      [1, 1],
      [1, 1],
      [1, 1],
    ],
  );
  draws.forEach(([source, dest], i) => {
    assert.deepEqual(dest, { baseMipLevel: i, mipLevelCount: 1 });
    if (i) assert.equal(source, draws[i - 1][1]);
  });
  pyramid.encode(encoder, a);
  assert.equal(bindings, 5);
  pyramid.encode(encoder, b);
  assert.equal(draws[10][0], b);
  assert.equal(bindings, 6);
  pyramid.destroy();
  const single = createHiZ(device, 1, 1);
  single.encode(encoder, a);
  assert.equal(draws.length, 16);
  single.destroy();
  assert.equal(destroyed, 2);
  assert.equal(pipelines, 2);
});

test('correlated projected bounds enclose all local and wind corners, including grazing oblique depth', () => {
  const signs = Array.from({ length: 8 }, (_, i) => new Vector3(i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1));
  const half = new Vector3(0.36, 0.27, 0.88);
  let tighterDepth = false, tighterXY = false;
  for (const tilt of [-0.47, 0, 0.47]) {
    const { projectionMatrix: vp, near, far } = new PerspectiveCamera(64, 716 / 416, 0.1, 100);
    vp.elements[10] = near / (far - near) - Math.abs(tilt);
    vp.elements[14] = near * far / (far - near);
    vp.elements[8] = 0.31;
    vp.elements[9] = -0.22;
    vp.elements[2] = tilt;
    vp.elements[6] = 0.3 * tilt;
    for (const angle of [-1.2, -0.55, 0, 0.7, 1.5])
      for (const side of [-1, 1])
        for (const distance of [1.4, 5, 60])
          for (const margin of [0.0001, 0.062]) {
            const world = new Matrix4().makeRotationFromEuler(new Euler(0.29, angle, -0.17));
            world.scale(new Vector3(side * 0.81, 0.55, 1.2)).setPosition(0.24, -0.28, -distance);
            const clip = vp.clone().multiply(world);
            const p = clip.elements.slice(12);
            const axes = half.toArray().map((h, j) => p.map((_, i) => h * clip.elements[4 * j + i]));
            const pad = p.map((_, i) => axes.reduce((s, _, j) => s + Math.abs(vp.elements[4 * j + i]) * margin, 0));
            const r = pad.map((h, i) => axes.reduce((s, a) => s + Math.abs(a[i]), h));
            const nearW = p[3] - r[3], farW = p[3] + r[3];
            assert.ok(nearW > 0.00001);
            for (const i of [0, 1, 2]) {
              const q = p[i] / p[3];
              const drift = axes.reduce((s, a) => s + Math.abs(a[i] - q * a[3]), 0);
              const radius = (drift + pad[i] + Math.abs(q) * pad[3]) / nearW;
              const lo = p[i] - r[i], hi = p[i] + r[i];
              const oldMin = Math.min(lo / nearW, lo / farW);
              const oldMax = Math.max(hi / nearW, hi / farW);
              const min = Math.max(q - radius, oldMin), max = Math.min(q + radius, oldMax);
              if (i === 2 && tilt && oldMax - max > 0.05) tighterDepth = true;
              if (i < 2 && oldMax - max > 0.05) tighterXY = true;
              for (const local of signs)
                for (const wind of signs) {
                  const v = local.clone().multiply(half).applyMatrix4(world).addScaledVector(wind, margin);
                  const corner = new Vector4(v.x, v.y, v.z, 1).applyMatrix4(vp);
                  const value = corner.getComponent(i) / corner.w;
                  assert.ok(value >= min - 1e-12 && value <= max + 1e-12);
                }
            }
          }
  }
  assert.ok(tighterDepth && tighterXY);
});
