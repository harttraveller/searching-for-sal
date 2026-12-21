import * as T from 'three';

// Four height fields in a single texture. Draw directly into the channels
// and wrap the brush, including anything crossing the boundary. The three
// fields and the fine scratches are sampled at different physical scales.
export function surfaces() {
  const n = 512,
    data = new Uint8ClampedArray(n * n * 4);
  let s = 786103;
  const r = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const { floor, abs, min, max, sin, cos, hypot } = Math,
    tau = 2 * Math.PI;
  const at = (x, y, j) => (((x & 511) + ((y & 511) << 9)) << 2) + j;
  const grain = new Float32Array(n);
  for (let x = 0; x < n; x++) grain[x] = r() - 0.5;
  for (let y = 0; y < n; y++) {
    let phase = (y * tau) / n;
    for (let x = 0; x < n; x++) {
      const a = (x * tau) / n,
        b = phase + 0.031 * sin(phase * 2 + a) + 0.008 * cos(phase * 3 - 2 * a);
      const vein = sin(16 * b + 0.5 * sin(5 * b) + 0.21 * sin(a) + 0.048 * sin(7 * a));
      const fine = grain[floor(n * (b / tau) + 0.34 * sin(6 * a)) & 511];
      const k = at(x, y, 0);
      data[k] = 59 + 49 * r();
      data[k + 1] = 125 + 24 * vein + 65 * fine + 8 * sin(135 * b) + 18 * (r() - 0.5);
      data[k + 2] = 96 + 66 * r();
      data[k + 3] = 129;
    }
  }
  // Tough aggregate, tiny feldspar inclusions, and the voids they leave
  // when the street sweeper pulls a loose grain out of old asphalt.
  for (let i = 0; i < 7080; i++) {
    const x = n * r(),
      y = n * r(),
      w = i < 870 ? 4.3 + 15 * r() ** 2 : 1.2 + 4 * r(),
      h = w * (0.43 + 0.54 * r());
    const a = r() * tau,
      u = cos(a),
      v = sin(a);
    const tone = 112 + 124 * r(),
      facet = (r() - 0.5) * 44,
      notch = r() * 0.3;
    for (let j = floor(y - w); j <= y + w; j++)
      for (let k = floor(x - w); k <= x + w; k++) {
        const dx = ((k - x) * u + (j - y) * v) / w,
          dy = ((j - y) * u - (k - x) * v) / h;
        const span =
          max(abs(dx), abs(dy), abs(dy * 0.736 + dx * 0.705) + notch, abs(dy * 0.75 - dx * 0.83)) +
          0.049 * r();
        if (span >= 1) continue;
        const id = at(k, j, 0);
        const q = tone + facet * dx - 19 * dy + 14 * (r() - 0.5) - (79 * max(0, span - 0.7)) / 0.3;
        data[id] = max(data[id], q);
      }
  }
  // Open vessels in the wood follow the long axis. Old plaster has
  // tiny pinholes with a raised lip, larger where a nail has been.
  for (let i = 0; i < 1542; i++) {
    const x = r() * n,
      y = r() * n,
      w = 3.56 + 24 * r() ** 4,
      h = 0.52 + r() * 0.949,
      shade = 46 + 64 * r();
    for (let k = floor(x - w); k < x + w; k++) {
      const t = (k - x) / w,
        c = y + 1.14 * t,
        dx = h * (1 - t * t);
      for (let j = floor(c - 2); j < c + 2; j++) {
        const id = at(k, j, 1);
        data[id] -= shade * min(1, max(-0.22, dx - abs(c - j)));
      }
    }
    const size = 0.83 + 6.13 * r() ** 5;
    for (let j = floor(y - size); j <= y + size; j++)
      for (let k = floor(x - size); k <= x + size; k++) {
        const t = hypot(k - x, j - y) / size;
        if (t < 1) data[at(k, j, 2)] += t > 0.64 ? 41 : -119 * (1 - t * t);
      }
  }
  for (let i = 0; i < 174; i++) {
    const x = r() * n,
      y = r() * n,
      w = 13 + 249 * r() ** 2;
    const a = r() * tau,
      dx = cos(a),
      dy = sin(a),
      bend = (r() - 0.5) * 0.43,
      l = 23 + 87 * r();
    for (let j = 0; j < w; j++) {
      const b = j / w,
        k = bend * j * (1 - b);
      const u = x + j * dx + k * dy,
        v = y + j * dy - k * dx;
      const depth = sin(b * Math.PI) * l;
      data[at(u, v, 3)] -= depth;
      data[at(u - dy, v + dx, 3)] += 0.54 * depth;
    }
  }
  const texture = new T.DataTexture(new Uint8Array(data.buffer), n, n);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.generateMipmaps = texture.needsUpdate = true;
  return texture;
}

export function stock(map) {
  if (/^(woven|carpet|cloth|tartan|persian|jazzrug|runner|irisFloor)/.test(map)) return 6;
  if (map === 'wood' || map === 'floor-oak') return 1;
  if (map === 'road') return 2;
  if (map === 'humus') return 3;
  if (map === 'stone' || map.startsWith('floor-')) return 4;
  if (map === 'limewash') return 5;
  return 0;
}
