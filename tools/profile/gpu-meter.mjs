// Puppeteer serializes this function into an isolated profiler page before
// the game loads. Keep its helpers inside the function. The playable build
// never requests a profiling feature or sees these wrappers.
export function installGpuMeter(timed, scope = globalThis) {
  const prototype = scope.GPUAdapter?.prototype;
  if (!prototype?.requestDevice) return;
  const request = prototype.requestDevice;
  prototype.requestDevice = async function (descriptor = {}) {
    const features = new Set(descriptor.requiredFeatures);
    if (timed && this.features.has('timestamp-query')) features.add('timestamp-query');
    const device = await request.call(this, { ...descriptor, requiredFeatures: [...features] });
    scope.salGpuMeter = meter(device);
    return device;
  };

  function meter(device) {
    const canTime = timed && device.features.has('timestamp-query');
    const makeBuffer = device.createBuffer.bind(device);
    const makeTexture = device.createTexture.bind(device);
    const makeEncoder = device.createCommandEncoder.bind(device);
    const usage = scope.GPUBufferUsage;
    const memory = allocations();
    // The game's explicit diagnostic readback and this meter's own query
    // buffers stay outside the allocation counts.
    device.createBuffer = (options) => {
      const buffer = makeBuffer(options);
      if (!(options.usage & usage.MAP_READ)) memory.track(buffer, 'buffers', buffer.size);
      return buffer;
    };
    device.createTexture = (options) => {
      const texture = makeTexture(options);
      memory.track(texture, 'textures', textureBytes(texture));
      return texture;
    };

    // Resolve complete query pages after the existing drain. No per-frame
    // submission, map, wait or query reuse. A very long run reports its
    // truncated tail rather than recycling in-flight slots or stalling.
    const pairs = 1024, pageLimit = 64;
    let block;
    function queryPage(i) {
      return (block.pages[i] ??= device.createQuerySet({
        label: 'Profiler pass timestamps', type: 'timestamp', count: 2 * pairs,
      }));
    }
    function begin(n) {
      block = {
        pages: [], labels: [], indices: [], omitted: 0, incomplete: new Set(),
        frames: n, current: -1, before: memory.live(),
      };
      if (canTime) {
        // Budget for the common case before the first timed frame.
        const pages = Math.min(pageLimit, Math.ceil(n * 32 / pairs));
        for (let i = 0; i < pages; i++) queryPage(i);
      }
    }
    function frame(index) {
      block.current = index;
    }
    if (canTime) device.createCommandEncoder = (options) => {
      const encoder = makeEncoder(options);
      if (!block || block.current < 0) return encoder;
      const group = options?.label;
      let camera = '', visibility = 0, color = 0;
      function name(pass) {
        const label = pass.label || '';
        const match = /^(eye|west|east|wet|silver|streetscape) (color|visibility|depth|reproject)$/.exec(label);
        if (match) {
          if (camera !== match[1]) {
            camera = match[1];
            visibility = color = 0;
          }
          if (match[2] === 'depth') return camera + '/depth';
          if (match[2] === 'reproject') return camera + '/reproject';
          const phase = match[2] === 'visibility' ? ++visibility : ++color;
          return camera + '/' + match[2] + '-' + phase;
        }
        if (label === 'Hi-Z') return (camera || 'other') + '/Hi-Z';
        if (label === 'Wind') return 'animation/wind';
        if (label === 'meter' || label === 'adapt') return 'exposure/' + label;
        if (group === 'Sun bake') return 'sun/bake';
        if (group === 'Diffuse mipmaps') return 'textures/mipmaps';
        if (!label && pass.depthStencilAttachment && !pass.colorAttachments?.length) return 'sun/moving';
        if (!label && camera && pass.colorAttachments?.length) return camera + '/mipmaps';
        if (label) return 'post/' + label;
        return 'other/' + (group || 'unlabelled');
      }
      for (const method of ['beginRenderPass', 'beginComputePass']) {
        const original = encoder[method];
        encoder[method] = (pass = {}) => {
          const i = block.labels.length;
          if (pass.timestampWrites || i >= pairs * pageLimit) {
            block.omitted++;
            block.incomplete.add(block.current);
            return original.call(encoder, pass);
          }
          const offset = 2 * (i % pairs);
          const timestampWrites = {
            querySet: queryPage(Math.floor(i / pairs)),
            beginningOfPassWriteIndex: offset,
            endOfPassWriteIndex: offset + 1,
          };
          block.labels.push(name(pass));
          block.indices.push(block.current);
          // Mip passes reuse their original descriptor for future frames.
          return original.call(encoder, { ...pass, timestampWrites });
        };
      }
      return encoder;
    };

    async function finish() {
      const { pages, labels, indices, frames, omitted, incomplete, before } = block;
      block = null;
      const report = {
        memory: memory.report(before),
        status: !timed ? 'capture-only' : canTime ? 'no-passes' : 'unsupported',
        sampled: 0, zero: 0, invalid: 0, overlapping: 0, omitted, omittedFrames: incomplete.size,
      };
      let resolve, read;
      try {
        if (!labels.length) {
          if (omitted) report.status = 'partial';
          return report;
        }
        const size = labels.length * 16;
        resolve = makeBuffer({ size, usage: usage.QUERY_RESOLVE | usage.COPY_SRC });
        read = makeBuffer({ size, usage: usage.MAP_READ | usage.COPY_DST });
        const encoder = makeEncoder({ label: 'Profiler resolve' });
        for (let start = 0; start < labels.length; start += pairs) {
          const count = Math.min(pairs, labels.length - start);
          encoder.resolveQuerySet(pages[start / pairs], 0, count * 2, resolve, start * 16);
        }
        encoder.copyBufferToBuffer(resolve, 0, read, 0, size);
        device.queue.submit([encoder.finish()]);
        await read.mapAsync(scope.GPUMapMode.READ);
        const times = new BigUint64Array(read.getMappedRange());
        const samples = Array.from({ length: frames }, () => []);
        for (let i = 0; i < labels.length; i++) {
          const start = times[2 * i], end = times[2 * i + 1];
          if (!start || end < start) report.invalid++;
          else {
            report.sampled++;
            if (end === start) report.zero++;
          }
          samples[indices[i]].push({ label: labels[i], start, end });
        }
        report.status = omitted || report.invalid ? 'partial' : 'ok';
        report.frames = samples.map((list, i) => incomplete.has(i) ? {} : intervals(list, report));
        return report;
      } finally {
        if (read?.mapState === 'mapped') read.unmap();
        read?.destroy();
        resolve?.destroy();
        for (const page of pages) page.destroy();
      }
    }
    return { device, begin, frame, finish, memory: () => memory.report() };
  }

  // Hardware can overlap render, compute and even multiple render passes.
  // Merge intervals independently for each label, camera and whole frame.
  // The camera totals can still overlap one another. "covered" measures
  // the union of all sampled intervals, "span" includes gaps between them.
  function intervals(list, report) {
    const ns = {}, tail = {};
    let sum = 0n;
    list.sort((a, b) => a.start < b.start ? -1 : a.start > b.start ? 1 : 0);
    for (const { label, start, end } of list) {
      if (start < tail.covered && end > start) report.overlapping++;
      sum += end - start;
      for (const name of [label, label.split('/')[0], 'covered']) {
        if (!start || end < start) ns[name] = null;
        if (ns[name] === null) continue;
        const prior = tail[name] ?? 0n;
        const next = prior > start ? prior : start;
        ns[name] = (ns[name] ?? 0n) + (end > next ? end - next : 0n);
        if (end > prior) tail[name] = end;
      }
    }
    if (ns.covered != null) {
      ns.span = tail.covered - list[0].start;
      ns.overlap = sum - ns.covered;
    }
    // Subtract before converting to Number to preserve small deltas.
    return Object.fromEntries(Object.entries(ns).map(([k, v]) => [k, v === null ? null : Number(v) / 1e6]));
  }

  // Count logical bytes of the game's uncompressed formats. An array
  // keeps every layer in each mip. A volume shrinks in all three axes.
  function textureBytes(t) {
    const format = /^(r|rg|rgba|bgra)(8|16|32)(?:unorm|snorm|uint|sint|float)(?:-srgb)?$/.exec(t.format);
    const bytes = format ? format[1].length * Number(format[2]) / 8 :
      ({ depth16unorm: 2, depth32float: 4, rgb10a2unorm: 4, rg11b10ufloat: 4 })[t.format];
    if (!bytes) return null;
    let width = t.width, height = t.height, depth = t.depthOrArrayLayers, size = 0;
    for (let i = 0; i < t.mipLevelCount; i++) {
      size += width * height * depth * bytes * t.sampleCount;
      width = Math.max(1, width >> 1);
      height = Math.max(1, height >> 1);
      if (t.dimension === '3d') depth = Math.max(1, depth >> 1);
    }
    return size;
  }

  function allocations() {
    const bucket = () => ({ liveBytes: 0, peakBytes: 0, created: 0, destroyed: 0 });
    const total = bucket(), buckets = { buffers: bucket(), textures: bucket() };
    const labels = new Map(), unknown = new Set();
    function track(resource, kind, size) {
      if (size === null) unknown.add(resource.format);
      const bytes = size ?? 0;
      const key = kind + '/' + (resource.label || '(unlabelled)');
      if (!labels.has(key)) labels.set(key, bucket());
      const entries = [total, buckets[kind], labels.get(key)];
      for (const item of entries) {
        item.liveBytes += bytes;
        item.peakBytes = Math.max(item.peakBytes, item.liveBytes);
        item.created++;
      }
      // Never hold a resource in a table. Unobserved GC, allocator padding
      // and driver-owned or swapchain storage are outside this estimate.
      let released = false;
      const destroy = resource.destroy;
      resource.destroy = function () {
        destroy.call(this);
        if (released) return;
        released = true;
        for (const item of entries) {
          item.liveBytes -= bytes;
          item.destroyed++;
        }
      };
    }
    function report(beforeBytes) {
      return {
        beforeBytes, ...total, buffers: { ...buckets.buffers }, textures: { ...buckets.textures },
        unknownFormats: [...unknown],
        top: [...labels].filter(([, b]) => b.liveBytes)
          .sort((a, b) => b[1].liveBytes - a[1].liveBytes).slice(0, 12)
          .map(([label, b]) => ({ label, ...b })),
      };
    }
    return { track, report, live: () => total.liveBytes };
  }
}

// Aggregate outside the timed page. Each label contributes at most one
// value per frame, even if the renderer ran many mip passes. Missing passes
// stay absent and invalid readings stay null instead of becoming zeros.
export function summarizeGpuMeter(row, distribution) {
  const meter = row.gpuMeter;
  if (!meter?.frames) return;
  const samples = new Map();
  for (const [i, frame] of meter.frames.entries()) {
    row.counters[i].gpuMs = Object.fromEntries(Object.entries(frame).filter(([k]) => !k.includes('/')));
    for (const [name, ms] of Object.entries(frame)) {
      if (!samples.has(name)) samples.set(name, []);
      samples.get(name).push(ms);
    }
  }
  meter.ms = Object.fromEntries([...samples].map(([label, values]) => [label, distribution(values)]));
  delete meter.frames;
}
