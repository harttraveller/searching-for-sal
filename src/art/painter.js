// The painter. A picture is composed in code as a small flat scene (a sky,
// hills, a table with things on it, a face) and then laid down again over
// it as brush marks that follow the forms: large brushes first and small
// ones on top, each stroke running along the edges of the scene rather than
// across them, its colour taken from a short palette and mixed on the
// canvas, the weave or the paper showing where the paint is thin.
//
//   painting('vera-seascape', {
//     manner: 'oil',              // oil · gouache · water · charcoal · ink
//     w: 1000, h: 760, px: 220000,
//     palette: ['#24384a', '#e9dcc0', '#7d8f8a', '#b9894f'],
//     ground: '#9a7b5a',          // the toned ground (oil) or the paper
//     scene(s, w, h, r) {},       // an ordinary 2D drawing of the subject
//     focus: [x, y, radius],      // where the small brushes go; elsewhere edges are lost
//     flow(x, y) {},              // optional brush direction (radians) where the form gives none
//     sign: { text: 'V. Hale 71', x, y, size, colour }, // in paint, in the artist's hand
//     after(g, w, h, r) {},       // anything painted over the top (a varnish crack, a fly)
//   });
//
// The scene is drawn once, small, to a spare sheet and read back; the
// strokes are planned from it once and kept. Every later paint only lays
// the strokes, so a picture costs the same each time a visitor walks up.
import { piece } from './registry.js';
import { hand } from '../handwriting.js';
import { rng, noise, rgb, css, mix, clamp, lerp, sheet, scaleOf, tau, sin, cos, atan2, hypot, min, max, floor, round, sqrt, abs, PI, paper } from './kit.js';

// Plans are kept for the pictures painted most lately; one that falls out is
// planned again (some tens of milliseconds) when somebody next walks up.
const kept = new Map();
const KEEP = 10;
function keep(key, make) {
  let v = kept.get(key);
  if (v) kept.delete(key);
  else v = make();
  kept.set(key, v);
  while (kept.size > KEEP) kept.delete(kept.keys().next().value);
  return v;
}
export const planTiming = (globalThis.planTiming = {});

// ---------------------------------------------------------------- reading

// Draw the scene small and read it back as floats, 0…1, three a texel.
function reference(name, spec, w, h) {
  const res = spec.res ?? 300;
  const k = res / max(w, h),
    W = max(8, round(w * k)),
    H = max(8, round(h * k));
  const s = sheet(W, H, 2);
  s.scale(W / w, H / h);
  s.fillStyle = css(spec.ground ?? '#ffffff');
  s.fillRect(0, 0, w, h);
  spec.scene(s, w, h, rng('scene:' + name));
  const d = s.getImageData(0, 0, W, H).data,
    img = new Float32Array(W * H * 3);
  for (let i = 0, j = 0; i < d.length; i += 4, j += 3) {
    img[j] = d[i] / 255;
    img[j + 1] = d[i + 1] / 255;
    img[j + 2] = d[i + 2] / 255;
  }
  return { W, H, k, img };
}
// A second small sheet to paint the plan on as it is made, read back often.
let simCanvas = null;
function simSheet(W, H) {
  simCanvas ??= document.createElement('canvas');
  simCanvas.width = W;
  simCanvas.height = H;
  const g = simCanvas.getContext('2d', { willReadFrequently: true });
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  return g;
}
// Let go of the working sheet's pixels.
export function putAwayPainter() {
  if (simCanvas) simCanvas.width = simCanvas.height = 1;
}
// Three passes of a box blur, near enough a Gaussian of radius `rad` texels.
function blur(src, W, H, rad) {
  const r = max(1, round(rad * 0.85));
  let a = src.slice(),
    b = new Float32Array(src.length);
  const pass = (from, to, n, m, stride, step) => {
    // Along one axis: n lines of m samples.
    for (let line = 0; line < n; line++) {
      const base = line * stride;
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        for (let i = -r; i <= r; i++) sum += from[base + clamp(i, 0, m - 1) * step + c];
        for (let i = 0; i < m; i++) {
          to[base + i * step + c] = sum / (2 * r + 1);
          sum += from[base + min(m - 1, i + r + 1) * step + c] - from[base + max(0, i - r) * step + c];
        }
      }
    }
  };
  for (let p = 0; p < 3; p++) {
    pass(a, b, H, W, W * 3, 3);
    pass(b, a, W, H, 3, W * 3);
  }
  return a;
}
// Bilinear colour at design-unit point (x, y).
function sampler(ref, img) {
  const { W, H, k } = ref;
  return (x, y, out = [0, 0, 0]) => {
    const u = clamp(x * k - 0.5, 0, W - 1.001),
      v = clamp(y * k - 0.5, 0, H - 1.001),
      i = floor(u),
      j = floor(v),
      a = u - i,
      b = v - j,
      p = (j * W + i) * 3,
      q = p + W * 3;
    for (let c = 0; c < 3; c++)
      out[c] = (img[p + c] * (1 - a) + img[p + 3 + c] * a) * (1 - b) + (img[q + c] * (1 - a) + img[q + 3 + c] * a) * b;
    return out;
  };
}
const luma3 = (c) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
const dist = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// The palette, as the painter would mix it: each pigment, each pair of
// them, and each with white, so that the picture keeps to a few colours.
function mixes(palette, white = [1, 1, 1]) {
  const base = palette.map((c) => rgb(c).map((v) => v / 255));
  const out = [...base];
  for (let i = 0; i < base.length; i++) {
    for (const t of [0.3, 0.6]) out.push(mix(base[i], white, t));
    for (let j = i + 1; j < base.length; j++)
      for (const t of [0.25, 0.5, 0.75]) {
        const m = mix(base[i], base[j], t);
        out.push(m, mix(m, white, 0.45));
      }
  }
  return out;
}
function nearest(list, c) {
  let best = list[0],
    d = Infinity;
  for (const m of list) {
    // Value counts for more than hue: a painter matches the tone first.
    const e = 2.2 * (luma3(m) - luma3(c)) ** 2 + (m[0] - c[0]) ** 2 + (m[1] - c[1]) ** 2 + (m[2] - c[2]) ** 2;
    if (e < d) (d = e), (best = m);
  }
  return best;
}

// ---------------------------------------------------------------- planning

// Plan every stroke of a picture: [{ p: [x0, y0, x1, y1, …], r, c, l, j }].
function plan(name, spec, w, h) {
  const ref = reference(name, spec, w, h),
    r = rng('plan:' + name),
    short = Math.sqrt(w * h) * 0.92;
  const radii = (spec.brushes ?? [0.045, 0.022, 0.011, 0.0055]).map((f) => f * short);
  const limits = spec.limits ?? [0, 0.05, 0.07, 0.09];
  const length = spec.length ?? [8, 9, 9, 7];
  const palette = spec.palette ? mixes(spec.palette) : null,
    snap = spec.snap ?? 0.55;
  const [fx, fy, fr] = spec.focus ?? [w / 2, h / 2, hypot(w, h)];
  const drift = noise('arm:' + name);
  const layers = radii.map((R) => blur(ref.img, ref.W, ref.H, R * ref.k * (spec.soft ?? 0.75)));
  const strokes = [];
  const c0 = [0, 0, 0],
    c1 = [0, 0, 0],
    c2 = [0, 0, 0];
  // The canvas so far, painted small with each layer's strokes as planned,
  // so that the next, smaller brush goes where the picture is still wrong.
  const sim = simSheet(ref.W, ref.H);
  sim.scale(ref.W / w, ref.H / h);
  sim.fillStyle = css(spec.ground ?? '#ffffff');
  sim.fillRect(0, 0, w, h);
  let canvasNow = null;
  radii.forEach((R, li) => {
    const at = sampler(ref, layers[li]),
      before = canvasNow ? sampler(ref, canvasNow) : null,
      lum = (x, y) => luma3(at(x, y, c2));
    const step = R * (li ? 1.05 : 0.95);
    const list = [],
      seeds = [];
    for (let y = step / 2; y < h; y += step)
      for (let x = step / 2; x < w; x += step) {
        // Look in four places in the cell; start where the picture so far is most wrong.
        let worst = -1,
          sx = 0,
          sy = 0,
          sum = 0;
        for (let t = 0; t < 4; t++) {
          const px = clamp(x + (r() - 0.5) * step, 0, w - 0.01),
            py = clamp(y + (r() - 0.5) * step, 0, h - 0.01);
          const e = before ? dist(at(px, py, c0), before(px, py, c1)) : 1;
          sum += e;
          if (e > worst) (worst = e), (sx = px), (sy = py);
        }
        // Detail gathers where the painter was looking; the rest is lost.
        const away = clamp(hypot(sx - fx, sy - fy) / fr - 1, 0, 2);
        if (limits[li] && sum / 4 < limits[li] * (1 + away * (spec.loss ?? 1.4) * li * 0.5)) continue;
        if (spec.skip && spec.skip(sx, sy, at(sx, sy, c0), li)) continue;
        seeds.push([sum / (1 + away * li), sx, sy]);
      }
    // A painter has only so long: the worst places first, up to a count.
    const cap = (spec.cap ?? [Infinity, 650, 750, 850])[li];
    if (seeds.length > cap) seeds.sort((a, b) => b[0] - a[0]).length = cap;
    for (const [, sx, sy] of seeds) list.push(stroke(sx, sy, R, li));
    // Strokes of one size go on in no particular order.
    for (let i = list.length - 1; i > 0; i--) {
      const j = floor(r() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    strokes.push(...list.filter(Boolean));
    if (li < radii.length - 1) {
      for (const q of list) {
        sim.globalAlpha = 0.92;
        sim.fillStyle = css(q.c);
        ribbon(sim, q.p, q.r * (q.l ? 1 : 1.2), q.j, 0);
        sim.fill();
      }
      const d = sim.getImageData(0, 0, ref.W, ref.H).data;
      canvasNow ??= new Float32Array(ref.W * ref.H * 3);
      for (let i = 0, j = 0; i < d.length; i += 4, j += 3) {
        canvasNow[j] = d[i] / 255;
        canvasNow[j + 1] = d[i + 1] / 255;
        canvasNow[j + 2] = d[i + 2] / 255;
      }
    }

    function stroke(x, y, R, li) {
      const c = at(x, y, [0, 0, 0]);
      const pts = [x, y];
      let dx = 0,
        dy = 0;
      const n = round(length[li] * (0.6 + r() * 0.8));
      const e = 0.5 * R;
      for (let i = 1; i < n; i++) {
        const here = at(x, y, c0);
        if (i > 1) {
          // Stop where the colour has changed, but not before the brush has
          // travelled three of its widths unless it has run into something.
          const off = dist(here, c),
            tol = spec.tolerance ?? 0.12;
          if (off > tol * (i < 4 ? 2.2 : 1) || (i >= 4 && before && off > dist(before(x, y, c1), here) + 0.02)) break;
        }
        let gx = lum(x + e, y) - lum(x - e, y),
          gy = lum(x, y + e) - lum(x, y - e),
          m = hypot(gx, gy);
        let ax, ay;
        const hint = spec.flow?.(x, y, li);
        if (m > (spec.calm ?? 0.012)) {
          ax = -gy / m;
          ay = gx / m;
          if (hint !== undefined && hint !== null) {
            const hx = cos(hint),
              hy = sin(hint),
              s = ax * hx + ay * hy < 0 ? -1 : 1,
              t = clamp(0.012 / m, 0, 0.85);
            ax = lerp(ax * s, hx, t);
            ay = lerp(ay * s, hy, t);
          }
        } else if (hint !== undefined && hint !== null) {
          ax = cos(hint);
          ay = sin(hint);
        } else if (i === 1) {
          // Where nothing changes, the brush goes the way the painter's arm
          // likes to go, drifting slowly over the picture.
          const a = (spec.arm ?? -0.35) + (drift(x / w * 3, y / h * 3) - 0.5) * 1.6;
          ax = cos(a);
          ay = sin(a);
        } else if (i > 1) {
          ax = dx;
          ay = dy;
        } else {
          const a = r() * tau;
          ax = cos(a);
          ay = sin(a);
        }
        if (dx * ax + dy * ay < 0) (ax = -ax), (ay = -ay);
        // A brush does not turn on a pin.
        if (i > 1) {
          const f = spec.bend ?? 0.55;
          ax = f * ax + (1 - f) * dx;
          ay = f * ay + (1 - f) * dy;
        }
        const al = hypot(ax, ay) || 1;
        dx = ax / al;
        dy = ay / al;
        x += dx * R * 0.9;
        y += dy * R * 0.9;
        if (x < -R || y < -R || x > w + R || y > h + R) break;
        pts.push(x, y);
      }
      if (pts.length === 2) {
        // A single dab: a short touch along whatever way the form runs.
        const a = spec.flow?.(x, y, li) ?? r() * PI;
        pts.length = 0;
        pts.push(x - cos(a) * R * 0.5, y - sin(a) * R * 0.5, x + cos(a) * R * 0.5, y + sin(a) * R * 0.5);
      }
      let col = c;
      if (palette) col = mix(c, nearest(palette, c), snap);
      // No two loads of the brush are quite the same colour.
      const v = 1 + (r() - 0.5) * (spec.vary ?? 0.07),
        warm = (r() - 0.5) * 0.03;
      col = [clamp(col[0] * v + warm), clamp(col[1] * v), clamp(col[2] * v - warm)];
      return { p: new Float32Array(smoothen(pts)), r: R * (0.85 + r() * 0.3), c: col.map((q) => q * 255), l: li, j: [r(), r(), r(), r()] };
    }
  });
  const marks = spec.manner === 'water' || spec.manner === 'charcoal' || spec.manner === 'ink' ? contours(ref, layers[2] ?? layers.at(-1), w, h, r, spec) : null;
  return { strokes, marks, radii };
}
// Two rounds of corner cutting: the centre line of the stroke as a curve.
function smoothen(p) {
  if (p.length <= 4) return p;
  let a = p;
  for (let k = 0; k < 2; k++) {
    const b = [a[0], a[1]];
    for (let i = 0; i + 3 < a.length; i += 2) {
      b.push(0.75 * a[i] + 0.25 * a[i + 2], 0.75 * a[i + 1] + 0.25 * a[i + 3]);
      b.push(0.25 * a[i] + 0.75 * a[i + 2], 0.25 * a[i + 1] + 0.75 * a[i + 3]);
    }
    b.push(a.at(-2), a.at(-1));
    a = b;
  }
  return a;
}
// Where the forms meet: the lines a draughtsman would put down first.
function contours(ref, img, w, h, r, spec) {
  const at = sampler(ref, img),
    c = [0, 0, 0];
  const lum = (x, y) => luma3(at(x, y, c));
  const out = [],
    step = min(w, h) * (spec.line ?? 0.012),
    e = step * 0.6;
  for (let y = step; y < h - step; y += step)
    for (let x = step; x < w - step; x += step) {
      const px = x + (r() - 0.5) * step,
        py = y + (r() - 0.5) * step;
      const gx = lum(px + e, py) - lum(px - e, py),
        gy = lum(px, py + e) - lum(px, py - e),
        m = hypot(gx, gy);
      if (m < (spec.edge ?? 0.06) || r() > 0.8) continue;
      const a = atan2(gx, -gy),
        l = step * (1 + r() * 1.6);
      out.push([px - cos(a) * l * 0.5, py - sin(a) * l * 0.5, px + cos(a) * l * 0.5, py + sin(a) * l * 0.5, m, r()]);
    }
  return out;
}

// ---------------------------------------------------------------- laying

// The outline of one stroke as a filled ribbon, swelling where the brush
// was pressed and thinning where it lifted.
function ribbon(g, p, R, j, ragged = 0) {
  const n = p.length / 2;
  const left = [],
    right = [];
  for (let i = 0; i < n; i++) {
    const a = max(0, i - 1) * 2,
      b = min(n - 1, i + 1) * 2;
    let tx = p[b] - p[a],
      ty = p[b + 1] - p[a + 1];
    const tl = hypot(tx, ty) || 1;
    tx /= tl;
    ty /= tl;
    const t = n > 1 ? i / (n - 1) : 0.5;
    // Loaded at the start, dragging out to a thinner end.
    let wv = R * (0.35 + 0.65 * sqrt(sin(PI * clamp(t * 0.92 + 0.06)))) * (1.08 - 0.25 * t * j[0]);
    if (ragged) wv *= 1 + ragged * sin(i * 2.3 + j[1] * 9) * 0.5;
    left.push(p[2 * i] - ty * wv, p[2 * i + 1] + tx * wv);
    right.push(p[2 * i] + ty * wv, p[2 * i + 1] - tx * wv);
  }
  // Round the two ends a little past the centre line.
  const ex = p[2] - p[0],
    ey = p[3] - p[1],
    el = hypot(ex, ey) || 1,
    fx = p.at(-2) - p.at(-4),
    fy = p.at(-1) - p.at(-3),
    fl = hypot(fx, fy) || 1;
  g.beginPath();
  g.moveTo(left[0], left[1]);
  for (let i = 2; i < left.length; i += 2) g.lineTo(left[i], left[i + 1]);
  g.quadraticCurveTo(p.at(-2) + (fx / fl) * R * 0.7, p.at(-1) + (fy / fl) * R * 0.7, right.at(-2), right.at(-1));
  for (let i = right.length - 4; i >= 0; i -= 2) g.lineTo(right[i], right[i + 1]);
  g.quadraticCurveTo(p[0] - (ex / el) * R * 0.6, p[1] - (ey / el) * R * 0.6, left[0], left[1]);
  g.closePath();
}
// A line along the stroke, set off sideways by `o` of its half width.
function along(g, p, R, o) {
  const n = p.length / 2;
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const a = max(0, i - 1) * 2,
      b = min(n - 1, i + 1) * 2;
    let tx = p[b] - p[a],
      ty = p[b + 1] - p[a + 1];
    const tl = hypot(tx, ty) || 1;
    const t = n > 1 ? i / (n - 1) : 0.5;
    const s = o * R * (0.4 + 0.6 * sin(PI * clamp(t * 0.9 + 0.05)));
    const x = p[2 * i] - (ty / tl) * s,
      y = p[2 * i + 1] + (tx / tl) * s;
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  }
}
// A thin filled streak along the stroke, set off sideways by `o` of its
// half width: a bristle track, an impasto ridge. Filled, not stroked:
// a fill costs a fraction of a stroked line.
function streak(g, p, R, o, half) {
  const n = p.length / 2,
    back = [];
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const a = max(0, i - 1) * 2,
      b = min(n - 1, i + 1) * 2;
    let tx = p[b] - p[a],
      ty = p[b + 1] - p[a + 1];
    const tl = hypot(tx, ty) || 1;
    tx /= tl;
    ty /= tl;
    const t = n > 1 ? i / (n - 1) : 0.5,
      env = sin(PI * clamp(t * 0.9 + 0.05)),
      s = o * R * (0.4 + 0.6 * env),
      hw = half * (0.3 + 0.7 * env);
    const x = p[2 * i] - ty * s,
      y = p[2 * i + 1] + tx * s;
    if (i) g.lineTo(x - ty * hw, y + tx * hw);
    else g.moveTo(x - ty * hw, y + tx * hw);
    back.push(x + ty * hw, y - tx * hw);
  }
  for (let i = back.length - 2; i >= 0; i -= 2) g.lineTo(back[i], back[i + 1]);
  g.closePath();
}
const shade = (c, k) => [clamp(c[0] * k, 0, 255), clamp(c[1] * k, 0, 255), clamp(c[2] * k, 0, 255)];
const lift = (c, k) => [c[0] + (255 - c[0]) * k, c[1] + (255 - c[1]) * k, c[2] + (255 - c[2]) * k];

// A small tile of canvas weave or paper tooth, made once at a size, to lay
// over the whole picture as a pattern.
const tiles = new Map();
function tile(kind, px) {
  const key = kind + ':' + px;
  if (tiles.has(key)) return tiles.get(key);
  const n = max(4, round(px)),
    S = n * 8;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const t = c.getContext('2d'),
    r = rng(key),
    d = t.createImageData(S, S),
    q = d.data;
  // Value noise on a lattice that wraps, so the tile has no seams.
  const lat = [5, 11].map((L) => {
    const a = new Float32Array(L * L);
    for (let i = 0; i < a.length; i++) a[i] = r();
    return [L, a];
  });
  const wrapped = (u, v) => {
    let sum = 0;
    for (const [L, a] of lat) {
      const x = u * L,
        y = v * L,
        i = floor(x),
        j = floor(y),
        fx = x - i,
        fy = y - j,
        sx = fx * fx * (3 - 2 * fx),
        sy = fy * fy * (3 - 2 * fy),
        at = (p, q) => a[((q % L) + L) % L * L + (((p % L) + L) % L)];
      sum += lerp(lerp(at(i, j), at(i + 1, j), sx), lerp(at(i, j + 1), at(i + 1, j + 1), sx), sy) * (L === 5 ? 0.6 : 0.4);
    }
    return sum;
  };
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      let v;
      if (kind === 'weave') {
        // Threads over and under: a raised bump at each crossing.
        const u = (x / n) * PI,
          w = (y / n) * PI,
          over = (floor(x / n) + floor(y / n)) % 2;
        v = over ? abs(sin(w)) * 0.8 + abs(sin(u)) * 0.2 : abs(sin(u)) * 0.8 + abs(sin(w)) * 0.2;
        v = 0.55 + 0.45 * v + (r() - 0.5) * 0.12;
      } else {
        // Paper: a soft field of hills and pits, finer for hot-pressed.
        v = 0.5 + (wrapped(x / S, y / S) - 0.5) * 0.7 + (r() - 0.5) * 0.5;
      }
      const k = (y * S + x) * 4,
        g = clamp(v, 0, 1) * 255;
      q[k] = q[k + 1] = q[k + 2] = g;
      q[k + 3] = 255;
    }
  t.putImageData(d, 0, 0);
  tiles.set(key, c);
  return c;
}
// Lay a tile over the area in the given composite mode.
function texture(g, w, h, kind, mode, alpha, cellUnits) {
  const s = scaleOf(g),
    px = cellUnits * s;
  if (px < 1.4) return;
  const t = tile(kind, min(px, 6));
  const pat = g.createPattern(t, 'repeat');
  const k = px / min(px, 6) / s;
  g.save();
  g.globalCompositeOperation = mode;
  g.globalAlpha = alpha;
  g.scale(k, k);
  g.fillStyle = pat;
  g.fillRect(0, 0, w / k, h / k);
  g.restore();
}

// Paths that many strokes add to and that are filled once: the bristle
// tracks of a whole layer, the charcoal of one darkness. One fill of a
// path of a thousand pieces costs far less than a thousand fills.
function bucket() {
  const list = new Map();
  return {
    path(key, g) {
      if (!list.has(key)) list.set(key, new Path2D());
      return list.get(key);
    },
    fill(g, style) {
      for (const [key, p] of list) {
        style(key);
        g.fill(p);
      }
      list.clear();
    },
  };
}
// The outline of a stroke added to a Path2D (see ribbon).
function ribbonTo(P, p, R, j, ragged = 0) {
  const n = p.length / 2,
    left = [],
    right = [];
  for (let i = 0; i < n; i++) {
    const a = max(0, i - 1) * 2,
      b = min(n - 1, i + 1) * 2;
    let tx = p[b] - p[a],
      ty = p[b + 1] - p[a + 1];
    const tl = hypot(tx, ty) || 1;
    tx /= tl;
    ty /= tl;
    const t = n > 1 ? i / (n - 1) : 0.5;
    let wv = R * (0.35 + 0.65 * sqrt(sin(PI * clamp(t * 0.92 + 0.06)))) * (1.08 - 0.25 * t * j[0]);
    if (ragged) wv *= 1 + ragged * sin(i * 2.3 + j[1] * 9) * 0.5;
    left.push(p[2 * i] - ty * wv, p[2 * i + 1] + tx * wv);
    right.push(p[2 * i] + ty * wv, p[2 * i + 1] - tx * wv);
  }
  P.moveTo(left[0], left[1]);
  for (let i = 2; i < left.length; i += 2) P.lineTo(left[i], left[i + 1]);
  for (let i = right.length - 2; i >= 0; i -= 2) P.lineTo(right[i], right[i + 1]);
  P.closePath();
}
// A thin streak added to a Path2D (see streak).
function streakTo(P, p, R, o, half) {
  const n = p.length / 2,
    back = [];
  for (let i = 0; i < n; i++) {
    const a = max(0, i - 1) * 2,
      b = min(n - 1, i + 1) * 2;
    let tx = p[b] - p[a],
      ty = p[b + 1] - p[a + 1];
    const tl = hypot(tx, ty) || 1;
    tx /= tl;
    ty /= tl;
    const t = n > 1 ? i / (n - 1) : 0.5,
      env = sin(PI * clamp(t * 0.9 + 0.05)),
      s = o * R * (0.4 + 0.6 * env),
      hw = half * (0.3 + 0.7 * env);
    const x = p[2 * i] - ty * s,
      y = p[2 * i + 1] + tx * s;
    if (i) P.lineTo(x - ty * hw, y + tx * hw);
    else P.moveTo(x - ty * hw, y + tx * hw);
    back.push(x + ty * hw, y - tx * hw);
  }
  for (let i = back.length - 2; i >= 0; i -= 2) P.lineTo(back[i], back[i + 1]);
  P.closePath();
}
const level = (v, n) => clamp(round(v * n), 0, n);

// Each manner is one way of putting the planned strokes down.
const manners = {
  oil(g, w, h, plan, spec, texel) {
    // The toned ground, scrubbed on thin.
    g.fillStyle = css(spec.ground ?? '#8b6f52');
    g.fillRect(0, 0, w, h);
    const light = spec.light ?? -2.3,
      lx = cos(light),
      ly = sin(light);
    for (const s of plan.strokes) {
      const R = s.r * (s.l ? 1 : 1.2);
      g.globalAlpha = s.l === 0 && spec.thin ? 0.55 + s.j[2] * 0.3 : 0.9 + s.j[2] * 0.1;
      g.fillStyle = css(s.c);
      ribbon(g, s.p, R, s.j, 0.15);
      g.fill();
      const wide = R / texel;
      if (wide < (spec.bristle ?? 8) || spec.flat) continue;
      // Bristle tracks: one hair carries a little more paint, one a little less.
      g.globalAlpha = 0.2;
      g.fillStyle = css(lift(s.c, 0.14));
      streak(g, s.p, R, (s.j[1] - 0.5) * 1.3, R * 0.06);
      g.fill();
      g.fillStyle = css(shade(s.c, 0.82));
      streak(g, s.p, R, (s.j[3] - 0.5) * 1.3, R * 0.06);
      g.fill();
      // Impasto: the ridge of a loaded stroke catches the studio light.
      if (s.j[2] > 0.5) {
        const p = s.p,
          dx = p.at(-2) - p[0],
          dy = p.at(-1) - p[1],
          side = -dy * lx + dx * ly > 0 ? 1 : -1;
        g.globalAlpha = 0.3;
        g.fillStyle = css(lift(s.c, 0.35));
        streak(g, s.p, R, -0.78 * side, R * 0.045);
        g.fill();
      }
    }
    g.globalAlpha = 1;
    texture(g, w, h, 'weave', 'multiply', spec.weave ?? 0.22, w / (spec.threads ?? 380));
    texture(g, w, h, 'weave', 'screen', 0.08, w / (spec.threads ?? 380));
  },
  gouache(g, w, h, plan, spec, texel) {
    paper(g, w, h, spec.ground ?? '#efe6d2', rng('paper'), 0.6);
    for (const s of plan.strokes) {
      const R = s.r * 1.05;
      g.globalAlpha = 0.95;
      g.fillStyle = css(s.c);
      ribbon(g, s.p, R, s.j, 0.35);
      g.fill();
      // A dry end: the brush ran out and broke up over the paper.
      if (s.l < 2 && R / texel > 4 && s.j[3] > 0.7) {
        const p = s.p,
          x = p.at(-2),
          y = p.at(-1),
          dx = x - p.at(-4),
          dy = y - p.at(-3),
          l = hypot(dx, dy) || 1;
        g.globalAlpha = 0.5;
        g.beginPath();
        for (let b = 0; b < 3; b++) {
          const o = (b - 1) * R * 0.55,
            len = R * (0.6 + s.j[b] * 1.2),
            x0 = x - (dy / l) * o,
            y0 = y + (dx / l) * o,
            hw = R * 0.09;
          g.moveTo(x0 - (dy / l) * hw, y0 + (dx / l) * hw);
          g.lineTo(x0 + (dx / l) * len, y0 + (dy / l) * len);
          g.lineTo(x0 + (dy / l) * hw, y0 - (dx / l) * hw);
          g.closePath();
        }
        g.fill();
      }
    }
    g.globalAlpha = 1;
    texture(g, w, h, 'paper', 'multiply', 0.1, w / 260);
  },
  water(g, w, h, plan, spec, texel) {
    paper(g, w, h, spec.ground ?? '#f6f1e4', rng('paper'), 0.5);
    // The pencil drawing under the washes, by darkness.
    g.lineCap = 'round';
    g.lineWidth = max(texel * 0.7, min(w, h) * 0.0012);
    g.strokeStyle = '#5d5b58';
    const lines = new Map();
    for (const [x0, y0, x1, y1, m, j] of plan.marks) {
      const k = level(m * 1.6, 4);
      if (!lines.has(k)) lines.set(k, new Path2D());
      const P = lines.get(k);
      P.moveTo(x0, y0);
      P.quadraticCurveTo((x0 + x1) / 2 + (j - 0.5) * 2, (y0 + y1) / 2, x1, y1);
    }
    for (const [k, P] of lines) {
      g.globalAlpha = clamp(k / 4, 0.08, 0.3) * (spec.pencil ?? 1);
      g.stroke(P);
    }
    // Washes: each a transparent glaze toward the colour wanted, so that
    // where they overlap the colour deepens but never goes to mud.
    const edges = new Map();
    for (const s of plan.strokes) {
      const R = s.r * (s.l ? 1.05 : 1.4);
      g.globalAlpha = s.l ? 0.42 : 0.5;
      g.fillStyle = css(s.c);
      ribbon(g, s.p, R, s.j, 0.45);
      g.fill();
      // Where a wash dries, the pigment gathers at its edge.
      if (R / texel > 2 && s.l < 3) {
        g.globalAlpha = 0.16;
        g.fillStyle = css(shade(s.c, 0.7));
        streak(g, s.p, R, s.j[1] > 0.5 ? 0.97 : -0.97, max(texel * 0.6, R * 0.05));
        g.fill();
      }
    }
    // Blooms: water run back into a drying wash.
    const r = rng('bloom:' + (spec.name ?? ''));
    g.lineWidth = max(texel, min(w, h) * 0.0025);
    for (let i = 0; i < (spec.blooms ?? 5); i++) {
      const q = plan.strokes[floor(r() * plan.strokes.length)];
      if (!q) break;
      const x = q.p[0],
        y = q.p[1],
        R = min(w, h) * r.range(0.025, 0.06);
      g.globalAlpha = 0.25;
      g.strokeStyle = css(shade(q.c, 0.72));
      g.fillStyle = css(lift(q.c, 0.3));
      g.beginPath();
      for (let a = 0; a <= 26; a++) {
        const t = (a / 26) * tau,
          d = R * (1 + 0.18 * sin(t * 5 + i) + 0.1 * sin(t * 11 + 2 * i));
        if (a) g.lineTo(x + cos(t) * d, y + sin(t) * d);
        else g.moveTo(x + cos(t) * d, y + sin(t) * d);
      }
      g.globalAlpha = 0.18;
      g.fill();
      g.globalAlpha = 0.3;
      g.stroke();
    }
    g.globalAlpha = 1;
    texture(g, w, h, 'paper', 'multiply', 0.14, w / 220);
  },
  ink(g, w, h, plan, spec, texel) {
    paper(g, w, h, spec.ground ?? '#f3ecdc', rng('paper'), 0.6);
    // A grey wash laid in first where the darks are.
    g.fillStyle = spec.wash ?? '#6f6a63';
    for (const s of plan.strokes) {
      if (s.l !== 1) continue;
      const dark = 1 - luma3(s.c.map((v) => v / 255));
      if (dark < 0.15) continue;
      g.globalAlpha = dark * 0.4;
      ribbon(g, s.p, s.r * 1.15, s.j, 0.4);
      g.fill();
    }
    // The pen: hatching that follows the form, more lines where it is
    // darker, and a second direction across the darkest.
    const hatch = new Path2D(),
      cross = new Path2D();
    for (const s of plan.strokes) {
      if (s.l < 1) continue;
      const dark = 1 - luma3(s.c.map((v) => v / 255));
      if (dark < (spec.hatch ?? 0.3)) continue;
      const n = 1 + floor((dark - 0.2) * 3.5),
        p = s.p,
        m = p.length / 2;
      for (let b = 0; b < n; b++) {
        const o = (b / max(1, n - 1) - 0.5) * 1.5 * s.r;
        for (let i = 0; i < m; i++) {
          const q = max(0, i - 1) * 2,
            u = min(m - 1, i + 1) * 2;
          let tx = p[u] - p[q],
            ty = p[u + 1] - p[q + 1];
          const tl = hypot(tx, ty) || 1;
          const x = p[2 * i] - (ty / tl) * o,
            y = p[2 * i + 1] + (tx / tl) * o;
          if (i) hatch.lineTo(x, y);
          else hatch.moveTo(x, y);
        }
      }
      if (dark > 0.6) {
        // Short strokes across the form.
        const cx = p[m - (m % 2)],
          cy = p[m - (m % 2) + 1],
          tx = p.at(-2) - p[0],
          ty = p.at(-1) - p[1],
          tl = hypot(tx, ty) || 1;
        for (let b = -1; b <= 1; b++) {
          const ox = (tx / tl) * b * s.r * 0.6,
            oy = (ty / tl) * b * s.r * 0.6;
          cross.moveTo(cx + ox - (ty / tl) * s.r, cy + oy + (tx / tl) * s.r);
          cross.lineTo(cx + ox + (ty / tl) * s.r, cy + oy - (tx / tl) * s.r);
        }
      }
    }
    g.strokeStyle = spec.inkColour ?? '#1f1a17';
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.lineWidth = max(texel * 0.6, min(w, h) * 0.0011);
    g.globalAlpha = 0.75;
    g.stroke(hatch);
    g.stroke(cross);
    const edge = new Path2D();
    for (const [x0, y0, x1, y1, m] of plan.marks) {
      if (m < (spec.edge ?? 0.06) * 1.2) continue;
      edge.moveTo(x0, y0);
      edge.lineTo(x1, y1);
    }
    g.lineWidth = max(texel * 0.8, min(w, h) * 0.0018);
    g.globalAlpha = 0.9;
    g.stroke(edge);
    g.globalAlpha = 1;
  },
};

// Paint a planned picture onto g. Used by painting(); callable on its own
// by a piece that wants a painting inside something else (a sketchbook).
export function paintScene(g, w, h, name, spec) {
  if (scaleOf(g) * min(w, h) < (spec.near ?? 150)) return far(g, w, h, name, spec);
  const p = keep(name, () => {
    const t = performance.now(),
      v = plan(name, spec, w, h);
    planTiming[name] = [+(performance.now() - t).toFixed(1), v.strokes.length, v.radii.map((_, i) => v.strokes.filter((q) => q.l === i).length).join('/')];
    return v;
  });
  const texel = 1 / scaleOf(g);
  g.save();
  manners[spec.manner ?? 'oil'](g, w, h, p, { ...spec, name }, texel);
  g.restore();
  if (spec.sign) signIn(g, spec.sign);
}
// Seen from across the room the strokes do not show: the picture is the
// scene, drawn small and softened, on its ground. No plan is made until
// somebody comes close.
function far(g, w, h, name, spec) {
  const k = scaleOf(g),
    W = max(4, round(w * k * 0.6)),
    H = max(4, round(h * k * 0.6));
  const s = sheet(W, H, 1);
  s.scale(W / w, H / h);
  s.fillStyle = css(spec.ground ?? '#ffffff');
  s.fillRect(0, 0, w, h);
  spec.scene(s, w, h, rng('scene:' + name));
  g.save();
  g.imageSmoothingEnabled = true;
  g.drawImage(s.canvas, 0, 0, w, h);
  g.restore();
}
// A signature and year in paint, in the artist's own hand.
export function signIn(g, { text, x, y, size, colour = '#2b2320', who, angle = -0.04, alpha = 0.85 }) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.font = hand(who ?? text, size, 'felt');
  g.fillStyle = css(colour, alpha);
  g.textBaseline = 'alphabetic';
  g.fillText(text, 0, 0);
  g.restore();
}
export function painting(name, spec) {
  return piece(name, {
    family: 'painted',
    ...spec,
    paint(g, w, h, r) {
      paintScene(g, w, h, name, this);
      this.after?.(g, w, h, r);
    },
  });
}

// ---------------------------------------------------------------- helpers for scenes

// A vertical run of colour (a sky, a wall in a raking light).
export function band(s, x, y, w, h, stops, horizontal = false) {
  const gr = horizontal ? s.createLinearGradient(x, y, x + w, y) : s.createLinearGradient(x, y, x, y + h);
  stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), css(c)));
  s.fillStyle = gr;
  s.fillRect(x, y, w, h);
}
// A closed shape through points, filled.
export function shape(s, pts, colour, alpha = 1) {
  s.beginPath();
  for (let i = 0; i < pts.length; i += 2) s.lineTo(pts[i], pts[i + 1]);
  s.closePath();
  s.fillStyle = css(colour, alpha);
  s.fill();
}
// A soft round thing lit from one side: an apple, a head, a cloud.
export function orb(s, x, y, rx, ry, colour, { light = [-0.4, -0.5], dark = 0.55, glow = 0.35, rot = 0 } = {}) {
  s.save();
  s.translate(x, y);
  s.rotate(rot);
  s.scale(1, ry / rx);
  const gr = s.createRadialGradient(light[0] * rx, light[1] * rx, rx * 0.05, 0, 0, rx * 1.05);
  const c = rgb(colour);
  gr.addColorStop(0, css(mix(c, '#ffffff', glow)));
  gr.addColorStop(0.55, css(c));
  gr.addColorStop(1, css(c.map((v) => v * dark)));
  s.fillStyle = gr;
  s.beginPath();
  s.arc(0, 0, rx, 0, tau);
  s.fill();
  s.restore();
}
// A ridge of hills or a line of roofs: a jagged top edge filled down to y1.
export function ridge(s, y0, y1, w, colour, r, { rough = 0.04, waves = 3, seed = 1 } = {}) {
  const n = noise(seed);
  s.beginPath();
  s.moveTo(0, y1);
  for (let i = 0; i <= 60; i++) {
    const x = (i / 60) * w;
    s.lineTo(x, y0 + (n.fbm((i / 60) * waves, seed, 4) - 0.5) * rough * w * 4);
  }
  s.lineTo(w, y1);
  s.closePath();
  s.fillStyle = css(colour);
  s.fill();
}
// The weave of a canvas or the tooth of a paper over a whole sheet.
export const tooth = (g, w, h, alpha = 0.25, cell = w / 260, kind = 'paper', mode = 'screen') => texture(g, w, h, kind, mode, alpha, cell);
export { rgb, css, mix };
