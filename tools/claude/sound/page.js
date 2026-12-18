// Runs inside the harness page (see run.mjs). The bundle of src/sound.js
// has set window.soundscape. Each render makes a fresh soundscape whose
// AudioContext is an OfflineAudioContext, calls one voice as the game does,
// renders it and measures it. Nothing here ships with the game.
(() => {
  const RATE = 48000;
  let seed = 1;
  const seeded = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  Math.random = seeded;
  let want = { len: 2, pre: false };
  const decodes = [];
  window.AudioContext = function () {
    const ctx = new OfflineAudioContext(2, Math.ceil(RATE * want.len), RATE);
    const decode = ctx.decodeAudioData.bind(ctx);
    ctx.decodeAudioData = (b) => {
      const p = decode(b);
      decodes.push(p.catch(() => {}));
      return p;
    };
    if (want.pre) {
      // Before the limiter: a plain wire where the compressor stood.
      ctx.createDynamicsCompressor = () => {
        const g = ctx.createGain();
        g.threshold = {};
        g.knee = {};
        g.ratio = {};
        return g;
      };
    }
    window.__ctx = ctx;
    return ctx;
  };
  let trioWanted = false;
  window.requestIdleCallback = (f) => (trioWanted ? f() : 0);

  // ---- measuring -------------------------------------------------------
  const db = (x) => (x > 0 ? 20 * Math.log10(x) : -Infinity);
  function biquad(x, b, a) {
    const y = new Float32Array(x.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let n = 0; n < x.length; n++) {
      const v = b[0] * x[n] + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2;
      x2 = x1; x1 = x[n]; y2 = y1; y1 = v; y[n] = v;
    }
    return y;
  }
  const kw = (x) =>
    biquad(
      biquad(x, [1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585]),
      [1, -2, 1],
      [1, -1.99004745483398, 0.99007225036621],
    );
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) {
        [re[i], re[j]] = [re[j], re[i]];
        [im[i], im[j]] = [im[j], im[i]];
      }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let j = 0; j < len / 2; j++) {
          const ar = re[i + j], ai = im[i + j];
          const br = re[i + j + len / 2] * cr - im[i + j + len / 2] * ci;
          const bi = re[i + j + len / 2] * ci + im[i + j + len / 2] * cr;
          re[i + j] = ar + br; im[i + j] = ai + bi;
          re[i + j + len / 2] = ar - br; im[i + j + len / 2] = ai - bi;
          const t = cr * wr - ci * wi;
          ci = cr * wi + ci * wr; cr = t;
        }
      }
    }
  }
  // Windowed power over the frames where the sound is, to its share by band.
  function spectrum(m) {
    const N = 4096, hop = 2048, win = new Float32Array(N);
    for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N);
    const p = new Float64Array(N / 2);
    for (let s = 0; s + N <= m.length || s === 0; s += hop) {
      const re = new Float64Array(N), im = new Float64Array(N);
      for (let i = 0; i < N && s + i < m.length; i++) re[i] = m[s + i] * win[i];
      fft(re, im);
      for (let k = 0; k < N / 2; k++) p[k] += re[k] * re[k] + im[k] * im[k];
      if (s + N >= m.length) break;
    }
    let total = 0, hi = 0, lo = 0, cen = 0;
    for (let k = 1; k < N / 2; k++) {
      const f = (k * RATE) / N;
      total += p[k];
      cen += f * p[k];
      if (f > 5000) hi += p[k];
      if (f < 80) lo += p[k];
    }
    // Third-octave bands from 63 Hz to 16 kHz, as shares of the energy:
    // two sounds with near the same shares are told apart only by time.
    const bands = new Array(25).fill(0);
    for (let k = 1; k < N / 2; k++) {
      const b = Math.round(3 * Math.log2((k * RATE) / N / 63));
      if (b >= 0 && b < 25) bands[b] += p[k];
    }
    return {
      centroid: total ? cen / total : 0,
      above5k: total ? hi / total : 0,
      below80: total ? lo / total : 0,
      bands: bands.map((x) => +(total ? x / total : 0).toFixed(4)),
    };
  }
  function measure(buf, from = 0, to = buf.length) {
    const L = buf.getChannelData(0).subarray(from, to), R = buf.getChannelData(1).subarray(from, to);
    const n = L.length, m = new Float32Array(n);
    let peak = 0, sum = 0, jump = 0, first = -1;
    for (let i = 0; i < n; i++) {
      m[i] = 0.5 * (L[i] + R[i]);
      const a = Math.max(Math.abs(L[i]), Math.abs(R[i]));
      if (a > peak) peak = a;
      sum += m[i];
      if (i) jump = Math.max(jump, Math.abs(L[i] - L[i - 1]), Math.abs(R[i] - R[i - 1]));
      if (first < 0 && a > 1e-5) first = i;
    }
    // Loudest 400 ms by plain power and by K-weighted power (LUFS-M).
    const w = Math.round(0.4 * RATE), step = Math.round(0.02 * RATE);
    const kL = kw(L), kR = kw(R);
    const cum = (x, y) => {
      const c = new Float64Array(n + 1);
      for (let i = 0; i < n; i++) c[i + 1] = c[i] + 0.5 * (x[i] * x[i] + y[i] * y[i]);
      return c;
    };
    const cP = cum(L, R), cK = cum(kL, kR);
    let rms = 0, lufs = 0;
    for (let s = 0; s + w <= n || s === 0; s += step) {
      const e = Math.min(n, s + w);
      rms = Math.max(rms, (cP[e] - cP[s]) / w);
      lufs = Math.max(lufs, (cK[e] - cK[s]) / w);
      if (e === n) break;
    }
    // Length to 60 dB under the peak, in 5 ms frames.
    const f5 = Math.round(0.005 * RATE);
    let last = 0;
    for (let s = 0; s + f5 <= n; s += f5) if ((cP[s + f5] - cP[s]) / f5 > (peak * peak) / 2 / 1e6) last = s + f5;
    // The onset: how far the first half millisecond already stands.
    let onset = 0;
    if (first >= 0) for (let i = first; i < Math.min(n, first + 24); i++) onset = Math.max(onset, Math.abs(m[i]));
    let tail = 0;
    for (let i = Math.max(0, n - 480); i < n; i++) tail = Math.max(tail, Math.abs(L[i]), Math.abs(R[i]));
    const sp = spectrum(m);
    return {
      peak: db(peak),
      rms: 10 * Math.log10(rms || 1e-30) + 3.01,
      lufs: -0.691 + 10 * Math.log10(2 * lufs || 1e-30),
      len: (last - Math.max(0, first)) / RATE,
      centroid: sp.centroid,
      above5k: sp.above5k,
      below80: sp.below80,
      bands: sp.bands,
      crest: db(peak) - (10 * Math.log10(rms || 1e-30) + 3.01),
      dc: sum / n,
      onset: db(onset) - db(peak),
      tail: db(tail),
      jump: db(jump),
      startAt: first / RATE,
    };
  }
  // One measured window of a long render, in seconds.
  window.measureSpan = measure;

  // ---- rendering ------------------------------------------------------
  // entry: { len, trio, run: source of (a, h, ctx) => void, spans: [[from, to]...] }
  window.renderOne = async (entry, pre) => {
    seed = entry.seed ?? 7;
    want = { len: entry.len + 0.5, pre };
    decodes.length = 0;
    trioWanted = !!entry.trio;
    const a = window.soundscape();
    a.toggle();
    const ctx = window.__ctx, h = a.__h();
    if (pre) h.master().gain.value = 1;
    await Promise.all(decodes);
    const run = new Function('a', 'h', 'ctx', 'at', entry.run);
    // The voice is called T0 into the render, so that the limiter has
    // settled from its first quantum (it starts pulled down). at(t, f)
    // calls f t seconds after that (listen, later steps).
    const T0 = 0.5, Q = 128 / RATE;
    const taken = new Set();
    const at = (t, f) => {
      let k = Math.ceil((T0 + t) / Q);
      while (taken.has(k)) k++;
      taken.add(k);
      ctx.suspend(k * Q).then(() => {
        f();
        ctx.resume();
      });
    };
    taken.add(Math.round(T0 / Q));
    ctx.suspend(Math.round(T0 / Q) * Q).then(() => {
      run(a, h, ctx, at);
      ctx.resume();
    });
    const buf = await ctx.startRendering();
    const from = Math.round(T0 * RATE);
    const out = { all: measure(buf, from) };
    if (entry.spans) out.spans = entry.spans.map(([f, t]) => measure(buf, from + Math.round(f * RATE), Math.min(buf.length, from + Math.round(t * RATE))));
    // Every one-shot buffer the voice made or used: how far from zero it
    // ends and starts, against its own peak (a cut-off end clicks).
    out.ends = {};
    for (const [k, b] of Object.entries(h.samples)) {
      if (!b || !b.getChannelData) continue;
      const d = b.getChannelData(0);
      let pk = 0;
      for (let i = 0; i < d.length; i++) pk = Math.max(pk, Math.abs(d[i]));
      let e = 0;
      for (let i = Math.max(0, d.length - 4); i < d.length; i++) e = Math.max(e, Math.abs(d[i]));
      out.ends[k] = { end: db(e / pk), start: db(Math.abs(d[0]) / pk), seconds: b.duration };
    }
    if (entry.loopKey) {
      // The join of a loop: its last sample against its first, beside the
      // largest step anywhere inside it.
      const s = h.samples[entry.loopKey];
      if (s) {
        const d = s.getChannelData(0);
        let inner = 0;
        for (let i = 1; i < d.length; i++) inner = Math.max(inner, Math.abs(d[i] - d[i - 1]));
        out.join = { seam: Math.abs(d[d.length - 1] - d[0]), inner, seconds: s.duration };
        // Pops: 5 ms frames standing 6 dB or more over the median frame,
        // at least 30 ms apart. A real hearth spits a few times a second
        // at most; a loop that pops every 100 ms reads as frying.
        const f = Math.round(0.005 * s.sampleRate), e = [];
        for (let i = 0; i + f <= d.length; i += f) {
          let q = 0;
          for (let j = i; j < i + f; j++) q += d[j] * d[j];
          e.push(10 * Math.log10(q / f + 1e-20));
        }
        const med = [...e].sort((x, y) => x - y)[e.length >> 1];
        let pops = 0, lastPop = -99, top = -99, over9 = 0;
        for (let i = 1; i < e.length - 1; i++) {
          top = Math.max(top, e[i] - med);
          if (e[i] - med >= 6 && e[i] >= e[i - 1] && e[i] >= e[i + 1] && i - lastPop >= 6) {
            pops++;
            lastPop = i;
            if (e[i] - med >= 9) over9++;
          }
        }
        out.pops = { perSecond: pops / s.duration, over9PerSecond: over9 / s.duration, loudestOverMedian: top };
      }
    }
    return out;
  };
})();
