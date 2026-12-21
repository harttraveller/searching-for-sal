import {
  FloatType,
  HalfFloatType,
  UnsignedByteType,
  RedFormat,
  RGFormat,
  RGBAFormat,
  RepeatWrapping,
  MirroredRepeatWrapping,
  NearestFilter,
  LinearFilter,
  NearestMipmapNearestFilter,
  NearestMipmapLinearFilter,
  LinearMipmapLinearFilter,
} from 'three';

// Linear sampling in the source's numeric space. The oversized triangle
// maps the destination texel centres onto the preceding mip, top to bottom.
const mipShader = `
struct Corner {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
}
@vertex fn vertex(@builtin(vertex_index) i: u32) -> Corner {
  let uv = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
  return Corner(vec4f(uv * vec2f(2, -2) + vec2f(-1, 1), 0, 1), uv);
}
@group(0) @binding(0) var image: texture_2d<f32>;
@group(0) @binding(1) var linearSampler: sampler;
@fragment fn fragment(@location(0) uv: vec2f) -> @location(0) vec4f {
  return textureSampleLevel(image, linearSampler, uv, 0.0);
}`;

function address(wrap) {
  if (wrap === RepeatWrapping) return 'repeat';
  if (wrap === MirroredRepeatWrapping) return 'mirror-repeat';
  return 'clamp-to-edge';
}

// DataTexture is already in the requested channel order. writeTexture
// accepts tightly packed rows (no 256-byte staging pitch). Flip AO masks
// in strips. writeTexture snapshots the strip before we reuse its bytes.
function writeData(queue, gpu, texture, image, width, height, channels) {
  const { data } = image;
  const row = width * channels * data.BYTES_PER_ELEMENT;
  const alignment = texture.unpackAlignment || 1;
  const stride = Math.ceil(row / alignment) * alignment;
  const bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  if (!texture.flipY || height === 1) {
    queue.writeTexture({ texture: gpu }, bytes, { bytesPerRow: stride }, [width, height]);
    return;
  }
  const rows = Math.min(height, Math.max(1, Math.floor((256 << 10) / stride)));
  const flipped = new Uint8Array(stride * rows);
  for (let y = 0; y < height; y += rows) {
    const count = Math.min(rows, height - y);
    for (let i = 0; i < count; i++) {
      const source = (height - 1 - y - i) * stride;
      flipped.set(bytes.subarray(source, source + row), i * stride);
    }
    queue.writeTexture(
      { texture: gpu, origin: [0, y] },
      flipped.subarray(0, count * stride),
      { bytesPerRow: stride },
      [width, count],
    );
  }
}

// get() copies changed base levels and returns the rendering bind group.
// After collecting all cameras, call flush() BEFORE submitting their draws.
// Limit the number of unsubmitted passes. On Firefox/Metal a large first
// upload can exhaust native command buffers and lose the entire device.
const maxMipPasses = 128;

export function createTextures(device, onEvict, stageImages = false) {
  const { queue } = device;
  const layout = device.createBindGroupLayout({
    label: 'Diffuse map',
    entries: [
      { binding: 0, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } },
      { binding: 1, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } },
    ],
  });
  const cache = new Map(),
    samplers = new Map(),
    pipelines = new Map(),
    pending = new Set(),
    pinned = new Set(),
    retired = [];
  // No animation or print-resizing runs between collection and submission
  // of a startup view. Keep references only until that view's upload.
  const copies = new Map();
  let liveBytes = 0;
  const white = {
    image: { data: new Uint8Array([255, 255, 255, 255]), width: 1, height: 1 },
    format: RGBAFormat,
    type: UnsignedByteType,
    minFilter: LinearFilter,
    magFilter: LinearFilter,
  };
  pinned.add(white);
  function estimateBytes(width, height, format, mips) {
    const bpp = format.startsWith('rgba') ? (format.endsWith('16float') ? 8 : format.endsWith('32float') ? 16 : 4)
      : format.startsWith('rg') ? (format.endsWith('16float') ? 4 : format.endsWith('32float') ? 8 : 2)
      : format.endsWith('16float') ? 2 : format.endsWith('32float') ? 4 : 1;
    return Math.ceil(width * height * bpp * (mips > 1 ? 1.333334 : 1));
  }
  function pin(texture) {
    if (texture) pinned.add(texture);
  }
  function bind(view, sampler) {
    return device.createBindGroup({
      layout,
      entries: [
        { binding: 0, resource: view },
        { binding: 1, resource: sampler },
      ],
    });
  }
  function samplerFor(texture) {
    const { wrapS, wrapT, minFilter: min, magFilter: mag } = texture;
    const linearMip = min === LinearMipmapLinearFilter || min === NearestMipmapLinearFilter;
    const nearest =
      min === NearestFilter || min === NearestMipmapNearestFilter || min === NearestMipmapLinearFilter;
    const aniso =
      !nearest && linearMip && mag !== NearestFilter
        ? Math.min(16, Math.max(1, Math.floor(texture.anisotropy || 1)))
        : 1;
    const key = [wrapS, wrapT, min, mag, aniso].join('/');
    if (!samplers.has(key))
      samplers.set(
        key,
        device.createSampler({
          addressModeU: address(wrapS),
          addressModeV: address(wrapT),
          minFilter: nearest ? 'nearest' : 'linear',
          magFilter: mag === NearestFilter ? 'nearest' : 'linear',
          mipmapFilter: linearMip ? 'linear' : 'nearest',
          maxAnisotropy: aniso,
        }),
      );
    return samplers.get(key);
  }
  function release(texture, shutdown = false, notify = true) {
    const row = cache.get(texture);
    if (!row) return;
    pending.delete(row);
    copies.delete(row);
    liveBytes -= row.bytes + (row.spare?.bytes ?? 0);
    // An invisible member of a cached bundle still binds its texture,
    // even for a zero-instance draw. Flag every binding of this allocation,
    // including any older sampler, before the next bundle replay.
    if (shutdown) {
      row.gpu.destroy();
      row.spare?.gpu.destroy();
    } else if (onEvict) {
      row.lifetime.retired = true;
      if (row.spare) row.spare.lifetime.retired = true;
      retired.push(row.gpu);
      if (row.spare) retired.push(row.spare.gpu);
      if (notify) onEvict();
    }
    cache.delete(texture);
    texture.removeEventListener?.('dispose', dispose);
  }
  function dispose(event) {
    const row = cache.get(event.target);
    if (row && event.target.userData?.switchingPrint) {
      pending.delete(row);
      copies.delete(row);
      row.switching = true;
    } else release(event.target);
  }
  function matches(row, width, height, format, mips) {
    return row.width === width && row.height === height && row.format === format && row.mips === mips;
  }
  function get(texture, frame) {
    // On first use every visible sheet needs its own ink, even when several
    // enter view together. prints.js budgets promotion to reading resolution.
    texture?.userData?.ensure?.();
    if (!texture?.image || texture.isRenderTargetTexture) texture = white;
    let row = cache.get(texture);
    const version = texture.version,
      source = texture.source?.version;
    const fresh = row && !row.switching && row.version === version && row.source === source;
    if (fresh && row.image === texture.image) {
      if (frame !== undefined) row.frame = frame;
      return row.group;
    }
    const image = texture.image;
    const width = image.naturalWidth ?? image.width,
      height = image.naturalHeight ?? image.height;
    if (!width || !height) return get(white, frame);
    if (fresh && row.image === image && row.width === width && row.height === height) {
      row.frame = frame;
      return row.group;
    }
    const channels = texture.format === RedFormat ? 1 : texture.format === RGFormat ? 2 : 4;
    let type = '8unorm';
    if (texture.type === HalfFloatType) type = '16float';
    else if (texture.type === FloatType && device.features.has('float32-filterable')) type = '32float';
    else if (texture.type !== UnsignedByteType)
      throw Error('Unsupported filtered texture type for ' + texture.name);
    // render.js uses raw sRGB-encoded numbers for color and R8 for ink.
    // An -srgb texture would decode the values a second time on sampling.
    const format = (channels === 1 ? 'r' : channels === 2 ? 'rg' : 'rgba') + type;
    const mips =
      texture.generateMipmaps && texture.minFilter !== LinearFilter && texture.minFilter !== NearestFilter
        ? 1 + Math.floor(Math.log2(Math.max(width, height)))
        : 1;
    let spare;
    if (row && !matches(row, width, height, format, mips)) {
      if (row.switching) {
        // Only print switches can keep a spare. Retain the GPU storage
        // for the other size, never another canvas or a chain of sizes.
        // A redraw can change pixels, so always upload and regenerate mips.
        spare = row;
        row = spare.spare;
        spare.spare = spare.image = null;
        if (row && !matches(row, width, height, format, mips)) {
          liveBytes -= row.bytes;
          if (onEvict) {
            row.lifetime.retired = true;
            retired.push(row.gpu);
            onEvict();
          }
          row = null;
        }
      } else {
        release(texture);
        row = null;
      }
    }
    if (!row) {
      const gpu = device.createTexture({
        label: texture.name || 'Diffuse',
        size: [width, height],
        format,
        mipLevelCount: mips,
        usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT,
      });
      const bytes = estimateBytes(width, height, format, mips);
      liveBytes += bytes;
      row = { gpu, width, height, format, mips, bytes, view: gpu.createView(), lifetime: { retired: false } };
      if (!spare) {
        cache.set(texture, row);
        texture.addEventListener?.('dispose', dispose);
      }
    }
    if (spare) {
      row.spare = spare;
      cache.set(texture, row);
    }
    row.switching = false;
    const sampler = samplerFor(texture);
    if (row.sampler !== sampler) {
      row.sampler = sampler;
      row.group = bind(row.view, sampler);
      if (onEvict) row.group.lifetime = row.lifetime;
    }
    if (image.data) writeData(queue, row.gpu, texture, image, width, height, channels);
    else {
      // Game canvases and untagged WebPs are sRGB. Match the source color
      // space and use straight alpha unless the material asks for premultiplication.
      const args = [
        { source: image, flipY: texture.flipY },
        { texture: row.gpu, colorSpace: 'srgb', premultipliedAlpha: texture.premultiplyAlpha },
        [width, height],
      ];
      if (stageImages) copies.set(row, args);
      else queue.copyExternalImageToTexture(...args);
    }
    if (mips > 1) pending.add(row);
    Object.assign(row, { frame, version, source, image });
    return row.group;
  }

  let module, pipelineLayout, linear;
  function mipDescriptor(format) {
    module ??= device.createShaderModule({ label: 'Diffuse mipmaps', code: mipShader });
    pipelineLayout ??= device.createPipelineLayout({ bindGroupLayouts: [layout] });
    linear ??= device.createSampler({ minFilter: 'linear', magFilter: 'linear' });
    return {
      label: 'Diffuse mipmaps ' + format,
      layout: pipelineLayout,
      vertex: { module, entryPoint: 'vertex' },
      fragment: { module, entryPoint: 'fragment', targets: [{ format }] },
    };
  }
  // Compile one format at a time, before shadow baking starts uploading
  // artwork and single-channel lettering. Tools can still request on demand.
  async function prepare(checkpoint) {
    for (const format of ['rgba8unorm', 'r8unorm']) {
      if (pipelines.has(format)) continue;
      await checkpoint?.('Diffuse mipmaps ' + format);
      pipelines.set(format, await device.createRenderPipelineAsync(mipDescriptor(format)));
    }
  }
  function mipPipeline(format) {
    if (!pipelines.has(format)) pipelines.set(format, device.createRenderPipeline(mipDescriptor(format)));
    return pipelines.get(format);
  }
  function mipChain(gpu) {
    const pipeline = mipPipeline(gpu.format);
    const steps = [];
    let view = gpu.createView({ baseMipLevel: 0, mipLevelCount: 1 });
    for (let i = 1; i < gpu.mipLevelCount; i++) {
      const group = bind(view, linear);
      view = gpu.createView({ baseMipLevel: i, mipLevelCount: 1 });
      const target = { colorAttachments: [{ view, loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0] }] };
      steps.push({ group, target });
    }
    return (encoder) => {
      for (const { group, target } of steps) {
        const pass = encoder.beginRenderPass(target);
        pass.setPipeline(pipeline);
        pass.setBindGroup(0, group);
        pass.draw(3);
        pass.end();
      }
    };
  }
  // Keep each image's mip chain together. Consume only this batch so a
  // startup checkpoint can stop before the next command buffer is encoded.
  function submitMipBatch() {
    const encoder = device.createCommandEncoder({ label: 'Diffuse mipmaps' });
    let recorded = 0;
    for (const row of pending) {
      const passes = row.mips - 1;
      if (recorded && recorded + passes > maxMipPasses) break;
      mipChain(row.gpu)(encoder);
      recorded += passes;
      pending.delete(row);
    }
    queue.submit([encoder.finish()]);
    return recorded;
  }
  function flush() {
    if (copies.size) {
      for (const args of copies.values()) queue.copyExternalImageToTexture(...args);
      copies.clear();
    }
    let total = 0;
    while (pending.size) total += submitMipBatch();
    return total;
  }
  async function flushStartup(checkpoint, last = false) {
    // Bound both the count of tiny labels and the bytes of large posters.
    // A single source stays whole. Charge four bytes even for single-channel ink.
    const images = copies.size;
    while (copies.size) {
      let bytes = 0, n = 0;
      for (const [row, args] of copies) {
        const size = row.width * row.height * 4;
        if (n && (n >= 32 || bytes + size > 8 * 1024 * 1024)) break;
        queue.copyExternalImageToTexture(...args);
        copies.delete(row);
        bytes += size;
        n++;
      }
      await checkpoint(`Artwork ${images - copies.size}/${images}`, true);
    }
    if (last) stageImages = false;
    const count = pending.size;
    let total = 0;
    while (pending.size) {
      total += submitMipBatch();
      await checkpoint(`Texture details ${count - pending.size}/${count}`, true);
    }
    return total;
  }
  function evict(frame, budgetBytes = 180 << 20, maxAge = 360) {
    if (!onEvict || liveBytes <= budgetBytes) return 0;
    const candidates = [];
    for (const [tex, row] of cache) {
      if (pinned.has(tex) || row.frame === undefined) continue;
      // Startup shadow-bake textures carry negative frames; evict them once
      // the player has settled into play if unused, and evict idle room textures.
      if ((row.frame < 0 && frame >= 180) || (row.frame >= 0 && frame - row.frame > maxAge)) {
        candidates.push([row.frame, tex]);
      }
    }
    if (!candidates.length) return 0;
    candidates.sort((a, b) => a[0] - b[0]);
    // Turning back can rebuild thousands of mip levels for tiny labels.
    // Keep the most recently seen small images a little longer, within
    // a shared allowance. Exclude shadow-only images and print pairs.
    let allowance = Math.min(4 << 20, budgetBytes / 32);
    for (let i = candidates.length - 1; i >= 0 && allowance > 0; --i) {
      const [when, tex] = candidates[i];
      if (when < 0 || frame - when > maxAge * 4) break;
      const row = cache.get(tex);
      if (row.spare || row.bytes > (32 << 10) || row.bytes > allowance) continue;
      allowance -= row.bytes;
      candidates[i] = null;
    }
    const targetBytes = budgetBytes * 0.78;
    let evicted = 0;
    for (const candidate of candidates) {
      if (liveBytes <= targetBytes) break;
      if (!candidate) continue;
      release(candidate[1], false, false);
      evicted++;
    }
    if (evicted) onEvict();
    return evicted;
  }
  function drainRetired() {
    return retired.length ? retired.splice(0) : [];
  }
  function destroy() {
    for (const texture of cache.keys()) release(texture, true);
    for (const gpu of retired.splice(0)) gpu.destroy();
    samplers.clear();
    pipelines.clear();
  }
  function view(texture, frame) {
    get(texture, frame);
    return cache.get(texture).view;
  }
  return { layout, prepare, get, view, pin, evict, drainRetired, flush, flushStartup, mipChain, destroy };
}
