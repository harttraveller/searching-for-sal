// Offline geometry screen only. Sample double-sided, opaque silhouettes
// without depth, material, UVs, animation or instance transforms. Passing
// these views is a reason to inspect a trial, never approval to replace art.
const size = 32, subpixel = 256, center = (size - 1) * subpixel / 2;
function basis([x, y, z]) {
  const h = Math.hypot(x, z), n = Math.hypot(x, y, z);
  if (!h) return [1, 0, 0, 0, 0, 1];
  return [z / h, 0, -x / h, -x * y / (n * h), h / n, -z * y / (n * h)];
}
const cameras = [
  [1, 0, 0], [0, 1, 0], [0, 0, 1],
  [1, 1, 1], [-1, 1, 1], [1, -1, 1], [1, 1, -1],
].map(basis);

// A separate Fibonacci sphere avoids repeatedly testing the same symmetry
// axes. Shift the pixel grid in both dimensions by less than half a pixel.
const holdout = Array.from({ length: 24 }, (_, i) => {
  const y = 1 - 2 * (i + 0.5) / 24, radius = Math.sqrt(1 - y * y);
  const angle = (i + 0.5) * Math.PI * (3 - Math.sqrt(5));
  const shift = n => (((i + 1) * Math.sqrt(n)) % 1 - 0.5) * subpixel;
  return [...basis([radius * Math.cos(angle), y, radius * Math.sin(angle)]), shift(2), shift(3)];
});

// Fit the same bounding diagonal in every view, with a one-pixel border.
// Quantize projected vertices before edge tests so shared edges agree.
// A row is one 32-bit word. Bit x records coverage at pixel centre x.
function project(points, scale, [a, b, c, d, e, f, dx = 0, dy = 0]) {
  const xy = new Int32Array(points.length / 3 * 2);
  for (let i = 0, j = 0; i < points.length; i += 3) {
    const x = points[i], y = points[i + 1], z = points[i + 2];
    xy[j++] = Math.round(center + dx + scale * (a * x + b * y + c * z));
    xy[j++] = Math.round(center + dy + scale * (d * x + e * y + f * z));
  }
  return xy;
}

function silhouette(xy, indices) {
  const rows = new Uint32Array(size);
  for (let i = 0; i < indices.length; i += 3) {
    const a = 2 * indices[i], b = 2 * indices[i + 1], c = 2 * indices[i + 2];
    const x0 = xy[a], y0 = xy[a + 1], x1 = xy[b], y1 = xy[b + 1], x2 = xy[c], y2 = xy[c + 1];
    const dx = x1 - x0, dy = y1 - y0, ex = x2 - x0, ey = y2 - y0;
    const area = dx * ey - dy * ex;
    if (!area) continue;
    const left = Math.ceil(Math.min(x0, x1, x2) / subpixel), right = Math.floor(Math.max(x0, x1, x2) / subpixel);
    const top = Math.ceil(Math.min(y0, y1, y2) / subpixel), bottom = Math.floor(Math.max(y0, y1, y2) / subpixel);
    for (let y = top; y <= bottom; y++) {
      const py = y * subpixel - y0;
      let bits = rows[y];
      for (let x = left; x <= right; x++) {
        if (bits & (1 << x)) continue;
        const px = x * subpixel - x0;
        const u = px * ey - py * ex, v = py * dx - px * dy;
        if (area > 0 ? u >= 0 && v >= 0 && u + v <= area : u <= 0 && v <= 0 && u + v >= area)
          bits |= 1 << x;
      }
      rows[y] = bits;
    }
  }
  return rows;
}

// Keep the original vertex nearest each occupied grid point. Normalizing
// axes independently protects thin features. Retain original face order.
function cluster(points, span, indices, bins) {
  const width = bins + 1;
  const cells = new Int32Array(width ** 3).fill(-1), distances = new Float64Array(cells.length);
  const keys = new Uint32Array(points.length / 3);
  for (let i = 0; i < keys.length; i++) {
    let key = 0, distance = 0;
    for (let axis = 0; axis < 3; axis++) {
      const x = span[axis] ? (points[3 * i + axis] / span[axis] + 0.5) * bins : 0;
      const k = Math.round(x);
      key = key * width + k;
      distance += (x - k) ** 2;
    }
    keys[i] = key;
    if (cells[key] === -1 || distance < distances[key]) {
      cells[key] = i;
      distances[key] = distance;
    }
  }
  const result = new Uint32Array(indices.length);
  let n = 0;
  for (let i = 0; i < indices.length; i += 3) {
    const a = cells[keys[indices[i]]], b = cells[keys[indices[i + 1]]], c = cells[keys[indices[i + 2]]];
    if (a === b || b === c || a === c) continue;
    result[n++] = a;
    result[n++] = b;
    result[n++] = c;
  }
  return result.subarray(0, n);
}

function pixels(bits) {
  let n = 0;
  while (bits) { bits &= bits - 1; n++; }
  return n;
}

export function trialProxies(geometry) {
  const position = geometry?.attributes?.position, index = geometry?.index;
  const result = { triangles: 0, views: cameras.length, size, trials: [], best: null };
  const skip = skipped => ({ ...result, skipped });
  if (!position || position.itemSize !== 3 || typeof position.getX !== 'function') return skip('Missing 3D positions');
  const start = geometry.drawRange?.start ?? 0;
  const count = Math.min((index ?? position).count - start, geometry.drawRange?.count ?? Infinity);
  if (!Number.isInteger(start) || start < 0 || !Number.isInteger(count) || count < 3 || count % 3)
    return skip('Expected nonempty triangle list');
  result.triangles = count / 3;
  if (geometry.isInstancedBufferGeometry || geometry.morphAttributes?.position?.length || geometry.attributes.skinIndex)
    return skip('Requires instancing, morph or skin data');
  if (count === 3) return skip('Single triangle');

  // Compact referenced vertices only. Unused capacity must not affect bounds.
  const points = new Float64Array(3 * Math.min(count, position.count));
  const indices = new Uint32Array(count), ids = new Int32Array(position.count).fill(-1);
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  let vertices = 0;
  for (let i = 0; i < count; i++) {
    const j = index ? index.getX(start + i) : start + i;
    if (!Number.isInteger(j) || j < 0 || j >= position.count) return skip('Invalid triangle index');
    if (ids[j] < 0) {
      ids[j] = vertices;
      for (let k = 0; k < 3; k++) {
        const x = k === 0 ? position.getX(j) : k === 1 ? position.getY(j) : position.getZ(j);
        if (!Number.isFinite(x)) return skip('Nonfinite position');
        points[3 * vertices + k] = x;
        lo[k] = Math.min(lo[k], x);
        hi[k] = Math.max(hi[k], x);
      }
      vertices++;
    }
    indices[i] = ids[j];
  }
  const span = hi.map((x, i) => x - lo[i]), diagonal = Math.hypot(...span);
  if (!diagonal) return skip('No extent');
  const used = points.subarray(0, 3 * vertices);
  for (let i = 0; i < used.length; i++) used[i] -= (hi[i % 3] + lo[i % 3]) / 2;
  const scale = (size - 2) * subpixel / diagonal;
  const views = cameras.map(view => project(used, scale, view));
  const original = views.map(v => silhouette(v, indices));
  if (!original.some(rows => rows.some(Boolean))) return skip('No visible silhouette');

  const candidates = [];
  for (const bins of [4, 8, 16]) {
    const reduced = cluster(used, span, indices, bins);
    const triangles = reduced.length / 3, saved = result.triangles - triangles;
    let changedPixels = 0, worstPixels = 0, worstPct = 0;
    for (let i = 0; i < views.length; i++) {
      const mask = silhouette(views[i], reduced);
      let changed = 0, union = 0;
      for (let y = 0; y < size; y++) {
        changed += pixels(mask[y] ^ original[i][y]);
        union += pixels(mask[y] | original[i][y]);
      }
      changedPixels += changed;
      worstPixels = Math.max(worstPixels, changed);
      worstPct = Math.max(worstPct, union ? 100 * changed / union : 0);
    }
    const trial = { method: 'cluster-' + bins, triangles, saved, savedPct: 100 * saved / result.triangles,
      changedPixels, worstPixels, worstPct, holdoutViews: 0, holdoutChangedPixels: null };
    result.trials.push(trial);
    if (!changedPixels && triangles && saved > 0) {
      trial.holdoutChangedPixels = 0;
      candidates.push({ trial, reduced });
    }
  }
  if (!candidates.length) return result;

  // Project one additional view at a time and reuse its reference mask.
  for (const view of holdout) {
    const xy = project(used, scale, view);
    const reference = silhouette(xy, indices);
    for (const { trial, reduced } of candidates) {
      const mask = silhouette(xy, reduced);
      for (let y = 0; y < size; y++) trial.holdoutChangedPixels += pixels(mask[y] ^ reference[y]);
      trial.holdoutViews++;
    }
  }
  for (const { trial } of candidates) {
    if (trial.holdoutChangedPixels === 0 && trial.saved > (result.best?.saved ?? 0)) result.best = trial;
  }
  return result;
}
