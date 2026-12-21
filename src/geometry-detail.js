const query = new URLSearchParams(globalThis.location?.search);
export const adaptiveFigures = !query.has('fullGeometry');
export const adaptiveScenery = !query.has('fullScenery');

// Error in the builder's local units. Figures use millimetres, cars use metres.
export const figureError = 3.2;
export const panelError = 0.0015;

// Test |(a+b)/2 - (c+d)/2| without allocating vectors.
function close(limit2, p, a, b, c, d) {
  const x = p[a] + p[b] - p[c] - p[d];
  const y = p[a + 1] + p[b + 1] - p[c + 1] - p[d + 1];
  const z = p[a + 2] + p[b + 2] - p[c + 2] - p[d + 2];
  return x * x + y * y + z * z <= limit2;
}

// Merge two adjacent strips only when the whole shared edge can go.
// In the parameter grid, old and new triangles overlap at the omitted
// vertices and where the new diagonal crosses the old middle line.
// Between these points the position difference is affine. Testing only
// the omitted vertices would miss a twisted quad with straight sides.
function thin(limit2, p, base, lines, across, reverse, minimum) {
  let out = 1, j = 1;
  for (; j < lines.length - 1; j++) {
    const a = base + lines[j - 1], b = base + lines[j], c = base + lines[j + 1];
    let remove = out + lines.length - j - 1 >= minimum;
    for (let k = 0; remove && k < across.length; k++) {
      const t = across[k];
      remove = close(limit2, p, a + t, c + t, b + t, b + t);
      if (remove && k) {
        const s = across[k - 1];
        remove = close(limit2, p, a + (reverse ? t : s), c + (reverse ? s : t), b + s, b + t);
      }
    }
    if (remove) j++;
    lines[out++] = lines[j];
  }
  if (j < lines.length) lines[out++] = lines[j];
  lines.length = out;
}

// An open panel uses the top-left to bottom-right diagonal. A closed
// band wraps its final column to vertex zero and uses the other diagonal.
export function distantIndices(geometry, patches, error = figureError) {
  // Give each axis half the error budget. close() compares twice
  // the midpoint difference, so the factor of two cancels.
  const limit2 = error * error;
  const full = geometry.index.array;
  if (!patches.length || full.length < 1500) return;
  const p = geometry.attributes.position.array;
  const indices = new full.constructor(full.length);
  let cursor = 0, next = 0;
  for (const { start, vertex, cols, rows, closed, reverse } of patches) {
    indices.set(full.subarray(cursor, start), next);
    next += start - cursor;
    cursor = start + rows * cols * 6;
    const stride = closed ? cols : cols + 1;
    const x = [], y = [];
    for (let i = 0; i <= cols; i++) x.push(3 * (i % stride));
    for (let j = 0; j <= rows; j++) y.push(3 * j * stride);
    thin(limit2, p, vertex * 3, x, y, closed, closed ? 4 : 2);
    thin(limit2, p, vertex * 3, y, x, closed, 2);
    for (let j = 1; j < y.length; j++) {
      for (let i = 1; i < x.length; i++) {
        const a = vertex + (y[j - 1] + x[i - 1]) / 3, b = vertex + (y[j - 1] + x[i]) / 3;
        const c = vertex + (y[j] + x[i - 1]) / 3, d = vertex + (y[j] + x[i]) / 3;
        indices[next++] = a;
        if (reverse) {
          // Inside-out open panel, same diagonal as the outside.
          indices[next++] = d;
          indices[next++] = b;
          indices[next++] = d;
          indices[next++] = a;
          indices[next++] = c;
        } else {
          indices[next++] = b;
          indices[next++] = closed ? c : d;
          indices[next++] = closed ? b : d;
          indices[next++] = closed ? d : c;
          indices[next++] = closed ? c : a;
        }
      }
    }
  }
  indices.set(full.subarray(cursor), next);
  next += full.length - cursor;
  // Avoid a second list when the irregular parts dominate the mesh.
  if (next <= 0.8 * full.length) return indices.slice(0, next);
}

// Conservative perspective displacement over the entire sphere. The
// off-axis factor also covers oblique views of figures at the screen edge.
export function distantEnough(center, radius, scale, focal, previous, error = figureError) {
  const depth = -center.z - radius;
  if (depth <= 0) return false;
  const slope = (Math.hypot(center.x, center.y) + radius) / depth;
  const pixels = focal * scale * error * Math.sqrt(1 + slope * slope) / depth;
  return pixels < (previous ? 0.4 : 0.32);
}
