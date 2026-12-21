import { SphereGeometry } from 'three';
import { glass } from '../eggs/silvered-glass.js';
import { captureProbe, probeCameras, probeTarget } from './streetscape.js';

// A curved mirror looking into a 512 px cube. Where the reflected ray
// crosses the painted brick, replace the distant cube texels with the
// orthographic capture. Both contain the actual garden in its current light.
const silver = `
struct Eye {
  vp: mat4x4f, viewport: vec4f, position: vec3f,
}
struct Mirror {
  center: vec3f, wall: vec3f,
  facing: vec3f, width: f32, across: vec3f, height: f32,
}
struct Vertex {
  @builtin(position) clip: vec4f,
  @location(0) local: vec3f,
}
@group(0) @binding(0) var<uniform> eye: Eye;
@group(0) @binding(1) var<uniform> mirror: Mirror;
@group(0) @binding(2) var garden: texture_cube<f32>;
@group(0) @binding(3) var paint: texture_2d<f32>;
@group(0) @binding(4) var tap: sampler;
@group(0) @binding(5) var brush: sampler;

@vertex fn vertex(@location(0) local: vec3f) -> Vertex {
  return Vertex(eye.vp * vec4f(mirror.center + local, 1.), local);
}

@fragment fn fragment(v: Vertex) -> @location(0) vec4f {
  // Stay in sphere-relative coordinates for the normal and the hit.
  // At full magnification a small change in a normal moves the glint.
  let n = normalize(v.local);
  let incident = normalize((mirror.center - eye.position) + v.local);
  let ray = reflect(incident, n);
  let room = textureSample(garden, tap, vec3f(-ray.x, ray.yz)).rgb;
  let toward = -dot(ray, mirror.facing);
  let delta = (mirror.center - mirror.wall) + v.local;
  let hit = delta + ray * (dot(delta, mirror.facing) / max(.01, toward));
  // The render target's top row is the top of the painting.
  let uv = vec2f(dot(hit, mirror.across) / mirror.width, -hit.y / mirror.height) + .5;
  let brick = textureSample(paint, brush, uv).rgb;
  let edge = max(abs(uv.x - .5), abs(uv.y - .5));
  let weight = select(0., 1. - smoothstep(.476, .5, edge), toward > .01);
  var color = mix(room, brick, weight);
  let rim = pow(1. - saturate(-dot(n, incident)), 4.);
  color *= 1.55 - .46 * max(color.r, max(color.g, color.b));
  return vec4f(color * vec3f(1.05, 1., 1.01) + rim * vec3f(.23, .28, .36), 1.);
}`;

function silverPipeline(device, format, depthFormat, samples) {
  const module = device.createShaderModule({ label: 'Silvered glass', code: silver });
  return device.createRenderPipeline({
    label: 'Gazing ball',
    layout: 'auto',
    vertex: {
      module, entryPoint: 'vertex',
      buffers: [{ arrayStride: 12, attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x3' }] }],
    },
    primitive: { cullMode: 'back' },
    multisample: { count: samples },
    depthStencil: { format: depthFormat, depthWriteEnabled: true, depthCompare: 'greater-equal' },
    fragment: { module, entryPoint: 'fragment', targets: [{ format }] },
  });
}

function fixedBuffer(device, usage, data) {
  const buffer = device.createBuffer({ label: 'Gazing ball', size: data.byteLength, usage, mappedAtCreation: true });
  new data.constructor(buffer.getMappedRange()).set(data);
  buffer.unmap();
  return buffer;
}

export function createGazingBall(state, format, depthFormat, createView) {
  const { device } = state;
  let resources, light = -1;
  function build() {
    const { bounds, normal, right, midpoint, size } = glass;
    const geometry = new SphereGeometry(bounds.radius, 128, 80);
    const mirror = new Float32Array(16);
    bounds.center.toArray(mirror, 0);
    midpoint.toArray(mirror, 4);
    normal.toArray(mirror, 8);
    mirror[11] = size.x;
    right.toArray(mirror, 12);
    mirror[15] = size.y;
    return {
      pipeline: silverPipeline(device, format, depthFormat, state.pairedEye ? 1 : 4),
      vertex: fixedBuffer(device, GPUBufferUsage.VERTEX, geometry.attributes.position.array),
      index: fixedBuffer(device, GPUBufferUsage.INDEX, geometry.index.array),
      count: geometry.index.count,
      uniform: fixedBuffer(device, GPUBufferUsage.UNIFORM, mirror),
      cameras: probeCameras(bounds.center.toArray(), bounds.radius),
      cube: probeTarget(device, format, 512, 'Garden environment'),
      brush: device.createSampler({
        minFilter: 'linear', magFilter: 'linear', mipmapFilter: 'linear', maxAnisotropy: 4,
      }),
    };
  }

  // First visit only. No extra camera allocations on the street, and no
  // recapture when turning the view or lingering over the hidden fish.
  function capture(common, gain, frame) {
    if (!glass?.ball.visible || Math.abs(common.skyGain.value - light) < .06) return;
    const r = resources ??= build();
    const garden = createView(state, 'garden', r.cube.size, r.cube.size);
    try {
      captureProbe(state, garden, r.cameras, common, gain, frame + .5, r.cube);
    } finally {
      garden.destroy();
    }
    // Only the color texture needs to outlive the paint capture. Return
    // the temporary depth, visibility, and draw buffers immediately.
    const wall = createView(state, 'mural', 2560, 704);
    try {
      captureProbe(state, wall, [glass.wallView], common, gain, frame + .875);
      r.paint?.destroy();
      r.paint = wall.image;
      r.group = null;
      light = common.skyGain.value;
    } finally {
      wall.destroy(r.paint === wall.image);
    }
  }

  function draw(pass, eye) {
    if (!glass?.ball.visible || !resources?.paint) return;
    const r = resources;
    if (!r.group || r.eye !== eye) {
      r.eye = eye;
      r.group = device.createBindGroup({
        layout: r.pipeline.getBindGroupLayout(0),
        entries: [
          { buffer: eye }, { buffer: r.uniform }, r.cube.view, r.paint.createView(), state.sampler, r.brush,
        ].map((resource, binding) => ({ binding, resource })),
      });
    }
    pass.setPipeline(r.pipeline);
    pass.setBindGroup(0, r.group);
    pass.setVertexBuffer(0, r.vertex);
    pass.setIndexBuffer(r.index, 'uint16');
    pass.drawIndexed(r.count);
  }

  function destroy() {
    if (!resources) return;
    const { uniform, index, vertex, cube, paint } = resources;
    for (const node of [uniform, index, vertex, cube.texture, paint]) node?.destroy();
    resources = undefined;
    light = -1;
  }
  return { capture, draw, destroy };
}
