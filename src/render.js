import { looseSoil } from './dig.js';
import { neighborhood } from './nearby.js';
import { indexSurface } from './index-surface.js';
import { poolSurfaceAttributes } from './pool-surface.js';
import { createLightViews, lampTile, lampColumns } from './gpu/light-cameras.js';
import { paintFootfalls } from './footfalls.js';
import { pen } from './handwriting.js';
import {shelve,trimDistant,readNearby} from './prints.js';
import { express, grates } from './survey.js';
import { rememberSurface } from './ground-life.js';
import { distanceGroups, reflectedDetail, eyeDetail, allDetail, streetSeen } from './visibility.js';
import { lampPower } from './moment.js';
import { lens } from './lens.js';
import { stock, surfaces } from './relief.js';
import { registerContact } from './contact.js';
import { sunBearing, hourUniforms, hourExposure } from './weather.js';
import { bondScale } from './masonry.js';
import { windowMotes, closeAir } from './daylight.js';
import { reflectedViews } from './mirrors.js';
import { updateGazingBall } from './eggs/silvered-glass.js';
import { fixture, lampTable, updateDoorLight, adapt, adaptColour, darkEye, settlingEye } from './illumination.js';
import { floors, roof, address, headhouses, headroom, rearOpenings, hallOpenings, backWall, building } from './geography.js';
import { pixelArt, seen as metered } from './photography.js';
import * as T from 'three';
export const V = (...a) => new T.Vector3(...a),
  pi = Math.PI;
let seed = 355;
export function rand(a = 0, b = 1) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return a + (seed / 4294967296) * (b - a);
}
export const pick = (a) => a[Math.floor(rand(0, a.length))];
export const scene = new T.Scene(),
  eye = new T.PerspectiveCamera(66, 1, 0.02, 460);
export const textures = {},
  image = {};
const windowPanes = [];
let nativeView;
export async function startGPU(graphics, lightViews, prepared, checkpoint) {
  const { createRenderer } = await import('./gpu/renderer.js');
  nativeView = await createRenderer({ graphics, scene, common, windowPanes, lightViews, prepared, checkpoint });
  for (let i = 0; i < sunLists.length; i++) {
    await nativeView.bakeStartup(sunLists[i], sunEye, sunTile, i === 0, i === sunLists.length - 1,
      common.time.value, sectionCasters);
    await checkpoint(`Sun shadows ${i + 1}/${sunLists.length}`, true);
  }
  window.salGPU = nativeView;
}

export function setResolution(width, height, ratio) {
  common.resolution.value.set(Math.max(1, Math.floor(width * ratio)), Math.max(1, Math.floor(height * ratio)));
}

// Retain small drawing instructions, not a second full-resolution copy
// of every poster, rug and sign. Live screens keep their drawing surface.
const redraw = new Map();
const safeCompositeOps = new Set([
  'source-over', 'lighter', 'multiply', 'screen', 'overlay', 'darken', 'lighten',
  'color-dodge', 'color-burn', 'hard-light', 'soft-light', 'difference', 'exclusion',
  'hue', 'saturation', 'color', 'luminosity',
]);
function opaqueColor(style) {
  if (typeof style !== 'string') return false;
  const s = style.trim().toLowerCase();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(s)) return true;
  if (/^#[0-9a-f]{4}$/.test(s)) return s[4] === 'f';
  if (/^#[0-9a-f]{8}$/.test(s)) return s.slice(7) === 'ff';
  if (/^(rgb|hsl)\([^/]+\)$/.test(s)) return true;
  const m = /^(rgba|hsla)\([^,]+,[^,]+,[^,]+,\s*([^)]+)\)$/.exec(s);
  if (m) return parseFloat(m[2]) >= 1;
  return /^[a-z]+$/.test(s) && s !== 'transparent';
}
const compDesc =
  typeof CanvasRenderingContext2D !== 'undefined'
    ? Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'globalCompositeOperation')
    : null;
function trackOpacity(ctx, c) {
  let filled = false,
    tainted = false,
    depth = 0,
    clipDepth = Infinity;
  const grads = new WeakMap();
  for (const k of ['createLinearGradient', 'createRadialGradient', 'createConicGradient']) {
    const orig = ctx[k];
    if (!orig) continue;
    ctx[k] = function () {
      const g = orig.apply(this, arguments);
      let ok = true,
        stops = 0;
      const add = g.addColorStop;
      g.addColorStop = function (o, color) {
        stops++;
        if (!opaqueColor(color)) ok = false;
        grads.set(g, ok && stops > 0);
        return add.apply(this, arguments);
      };
      return g;
    };
  }
  const origSave = ctx.save,
    origRestore = ctx.restore,
    origClip = ctx.clip,
    origFillRect = ctx.fillRect,
    origClearRect = ctx.clearRect,
    origPut = ctx.putImageData;
  ctx.save = function () {
    depth++;
    return origSave.apply(this, arguments);
  };
  ctx.restore = function () {
    depth = Math.max(0, depth - 1);
    if (depth < clipDepth) clipDepth = Infinity;
    return origRestore.apply(this, arguments);
  };
  ctx.clip = function () {
    clipDepth = Math.min(clipDepth, depth);
    return origClip.apply(this, arguments);
  };
  ctx.clearRect = function () {
    if (filled) tainted = true;
    return origClearRect.apply(this, arguments);
  };
  ctx.putImageData = function (imgData, dx = 0, dy = 0) {
    const d = imgData?.data;
    let allOpaque = !!d;
    if (d) {
      for (let i = 3; i < d.length; i += 4) {
        if (d[i] !== 255) {
          allOpaque = false;
          break;
        }
      }
    }
    if (!allOpaque) {
      tainted = true;
    } else if (
      clipDepth === Infinity &&
      dx <= 0 &&
      dy <= 0 &&
      dx + imgData.width >= c.width &&
      dy + imgData.height >= c.height
    ) {
      filled = true;
      tainted = false;
    }
    return origPut.apply(this, arguments);
  };
  if (compDesc?.set) {
    Object.defineProperty(ctx, 'globalCompositeOperation', {
      configurable: true,
      get() {
        return compDesc.get.call(this);
      },
      set(v) {
        if (filled && !safeCompositeOps.has(v)) tainted = true;
        compDesc.set.call(this, v);
      },
    });
  }
  ctx.fillRect = function (x, y, rw, rh) {
    if (
      !(filled && !tainted) &&
      clipDepth === Infinity &&
      this.globalAlpha >= 1 &&
      (!this.filter || this.filter === 'none') &&
      (this.globalCompositeOperation === 'source-over' || this.globalCompositeOperation === 'copy')
    ) {
      const style = this.fillStyle;
      if (opaqueColor(style) || grads.get(style)) {
        const m = this.getTransform();
        if (m.b === 0 && m.c === 0) {
          const x0 = m.a * x + m.e,
            x1 = m.a * (x + rw) + m.e,
            y0 = m.d * y + m.f,
            y1 = m.d * (y + rh) + m.f;
          if (
            Math.min(x0, x1) <= 0.01 &&
            Math.max(x0, x1) >= c.width - 0.01 &&
            Math.min(y0, y1) <= 0.01 &&
            Math.max(y0, y1) >= c.height - 0.01
          ) {
            filled = true;
            tainted = false;
          }
        }
      }
    }
    return origFillRect.apply(this, arguments);
  };
  return () => filled && !tainted;
}
let buildingWorld = true;
const deferredGrow = [];
export function canvas(name, w, h, paint, repeat = false, pixels, live = false, ink = false, lazy = false, lazyOpaque = false) {
  const c = document.createElement('canvas');
  // Keep each drawing in its own design coordinates. Limit the *area*
  // so wide lettering stays crisp without allocating a poster-sized map.
  const mask = /^(ao[0-9]|detailAO)/.test(name);
  const exact = mask || ['grain', 'shellStripe', 'menu'].includes(name);
  let scale = exact
    ? 1
    : Math.min(
        1,
        Math.sqrt(
          (pixels ??
            (name.startsWith('floor-')
              ? 310000
              : name.startsWith('binding')
                ? 17500
                : name.startsWith('edition')
                  ? 29500
                  : name.startsWith('note-')
                    ? 22900
                    : w / h > 4
                      ? 54000
                      : 37000)) /
            (w * h),
        ),
      );
  const initialSeed = seed;
  // The smallest print in the drawing, as texels to a character. Print
  // under about seven texels cannot be read however close you stand.
  let finest = Infinity,
    isOpaque = false;
  function draw(measure, track = false) {
    c.width = Math.max(1, Math.round(w * scale));
    c.height = Math.max(1, Math.round(h * scale));
    // pen(): a hand() or typed() font is written, not set (handwriting.js).
    const ctx = pen(c.getContext('2d', { willReadFrequently: mask }));
    ctx.scale(c.width / w, c.height / h);
    const checkOpaque = track ? trackOpacity(ctx, c) : null;
    if (measure)
      for (const key of ['fillText', 'strokeText']) {
        const original = ctx[key];
        ctx[key] = function (text, x, y, max) {
          const str = String(text);
          if (str.trim().length > 2) {
            const m = this.getTransform();
            const wide = Math.min(this.measureText(str).width, max ?? Infinity) * Math.hypot(m.a, m.b);
            finest = Math.min(finest, wide / str.length);
          }
          return original.apply(this, arguments);
        };
      }
    paint(ctx, w, h);
    if (checkOpaque) isOpaque = checkOpaque();
    return ctx;
  }
  const canCertify = !live && !ink && !mask;
  const [goal, most, room] = ink ? [12, 3.5, 1.3e6] : name.startsWith('note-') ? [12, 2.6, 1.5e5] : [8, 1.6, 9e4];
  if (lazy && buildingWorld && !exact && !live && !mask) {
    c.width = c.height = 1;
    const t = texture(name, c, repeat);
    if (lazyOpaque) t.userData.opaque = true;
    // Estimate grown dimensions so prints.js shelves distant interior sheets identically.
    const estScale = ink ? Math.min(1, scale * 2.5) : scale;
    t.userData.size = [Math.max(1, Math.round(w * estScale)), Math.max(1, Math.round(h * estScale))];
    t.userData.print = ink ? 12 : 0;
    let measured = false;
    const ensure = (wantFull = !t.userData.shelved || t.userData.keepFull || t.userData.wideNow) => {
      delete t.userData.ensure;
      const savedSeed = seed;
      seed = initialSeed;
      try {
        const fullScale = scale;
        // Large shelved 1:1 sheets (artworks, atlases, catalogues) paint directly
        // at 0.25x thumbnail scale when first viewed from afar, avoiding full rasterization.
        if (!wantFull && w * fullScale * h * fullScale > 68000 && (!ink || fullScale >= 0.9)) {
          scale = fullScale * 0.25;
          draw(false);
          scale = fullScale;
          t.userData.size = [Math.max(1, Math.round(w * fullScale)), Math.max(1, Math.round(h * fullScale))];
          t.needsUpdate = true;
          return;
        }
        draw(!exact, canCertify);
        measured = true;
        if (isOpaque) t.userData.opaque = true;
        const grow = Math.min(
          most,
          goal / finest,
          Math.sqrt(room / (c.width * c.height)),
          2048 / Math.max(c.width, c.height),
        );
        if (grow > 1.08) {
          scale *= grow;
          t.userData.size = [Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale))];
          if (wantFull) {
            seed = initialSeed;
            draw(false, canCertify);
            if (isOpaque) t.userData.opaque = true;
          }
        } else {
          t.userData.size = [c.width, c.height];
        }
        t.userData.print = finest < Infinity ? +(finest * Math.max(1, grow)).toFixed(1) : 0;
        t.needsUpdate = true;
      } finally {
        seed = savedSeed;
      }
    };
    t.userData.ensure = ensure;
    redraw.set(name, () => {
      // A thumbnail can already be visible when we first need the original.
      // Measure at the design scale before committing to its reading size.
      if (!measured) return ensure(true);
      const savedSeed = seed;
      seed = initialSeed;
      try {
        draw(false);
        t.needsUpdate = true;
      } finally {
        seed = savedSeed;
      }
    });
    return t;
  }
  let ctx = draw(!exact, canCertify);
  // Give small print the texels it needs. Lettering is one byte a texel,
  // so it can afford far more than a colour drawing. A colour drawing
  // grows only while it stays small: the big sheets of spines and record
  // jackets would cost tens of megabytes each.
  const grow = Math.min(
    most,
    goal / finest,
    Math.sqrt(room / (c.width * c.height)),
    2048 / Math.max(c.width, c.height),
  );
  let deferred = false;
  if (grow > 1.08) {
    scale *= grow;
    if (buildingWorld && !exact && !live && !mask) {
      // Defer the enlarged second paint until assemble() determines whether
      // prints.js shelves this sheet at thumbnail resolution. Distant shelved
      // prints skip the giant full-res startup pass completely and repaint at
      // full scale on demand in readNearby().
      deferred = true;
    } else {
      seed = initialSeed;
      ctx = draw(false, canCertify);
    }
  }
  if (mask) {
    // AO has no chroma. Release the RGBA scratch canvas and upload just R8.
    const bytes = new Uint8Array(w * h);
    for (let y = 0; y < h; y += 128) {
      const strip = ctx.getImageData(0, y, w, Math.min(h - y, 128)).data;
      for (let i = 0; i < strip.length; i += 4) bytes[w * y + (i >> 2)] = strip[i];
    }
    c.width = c.height = 1;
    const m = new T.DataTexture(bytes, w, h, T.RedFormat);
    m.flipY = true;
    m.minFilter = m.magFilter = T.LinearFilter;
    m.needsUpdate = true;
    return (textures[name] = m);
  }
  const t = texture(name, c, repeat);
  if (isOpaque) t.userData.opaque = true;
  t.userData.size = [Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale))];
  t.userData.print = finest < Infinity ? +(finest * Math.max(1, grow)).toFixed(1) : 0;
  if (!live) {
    const repaint = (certify = false) => {
      const savedSeed = seed;
      seed = initialSeed;
      try {
        draw(false, certify);
        if (certify && isOpaque) t.userData.opaque = true;
        t.needsUpdate = true;
      } finally {
        seed = savedSeed;
      }
    };
    redraw.set(name, () => repaint(false));
    if (deferred) {
      t.userData.deferredGrow = true;
      deferredGrow.push({ t, upgrade: () => repaint(canCertify) });
    }
  }
  return t;
}
// Store coverage, including antialiasing, as one byte per texel.
// Two RGB inks in the material give each sign its own colours.
export function lettering(name, w, h, paper, print, paint, pixels, lazy = false) {
  const t = canvas(
    name,
    w,
    h,
    (c, w, h) => {
      c.fillStyle = '#000';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = c.fillStyle = '#fff';
      paint(c, w, h);
    },
    false,
    pixels,
    false,
    true,
    lazy,
  );
  const rgba = (color) => {
    if (color == null) return new T.Vector4(0, 0, 0, 0);
    const v = new T.Color(color).convertLinearToSRGB();
    return new T.Vector4(v.r, v.g, v.b, 1);
  };
  t.format = T.RedFormat;
  t.unpackAlignment = 1;
  t.userData.ink = [rgba(paper), rgba(print)];
  if (lazy && (paper == null || print == null)) t.userData.interiorDecal = true;
  return t;
}
function texture(name, img, repeat = false) {
  let t = new T.Texture(img);
  t.name = name;
  t.needsUpdate = true;
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
  textures[name] = t;
  return t;
}
export async function preload() {
  const opaqueArt = new Set(['brick', 'stone', 'road', 'wood', 'faces', 'neighbours', 'salFace']);
  await Promise.all(
    Object.entries(window.art).map(async ([id, src]) => {
      let img = (image[id] = new Image());
      img.src = src;
      await img.decode();
      const t = texture(id, img, ['brick', 'stone', 'road', 'wood'].includes(id));
      if (opaqueArt.has(id)) t.userData.opaque = true;
    }),
  );
  canvas('white', 2, 2, (c) => {
    c.fillStyle = 'white';
    c.fillRect(0, 0, 2, 2);
  });
  // Its entire canvas is filled, including the copies used for paper and limewash.
  textures.white.userData.opaque = true;
  textures.limewash = textures.white;
  // The roof and yard props specify paper and linen as diffuse maps.
  // Their instance tints supply the colour. Keep the weave neutral.
  textures.paper = textures.white;
  canvas('linen', 128, 128, (c, w, h) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#00000010';
    for (let i = 0; i < w; i += 4) {
      c.fillRect(i, 0, 1, h);
      c.fillRect(0, i, w, 1);
    }
  });
  textures.linen.userData.opaque = true;
  // Periodic multi-octave noise with separate fine gravel and stain channels.
  canvas(
    'grain',
    512,
    512,
    (c, n) => {
      const buf = c.createImageData(n, n),
        d = buf.data;
      const octaves = [4, 8, 16, 32, 64, 128, 256].map((f) => {
        const v = Float32Array.from({ length: f * f }, () => rand(-1, 1));
        return (x, y) => {
          x *= f / n;
          y *= f / n;
          const i = x | 0,
            j = y | 0;
          let u = x - i,
            w = y - j;
          u = u * u * (3 - 2 * u);
          w = w * w * (3 - 2 * w);
          const row = (k) => v[k * f + i] * (1 - u) + v[k * f + ((i + 1) % f)] * u;
          return row(j) * (1 - w) + row((j + 1) % f) * w;
        };
      });
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
          let q = (i + j * n) * 4,
            total = 0;
          for (let k = 0; k < 7; k++) total += octaves[k](i, j) * Math.pow(0.65, k);
          d[q] = 128 + total * 68;
          d[q + 1] = rand(0, 255);
          d[q + 2] = 128 + octaves[4](i, j) * 100;
          d[q + 3] = 255;
        }
      c.putImageData(buf, 0, 0);
    },
    true,
  );
  textures.grain.userData.opaque = true;
}

const batches = new Map(),
  sections = [];
let current = null;
// Batch opaque geometry by room, so whole rooms can be dropped outside the
// field of view without turning individual pieces of furniture into draw calls.
export function section(i, left, level, build) {
  const previous = current;
  const x = left ? -4 : 15.35,
    z = 2 - i * 10;
  const service =
    level === 'train' ||
    level === 'local' ||
    level === 'below' ||
    level === 'post' ||
    level === 'stairs' ||
    level === 'yard' ||
    level === 'aback' ||
    level === 'deck';
  const layer = level === 'home' ? 1 : level === 'shop' ? 0 : level;
  current = {
    index: sections.length,
    sill: service || !layer ? null : floors[layer],
    meshes: [],
    // Whether this frame draws the room at all (draw, below).
    shown: true,
    x,
    z,
    level,
    // The stairwell and landings connect every story. They can be seen
    // through the shop's back passage even with no upper windows in view.
    front: new T.Box3(
      V(x - 0.2, service ? -0.12 : floors[layer] - 0.12, z - 5),
      V(x + 0.2, service ? roof + 3 : (floors[layer + 1] ?? roof), z + 5),
    ),
  };
  sections.push(current);
  build();
  current = previous;
}
// For the review tools: what each section is, in the order they were made.
export const sectionNames = () => sections.map((s) => `${s.level}${s.x < 0 ? 'W' : 'E'}${s.z}`);
export const shapes = {
  box: new T.BoxGeometry(),
  plane: new T.PlaneGeometry(),
  ball: new T.SphereGeometry(0.5, 10, 6),
  pebble: new T.IcosahedronGeometry(0.5, 0),
  pole: new T.CylinderGeometry(0.5, 0.5, 1, 10),
  round: new T.CylinderGeometry(0.5, 0.5, 1, 14),
  twig: new T.CylinderGeometry(0.32, 0.5, 1, 7),
  cap: new T.CylinderGeometry(0.32, 0.5, 1, 14),
};
// A moving subassembly retains its original local frame. Update only the
// matrices of moving parts, even when several mechanisms share a mesh.
const mechanisms = [];
// The installation point and radius are fixed. Room visibility and
// sleeping state can change during a tick, even in an earlier callback.
const nearbyMechanisms = neighborhood(mechanisms, (m, center, pad) =>
  m.origin.distanceToSquared(center) <= (m.radius + pad) ** 2);
let motion;
export function animateParts(x, y, z, pose, build, radius = 22) {
  const pivot = frame.clone().multiply(new T.Matrix4().makeTranslation(x, y, z));
  const prior = motion;
  motion = {
    train: current?.level === 'train',
    room: current,
    pivot,
    inverse: pivot.clone().invert(),
    parts: [],
    pose,
    radius,
    origin: point(x, y, z),
  };
  mechanisms.push(motion);
  const made = motion;
  build();
  motion = prior;
  return made;
}
const change = new T.Matrix4(),
  transform = new T.Matrix4();
// A mechanism worked by hand rests between uses. Its pose returns true once
// it has settled, and whoever works it next clears 'asleep'.
export function windClocks(time) {
  for (const m of nearbyMechanisms(eye.position)) {
    if (m.asleep) continue;
    if (m.room && !m.room.shown && !m.hand) continue;
    const { train, pivot, inverse, parts, pose, origin, radius } = m;
    if (train && (eye.position.y > -0.25 || Math.abs(origin.z + express(time) - eye.position.z) > 24))
      continue;
    if (origin.distanceToSquared(eye.position) > radius * radius) continue;
    const settled = pose(change.identity(), time);
    if (settled === true) m.asleep = true;
    if (!parts.length) continue;
    change.premultiply(pivot).multiply(inverse);
    // Driven slots have one owner and never take part in distance sorting.
    // Always run the simulation above, even on a repeated pose.
    if (m.applied?.equals(change)) continue;
    for (const [mesh, i, base] of parts) {
      mesh.setMatrixAt(i, transform.multiplyMatrices(change, base));
      mesh.instanceMatrix.needsUpdate = true;
      // A batch behind the eye may go minutes without an upload. At half
      // capacity gpu/scene.js will upload the whole batch on its return.
      const dirty = (mesh.userData.dirtySlots ??= []);
      if (dirty.length * 2 < mesh.instanceMatrix.count) dirty.push(i);
      mesh.userData.dirtyVersion = mesh.instanceMatrix.version;
      if (mesh.userData.heart) stray(mesh, base.elements, transform.elements);
    }
    (m.applied ??= new T.Matrix4()).copy(change);
  }
}
// A moving batch is culled like a still one, by a sphere that holds every
// part wherever it has been: the sphere of the parts at rest, grown by the
// farthest any of them has strayed from its place and by any swelling.
// It only grows, so a part can never be outside it.
function stray(mesh, a, b) {
  const u = mesh.userData,
    c = u.heart;
  const dx = (b[0] - a[0]) * c.x + (b[4] - a[4]) * c.y + (b[8] - a[8]) * c.z + b[12] - a[12],
    dy = (b[1] - a[1]) * c.x + (b[5] - a[5]) * c.y + (b[9] - a[9]) * c.z + b[13] - a[13],
    dz = (b[2] - a[2]) * c.x + (b[6] - a[6]) * c.y + (b[10] - a[10]) * c.z + b[14] - a[14];
  const was = Math.sqrt(
      Math.max(a[0] * a[0] + a[1] * a[1] + a[2] * a[2], a[4] * a[4] + a[5] * a[5] + a[6] * a[6], a[8] * a[8] + a[9] * a[9] + a[10] * a[10]),
    ),
    is = Math.sqrt(
      Math.max(b[0] * b[0] + b[1] * b[1] + b[2] * b[2], b[4] * b[4] + b[5] * b[5] + b[6] * b[6], b[8] * b[8] + b[9] * b[9] + b[10] * b[10]),
    );
  if (is > was * u.swell) u.swell = is / was;
  const far = Math.sqrt(dx * dx + dy * dy + dz * dz) + Math.max(0, is - was) * c.w;
  if (far > u.strayed) {
    u.strayed = far;
    mesh.boundingSphere.radius = u.rest + far;
  }
}
// Pieces that change after the block is built keep a handle. A static
// piece moves about inside its mesh as the distance groups are sorted, so
// the handle is told its new index every time (see visibility.js).
let held = null;
const handles = [];
export function capture(build) {
  const prior = held,
    list = (held = []);
  build();
  held = prior;
  return list;
}
export function tintPart(part, gain) {
  const { mesh, i, rgb } = part;
  if (!mesh) return;
  part.spill?.(gain);
  mesh.instanceColor.setXYZ(i, rgb[0] * gain, rgb[1] * gain, rgb[2] * gain);
  mesh.instanceColor.needsUpdate = true;
}
const corner = V(),
  partMatrix = new T.Matrix4();
// The box around some pieces as they stand now, moved parts included.
export function boundsOf(parts, box = new T.Box3()) {
  box.makeEmpty();
  for (const { mesh, i } of parts) {
    if (!mesh) continue;
    mesh.getMatrixAt(i, partMatrix);
    const g = mesh.userData.source ?? mesh.geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    const { min, max } = g.boundingBox;
    for (let k = 0; k < 8; k++)
      box.expandByPoint(
        corner.set(k & 1 ? max.x : min.x, k & 2 ? max.y : min.y, k & 4 ? max.z : min.z).applyMatrix4(partMatrix),
      );
  }
  return box;
}
const frame = new T.Matrix4(),
  q = new T.Quaternion(),
  euler = new T.Euler();
const placement = new T.Matrix4(),
  size = V(),
  center = V(),
  local = new T.Matrix4(),
  tint = new T.Color();
function matrix(x, y, z, rx, ry, rz, w = 1, h = 1, d = 1) {
  return placement.compose(
    center.set(x, y, z),
    q.setFromEuler(euler.set(rx, ry, rz, 'YXZ')),
    size.set(w, h, d),
  );
}
export function group(x, y, z, yaw, fn, scale = 1, pitch = 0, roll = 0) {
  const prior = frame.clone();
  frame.multiply(matrix(x, y, z, pitch, yaw, roll, scale, scale, scale));
  fn();
  frame.copy(prior);
}
export const point = (x, y, z) => V(x, y, z).applyMatrix4(frame);
export const solids = [];
const contacts = [];
export function contact(x, z, w, d) {
  const v = point(x, 0, z);
  const e = point(x + w, 0, z + d).sub(v);
  contacts.push([v.x, v.z, Math.abs(e.x), Math.abs(e.z)]);
}
export function solid(x, y, z, w, h, d) {
  const b = new T.Box3(V(x - w / 2, y - h / 2, z - d / 2), V(x + w / 2, y + h / 2, z + d / 2)).applyMatrix4(
    frame,
  );
  solids.push(b);
  return b;
}
export function add(kind, x, y, z, w, h, d, col, map = 'white', rx = 0, ry = 0, rz = 0, mode = 'lit', target) {
  const m = local.multiplyMatrices(frame, matrix(x, y, z, rx, ry, rz, w, h, d));
  // Cap wall heads and door lintels inside the slab above. A flush head otherwise
  // competes with the parquet for exactly the same depth on the GPU.
  const e = m.elements;
  const task = mode === 'task';
  if (task) mode = 'glow';
  const lamp = mode === 'glow' ? fixture(e, kind, col, task, target) : null;
  if (kind === 'clod' || (kind === 'ball' && mode === 'dew')) looseSoil(e, mode === 'dew');
  if (
    kind === 'box' &&
    e[5] > 0.5 &&
    Math.abs(e[1]) + Math.abs(e[9]) < 1e-5 &&
    floors.some((y) => Math.abs(e[13] + e[5] * 0.5 - y) < 0.002)
  ) {
    e[5] -= 0.024;
    e[13] -= 0.012;
  }
  if (
    (kind === 'plane' || kind === 'box') &&
    Math.abs(e[13]) < 0.06 &&
    Math.abs(e[0]) + Math.abs(e[2]) > 7.8 &&
    (e[12] < -7 || e[12] > 19) &&
    (map === 'wood' || map.startsWith('floor-'))
  )
    mode = 'slab';
  if (!motion && current?.level !== 'stairs') registerContact(kind, mode, e);
  if (!motion) rememberSurface(kind, map, mode, e);
  const id = [kind, map, mode, current?.index, motion ? 1 : 0].join(':');
  // Pack static transforms immediately. Retaining a Matrix4, Color and
  // three arrays per prop until the last room is built doubles peak memory.
  let batch = batches.get(id);
  if (!batch) {
    batch = { kind, map, mode, count: 0, pages: [], drivers: motion ? [] : null, room: current };
    batches.set(id, batch);
  }
  const slot = batch.count++ % 32;
  if (!slot) batch.pages.push(new Float32Array(32 * 19));
  const page = batch.pages.at(-1);
  m.toArray(page, slot * 19);
  tint
    .set(col)
    .convertLinearToSRGB()
    .toArray(page, slot * 19 + 16);
  if (motion) batch.drivers.push(motion);
  if (lamp || held) {
    const part = { id, n: batch.count - 1 };
    handles.push(part);
    lamp?.glows.push(part);
    held?.push(part);
  }
}
export const box = (x, y, z, w, h, d, c, map, ry = 0, rx = 0, rz = 0, mode) =>
  add('box', x, y, z, w, h, d, c, map, rx, ry, rz, mode);
export function wall(x, y, z, w, h, d, c, map) {
  if ((!map || map === 'white') && (h > 1.94 || (w > 2.33 && d > 2.33))) map = 'limewash';
  box(x, y, z, w, h, d, c, map);
  solid(x, y, z, w, h, d);
}
export const pole = (x, y, z, r, h, c, map, mode) =>
  add('pole', x, y, z, r * 2, h, r * 2, c, map, 0, 0, 0, mode);
export const ball = (x, y, z, w, h, d, c, map, mode) => add('ball', x, y, z, w, h, d, c, map, 0, 0, 0, mode);
export const plane = (x, y, z, w, h, c, map, ry = 0, rx = 0, rz = 0, mode) =>
  add('plane', x, y, z, w, h, 1, c, map, rx, ry, rz, mode);
export function line(x, y, z, X, Y, Z, r, col, kind = 'pole', map = 'white', mode) {
  const v = V(X - x, Y - y, Z - z),
    len = v.length();
  const a = new T.Euler().setFromQuaternion(q.setFromUnitVectors(V(0, 1, 0), v.normalize()), 'YXZ');
  add(kind, (x + X) / 2, (y + Y) / 2, (z + Z) / 2, 2 * r, len, 2 * r, col, map, a.x, a.y, a.z, mode);
}
export function ring(x, y, z, r, t, c, rx = 0, ry = 0, mode) {
  const id = 'ring' + (t / r).toFixed(3);
  shapes[id] ??= new T.TorusGeometry(1, t / r, 6, 32);
  add(id, x, y, z, r, r, r, c, 'white', rx, ry, 0, mode);
}
export const sun = V(...sunBearing).normalize();
const sunEye = new T.OrthographicCamera(-32, 32, 18, -18, 1, 112);
sunEye.position
  .copy(sun)
  .multiplyScalar(58)
  .add(V(5.6, 10, -3));
sunEye.lookAt(5.6, 10, -3);
sunEye.updateMatrixWorld();
const mirrors = reflectedViews(eye);
const daylight = { value: null };
const motes = windowMotes(scene, daylight);
export const solarTime = { value: 0 };
const common = {
  ...hourUniforms,
  lampPower,
  daylight,
  ...mirrors.uniforms,
  lamps: { value: null },
  exposure: { value: 1 },
  // The eye's settling on the colour of lamp light indoors (illumination.js).
  eyeWhite: { value: new T.Vector3(1, 1, 1) },
  resolution: { value: new T.Vector2() },
  sun: { value: sun },
  sunMatrix: {
    value: [new T.Matrix4().multiplyMatrices(sunEye.projectionMatrix, sunEye.matrixWorldInverse), new T.Matrix4()],
  },
  sunBlend: { value: 0 },
  grain: { value: null },
  reliefMap: { value: surfaces() },
  aoTex: { value: null },
  upperAO: { value: null },
  thirdAO: { value: null },
  fourthAO: { value: null },
  rooftopAO: { value: null },
  detailAO: { value: null },
  headhouse: { value: Array.from({ length: 8 }, () => new T.Vector3()) },
  time: solarTime,
  streetProjection: { value: new T.Vector4() },
  lampView: { value: new T.Matrix4() },
  lampAtlas: { value: new T.Vector4(1, 1, 1, 0) },
  lampSides: { value: new T.Vector4() },
  lampDetail: { value: new T.Vector4() },
};
const air = closeAir(scene, daylight, common);
export function material(map, mode = 'lit', service = null, timber = '') {
  const ink = textures[map]?.userData.ink;
  const gap = mode === 'haze' || mode === 'lightgap' || mode === 'projected' || mode === 'warmpool';
  const glass =
    mode === 'glass' ||
    mode === 'tapwater' ||
    mode === 'powder' ||
    mode === 'bottleglass' ||
    mode === 'prism' ||
    mode === 'engineOil' ||
    mode === 'gearOil' ||
    mode === 'auto' ||
    mode === 'scar' ||
    gap ||
    mode === 'wired' ||
    mode === 'glaze' ||
    mode === 'vitrine' ||
    mode === 'frontage';
  return new T.ShaderMaterial({
    transparent: glass || ink?.[0].w === 0,
    blending: gap ? T.AdditiveBlending : T.NormalBlending,
    depthWrite: !glass,
    uniforms: {
      ...common,
      diffuseTex: { value: textures[map] },
      editionRows: { value: textures[map]?.userData.editionRows ?? 10 },
      ink: { value: ink },
      stock: { value: stock(map) },
      tiling: {
        value: { brick: 0.38, wood: 0.67, granite: 5.7, road: 0.21, stone: 0.5 }[map] || bondScale[map] || 0,
      },
    },
    defines: { [mode.toUpperCase()]: 1, INK: !!ink, PASSAGE: !!service, TRAIN: service === 'train', TIMBER: !!timber, TURNED: timber === 'turned' },
    side: T.DoubleSide,
  });
}
export function finish(maxTextureSize) {
  common.grain.value = textures.grain;
  // Every lamp that can have one gets a shadow tile, as far as the tallest
  // texture the card allows has rows for them over the eight of the floors.
  common.lamps.value = lampTable((Math.floor(maxTextureSize / lampTile) - 8) * lampColumns);
  // Dense ambient occlusion is needed only in the two smallest rooms.
  common.detailAO.value = canvas('detailAO', 2048, 1024, (c, w, h) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, w, h);
    c.translate(0, h);
    c.scale(512, -512);
    for (const [x, z, a, b] of contacts) {
      c.save();
      c.translate(x + (x < -6 ? 12.1 : 6), z + (x < -6 ? -3.46 : 7.5));
      c.scale(a, b);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, '#000e');
      g.addColorStop(0.48, '#0006');
      g.addColorStop(1, '#0000');
      c.fillStyle = g;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
  });
  const floorShadows = (floor, side) =>
    canvas('ao' + floor, side, side, (c, w, h) => {
      c.fillStyle = '#fff';
      c.fillRect(0, 0, w, h);
      c.translate(0, h);
      c.scale(w / 59, -h / 42);
      c.translate(24, 24);
      for (const { min, max } of solids) {
        if (min.y > floor + 0.85 || max.y < floor + 0.004) continue;
        const pad = Math.max(0.01, (min.y - floor) * 0.42);
        const x = min.x + pad,
          y = min.z + pad,
          l = max.x - min.x - pad * 2,
          k = max.z - min.z - pad * 2;
        if (k <= 0 || l <= 0) continue;
        for (let j = 0; j < 12; j++) {
          const r = (j / 11) ** 2 * Math.min(0.72, 0.08 + Math.max(l, k) * 0.3);
          c.fillStyle = 'rgba(0,0,0,' + 0.105 / (1 + pad * 12) + ')';
          c.beginPath();
          c.roundRect(x - r, y - r, l + r * 2, k + r * 2, r);
          c.fill();
        }
      }
    });
  common.headhouse.value.forEach((v, i) => v.set(headhouses[i].a, headhouses[i].b, headroom[i]));
  common.aoTex.value = floorShadows(0, 2048);
  common.upperAO.value = floorShadows(floors[1], 1024);
  common.thirdAO.value = floorShadows(floors[2], 1024);
  common.fourthAO.value = floorShadows(floors[3], 1024);
  common.rooftopAO.value = floorShadows(roof, 1024);
  assemble();
  // Upgrade any grown canvases that were NOT shelved as distant thumbnails
  // (street/shop signs, mirrors, giant murals, and small un-shelved labels).
  for (let i = 0; i < deferredGrow.length; i++) {
    const { t, upgrade } = deferredGrow[i];
    if (!t.userData.shelved || t.userData.keepFull) {
      upgrade();
      delete t.userData.deferredGrow;
    }
  }
  deferredGrow.length = 0;
  buildingWorld = false;
  trimDistant();
  scene.background = new T.Color(0x95b7ce);
}

function packProfiles() {
  // Builders deform surfaces in floating point. Pack only after all editing,
  // preserving full position precision for ray tests and contact geometry.
  for (const mesh of Object.values(shapes)) {
    if (!mesh?.userData?.profile) continue;
    const { normal, uv } = mesh.attributes;
    if (!normal.normalized) {
      mesh.setAttribute(
        'normal',
        new T.BufferAttribute(
          Int16Array.from(normal.array, (x) => Math.round(x * 32767)),
          3,
          true,
        ),
      );
    }
    if (uv && !uv.normalized && uv.array.every((x) => x >= 0 && x <= 1)) {
      mesh.setAttribute(
        'uv',
        new T.BufferAttribute(
          Uint16Array.from(uv.array, (x) => Math.round(x * 65535)),
          2,
          true,
        ),
      );
    }
  }
}

// Batch the pieces independently of the street's lighting and shadow maps.
export function assemble() {
  packProfiles();
  // Rounded boxes passed the image replays. Extrusions did not, even
  // with byte-identical vertex data and unchanged triangle order.
  for (const geometry of Object.values(shapes)) if (geometry?.type === 'RoundedBoxGeometry') indexSurface(geometry);
  poolSurfaceAttributes(shapes);
  const mats = new Map(),
    built = new Map();
  for (const [id, { kind, map, mode, count, pages, drivers, room }] of batches) {
    const service = room?.level === 'local' || room?.level === 'train' ? room.level : null;
    let timber = '';
    if (map === 'wood' && !service && mode !== 'slab') {
      if (kind === 'bassTable' || kind === 'box' || kind === 'ball' || kind.startsWith('round:')) timber = 'sawn';
      if (['round', 'pole', 'cap', 'twig'].includes(kind)) timber = 'turned';
    }
    const key = map + mode + (service ?? '') + timber;
    if (!mats.has(key)) mats.set(key, material(map, mode, service, timber));
    const m = new T.InstancedMesh(shapes[kind], mats.get(key), count);
    // Parts (including moving mechanisms) store world transforms per
    // instance. Only the train moves the batch itself in draw().
    if (service !== 'train') m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false;
    if ((!room || room.level === 'deck' || mode === 'frontage') && kind !== 'pebble' && mode !== 'vitrine')
      m.layers.enable(1);
    if (room) room.meshes.push(m);
    for (let i = 0; i < count; i++) {
      const page = pages[i >> 5],
        k = (i % 32) * 19;
      local.fromArray(page, k);
      if (drivers) {
        drivers[i].parts.push([m, i, local.clone()]);
        if (service === 'train') m.frustumCulled = false;
      }
      // Bound the glass before detail selection and the first animation.
      // A stationary eye may reuse a reflection as a sash moves.
      if (mode === 'frontage')
        windowPanes.push({ geometry: m.geometry, base: local.clone(), motion: drivers?.[i] });
      m.setMatrixAt(i, local);
      m.setColorAt(i, tint.fromArray(page, k + 16));
    }
    pages.length = 0;
    if (['crown', 'tenement', 'curtainwall'].includes(mode)) m.frustumCulled = false;
    m.computeBoundingSphere();
    if (drivers && service !== 'train') {
      // See stray(): the shape's own centre and radius, and the sphere of
      // the parts as they were built.
      const shape = shapes[kind];
      if (!shape.boundingSphere) shape.computeBoundingSphere();
      m.userData.heart = new T.Vector4(...shape.boundingSphere.center.toArray(), shape.boundingSphere.radius);
      m.userData.rest = m.boundingSphere.radius;
      m.userData.strayed = 0;
      m.userData.swell = 1;
    }
    if (!drivers && service !== 'train' && !['grain', 'pool', 'white', 'shellStripe', 'menu'].includes(map))
      shelve(textures[map], m, redraw.get(map));
    if (service !== 'train') distanceGroups(m, kind, mode, !!drivers, room);
    m.userData.source = shapes[kind];
    m.name = id;
    built.set(id, m);
    scene.add(m);
  }
  for (const part of handles) {
    const m = (part.mesh = built.get(part.id));
    part.i = part.n;
    part.rgb = [m.instanceColor.getX(part.n), m.instanceColor.getY(part.n), m.instanceColor.getZ(part.n)];
    (m.userData.tags ??= [])[part.n] = part;
  }
  handles.length = 0;
  batches.clear();
  scene.userData.sections = sections;
}
// Freeze the building geometry before adding the residents. The GPU
// draws these depth views directly into the maps used for lighting.
export function prepareLighting(maxTextureSize) {
  collectSunCasters();
  scene.updateMatrixWorld();
  return createLightViews(scene, sections, common, maxTextureSize);
}

// Keep the same casters as the first bake, including roofs, yards and
// buildings behind the eye. Split that work across frames. These draw
// lists reference the original batches, without reparenting any meshes,
// duplicating instance buffers or inheriting camera visibility.
const sunLists = Array.from({ length: 12 }, () => new T.Scene());
const sectionCasters = new Set();
function collectSunCasters() {
  const underground = new Set();
  for (const s of sections) {
    const set = s.level === 'local' || s.level === 'train' ? underground : sectionCasters;
    for (const m of s.meshes) set.add(m);
  }
  let next = 0;
  for (const o of scene.children) {
    const d = o.material?.defines;
    if (underground.has(o) || o.material?.depthWrite === false || d?.GLOW || d?.CITY || d?.LEDGE) continue;
    sunLists[next++ % sunLists.length].children.push(o);
  }
}
export const bakes = { count: 0, submitMs: [], streetscape: 0 };
export const bakedKey = sun.clone();
const nextKey = sun.clone();
let sunTile = 0, fadeStart = -Infinity, cursor = 0, submitted = 0;
const fadeMs = 540;
export function sunReady(now) {
  return cursor === 0 && now - fadeStart >= fadeMs;
}
function bakeNativeLists(tile, from, to) {
  for (let i = from; i < to; i++) {
    nativeView.bake(sunLists[i], sunEye, tile, i === 0, i === sunLists.length - 1,
      common.time.value, sectionCasters);
  }
}
function drawSunList(finish) {
  const start = performance.now(), tile = 1 - sunTile;
  const to = finish ? sunLists.length : cursor + 1;
  bakeNativeLists(tile, cursor, to);
  cursor = to;
  // The next draw is ordered after this one. Never wait for a GPU fence.
  submitted += performance.now() - start;
  if (cursor < sunLists.length) return;
  cursor = 0;
  bakedKey.copy(nextKey);
  sunTile = 1 - sunTile;
  fadeStart = finish ? -Infinity : performance.now();
  common.sunBlend.value = finish ? sunTile : 1 - sunTile;
  bakes.count++;
  bakes.submitMs.push(Math.round(submitted));
  if (bakes.submitMs.length > 40) bakes.submitMs.shift();
}
export function followSun(direction, now, busy) {
  sun.copy(direction);
  const t = Math.min(1, (now - fadeStart) / fadeMs);
  const share = t * t * (3 - 2 * t);
  common.sunBlend.value = sunTile ? share : 1 - share;
  if (cursor && !busy) drawSunList(false);
}
export function bakeSun(direction, immediate) {
  // On seeks discard any unfinished work. Only the inactive tile is
  // written, so no consumer can read a partially built shadow.
  cursor = submitted = 0;
  fadeStart = -Infinity;
  common.sunBlend.value = sunTile;
  sun.copy(direction);
  if (bakedKey.distanceToSquared(direction) < 1e-12) return;
  nextKey.copy(direction);
  sunEye.position.copy(direction).multiplyScalar(58).add(V(5.6, 10, -3));
  sunEye.lookAt(5.6, 10, -3);
  sunEye.updateMatrixWorld();
  common.sunMatrix.value[1 - sunTile].multiplyMatrices(sunEye.projectionMatrix, sunEye.matrixWorldInverse);
  drawSunList(immediate);
}
// The lower-frequency component in glossy paint and steel can be baked.
// It is drawn again when the hour passes from day to dusk to night.
let cubeDirty = true,
  cubeFirst = true;
export function bakeStreetscape() {
  cubeDirty = true;
}

const frustum = new T.Frustum(),
  viewProj = new T.Matrix4();
// Indoors, in front of a house's rear wall and under its roof, the yards
// show only through that wall's openings (the yard door and the sashes over
// it), and from a room only where one of those lines up with a doorway in
// the wall between the rooms and the stair hall. This says what an eye
// there can see: null when the eye is anywhere else (the street, a yard, a
// roof, under the ground), where the wider rules below decide.
const opening = new T.Box3(),
  ownGlass = new T.Box3(),
  seen = { any: false, lo: 0, hi: 0, centre: 0, west: false };
const rearIn = 10.92,
  rearOut = 11.08,
  rearMid = 11,
  yardEnd = 18.1;
function throughRear(camera) {
  const west = camera.x < 5.6,
    depth = west ? -4 - camera.x : camera.x - 15.35;
  if (depth < 0.12 || depth > rearIn - 0.08 || camera.y > roof - 0.1 || camera.y < -0.05) return null;
  const i = Math.round((2 - camera.z) / 10);
  if (i < -1 || i > 2) return null;
  const centre = 2 - 10 * i,
    id = building(i, west),
    ue = west ? centre - camera.z : camera.z - centre,
    ye = camera.y;
  seen.any = false;
  seen.lo = Infinity;
  seen.hi = -Infinity;
  seen.centre = centre;
  seen.west = west;
  const openings = rearOpenings(id);
  // A house whose rear wall has not been surveyed keeps the wide rule.
  if (!openings.length) return null;
  // So does an eye with its own front glass or a looking glass in view:
  // either can show the rear wall by reflection, from where the eye itself
  // is not looking.
  ownGlass.min.set(west ? -4.03 : 15.32, 0, centre - 4.7);
  ownGlass.max.set(west ? -3.97 : 15.38, roof, centre + 4.7);
  if (frustum.intersectsBox(ownGlass) || mirrors.glass(frustum)) return null;
  // A straight line through a wall's opening crosses the middle of the wall
  // inside the opening, so each wall is taken as its middle plane. 'through'
  // is how much wider a doorway in the hall wall looks on the rear wall,
  // 'beyond' how much wider the rear opening looks at the yards' far end.
  const doorways = depth < backWall - 0.3 ? hallOpenings(id) : null,
    through = (rearMid - depth) / (backWall - depth),
    beyond = (yardEnd - depth) / (rearMid - depth);
  for (const [u0, u1, y0, y1] of openings) {
    const x0 = west ? -4 - rearOut : 15.35 + rearIn,
      z0 = west ? centre - u1 : centre + u0;
    opening.min.set(x0, y0, z0);
    opening.max.set(x0 + rearOut - rearIn, y1, z0 + u1 - u0);
    if (!frustum.intersectsBox(opening)) continue;
    if (!doorways) {
      seen.any = true;
      seen.lo = Math.min(seen.lo, u0, ue + (u0 - ue) * beyond);
      seen.hi = Math.max(seen.hi, u1, ue + (u1 - ue) * beyond);
      continue;
    }
    for (const [p0, p1, q0, q1] of doorways) {
      // The part of this opening that shows through that doorway.
      const a = Math.max(u0, ue + (p0 - 0.05 - ue) * through),
        b = Math.min(u1, ue + (p1 + 0.05 - ue) * through);
      if (a >= b || Math.max(y0, ye + (q0 - 0.05 - ye) * through) >= Math.min(y1, ye + (q1 + 0.05 - ye) * through)) continue;
      seen.any = true;
      seen.lo = Math.min(seen.lo, a, ue + (a - ue) * beyond);
      seen.hi = Math.max(seen.hi, b, ue + (b - ue) * beyond);
    }
  }
  return seen;
}
// Whether the yard of the lot centred at z can be seen through the rear
// openings found above. A crown may lean a little over the fence.
function yardSeen(rear, z) {
  if (!rear.any) return false;
  const u = rear.west ? rear.centre - z : z - rear.centre;
  return rear.hi > u - 7 && rear.lo < u + 7;
}
// Whether the street is lost to an eye indoors: -1 in the west row, 1 in
// the east row, 0 where it may be seen. A house is shut in by its party
// walls up to the roof, so a line of sight from inside it reaches the far
// side of its front wall only through that wall's own bay, or over the
// roofs (a stair head, a skylight), or, in the houses at the two ends of
// the row, past the corner. With none of the three in view nothing beyond
// the front wall can show. A mirror in view can look where the eye does
// not, so then the rule stands down.
const ownFront = new T.Box3(),
  overRoofs = new T.Box3();
// The review build's culling check switches this rule off to compare frames.
// `empty`: batches with nothing to draw leave the frame (visibility.js).
export const rules = { street: true, empty: true };
function streetLost(camera) {
  if (!rules.street) return 0;
  const west = camera.x < 5.6,
    depth = west ? -4 - camera.x : camera.x - 15.35;
  if (depth < 0.2 || depth > rearIn - 0.08 || camera.y > roof - 0.1 || camera.y < -0.05) return 0;
  const i = Math.round((2 - camera.z) / 10);
  if (i < -1 || i > 2) return 0;
  const centre = 2 - 10 * i,
    x0 = west ? -4.16 : 15.33,
    x1 = west ? -3.98 : 15.51;
  ownFront.min.set(x0, -0.3, i === 2 ? -70 : centre - 5.05);
  ownFront.max.set(x1, roof + 0.2, i === -1 ? 70 : centre + 5.05);
  if (frustum.intersectsBox(ownFront)) return 0;
  overRoofs.min.set(x0, roof + 0.2, -70);
  overRoofs.max.set(x1, 90, 70);
  if (frustum.intersectsBox(overRoofs) || mirrors.glass(frustum)) return 0;
  return west ? -1 : 1;
}
// For the review tools: what the eye has settled on, gain and white point.
export const eyeAdapted = () => [common.exposure.value, ...common.eyeWhite.value.toArray(), metered.gain, metered.mean];
export function draw(t, checkpoint) {
  eye.updateMatrixWorld();
  frustum.setFromProjectionMatrix(viewProj.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse));
  const gazingBall = updateGazingBall(eye, frustum);
  const beforeRead=seed;
  readNearby(eye.position, lens.reading);
  seed=beforeRead;
  air(lens.height);
  common.time.value = t;
  const within = adapt(eye.position);
  // Indoors above ground (below it the eye is already as open as it goes).
  metered.gain = darkEye(lens.height, metered, hourUniforms.night.value, within > 1.6 ? 0 : Math.min(1, Math.max(0, (within - 1) * 4)));
  common.exposure.value = within * hourExposure.value * metered.gain;
  const jump = settlingEye();
  adaptColour(eye.position, hourUniforms.windowGain.value, common.eyeWhite.value);
  updateDoorLight();
  const camera = eye.position;
  const underground =
    camera.y < -0.222 ||
    (camera.y < 1.96 && grates.some(([x, z]) => Math.hypot(x - camera.x, z - camera.z) < 2.16));
  const nose = express(t);
  const rear = throughRear(camera),
    lost = streetLost(camera);
  streetSeen(lost);
  for (const s of sections) {
    if (s.level === 'local' || s.level === 'train') {
      const moving = s.level === 'train';
      const visible = underground && (!moving || (nose > -112 && nose < 167));
      if (s.shown !== visible || (moving && visible)) {
        s.shown = visible;
        for (const m of s.meshes) {
          m.visible = visible;
          if (moving && visible) m.position.z = nose;
        }
      }
      continue;
    }
    const inside =
      Math.abs(camera.z - s.z) <= 5.1 && ((s.x < 0 && camera.x < -3.8) || (s.x > 0 && camera.x > 15.15));
    const roomX = Math.max(-4 - camera.x, camera.x - 15.35);
    const sameSide = Math.sign(camera.x - 5.6) === Math.sign(s.x);
    const visible =
      s.level === 'below'
        ? camera.y < 0.25
        : s.level === 'post'
          ? camera.y < 0.13 && (roomX > 5 || camera.y < -0.131)
          : s.level === 'aback'
            ? (roomX > 0.12 && sameSide) || (camera.y > 5.9 && (sameSide || !lost))
          : s.level === 'deck'
            ? camera.y > 11.12 && Math.abs(camera.z - s.z) < 35.1
            : s.level === 'yard'
              ? sameSide &&
                (roomX > 0.12 || camera.y > 11.1) &&
                (Math.abs(camera.z - s.z) < 16.2 || camera.y > 11.1) &&
                (!rear || yardSeen(rear, s.z))
              : (s.level === 3 &&
                  s.z === -18 &&
                  s.x > 0 &&
                  camera.y >= 13.36 &&
                  camera.x > 14 &&
                  Math.abs(camera.z + 18) < 8.9) ||
                (s.level === 'stairs' && camera.y > 11.6 && sameSide && Math.abs(camera.z - s.z) < 17.1) ||
                (inside &&
                  (s.level === 'stairs' ||
                    (camera.y >= s.front.min.y - 0.1 && camera.y <= s.front.max.y + 0.1))) ||
                ((!sameSide || roomX < 0.2) && !lost && frustum.intersectsBox(s.front));
    if (s.shown !== visible) {
      s.shown = visible;
      for (const m of s.meshes) m.visible = visible;
    }
  }
  windClocks(t);
  motes(camera, floors.findLast((y) => y <= camera.y) ?? 0, address(camera.x, camera.z).center, t);
  const gain = within * hourExposure.value;
  function beginView() {
    paintFootfalls(sun, hourUniforms.sunGain.value, nativeView.actors);
    nativeView.begin(common.resolution.value.x, common.resolution.value.y, jump, eye, pixelArt.enabled);
  }
  function captured() {
    cubeDirty = cubeFirst = false;
    bakes.streetscape++;
  }
  function collectView() {
    if (gazingBall) nativeView.garden(common, gain);
    reflectedDetail(eye, common.resolution.value.y, rules.empty, nativeView.indirectSort);
    mirrors.refresh(frustum, !!lost, nativeView.collect);
    eyeDetail(rules.empty);
    nativeView.collect('eye', eye, null, 0);
  }
  const options = { height: lens.height, night: hourUniforms.night.value, within, jump };
  // Hold a single pose across the initial six faces. During play this
  // stays synchronous, including updates to the sun and cube.
  if (checkpoint) return firstView();
  try {
    beginView();
    if (cubeDirty && nativeView.capture(common, gain, sections, cubeFirst)) captured();
    collectView();
    nativeView.finish(common, gain, options, pixelArt.enabled);
  } finally {
    allDetail();
  }
  async function firstView() {
    try {
      beginView();
      if (cubeDirty) {
        await nativeView.captureStartup(common, gain, sections, checkpoint);
        captured();
      }
      collectView();
      await nativeView.finishStartup(common, gain, options, pixelArt.enabled, checkpoint);
    } finally {
      allDetail();
    }
  }
}
