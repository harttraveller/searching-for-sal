// Synthetic raster-only probe. Same triangles, width, height, clear values
// and ramp on both APIs. R = coverage, G/B = smooth colour, depth is
// projection-space slope. No tone curve, fog, materials or texture units.
import { existsSync, mkdirSync, mkdtempSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { pairLayout } from '../../src/gpu/paired.js';

const puppeteer = createRequire(new URL('../claude/package.json', import.meta.url))('puppeteer-core');
const executablePath = process.env.CLAUDE_CHROME || [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/opt/pw-browsers/chromium',
].find(existsSync);
if (!executablePath) throw Error('Set CLAUDE_CHROME to Chrome or Chromium');

// Three 128-pixel panels. Use the game's viewport/scissor positions and
// attachment size. The shader below assumes this fixed, even panel width.
const w = 384, h = 128;
const pair = pairLayout(w, h);
const layouts = [0, 1].map((i) => {
  const settings = {};
  pair.set({
    setViewport(...args) { settings.viewport = args; },
    setScissorRect(...args) { settings.scissor = args; },
  }, i);
  return settings;
});

const root = resolve(import.meta.dirname, '../../.local/gpu-work');
mkdirSync(root, { recursive: true });
const temp = mkdtempSync(resolve(root, 'grid-'));
const html = resolve(temp, 'grid.html');
writeFileSync(html, '<!doctype html><title>Coverage check</title>');
let browser;
try {
  browser = await puppeteer.launch({
    executablePath,
    args: ['--enable-gpu', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])],
    pipe: true,
  });
  const page = await browser.newPage();
  await page.goto(pathToFileURL(html).href);
  const result = await page.evaluate(probe, { w, h, size: pair.size, layouts });
  console.log(JSON.stringify({ browser: await browser.version(), ...result }, null, 2));
} finally {
  await browser?.close();
  unlinkSync(html);
  rmdirSync(temp);
}

async function probe({ w, h, layouts, size }) {
  const pix = w * h;
  const points = [];
  function tri(a, b, c) {
    for (const [x, y] of [a, b, c]) points.push(x / w, y / h);
  }
  function quad(a, b, c, d) {
    tri(a, b, c);
    tri(a, c, d);
  }
  for (let i = 0; i < 24; i++) {
    const x = 4.273 + i * 5.074, r = 0.21 + i * 0.074;
    quad([x, 11.382], [x + r, 11.382], [x + r - 2.468, 111.116], [x - 2.468, 111.116]);
  }
  quad([4.105, 38.42], [122.37, 13.102], [122.37, 14.843], [4.105, 40.16]);
  quad([132.015, 20.831], [249.554, 36.101], [239.163, 92.598], [166.278, 110.547]);
  for (let i = 0; i < 15; i++) {
    const x = 319.153, y = 82.682, t = i * Math.PI / 14, a = 40 + 10 * (i % 3);
    const at = (angle, r) => [x + r * Math.cos(angle), y - r * Math.sin(angle)];
    quad([x, y], at(t - 0.069, a * 0.52), at(t, a), at(t + 0.069, a * 0.52));
  }
  // WebGL resolves to a single readable image. Sample the depth texture
  // into the red channel separately to compare the same 8-bit precision.
  const data = new Float32Array(points);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const gl = canvas.getContext("webgl2", { antialias: false, powerPreference: "high-performance" });
  if (!gl) throw Error("No WebGL 2 context");
  gl.disable(gl.DITHER);
  const fb = gl.createFramebuffer(), ms = gl.createFramebuffer();
  let depthTexture;
  for (const [att, fmt] of [[gl.COLOR_ATTACHMENT0, gl.RGBA8], [gl.DEPTH_ATTACHMENT, gl.DEPTH_COMPONENT32F]]) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms);
    const rb = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 2, fmt, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, att, gl.RENDERBUFFER, rb);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    const tx = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tx);
    gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, att, gl.TEXTURE_2D, tx, 0);
    if (att === gl.DEPTH_ATTACHMENT) depthTexture = tx;
  }
  const program = (vert, frag) => {
    const p = gl.createProgram();
    for (const [k, body] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(k);
      gl.shaderSource(s, "#version 300 es\nprecision highp float;\n" + body);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
  };
  gl.bindFramebuffer(gl.FRAMEBUFFER, ms);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error("WebGL multisample framebuffer incomplete");
  const samples = gl.getParameter(gl.SAMPLES);
  gl.bindTexture(gl.TEXTURE_2D, null);
  program("layout(location=0)in vec2 uv; out vec2 s; void main(){s=uv;gl_Position=vec4(2.*uv.x-1.,1.-2.*uv.y,2.*(.12+.25*uv.x+.46*uv.y)-1.,1.);}", "in vec2 s; out vec4 c; void main(){c=vec4(1.,s,1.);}");
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.ALWAYS);
  gl.clearDepth(0);
  gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, data.length / 2);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fb);
  gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  const read = () => {
    const buf = new Uint8Array(pix * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    if (gl.getError()) throw Error("WebGL readback");
    return buf;
  };
  const glColor = read();
  gl.disable(gl.DEPTH_TEST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, depthTexture);
  program("void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}", "uniform highp sampler2D tex;out vec4 c;void main(){c=vec4(texelFetch(tex,ivec2(gl_FragCoord.xy),0).x,0.,0.,1.);}");
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  const glDepth = read();
  const ad = await navigator.gpu?.requestAdapter({ powerPreference: "high-performance" });
  if (!ad || ad.info?.isFallbackAdapter) throw Error("No hardware WebGPU adapter");
  const d = await ad.requestDevice();
  const positions = d.createBuffer({ size: data.byteLength, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.VERTEX });
  d.queue.writeBuffer(positions, 0, data);
  async function gpu(paired) {
    d.pushErrorScope("validation");
    const width = paired ? size[0] : w, height = paired ? size[1] : h, count = paired ? 1 : 4;
    const module = d.createShaderModule({ code: `
struct V { @builtin(position) p:vec4f,@location(0)uv:vec2f }
@vertex fn vs(@location(0) uv:vec2f)->V{
 return V(vec4f(2.*uv.x-1.,1.-2.*uv.y,.12+.25*uv.x+.46*uv.y,1.),uv);
}
@fragment fn fs(v:V)->@location(0) vec4f {
 var uv=v.uv;
 ${paired ? "uv+=(dpdxFine(uv)-dpdyFine(uv))*select(-.25,.25,v.p.x>=386.);" : ""}
 return vec4f(1.,uv,1.);
}
@group(0) @binding(0) var color:${paired ? "texture_2d<f32>" : "texture_multisampled_2d<f32>"};
@group(0) @binding(1) var depth:${paired ? "texture_depth_2d" : "texture_depth_multisampled_2d"};
@group(0) @binding(2) var<storage,read_write> values:array<u32>;
@compute @workgroup_size(8,8) fn resolve(@builtin(global_invocation_id) id:vec3u) {
 let p=vec2i(id.xy)+vec2i(${paired ? 2 : 0});
 let c=${paired ? ".5*(textureLoad(color,p,0)+textureLoad(color,p+vec2i(384,0),0))" : ".25*(textureLoad(color,p,0)+textureLoad(color,p,1)+textureLoad(color,p,2)+textureLoad(color,p,3))"};
 let z=textureLoad(depth,p,${paired ? 0 : 1});
 values[id.y*384u+id.x]=pack4x8unorm(vec4f(c.rgb,z));
}` });
    const tex = (format) => d.createTexture({
      format, sampleCount: count, size: [width, height],
      usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
    }).createView();
    const color = tex("rgba8unorm"), depth = tex("depth32float");
    const pipeline = d.createRenderPipeline({
      layout: 'auto',
      vertex: {
        module, entryPoint: 'vs',
        buffers: [{ arrayStride: 8, attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x2' }] }],
      },
      fragment: { module, entryPoint: 'fs', targets: [{ format: 'rgba8unorm' }] },
      depthStencil: { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'always' },
      multisample: { count },
    });
    const compute = d.createComputePipeline({ layout: 'auto', compute: { module, entryPoint: 'resolve' } });
    const dst = d.createBuffer({ size: pix * 4, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC });
    const buf = d.createBuffer({ size: pix * 4, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
    const group = d.createBindGroup({
      layout: compute.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: color },
        { binding: 1, resource: depth },
        { binding: 2, resource: { buffer: dst } },
      ],
    });
    const enc = d.createCommandEncoder();
    const p = enc.beginRenderPass({
      colorAttachments: [{ view: color, loadOp: 'clear', storeOp: 'store' }],
      depthStencilAttachment: { view: depth, depthClearValue: 0, depthLoadOp: 'clear', depthStoreOp: 'store' },
    });
    p.setPipeline(pipeline);
    p.setVertexBuffer(0, positions);
    if (paired) {
      for (const { viewport, scissor } of layouts) {
        p.setViewport(...viewport);
        p.setScissorRect(...scissor);
        p.draw(data.length / 2);
      }
    } else p.draw(data.length / 2);
    p.end();
    const c = enc.beginComputePass();
    c.setPipeline(compute);
    c.setBindGroup(0, group);
    c.dispatchWorkgroups(w / 8, h / 8);
    c.end();
    enc.copyBufferToBuffer(dst, 0, buf, 0, pix * 4);
    d.queue.submit([enc.finish()]);
    const err = await d.popErrorScope();
    if (err) throw Error(err.message);
    await buf.mapAsync(GPUMapMode.READ);
    const bytes = new Uint8Array(buf.getMappedRange().slice(0));
    buf.unmap();
    buf.destroy();
    dst.destroy();
    return bytes;
  }
  // WebGL rows start at the bottom. In WebGPU the fourth byte carries
  // depth, while the first three carry the resolved color.
  const compare = (b) => ["rail", "desk", "leaf"].map((shape, i) => {
    let coverage = 0, color = 0, depth = 0, depthEdge = 0, greenBlue = 0;
    for (let y = 0; y < h; y++) for (let x = i * 128; x < (i + 1) * 128; x++) {
      const p = 4 * (y * w + x), q = 4 * ((h - 1 - y) * w + x);
      coverage += b[p] !== glColor[q];
      color += b[p] !== glColor[q] || b[p + 1] !== glColor[q + 1] || b[p + 2] !== glColor[q + 2];
      greenBlue += Math.abs(b[p + 1] - glColor[q + 1]) + Math.abs(b[p + 2] - glColor[q + 2]);
      depth += b[p + 3] !== glDepth[q];
      depthEdge += (b[p + 3] === 0) !== (glDepth[q] === 0);
    }
    return { shape, coverage, color, depth, depthEdge, greenBlue };
  });
  return { samples, pixels: pix, native: compare(await gpu(false)), paired: compare(await gpu(true)) };
}
