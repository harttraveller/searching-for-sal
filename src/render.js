import { indexSurface } from './index-surface.js';
import { poolSurfaceAttributes } from './pool-surface.js';
import { sunWidth, sunHeight, sunSampling } from './sunlight.js';
import { bindDepthMap } from './depth-map.js';
import { actorWidth, footfallUniforms, footfallShader, paintFootfalls } from './footfalls.js';
import { pen } from './handwriting.js';
import {shelve,trimDistant,readNearby} from './prints.js';
import { roadOpenings, passageFragment } from './transit-light.js';
import { express, grates } from './survey.js';
import { rememberSurface, atAnkle } from './ground-life.js';
import { looseSoil } from './dig.js';
import { distanceGroups, reflectedDetail, eyeDetail, allDetail, streetSeen } from './visibility.js';
import { lampPower, switchLight } from './moment.js';
import { nightCommon, streetNight } from './night.js';
import { outsideCar, autoGlass, enamel, slick } from './clearcoat.js';
import { paintFunctions, roadPaint } from './asphalt.js';
import { lens } from './lens.js';
import { closeSurface, stock, surfaces, leavesOfPaper } from './relief.js';
import { registerContact } from './contact.js';
import { roofing } from './bitumen.js';
import { sunBearing, hourLight, hourUniforms, hourExposure } from './weather.js';
import { cityLight, farPosition, litWindowLight } from './horizon.js';
import { bondScale } from './masonry.js';
import { windowLight, windowMotes, closeAir, sunlightThroughGlass } from './daylight.js';
import { reflectedViews } from './mirrors.js';
import { updateGazingBall } from './eggs/silvered-glass.js';
import { stops, slot, end, relayLight } from './conduit.js';
import { cellarLight } from './below-light.js';
import { fixture, lampTable, updateDoorLight, interiorLight, lampShadowing, shadowCasters, adapt, adaptColour, darkEye, settlingEye } from './illumination.js';
import { floors, roof, address, headhouses, headroom, rearOpenings, hallOpenings, backWall, building } from './geography.js';
import { cameraPass, pixelArt, skinFirst, seen as metered } from './photography.js';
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
export const renderer = new T.WebGLRenderer({
  antialias: false,
  powerPreference: 'high-performance',
  canvas: document.querySelector('#view'),
});
export const textures = {},
  image = {};
const experiment = typeof SAL_WEBGPU !== 'undefined' && SAL_WEBGPU && !new URLSearchParams(location.search).has('webgl');
const windowPanes = [];
let nativeView, reportFallback;
function resumeGL(error) {
  console.error('Returning to WebGL', error.message, error.stack);
  const old = nativeView;
  window.salGPU = nativeView = undefined;
  try {
    old?.destroy();
  } finally {
    reportFallback?.();
    reportFallback = undefined;
  }
}
export async function startGPU(onFallback) {
  if (!experiment) return false;
  reportFallback = onFallback;
  if (!navigator.gpu) {
    onFallback();
    return false;
  }
  try {
    const { createRenderer } = await import('./gpu/renderer.js');
    nativeView = await createRenderer({ scene, renderer, common, windowPanes, onFailure: resumeGL });
    bakeNativeLists(sunTile, 0, sunLists.length);
    window.salGPU = nativeView;
    return true;
  } catch (e) {
    resumeGL(e);
    return false;
  }
}
// Retain small drawing instructions, not a second full-resolution copy
// of every poster, rug and sign. Live screens keep their drawing surface.
const redraw = new Map();
export function canvas(name, w, h, paint, repeat = false, pixels, live = false, ink = false) {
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
  let finest = Infinity;
  function draw(measure) {
    c.width = Math.max(1, Math.round(w * scale));
    c.height = Math.max(1, Math.round(h * scale));
    // pen(): a hand() or typed() font is written, not set (handwriting.js).
    const ctx = pen(c.getContext('2d', { willReadFrequently: mask }));
    ctx.scale(c.width / w, c.height / h);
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
    return ctx;
  }
  let ctx = draw(!exact);
  // Give small print the texels it needs. Lettering is one byte a texel,
  // so it can afford far more than a colour drawing. A colour drawing
  // grows only while it stays small: the big sheets of spines and record
  // jackets would cost tens of megabytes each.
  const [goal, most, room] = ink ? [12, 3.5, 1.3e6] : name.startsWith('note-') ? [12, 2.6, 1.5e5] : [8, 1.6, 9e4];
  const grow = Math.min(
    most,
    goal / finest,
    Math.sqrt(room / (c.width * c.height)),
    2048 / Math.max(c.width, c.height),
  );
  if (grow > 1.08) {
    scale *= grow;
    seed = initialSeed;
    ctx = draw(false);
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
  t.userData.size = [c.width, c.height];
  t.userData.print = finest < Infinity ? +(finest * Math.max(1, grow)).toFixed(1) : 0;
  if (!live) {
    redraw.set(name, () => {
      seed = initialSeed;
      draw(false);
      t.needsUpdate = true;
    });
    if (!experiment) t.onUpdate = () => {
      c.width = c.height = 1;
    };
  }
  return t;
}
// Store coverage, including antialiasing, as one byte per texel.
// Two RGB inks in the material give each sign its own colours.
export function lettering(name, w, h, paper, print, paint, pixels) {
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
  );
  const rgba = (color) => {
    if (color == null) return new T.Vector4(0, 0, 0, 0);
    const v = new T.Color(color).convertLinearToSRGB();
    return new T.Vector4(v.r, v.g, v.b, 1);
  };
  t.format = T.RedFormat;
  t.unpackAlignment = 1;
  t.userData.ink = [rgba(paper), rgba(print)];
  return t;
}
function texture(name, img, repeat = false) {
  let t = new T.Texture(img);
  t.name = name;
  t.needsUpdate = true;
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  textures[name] = t;
  return t;
}
export async function preload() {
  await Promise.all(
    Object.entries(window.art).map(async ([id, src]) => {
      let img = (image[id] = new Image());
      img.src = src;
      await img.decode();
      texture(id, img, ['brick', 'stone', 'road', 'wood'].includes(id));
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
  ball: new T.SphereGeometry(0.5, 12, 8),
  pebble: new T.IcosahedronGeometry(0.5, 0),
  pole: new T.CylinderGeometry(0.5, 0.5, 1, 14),
  round: new T.CylinderGeometry(0.5, 0.5, 1, 19),
  twig: new T.CylinderGeometry(0.32, 0.5, 1, 7),
  cap: new T.CylinderGeometry(0.32, 0.5, 1, 20),
};
// A moving subassembly retains its original local frame. Update only the
// matrices of moving parts, even when several mechanisms share a mesh.
const mechanisms = [];
let motion;
export function animateParts(x, y, z, pose, build, radius = 22) {
  const pivot = frame.clone().multiply(new T.Matrix4().makeTranslation(x, y, z));
  const prior = motion;
  motion = {
    train: current?.level === 'train',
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
  for (const m of mechanisms) {
    if (m.asleep) continue;
    const { train, pivot, inverse, parts, pose, origin, radius } = m;
    if (train && (eye.position.y > -0.25 || Math.abs(origin.z + express(time) - eye.position.z) > 24))
      continue;
    if (origin.distanceToSquared(eye.position) > radius * radius) continue;
    const settled = pose(change.identity(), time);
    change.premultiply(pivot).multiply(inverse);
    for (const [mesh, i, base] of parts) {
      mesh.setMatrixAt(i, transform.multiplyMatrices(change, base));
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.userData.heart) stray(mesh, base.elements, transform.elements);
    }
    if (settled === true) m.asleep = true;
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
const shadow = new T.WebGLRenderTarget(sunWidth + actorWidth, 2 * sunHeight, { format: T.RedFormat });
shadow.depthTexture = new T.DepthTexture(shadow.width, shadow.height, T.UnsignedShortType);
function selectSunTile(tile) {
  shadow.viewport.set(0, tile * sunHeight, sunWidth, sunHeight);
  shadow.scissor.copy(shadow.viewport);
  shadow.scissorTest = true;
}
export const sun = V(...sunBearing).normalize();
const sunEye = new T.OrthographicCamera(-32, 32, 18, -18, 1, 112);
sunEye.position
  .copy(sun)
  .multiplyScalar(58)
  .add(V(5.6, 10, -3));
sunEye.lookAt(5.6, 10, -3);
sunEye.updateMatrixWorld();
const mirrors = reflectedViews(renderer, eye, scene);
const daylight = windowLight(renderer, scene);
const motes = windowMotes(scene, daylight.sampler);
export const solarTime = { value: 0 };
const common = {
  ...hourUniforms,
  // 0 reads the noise maps plainly at every size (steady(), below), for
  // the review tools to compare.
  steadied: { value: 1 },
  lampPower,
  daylight: daylight.sampler,
  ...mirrors.uniforms,
  lamps: { value: null },
  exposure: { value: 1 },
  // The eye's settling on the colour of lamp light indoors (illumination.js).
  eyeWhite: { value: new T.Vector3(1, 1, 1) },
  streetscape: { value: null },
  captured: { value: false },
  resolution: { value: new T.Vector2() },
  sun: { value: sun },
  sunMatrix: {
    value: [new T.Matrix4().multiplyMatrices(sunEye.projectionMatrix, sunEye.matrixWorldInverse), new T.Matrix4()],
  },
  sunBlend: { value: 0 },
  ...footfallUniforms,
  shadowMapTex: { value: null },
  grain: { value: null },
  reliefMap: { value: surfaces(renderer) },
  aoTex: { value: null },
  upperAO: { value: null },
  thirdAO: { value: null },
  fourthAO: { value: null },
  rooftopAO: { value: null },
  detailAO: { value: null },
  headhouse: { value: Array.from({ length: 8 }, () => new T.Vector3()) },
  baking: { value: false },
  time: solarTime,
  skinFirst,
  streetProjection: { value: new T.Vector4() },
  lampShade: { value: null },
  lampView: { value: new T.Matrix4() },
  lampAtlas: { value: new T.Vector4(1, 1, 1, 0) },
  lampSides: { value: new T.Vector4() },
  lampDetail: { value: new T.Vector4() },
};
const air = closeAir(scene, daylight.sampler, common);
const vert = `
varying vec3 P,N,C;
varying vec2 U;
#ifdef TIMBER
 varying vec4 timber;
#endif
uniform float time,skinFirst;
void main(){
 mat4 m=modelMatrix;
 C=vec3(1.);
 #ifdef USE_INSTANCING
  m*=instanceMatrix;
  C=instanceColor;
 #endif
 P=(m*vec4(position,1.)).xyz;
 N=normalize(transpose(inverse(mat3(m)))*normal);
 U=uv;
 #ifdef TIMBER
  // Saw each piece out of a log in its own frame. The grain travels with
  // moving drawers and toys. The long dimension runs along the trunk.
  vec3 size=vec3(length(m[0].xyz),length(m[1].xyz),length(m[2].xyz));
  vec3 p=position*size;
  vec3 board=size.y>max(size.x,size.z)?p.yxz:size.z>size.x?p.zxy:p;
  #ifdef TURNED
   board=p.yxz;
  #endif
  float seed=fract(float(gl_InstanceID)*.618034+dot(C,vec3(.7,.3,.5)));
  float extent=max(size.x,max(size.y,size.z));
  float scale=clamp(.32/max(extent,.001),1.,8.);
  timber=vec4(board*scale+vec3(seed*.81,.09+.06*seed,.11-.03*seed),extent);
 #endif
 ${atAnkle}
 #ifdef LINEN
  float sway=1.-uv.y;
  float ripple=sin(time*1.833+P.x*.982+P.z*.956)+.35*sin(P.y*5.+time*4.+uv.x*2.);
  P+=normalize(m[2].xyz)*sway*(.067*ripple+.026*sin(uv.x*19.+time*1.24));
  P.y+=sway*.011*abs(ripple);
 #endif
 #ifdef SPRIG
   P.x+=.048*length(m[2].xyz)*sin(time*1.856+P.z*2.8+P.x*1.712)*uv.y*uv.y;
 #endif
 #ifdef LEAF
  P.x+=.045*sin(time*1.7+P.z*2.+P.x*.6)*uv.y;
 #endif
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 ${farPosition}
 // Two faces in one plane fight for every pixel, and the winner changes
 // as the eye moves. The face of a thin piece (a wall's skin, a kerb
 // stone, a board, a rug) is drawn a hair nearer than the end of a deep
 // one (a slab), so the same face always wins. The hair is a few parts in
 // a hundred thousand of the distance, in depth alone: nothing on the
 // screen moves.
 if(skinFirst>0.){
  vec3 a=abs(normal);
  float thick=a.x>.5?length(m[0].xyz):a.y>.5?length(m[1].xyz):length(m[2].xyz);
  float skin=clamp(.5-log2(max(thick,1.e-4))/16.,0.,1.);
  #ifdef USE_INSTANCING
   skin+=.08*fract(float(gl_InstanceID)*.61803+dot(C,vec3(3.1,5.3,7.7)));
  #endif
  gl_Position.z*=1.+6.e-5*skin;
 }
}`;
const frag = `
varying vec3 P,N,C;
varying vec2 U;
 #ifdef EDITION
 uniform float editionRows;
 #endif
#ifdef TIMBER
 varying vec4 timber;
#endif
uniform vec3 sun;
uniform sampler2D diffuseTex,shadowMapTex,grain,aoTex,upperAO,thirdAO,fourthAO,rooftopAO,detailAO;
uniform vec4 ink[2];
uniform vec3 headhouse[8];
uniform float tiling,time,exposure,stock,steadied;
uniform vec3 eyeWhite;
${switchLight}
uniform sampler2D reliefMap;
uniform highp sampler2D lamps;
uniform bool baking;
uniform int pass;
uniform vec3 reflectionsOn;
uniform sampler2D wetImage,westImage,eastImage,silverImage;
uniform vec3 silverCenter;
uniform samplerCube streetscape;
uniform bool captured;
uniform vec2 resolution;
// The size of a pixel on the surface, in metres. Shadow filters use it to
// keep their grain fixed to the world when it would be seen large.
float footprint=1.;
${hourLight}
${sunSampling}
${footfallShader}
${lampShadowing}
${nightCommon}
${litWindowLight}
${sunlightThroughGlass}
// A texture read through a cubic: four plain readings stand for sixteen
// texels. Plain filtering draws a straight line from one texel to the
// next, so a height read that way and seen large is a field of flat
// facets with a crease along every texel edge; this has no creases.
vec4 cubic(sampler2D map,vec2 uv,vec2 size){
 vec2 st=uv*size-.5;
 vec2 i=floor(st),f=st-i;
 vec2 f2=f*f,f3=f2*f;
 vec2 w0=(1.-3.*f+3.*f2-f3)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.;
 vec2 w2=1.-w0-w1-w3;
 vec2 g0=w0+w1,g1=w2+w3;
 vec2 h0=(i-.5+w1/g0)/size,h1=(i+1.5+w3/g1)/size;
 return g0.y*(g0.x*textureLod(map,h0,0.)+g1.x*textureLod(map,vec2(h1.x,h0.y),0.))
       +g1.y*(g0.x*textureLod(map,vec2(h0.x,h1.y),0.)+g1.x*textureLod(map,h1,0.));
}
// A noise map read at the size it is seen. r is the pixel over the texel
// (the pixel's footprint on the surface over the size of one texel). Seen
// small (r of 3 or more) the plain, mipmapped reading is returned and the
// picture is as it always was. Seen large (r under 1) a plain reading of
// white noise is a grid of blots with a crease at every texel edge, so it
// is read through the cubic. In between, one texel to a pixel, every hair
// the eye moves lands each pixel on another texel and the noise crawls:
// there it is held toward the map's own mean.
vec4 steady(sampler2D map,vec2 uv,float r){
 vec4 v=texture2D(map,uv);
 if(r>=3.||steadied<.5)return v;
 if(r<1.5)v=mix(cubic(map,uv,vec2(512.)),v,smoothstep(.8,1.5,r));
 float hold=1.-.6*smoothstep(.55,1.,r)*(1.-smoothstep(1.7,3.,r));
 return mix(textureLod(map,uv,9.),v,hold);
}
// How much of a height field to keep where its texels are r to a pixel.
float resolved(float r){return 1.-steadied*smoothstep(2.,4.,r);}
// One plain look into the sun's map, for light that only needs to know
// whether the sun reaches a place at all.
float sunTap(vec3 p){return sunVisibility(p,.0008);}
float filteredSun(vec3 uvw,int tile){
 float edge=max(abs(uvw.x-.5),abs(uvw.y-.5));
 if(edge>.5)return 1.;
 float value=0.;
 float ref=uvw.z-.00061;
 if(footprint<.005){
  // Close by: four bilinear comparisons in a fixed pattern, so the edge is
  // smooth and does not crawl when the eye moves.
  for(int i=0;i<4;i++){
   vec2 t=uvw.xy*sunSize+vec2(i==0||i==3?-.75:.75,i<2?-.75:.75)-.5;
   ivec2 c=ivec2(clamp(floor(t),vec2(0.),sunSize-2.))+ivec2(0,tile*${sunHeight});
   vec2 f=fract(t);
   float s00=step(ref,texelFetch(shadowMapTex,c,0).r),s10=step(ref,texelFetch(shadowMapTex,c+ivec2(1,0),0).r);
   float s01=step(ref,texelFetch(shadowMapTex,c+ivec2(0,1),0).r),s11=step(ref,texelFetch(shadowMapTex,c+ivec2(1,1),0).r);
   value+=mix(mix(s00,s10,f.x),mix(s01,s11,f.x),f.y);
  }
  return mix(value*.25,1.,smoothstep(.47,.5,edge));
 }
 float t=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583715))));
 vec2 disk=vec2(cos(t),sin(t));
 for(int i=0;i<12;i++){
  vec2 d=disk*sqrt(float(i)+.16)*.000259;
  disk=mat2(-.737,.675,-.675,-.737)*disk;
  value+=step(ref,texture2D(shadowMapTex,sunUV(uvw.xy+d,tile)).r);
 }
 return mix(value/12.,1.,smoothstep(.47,.5,edge));
}
float shadowAt(vec3 p){
 float shade=0.;
 for(int i=0;i<2;i++){
  float w=shareOfSun(i);
  if(w>0.)shade+=w*filteredSun(sunPoint(p,i),i);
 }
 return shade;
}
${outsideCar}
${paintFunctions}
void main(){
 { ${cityLight} }
 #ifdef SCAR
   if(baking||pass!=0)discard;
   gl_FragColor=texture2D(diffuseTex,U);
   return;
 #endif
 #ifdef HAZE
   // A detached subway section in Studio uses this shader. The live
   // service in transit-light also modulates the halo by train position.
   #ifdef STUDIO_HEADLIGHT
     float r=length(2.*U-1.);
     float halo=.24*exp(-6.*r*r)+1.41*exp(-34.*r*r);
     gl_FragColor=vec4(C,halo*max(0.,normalize(cameraPosition-P).z));
   #else
     float soft=pow(max(0.,1.-abs(2.*U.x-1.)),1.04)*(1.-smoothstep(.53,1.,1.-U.y));
     gl_FragColor=vec4(C,soft*.045);
   #endif
   return;
 #endif
 #ifdef WARMPOOL
   // A painted pool of lamplight: a soft disc added over what is under it.
   if(baking||pass!=0)discard;
   float pd=length(U-.5)*2.;
   float pf=1.-smoothstep(0.,1.,pd);
   gl_FragColor=vec4(C*poolGain,pf*pf);
   return;
 #endif
 #ifdef LIGHTGAP
   if(baking||pass!=0)discard;
   float lengthwise=abs(U.x-.5);
   float fall=abs(U.y-.5)*2.;
   float width=1.-smoothstep(.362,.498,lengthwise);
   float light=width*exp(-fall*3.76)*(1.-smoothstep(.78,1.,fall));
   float low=1.-smoothstep(.2,1.3,distance(P,cameraPosition));
   float facing=abs(normalize(P-cameraPosition).y);
   float weight=abs(N.y)>.58?.318-.283*low:.049*low;
   // Light escaping under a shut door belongs to the room behind it.
   int storey=int(clamp(1.+floor((P.y-4.065)/3.15),0.,3.));
   int row=2*int(clamp(floor((17.-P.z)/10.),0.,3.))+int(P.x>10.)+8*storey;
   float power=texelFetch(lamps,ivec2(8,row),0).y;
   float spill=max(smoothstep(0.,.012,power),.42*dayFill);
   gl_FragColor=vec4(C*(.887+.116*facing),light*weight*spill);
   return;
 #endif
 #if defined(GROUND)||defined(TAR)
 if(pass==1) discard;
 #endif
 ${roadOpenings}
 #ifdef SLAB
  float d=max(-4.-P.x,P.x-15.35);
  int k=2*int(clamp(floor((17.-P.z)/10.),0.,3.))+int(P.x>10.);
  float holes[8]=float[8](${stops.join(',')});
  if(d>${slot} && d<${end} && abs(P.z-holes[k])<.026+.18*max(0.,7.293-d)+.187*max(0.,d-7.417))discard;
 #endif
 #if defined(SIGN)||defined(NEON)||defined(RELAY)
 if(!gl_FrontFacing)discard;
 #endif
 #if defined(CITY)||defined(LEDGE)||defined(VITRINE)||defined(FRONTAGE)||defined(WIRED)||defined(GLAZE)||defined(AUTO)||defined(ENGINEOIL)||defined(GEAROIL)
 if(baking)discard;
 #endif
 vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;
 vec3 a=abs(n);
 vec2 xy=a.y>.72 ? P.xz : a.x>a.z? vec2(-P.z,P.y) : P.xy;
 #ifdef VAULT
  xy=U;
 #endif
 #ifdef TIMBER
  // Annual rings cross the end and run uninterrupted around the other
  // faces. Fade subpixel fibres and latewood before they start to shimmer.
  vec3 q=timber.xyz;
  float radius=length(q.yz);
  vec2 st=vec2(q.x*.43,radius*2.7);
  float bend=texture2D(grain,st*.18).r-.5;
  float growth=radius*103.+bend*1.2+.34*sin(47.*radius+q.x*4.);
  float late=1.-smoothstep(.0,.24,abs(fract(growth)-.5));
  float band=(late-.24)*(1.-smoothstep(.12,.6,fwidth(growth)));
  float fibres=texture2D(grain,st*vec2(.92,3.8)).g-.5;
  vec3 sawn=vec3(.56,.405,.302)*(.97-.19*band+.36*bend+.28*fibres);
  if(timber.w<3.6) xy=vec2(q.x,radius);
  // Preserve the planked finish on large expanses of floor and siding.
  vec4 tex=vec4(mix(sawn,texture2D(diffuseTex,xy*tiling).rgb,step(3.6,timber.w)),1.);
 #elif defined(TESTSTRIP)
  float stepNo=floor(C.b*255.+.5);
  vec2 crop=vec2((stepNo-1.+U.x)/6.,U.y);
  vec3 latent=texture2D(diffuseTex,(vec2(3.,2.)+.043+.91*crop)*.25).rgb;
  vec4 tex=vec4(clamp(latent*(1.35-stepNo*.11)+.38-.12*stepNo,.035,.97),1.);
 #elif defined(SILVERPRINT)
  if(!gl_FrontFacing)discard;
  float number=floor(C.b*255.+.5);
  vec2 sheet=vec2(mod(number,4.),3.-floor(number*.25));
  vec4 tex=texture2D(diffuseTex,(sheet+.039+.922*U)*.25);
  tex.rgb=vec3(1.,.936,.842)*tex.rgb;
 #elif defined(EDITION)
  if(!gl_FrontFacing)discard;
  float number=floor(C.b*255.+.5);
  vec2 sheet=vec2(mod(number,10.),editionRows-1.-floor(number*.1));
  vec4 tex=texture2D(diffuseTex,(sheet+.013+.974*U)/vec2(10.,editionRows));
 #else
  vec4 tex=texture2D(diffuseTex,tiling>0.?xy*tiling:U);
  // Boards, brick and stone seen from a thumb's length away: their texels
  // are many pixels wide by then, and are read through the cubic.
  if(tiling>0.){
   vec2 texels=vec2(textureSize(diffuseTex,0));
   float fineness=length(fwidth(P))*tiling*max(texels.x,texels.y);
   if(fineness<.8)tex=mix(cubic(diffuseTex,xy*tiling,texels),tex,smoothstep(.5,.8,fineness));
  }
 #endif
 #ifdef INK
  float coverage=tex.r;
  // Read from close by, a letter is spread over more pixels than it has
  // texels, and plain filtering smears its edge. Steepen the edge so it
  // stays about a pixel wide. Flat tints have no edge and are left alone.
  vec2 texel=(tiling>0.?xy*tiling:U)*vec2(textureSize(diffuseTex,0));
  #ifdef EDITION
   texel*=.974/vec2(10.,editionRows);
  #endif
  float zoom=1./max(max(length(dFdx(texel)),length(dFdy(texel))),1e-4);
  float edge=smoothstep(.06,.24,fwidth(coverage)*zoom);
  coverage=clamp((coverage-.5)*mix(1.,clamp(zoom,1.,6.),edge)+.5,0.,1.);
  tex=ink[0].a<.5 ? vec4(ink[1].rgb,coverage) : mix(ink[0],ink[1],coverage);
 #endif
 #ifdef CHALK
  // The chalk fractures at every mortar joint in the yard at 45.
  vec2 slab=fract(vec2((P.x-26.344)*11./7.01,(P.z-7.)*1.6));
  if(max(abs(slab.x-.5),abs(slab.y-.5))>.495)discard;
  float powder=texture2D(grain,P.xz*16.).g;
  if(tex.a+powder*.46<.689)discard;
  tex.rgb=(.378+powder*.85)*tex.rgb;
 #endif
 #if defined(INK) || defined(POWDER)
   if(tex.a<.018)discard;
   #ifdef POWDER
    if(baking||!gl_FrontFacing)discard;
   #endif
 #else
   if(tex.a<.47)discard;
 #endif
 if(baking&&abs(P.z+3.)>21.91)discard;
 #ifdef GLOW
  if(baking)discard;
 #endif
 if(baking){gl_FragColor=vec4(1.);return;}
 vec3 delta=P-cameraPosition;float dist=length(delta);vec3 dir=delta/dist;
 footprint=length(fwidth(P));
 // Texels of a 512 map at one repeat a metre to the pixel; times a map's
 // repeats a metre, the r that steady() wants.
 float seenTexels=footprint*358.;
 float align=max(0.,dot(dir,sun));
 #if defined(EDITION)||defined(SILVERPRINT)||defined(TESTSTRIP)
   vec3 albedo=tex.rgb;
 #else
   vec3 albedo=tex.rgb*C;
 #endif
 vec3 col=albedo;
 vec3 g=texture2D(grain,xy*.33).rgb;
 float cup=0.;
 float detail=steady(grain,xy*4.7,seenTexels*4.7).g-.5;
 vec3 pore=steady(grain,xy*17.,seenTexels*17.).rgb;
 float fine=pore.g-.5;
 float macro=1.-smoothstep(.3,1.6,dist);
 ${slick}
 ${autoGlass}
 #ifdef CROSSWALK
  float phase=mod(time+(P.z<0.?9.:18.),49.);
  float code=phase<15.?0.:(phase<29.?29.-floor(phase):15.);
  vec2 uv=(vec2(mod(code,4.),3.-floor(code*.25))+.009+.982*U)*.25;
  vec3 lit=texture2D(diffuseTex,uv).rgb;
  float dotGrid=cos(U.x*98.)*cos(U.y*154.);
  gl_FragColor=vec4(lit*(1.086-.19*dotGrid),1.);
  return;
 #endif
 #ifdef DISPLAY
  // Emissive, polarised glass. At a shallow angle the block reappears
  // over the image, but pavement grain never reaches the phosphors.
  vec3 colour=tex.rgb*C;
  float fresnel=pow(1.-abs(dot(dir,n)),4.);
  vec2 scan=U*vec2(1030.,638.);
  float stripe=cos(scan.y*6.283185)*(1.-smoothstep(.093,.497,fwidth(scan.y)));
  colour*=.963+.037*stripe;
  colour+=vec3(.016,.024,.039);
  if(captured){
    vec3 sky=textureLod(streetscape,reflect(dir,n),2.1).rgb;
    colour=mix(colour,sky,.039+fresnel*.49);
  }
  gl_FragColor=vec4(colour*min(exposure,1.087),1.);
  return;
 #endif
 #if defined(METAL)||defined(ALLOY)||defined(PORCELAIN)||defined(SIGN)||defined(LABEL)
  // Do not put a grit layer on turned or polished parts. Only the
  // brushed grooves and the occasional pinhole below survive.
  albedo*=1.+macro*(.026*detail+.021*fine);
 #else
 if(tiling>.6&&tiling<.7){
   vec2 uv=vec2(xy.x,xy.y*13.);
   uv.y+=texture2D(grain,xy*.9).r*.42;
   float fiber=steady(grain,uv*1.75,seenTexels*22.75).r;
   albedo*=.74+fiber*.54;
   if(P.x< -4.||P.x>15.35)albedo=mix(albedo,vec3(dot(albedo,vec3(.306,.578,.116))),.15);
   if(a.y>.88 && P.y>4.069 && abs(mod(P.y-4.10+.001,3.15)-.001)<.002 && (P.x< -4.||P.x>15.35)){
     vec2 st=vec2(xy.x/1.81,xy.y/.152);
     st.x+=.319*floor(st.y);
     float joint=max(abs(fract(st.y)-.5),abs(fract(st.x)-.5)*.968);
     float fade=1.-smoothstep(.5,7.,dist);
     cup=(fract(st.y)-.5)*(fract(st.y)-.5)*fade;
     albedo*=(1.+.083*sin(floor(st.x)*25.+floor(st.y)*36.123))*(1.-.304*smoothstep(.474,.50,joint)*fade);
   }
 }else{
   albedo*=1.+macro*((pore.b-.5)*.21+detail*.172+fine*.22)*(stock==0.?.367:1.);
 }
 if(tiling==0.){
   float fleck=texture2D(grain,xy*1.43).b;
   albedo*=.94+.12*fleck;
   if((P.x> -4.4&&P.x<15.8&&P.y<4.) && dist<12.){
     float crust=smoothstep(.72,.897,.55*fleck+.22*g.b+.23*fine+.113)*.509;
     albedo=mix(albedo,vec3(.7,.52,.36),crust);
   }
 }
 if(tiling>0. && dist<9.){
   // Position derivatives keep the relief at the same physical scale on
   // both vertical and horizontal surfaces as the observer shrinks.
   // Seen large, the slow swell is read through the cubic as well, and
   // the finest field is let go: the close surface (relief.js) carries on
   // from there with fields fine enough for an eye 8 mm off the boards.
   // On boards the swell runs with the grain, long and narrow, and each
   // board of a floor is cupped a little: a low lamp or window then lies
   // on the floor in streaks broken at the joints, as on a real one. Round
   // swells read as dappled sunlight, at night as well.
   float swell=g.b;
   vec2 slow=xy*.33;
   if(tiling>.6&&tiling<.7){slow=xy*vec2(.045,.3);swell=texture2D(grain,slow).b;}
   if(footprint*169.<.8)swell=mix(cubic(grain,slow,vec2(512.)).b,swell,smoothstep(.5,.8,footprint*169.));
   float relief=dot(tex.rgb,vec3(.357,.561,.082))*.004+swell*.00072+cup*.0032+detail*.00021*smoothstep(.2,.6,footprint*2406.);
   vec3 sx=dFdx(P),sy=dFdy(P),r1=cross(sy,n),r2=cross(n,sx);
   float area=dot(sx,r1);
   vec3 gradient=r1*dFdx(relief)+r2*dFdy(relief);
   n=normalize(n-clamp(gradient*(sign(area)/max(abs(area),1.e-10)),vec3(-.45),vec3(.45))*(1.-smoothstep(5.,9.,dist)));
 }
 #endif
 // Two more octaves appear below finger scale. Sample in world space
 // and let the texture footprint filter the weave as the player moves.
 if(dist<.19){
  float close=1.-smoothstep(.027,.19,dist);
  vec2 fiber=tiling>.6 && tiling<.7 ? vec2(.2,2.5):vec2(1.);
  vec3 grain1=steady(grain,xy*fiber*61.,seenTexels*61.*max(fiber.x,fiber.y)).rgb;
  // The finest octave's texels are 8 micrometres: a pixel or less from an
  // eye 8 mm tall a centimetre off. Unresolved it is only static, so its
  // tooth and its tilt of the normal let go as it falls under a few pixels.
  float r2=seenTexels*236.;
  vec3 grain2=mix(vec3(.5),steady(grain,xy*236.,r2).rgb,1.-steadied*smoothstep(1.5,3.5,r2));
  float pit=smoothstep(.708,.86,.67*grain1.b+.33*grain2.r);
  float tooth=dot(grain2-.5,vec3(.23,.18,.23));
  #if defined(METAL)||defined(ALLOY)||defined(PORCELAIN)||defined(SIGN)||defined(LABEL)
    vec2 brushed=vec2(xy.x,xy.y+.00012*grain1.y);
    vec3 radial=texture2D(grain,brushed*vec2(14.,246.)).rgb;
    float groove=radial.g+radial.r-.99;
    albedo*=1.+close*(.071*groove-.079*pit);
    n=normalize(n+close*(grain2-.5)*.025);
  #else
    float graininess=(tiling==0. && stock==0.)?.215:1.;
    albedo*=1.+close*graininess*((grain1.b-.5)*.29+tooth-.39*pit);
    n=normalize(n+close*(grain2-.5)*.21*graininess);
  #endif
 }
 ${closeSurface}
 float direct=max(0.,dot(n,sun));
 float groundY=(P.x>1.65&&P.x<9.65)?-.12:0.;
 bool elevated=P.y>4.07&&(P.x< -4.||P.x>15.35);
 float deck=4.1+3.15*clamp(floor((P.y-4.065)/3.15),0.,3.);
 float rise=P.y-((elevated&&P.x> -15.07&&P.x<26.42)?deck:groundY);
 vec2 floorUV=(P.xz+vec2(24.,24.))/vec2(59.,42.);
 #define floorAO(uv) (!elevated?texture2D(aoTex,uv).r:deck<7.?texture2D(upperAO,uv).r:deck<10.?texture2D(thirdAO,uv).r:deck<13.?texture2D(fourthAO,uv).r:texture2D(rooftopAO,uv).r)
 float ao=floorAO(floorUV);
 ao=mix(ao,1.,smoothstep(.0,.66,rise));
 if(!elevated&&rise<.064&&P.x< -2.2){
   vec2 offset=P.x< -6.? vec2(12.1,-3.46):vec2(4.,7.5);
   vec2 p=(P.xz+offset)/2.;
   if(min(p.x,p.y)>=0.&&max(p.x,p.y)<=1.){
     p.x=.5*p.x+step(-6.,P.x)*.5;
     ao*=mix(texture2D(detailAO,p).r,1.,smoothstep(.0,.047,rise));
   }
 }
 float nearFloor=1.-smoothstep(0.,.5,rise);
 float up=.5+.5*n.y;
 float depth=max(-P.x-4.,P.x-15.35);
 float localZ=mod(P.z+3.,10.)-5.;
 float upstairs=step(4.08,P.y);
 float height=P.y-deck*upstairs;
 float yard=smoothstep(10.886,11.168,depth);
 float inside=smoothstep(-.54,.91,depth)*(1.-smoothstep(13.42,13.58,P.y))*(1.-yard);
 // The stair headhouse on each roof is a room as well. A wall is judged
 // by the side it faces, so its outer faces stay out in the weather.
 if(P.y>13.3&&depth>7.6&&depth<11.3){
   vec3 Q=P+n*.09;
   float dq=max(-Q.x-4.,Q.x-15.35);
   float uq=(mod(Q.z+3.,10.)-5.)*(Q.x<5.675?-1.:1.);
   vec3 hh=headhouse[2*int(clamp(floor((17.-P.z)/10.),0.,3.))+int(P.x>10.)];
   if(dq>7.94&&dq<11.&&uq>hh.x+.074&&uq<hh.y-.074&&Q.y<13.6+hh.z){
     inside=1.;
     // The roof's contact shadows belong to the deck outside. In here
     // the stair comes up through the floor.
     if(abs(n.y)<.5)ao=mix(ao,1.,.85);
   }
 }
 // The edge of the street shadow map is open sky. Deep inside a
 // building outside that map only the windows admit direct sunlight.
 float shade=0.;
 if(inside<1.&&sunGain>0.){
   shade=(1.-inside)*shadowAt(P+n*(.014+.021*(1.-direct)));
   if(shade>0.)shade*=movingSun(P);
 }
 // Furniture near a window throws a soft shadow into the room. The floor
 // maps hold every footprint, so read them again one step and two steps
 // nearer the glass and let that darkness trail away from the light.
 if(inside>.5&&n.y>.6&&rise<.05&&depth<7.8){
   vec2 glass=vec2(P.x<5.675?1.:-1.,0.)/vec2(59.,42.);
   float thrown=min(floorAO(floorUV+glass*.3),.4+.6*floorAO(floorUV+glass*.68));
   ao=min(ao,mix(1.,thrown,.9*exp(-max(0.,depth)*.22)));
 }
 // The short lens of sky between the rear elevations.
 float clearance = smoothstep(11.03,14.35,depth)*(1.-smoothstep(15.83,19.28,depth));
 float well=yard*(1.-smoothstep(11.8,15.33,P.y))*(1.-smoothstep(18.3,22.,depth));
 shade*=1.-well*(1.-smoothstep(10.32,14.27,P.y));
 // Golden hour is a strong warm key against a weak blue fill. The sky
 // lights what the sun misses, so shade is cooler and much darker.
 vec3 amb=mix(mix(vec3(.373,.281,.231),vec3(.30,.26,.25),shadeCool),mix(vec3(.708,.768,.852),vec3(.52,.63,.86),shadeCool),up)*skyGain*skyHue;
 float fillScale=skyGain/.72;
 // The lit fronts and pavement on the market side throw a warm return
 // across the street onto the fronts that have their backs to the sun.
 float bounceEast=smoothstep(.09,.75,-n.x)*smoothstep(1.5,13.,P.x)*(1.-smoothstep(15.2,15.6,P.x));
 amb+=vec3(.24,.15,.075)*bounceEast*(.62+.38*smoothstep(14.,2.,P.y))*(sunGain/1.75);
 amb+=vec3(.052,.036,.031)*(1.-abs(n.y))*fillScale;
 amb*=1.-well*(.246-.185*clearance-.125*smoothstep(.1,11.,P.y));
 if (well>.01){
   float pavement=a.y*exp(-abs(P.y)*7.);
   float moisture=texture2D(grain,P.xz*.18).r;
   amb+=vec3(.153,.148,.159)*well*(.266+.64*up)*(.486+.525*moisture)*max(fillScale,.24);
   float weather=well*(1.-smoothstep(.0,.314+g.g*.193,P.y));
   albedo*=1.-.27*weather*(.31+moisture);
   // Warm spill from a basement hopper facing the old shaft.
   vec3 cellar=vec3(30.056,1.588,5.293)-P;
   amb+=well*vec3(.601,.349,.148)*max(.19,dot(normalize(cellar),n))/(.763+dot(cellar,cellar));
   amb+=pavement*well*.091*vec3(.74,.917,1.0)*fillScale;
   // The small kitchen in the shaft at 47. Fit the spill and the line
   // of the sash to the position and width of its actual window.
   vec3 window47=vec3(27.70,1.78,6.694)-P;
   if(P.z>5.185 && P.z<6.74 && P.x>26.5 && P.x<30.45){
     vec2 glass=vec2(P.x-27.675,(6.71-P.z)*1.29)+vec2(.06,.009)*P.y;
     float zone=(1.-smoothstep(.59,1.24,abs(glass.x-.211*glass.y)))*(1.-smoothstep(1.47,2.173,glass.y));
     float crossbar=smoothstep(.044,.216,abs(glass.y-.77));
     float beam=(.27+.73*crossbar)*(.41+.59*max(0.,dot(n,normalize(window47))));
     amb+=zone*beam*vec3(.67,.327,.108);
     ao=mix(ao,max(ao,.682),zone);
   }
 }
 amb*=1.-.19*nearFloor*(1.-up);
 // The street after dark: lanterns, shop windows, the city's sky glow
 // (night.js). Nothing here at 5:05, when night and streetGlow are 0.
${streetNight}
 amb=mix(amb,(vec3(.146,.119,.112)+vec3(.137,.154,.185)*up)*roomBase,inside);
 // Light from a source in the room: lamps and the sun through the glass.
 // Contact shadow darkens it less than the returned light in amb.
 vec3 roomDirect=lampsOut;
 if(groundY<-.1 && P.y<.24){amb=max(amb,vec3(.51,.466,.449));ao=max(ao,.57);}
 vec3 warm=vec3(1.,.656,.338);
 float lamp=0.,roomFill=0.,quiet=0.;
 vec3 localReflection=vec3(0.);
 #ifdef LAMPSHADE
  float transmission=0.;
 #endif
 ${interiorLight}
 float micro=0.;
 vec3 m=P-vec3(-11.31,.155,4.46);
 micro+=.044/(.011+dot(m,m));
 m=P-vec3(-2.93,.16,-6.5);
 micro+=.045/(.012+dot(m,m));
 m=P-vec3(12.9,.13,-1.);
 micro+=.033/(.012+dot(m,m));
 for(int i=0;i<2;i++){
  m=P-vec3(-11.71,.106,4.46+(float(i)-.5)*.82);
  micro+=.014*(.4+.6*max(0.,dot(n,-normalize(m))))/(.004+dot(m,m));
 }
 amb+=warm*micro*.79;
 // The slatted walk shields the bird's winter lining. A slice of
 // sunset enters the open end and cooler sky shows between the boards.
 if (P.y>=13.546&&P.y<13.79 && abs(P.x-18.205)<.52 && abs(P.z+14.146)<.463){
   vec3 q=P-vec3(18.205,13.55,-14.146);
   float slot=1.-smoothstep(.044,.064,abs(mod(q.x+.0695+.12*q.y,.139)-.0695));
   float spill=1.-smoothstep(.20,.48,abs(q.z-.109+.69*q.x));
   float band=smoothstep(-.14,.38,-q.x-.43*q.z);
   amb+=vec3(.223,.309,.443)*(1.-slot)*.87;
   amb+=vec3(1.,.612,.296)*spill*(.34+.71*band)*(.56+.49*dot(n,sun));
   ao=max(ao,.582);
 }

 // No reflecting floor halfway up an open stair wall.
 float stairWall=inside*smoothstep(7.77,8.2,depth)*(1.-smoothstep(.19,.67,abs(n.y)));
 amb+=vec3(.11,.075,.042)*nearFloor*max(0.,1.-dist*.4)*(1.-stairWall);
 vec3 irradiance=amb+vec3(1.29,.99,.59)*sunHue*sunGain*shade*(.058+.99*direct);
 bool burrow=P.y<.24 && P.x< -11.04 && P.x> -11.98 && abs(P.z-4.46)<1.52;
 // Close by, a normal tilted by fine relief changes from one pixel to the
 // next, and a narrow highlight on it is a field of glints that flash as
 // the eye creeps. Widen the highlight by how much the normal varies over
 // a pixel (keeping its energy), so it is a sheen that holds still.
 float spread=steadied*dot(fwidth(n),fwidth(n))*(1.-smoothstep(.3,.6,dist));
 float sharpness=28./(1.+28.*spread);
 float spec=pow(max(0.,dot(n,normalize(sun-dir))),sharpness)*(sharpness+2.)/30.*shade*sunSpec;
 #ifdef SHINGLES
  // Thin slate delaminates at its exposed edges. The head laps
  // half a slate across every course with no texture repeats in a row.
  vec2 q=vec2(-localZ/.266,depth/.188);
  q.x+=.5*mod(floor(q.y),2.);
  vec2 jitter=texture2D(grain,P.xz*7.69).rb-.5;
  float grainier=texture2D(grain,vec2(P.z*24.,P.x*158.)).r;
  vec2 joint=abs(fract(q+.017*jitter+.0038*grainier)-.5);
  float edge=max(joint.x,joint.y);
  float guide=1.-smoothstep(.012,.44,fwidth(q.y));
  float line=smoothstep(.482,.497,edge);
  vec2 tile=floor(q);
  float k=fract(47.174*fract(dot(tile,vec2(.3437,.36982))));
  float flakes=smoothstep(.84,.99,.46*pore.r+.1*grainier+.44*g.b);
  albedo*=vec3(1.+.264*(k-.5))+vec3(.28*flakes);
  albedo*=mix(1.,(1.+.551*(grainier-.5))*(1.-.61*line)+.155*exp(-abs(edge-.477)*196.),guide);
  spec*=1.-line;
 #endif
 #if defined(WIRED)||defined(GLAZE)
  vec3 reflected=reflect(dir,n);
  vec3 cold=mix(vec3(.23,.26,.25),vec3(.554,.676,.781),max(0.,reflected.y));
  float sunDot=max(0.,dot(reflected,sun));
  float rim=pow(1.-clamp(-dot(dir,n),0.,1.),4.5);
  cold+=vec3(1.,.669,.25)*(pow(sunDot,44.)*.403+pow(sunDot,540.)*.95)*shade;
  // After dark out of doors the glass holds the night sky, not the day's;
  // a roof light over a lit room glows from under (night.js).
  cold=cold*mix(1.,.14,night*(1.-inside))+roofGlassGlow(P)*night;
  #ifdef GLAZE
   gl_FragColor=vec4(mix(albedo*.619,cold,.52+rim*.42),.74+.22*rim);
  #else
   vec2 ss=(U-.5)*vec2(2.413,1.042)*29.62;
   vec2 f=vec2(ss.x-ss.y,ss.x+ss.y);
   vec2 weave=abs(fract(f+.021*pore.rb)-.5);
   float wire=smoothstep(.458,.487,max(weave.x,weave.y))*(1.-smoothstep(.091,.525,fwidth(ss.y)));
   float crust=smoothstep(.36,.81,.44*pore.r+.46*g.r+.226*fine)*.178;
   float opaque=.186+.451*rim+crust+.6*night*length(roofGlassGlow(P));
   vec3 stain=mix(cold,vec3(.78,.674,.532),crust);
   gl_FragColor=vec4(mix(stain,vec3(.246,.246,.221),wire),mix(opaque,.79,wire));
  #endif
  return;
 #endif
 ${leavesOfPaper}
 #ifdef LEAF
  irradiance=vec3(.65,.55,.45)*(mix(1.,skyGain,.8)*(1.-.9*night))+vec3(.67,.57,.35)*shade*(mix(1.,sunGain,.75)*sunGain/1.75);
 #endif
 #ifdef SPRIG
  irradiance=amb*.771+vec3(.17,.228,.143)*(mix(1.,skyGain,.8)*(1.-.9*night))+vec3(.831,.623,.358)*(mix(1.,sunGain,.75)*sunGain/1.75)*shade*(.35+abs(dot(n,sun))*.647);
 #endif
 #ifdef FUR
  irradiance+=vec3(.202,.189,.16)*(.85+.47*(1.-abs(dot(dir,n))));
  albedo*=.87+.28*pore.g;
  col=albedo;
 #endif
 #ifdef PETAL
  irradiance=vec3(.75,.7,.58)*(mix(1.,skyGain,.8)*(1.-.9*night))+vec3(.59,.49,.33)*(mix(1.,sunGain,.75)*sunGain/1.75)*shade*(.4+abs(dot(n,sun))*.6)+warm*.16*U.y;
 #endif
 #if defined(LEAF)||defined(SPRIG)||defined(PETAL)||defined(LINEN)
   float transmit=max(0.,-dot(n,sun));
   float rimLight=1.-smoothstep(.0,.322,min(min(U.x,1.-U.x),min(U.y,1.-U.y)));
   float density=.555+.243*rimLight+.249*tex.g;
   irradiance+=vec3(1.,.777,.287)*(mix(1.,sunGain,.7)*sunGain/1.75)*density*transmit*(.154+.92*shade);
 #endif
 #ifdef LINEN
   irradiance+=vec3(.137,.099,.062)*(.4+.6*shade);
   float threads=sin(U.x*1785.)*.045+sin(U.y*2122.)*.05;
   albedo*=1.+threads*(1.-smoothstep(.002,.004,max(fwidth(U.x),fwidth(U.y))));
 #endif
 #ifdef LANTERN
  if(!gl_FrontFacing) discard;
  float facing=abs(dot(n,dir));
  vec3 lensGlass=mix(vec3(.31,.39,.42),vec3(.097,.121,.114),facing);
  lensGlass+=vec3(.22,.26,.29)*pow(max(0.,dot(reflect(dir,n),normalize(vec3(.35,.13,.8)))),22.);
  vec3 fil=vec3(1.92,1.48,.793)*(.73+.27*sin(U.y*3.14));
  gl_FragColor=vec4(mix(lensGlass*(.84+.303*shade),fil,lanternPower(P.z)),1.);
  return;
 #endif
 #ifdef GLOW
  // A lit shade is brightest where the eye looks straight through its
  // cloth to the bulb and falls off, warmer, towards its edge. One even
  // white from rim to rim read as a paper cut-out.
  {
  float facing=max(0.,dot(n,-dir));
  irradiance=vec3(1.32,1.15,.94)*mix(vec3(.6,.47,.33),vec3(1.),pow(facing,.55));
  // After dark, with the eye opened to the room, a shade is brightest a
  // little below its middle, where the bulb hangs, and falls off darker and
  // warmer to both rims and to its sides (on a shade's cylinder U.y runs
  // from the bottom rim to the top one).
  if(night>0.){
   float rim=min(1.,abs(U.y-.4)*1.7);
   vec3 lit=vec3(1.32,1.15,.94)*mix(vec3(.46,.31,.17),vec3(1.),pow(facing,.85))*(1.-.5*rim*rim);
   irradiance=mix(irradiance,lit,night);
  }
  }
  // Coloured shade glass is translucent rather than emissive across
  // the whole surface. Darken its rolled edges and cool the grazing rim.
  float glassTint=smoothstep(.135,.30,albedo.g-albedo.r);
  float opal=smoothstep(.45,.78,min(albedo.g,albedo.b));
  // Ground glass diffuses the filament almost to its silhouette.
  irradiance+=opal*vec3(.47,.39,.202);
  float glassFacing=abs(dot(n,dir));
  irradiance*=mix(1.,.26+.45*glassFacing,glassTint);
  irradiance+=glassTint*vec3(.45,.31,.45)*pow(1.-min(1.,glassFacing),3.);
  // The shops' awning bulbs and sconces go out when the shop shuts, the
  // cab's roof light when its driver goes home (night.js, hours.js).
  // (The film unit's lamp stands in that strip outside Side B and is nobody's
  // awning bulb: it burns through the night of the shoot.)
  bool filmLamp=P.x> -3.1&&P.x< -2.4&&P.z>15.05&&P.z<15.75&&P.y>2.4;
  if(depth<0.&&depth> -2.4&&P.y>2.&&P.y<3.3&&!filmLamp)irradiance*=mix(.06,1.,shopIsOpen(P));
  else if(P.x>2.&&P.x<9.6&&P.y>1.35&&P.y<1.75)irradiance*=mix(.06,1.,taxiLit);
  // The bulkhead lamps by the roof doors are on the lanterns' photocell.
  else if(P.y>15.2&&P.y<15.85&&abs(depth-7.73)<.3)irradiance*=mix(.05,1.,smoothstep(.2,.55,lampPower));
  // A shut shop keeps one lamp on at the back (hours.js). Everything else
  // that glows in it goes out with the rest: the tubes over the aisles,
  // the ornaments, the dials. What stands within a pace of a lamp that is
  // still on in the lamp table keeps its light.
  else if(depth>.2&&depth<8.&&P.y<13.4&&(upstairs>.5?quiet>.5:shopIsOpen(P)<.5)){
   int s=2*int(clamp(floor((17.-P.z)/10.),0.,3.))+int(P.x>10.)+8*int(clamp(upstairs*(1.+floor((P.y-4.065)/3.15)),0.,3.));
   float keep=0.;
   for(int k=0;k<8;k++){
    vec4 l=texelFetch(lamps,ivec2(k,s),0);
    if(l.w<=0.)break;
    keep=max(keep,1.-smoothstep(.7,1.1,length(l.xyz-P)));
   }
   irradiance*=mix(.05,1.,keep);
  }
  roomDirect=vec3(0.);
  ao=1.;
 #endif
 #if defined(LABEL)||defined(SIGN)
  // A little diffuse lift keeps type legible while paper takes the
  // colour, falloff and cast shadows of the surface it is printed on.
  vec3 page=mix(vec3(.9,.82,.73),vec3(1.17,1.04,.87),shade)*mix(1.,.16,night);
  vec3 readLight=irradiance+roomDirect;
  irradiance=mix(page+lampsOut,vec3(.031)+readLight*1.48/(1.+.77*readLight),inside);
  roomDirect=vec3(0.);
 #endif
 #if defined(NEON)||defined(RELAY)
   float daylightTube=1.;
   #ifdef RELAY
    float breakT=mod(time,9.17);
    daylightTube=breakT<.423?.19+.65*step(.23,sin(time*64.)):1.;
   #endif
   // A shut shop's tubes are dark glass with a little of the street in them.
   float lit=shopIsOpen(P);
   gl_FragColor=vec4(albedo*daylightTube*vec3(1.71,1.33,1.17)*lit+(1.-lit)*albedo*(.06+irradiance*.25+lampsOut*.3),1.);
   return;
 #endif
 #ifdef PROJECTED
  // Integrate the column of dust up to this face. The six planes are
  // in room coordinates so a head-on view has no cross on the corners.
  if(!gl_FrontFacing||baking||pass!=0)discard;
  float travel=min(dist,3.8);
  float weight=0.;
  for(int k=0;k<12;k++) {
   vec3 pos=P-dir*(travel*(float(k)+.5)/12.);
   #ifdef STUDIO_BIJOU
    pos=vec3(pos.z-4.,pos.y+4.1,12.-pos.x);
   #endif
   float f=(-5.584-pos.x)/3.002;
   vec2 aperture=vec2(.046,.033)+f*vec2(1.226,.717);
   vec2 beam=(pos.zy-vec2(15.734,5.386)-vec2(-.676,.308)*f)/max(vec2(.001),aperture);
   float fall=1.-smoothstep(.3,1.35,dot(beam,beam));
   weight+=fall*step(0.,f)*step(f,1.)/(.12+max(f,0.));
  }
  float dust=texture2D(grain,P.zy*.24+time*.017).g;
  // The projector is switched off when the household goes to bed.
  gl_FragColor=vec4(vec3(.98,.84,.55),min(.35,weight*travel*.004)*(.74+.085*cos(113.*time)+.39*dust)*(1.-quiet));return;
 #endif
 #ifdef CINEMA
  // Twenty-four frames per second. A little gate weave and loss of
  // registration at the splices between the neighbours' workprints.
  float frame=floor(time*24.);
  float shot=mod(frame/94.,7.);
  float run=fract(shot);
  vec2 location=U-.5;
  vec2 jump=(texture2D(grain,vec2(frame*.0712,.571)).rg-.5)*.009;
  vec2 mount=location*(1.02-.139*run)*vec2(.904,.586)+vec2(.472+.06*run,.511+.035*sin(1.3*shot))+jump;
  float photo=shot<1.?0.:shot<2.?14.:shot<3.?1.:shot<4.?2.:shot<5.?7.:shot<6.?4.:8.;
  vec2 cell=vec2(mod(photo,4.),3.-floor(photo*.25));
  vec3 clip=texture2D(diffuseTex,(cell+mount)*.25).rgb;
  vec3 picture;
  if (shot>=6.) {
  vec2 film=U;
  float x=film.x+time*.087;
  float building=.18+.661*fract(sin(floor(x*10.)*3.671)*23.39);
  float facade=step(film.y,building);
  picture=mix(vec3(.98,.763,.484),vec3(.23,.148,.137),facade);
  if(fract(x*45.)>.53&&fract(film.y*15.)>.4&&film.y<building-.065)picture*=2.7;
  if(film.y<.196)picture=vec3(.183,.149,.151);
  if(film.y<.109&&film.y>.084&&fract(4.*film.x+time*.922)>.62)picture+=.47;
  vec2 taxi=vec2((film.x-.467-.174*sin(time)) *2.3,film.y-.245);
  if(abs(taxi.x)<.36&&abs(taxi.y)<.084||abs(taxi.x+.05)<.2&&abs(taxi.y-.122)<.086)picture=vec3(1.,.738,.183);
  if(length(vec2(abs(taxi.x)-.225,taxi.y+.087))<.073)picture=vec3(.09);

  } else {
    picture=clip*vec3(1.07,.995,.887)+vec3(.07,.055,.054);
  }
  vec3 coarseness=texture2D(grain,U*vec2(2.,1.)+vec2(.123,.713)*frame).rgb;
  float scuff=fract(3.*(U.x+jump.x+.003*cos(time*2.7)));
  float scratch=(1.-smoothstep(.0,.002,min(scuff,1.-scuff)))*coarseness.r;
  picture*=(1.17-.69*dot(location,location))*(.961+.039*cos(time*70.));
  picture+=.133*(coarseness.r-.5)+.24*scratch;
  if(run<.014)picture+=.134;
  // No film after the household has gone to bed: the bare wall, as dark
  // as the room.
  gl_FragColor=vec4(mix(picture,albedo*(amb+roomDirect)*.6,quiet),1.);return;
 #endif
 #ifdef FIRE
  vec2 flow=U*vec2(1.18,.46)-vec2(.03,.75)*time;
  float gust=texture2D(grain,flow*.47).r;
  float v=U.x+.061*(gust-.5)+.018*sin(15.*U.y+5.*time);
  float tongue=texture2D(grain,vec2(v*1.8,U.y*.36-time*.85)).b;
  float intensity=.84*gust+.47*tongue+.28*abs(sin(v*21.))-.91*U.y-.28;
  intensity-=pow(abs(2.*v-1.),3.)*.76;
  if(intensity<.06)discard;
  vec3 flame=mix(vec3(.86,.14,.019),vec3(1.,.77,.12),smoothstep(.04,.44,intensity));
  gl_FragColor=vec4(mix(flame,vec3(1.,1.,.82),smoothstep(.35,.68,intensity)),1.);return;
 #endif
 #ifdef SILVERED
  if(!gl_FrontFacing)discard;
  vec3 rad=vec3(.146,.124,.096);
  if(pass==0 && length(P-silverCenter)<2.632 && abs(dot(P-silverCenter,n))<.008){
   vec2 at=gl_FragCoord.xy/resolution;
   at.x=1.-at.x;
   vec2 noise=texture2D(grain,P.yz*.94+P.xy*.62).rg-.5;
   float silverWear=smoothstep(.694,.873,pore.r+g.r*.17);
   float bevel=1.-smoothstep(.0,.016,min(.5-abs(U.x-.5),.5-abs(U.y-.5)));
   rad=textureLod(silverImage,at+noise*.002+.007*bevel*sign(U-.5),.52+silverWear*.81).rgb;
   rad=mix(rad*vec3(.963,.92,.836),vec3(.491,.427,.36),.053+silverWear*.213+.24*bevel);
  }
  gl_FragColor=vec4(rad,1.);return;
 #endif
 #if defined(FRONTAGE) || defined(VITRINE)
  float rim=pow(1.-clamp(abs(dot(dir,n)),0.,1.),3.5);
  float dust=smoothstep(.62,.86,.6*g.r+.4*g.b);
  float edge=1.-smoothstep(.0,.033,min(.5-abs(U.x-.5),.5-abs(U.y-.5)));
  #ifdef FRONTAGE
    // A mirror camera for each bank of windows. Near the glass the
    // small undulations of old float glass bend the reflected edges.
    bool west = P.x<0.;
    bool street = west ? cameraPosition.x>-4. : cameraPosition.x<15.35;
    float r = west ? reflectionsOn.x : reflectionsOn.y;
    vec2 bend=texture2D(grain,vec2(P.z*.23,P.y*.29)).rb-.5;
    vec2 sampleAt=gl_FragCoord.xy/resolution;
    sampleAt.x=1.-sampleAt.x;
    sampleAt+=bend*vec2(.0037,.002)+vec2(g.b,fine)*.00056;
    vec3 reflected=vec3(.18,.17,.154);
    float lod=.07+.43*rim+.37*dust;
    if(pass==0 && r>.5) {
      reflected=west?textureLod(westImage,sampleAt,lod).rgb:textureLod(eastImage,sampleAt,lod).rgb;
    } else if(captured) {
      reflected=textureLod(streetscape,reflect(dir,n),2.1).rgb;
      if(pass!=0)reflected=reflected*.32+vec3(.082,.067,.047);
    }
    // After dark a room with its lamps on is far brighter than what its
    // panes hold of the street, and the reflection gives way to it: from
    // the pavement a lit window is the room, not the night sky. (Row of
    // the lamp table as in illumination.js: house, side, storey.)
    float litBehind=0.;
    if(street&&P.y>4.065){
      int paneRow=2*int(clamp(floor((17.-P.z)/10.),0.,3.))+int(P.x>10.)+8*int(clamp(1.+floor((P.y-4.065)/3.15),1.,3.));
      litBehind=night*smoothstep(0.,.02,texelFetch(lamps,ivec2(8,paneRow),0).y);
    }
    float alpha=street ? mix(.468,.13,litBehind)+mix(.343,.5,litBehind)*rim : .139+.27*rim;
    // A smear near the glazing putty, faint vertical streaks and specks
    // of road salt. Keep them tied to the pane as the observer moves.
    float drip=texture2D(grain,vec2(P.z*3.4,P.y*.116)).b;
    float patina=.068*dust+.044*edge+.045*smoothstep(.72,.86,drip);
    reflected=mix(reflected*vec3(.939,1.,.994),vec3(.725,.68,.54),patina);
    gl_FragColor=vec4(reflected,pass!=0?1.:alpha+patina*.57);
  #else
    // Curio and food cases pick up diffuse light and glints along the
    // bevel rather than reflecting a street behind their enclosing wall.
    vec3 reflected=reflect(dir,n);
    float glint=pow(max(0.,dot(reflected,normalize(vec3(.3,1.,.16)))),19.);
    float windowReflection=(1.-smoothstep(.19,.472,abs(reflected.y-.12)))*smoothstep(.54,.74,-reflected.x*sign(P.x));
    float frame=1.-smoothstep(.071,.102,abs(fract(2.8*reflected.z)-.5));
    glint+=windowReflection*(.214+.793*frame);
    // The edge of a pane catches the light around it. Keep clear
    // glass transparent in the shadow map, including the counter tops.
    glint*=mix(1.,min(1.,.19+windowGain),inside);
    glint+=(edge*.39+rim*.64)*min(1.,dot(irradiance+roomDirect,vec3(.32,.53,.15)));
    float flash=dot(localReflection,vec3(.3,.59,.11));
    gl_FragColor=vec4(mix(vec3(.357,.414,.448),vec3(1.,.913,.782),glint+rim*.589)+localReflection,
                      min(.9,.054+.44*rim+.177*edge+.26*glint+.41*flash));
  #endif
  return;
 #endif
 // Twelve-volt pendant lamps in the tenants’ copy of Tiny Town.
 if(P.y>=0. && P.y<.836 && abs(P.x-21.213)<.327 && abs(P.z-10.339)<.571){
    float level=clamp(floor((P.y-.0034)/.208),0.,3.);
    float track=level<.5?-.115:level<1.5?-.191:level<2.5?-.251:-.062;
    vec3 beam=vec3(21.213,.1475+level*.208,10.525+track)-P;
    float bulb=(.18+max(0.,dot(n,normalize(beam))))*(1.-smoothstep(-.016,.026,-beam.y));
    irradiance+=vec3(1.,.614,.282)*(.18+bulb*.034/(.004+dot(beam,beam)));
    if(level<.5&&P.y<.038&&abs(P.x-21.367)<.046 && abs(P.z-10.271)<.081){
      vec3 wheat=vec3(21.367,.0285,10.271)-P;
      irradiance+=vec3(1.,.572,.261)*(.32+.00077/(.00014+dot(wheat,wheat)));
    }
 }
 if(P.x>20.81 && P.x<21.61 && P.y<.973 && P.y>.0 && abs(P.z+2.11)<.77){
    vec3 ember=vec3(21.307,.09,-2.293)-P;
    irradiance+=vec3(.68,.344,.137)*(.154+.097/(.057+dot(ember,ember)));
 }
 // Two path lights beneath the bamboo in the yard at 50.
 if(P.x< -19.05&&P.x> -21.87&&P.z< -19.&&P.z> -22.88&&P.y>=0.&&P.y<1.48){
   for(int i=0;i<2;i++){
     vec3 bulb=(i==0?vec3(-20.62,.275,-19.54):vec3(-20.89,.275,-21.17))-P;
     float fall=1.-smoothstep(.17,1.16,length(bulb));
     irradiance+=vec3(.69,.48,.223)*fall*(.32+.68*max(.0,dot(n,normalize(bulb))));
   }
 }
 // Light spill from the tubed set. The partition blocks it in the bedroom.
 if(P.y>10.4 && P.x>15.48 && P.z>11.31 && P.z<15.92){
    vec3 toTV=vec3(17.176,11.356,11.337)-P;
    float glow=clamp(-toTV.z*.83,0.,1.)*max(0.,dot(n,toTV))/pow(1.+dot(toTV,toTV),1.67);
    irradiance+=vec3(.26,.63,1.27)*glow*(1.+.111*sin(time*11.)+.18*sin(time*.77))*(1.+night*(.9+.5*step(.6,fract(time*.43))));
 }
 ao*=soleLight(P,n);
 col=albedo*(irradiance*mix(mix(.32,.1,inside),1.,ao)+roomDirect*mix(.62,1.,ao))+spec*vec3(.27,.205,.14);
 #ifdef LAMPSHADE
  float cloth=1.-smoothstep(.11,.65,abs(U.y-.36));
  col+=transmission*(.29+.58*cloth)*(albedo+vec3(.16,.09,.035))*vec3(1.,.77,.41);
 #endif
 #if defined(METAL)||defined(GLASS)||defined(PORCELAIN)
  col+=.92*localReflection*(.47+.53*albedo);
 #elif defined(TIMBER)||defined(SLAB)
  float grazing=1.-clamp(abs(dot(n,dir)),0.,1.);
  col+=localReflection*(.086+.4*grazing*grazing)*(.53+.87*g.r);
 #endif
 col*=1.+((g.r-.5)*.21+(g.g-.5)*.071+detail*.12+fine*.085)*(stock==0.?.53:1.);
 #ifdef PORCELAIN
   vec3 ray=reflect(dir,n);
   float specular=.057+.52*pow(1.-abs(dot(n,dir)),4.);
   // White glaze has a broad, soft highlight and takes its colour
   // from the room. The street camera cannot see into a washroom.
   vec3 bounce=mix(vec3(.23,.17,.12),vec3(.59,.65,.68),smoothstep(-.6,.75,ray.y));
   col=mix(col,bounce*clamp(irradiance+roomDirect,.0,1.),specular*.52);
   col+=pow(max(0.,dot(ray,sun)),131.)*shade*vec3(.975,.734,.459)*(1.-inside);
   col+=.087*clamp(irradiance,.0,1.)*smoothstep(.92,.998,dot(ray,normalize(vec3(.528,.759,.026))));
 #endif
 ${roofing}
 #ifdef GROUND
  // Water accumulates in shallow depressions and along the gutter.
  // Ripple normals and aggregate scatter reflections over a broad lobe
  // at rough edges, leaving small scraps of coherent reflected image.
  vec2 basin=P.xz;
  vec3 film=texture2D(grain,basin*vec2(.82,.53)).rgb;
  vec3 puddle=texture2D(grain,basin*.121).rgb;
  float gutter=1.-smoothstep(.0,.446,min(abs(P.x-1.72),abs(P.x-9.58)));
  float rain=.46*g.r+.35*puddle.r+.19*film.r+.079*g.b+.076*detail+.066*gutter;
  ${roadPaint}
  float damp=smoothstep(.364,.674,rain);
  float wet=smoothstep(.565,.744,rain)*a.y;
  float clear=smoothstep(.63,.81,rain);
  vec2 wave=texture2D(grain,basin*vec2(1.81,.343)).rb-.5;
  // Broken, shifting rings from the tracks under the catch basin.
  float seconds=mod(time,60.);
  float train=smoothstep(45.,53.,seconds)*(1.-smoothstep(54.8,60.,seconds));
  vec2 toDrain=basin-vec2(7.4,-2.1);
  float radius=length(toDrain);
  float gust=sin(radius*52.-time*14.)*train/(1.+1.23*radius*radius);
  vec2 ripple=(film.rb-.5)+.53*wave+.27*(vec2(detail,fine))+
    .092*vec2(sin(P.x*86.+time*1.83),cos(P.z*44.-time*1.43))+1.54*gust*toDrain/(.026+radius);
  float silt=smoothstep(.49,.796,film.g+.324*detail+.28*fine);
  wet*=1.-.456*silt*(1.-.69*clear);
  float fresnel=pow(1.-max(0.,-dir.y),3.);
  vec3 normal=normalize(mix(n,vec3(.025*ripple.x,1.,.025*ripple.y),clear*.87));
  float gleam=pow(max(0.,dot(reflect(dir,normal),sun)),mix(15.,83.,clear));
  col*=1.-.258*damp-.138*wet;
  if(wet>.01 && pass==0 && reflectionsOn.z>.5 && reflectionsOn.z<1.5 && a.y>.8){
    float rough=1.-clear;
    vec2 jitter=ripple*vec2(.015,.031)*(.27+rough+.22 * fresnel);
    vec2 at=gl_FragCoord.xy/resolution;
    at.y=1.-at.y;
    float blur=.88+1.53*rough+.35*film.b;
    vec3 reflection=textureLod(wetImage,at+jitter,blur).rgb;
    float reflectivity=wet*ao*(.098+.476*fresnel)*smoothstep(.003,.071,cameraPosition.y-P.y);
    col=mix(col,reflection,reflectivity);
  }
  float oil=(1.-smoothstep(.0,.826,min(abs(P.x-2.13),abs(P.x-9.23))))*smoothstep(.391,.713,puddle.r+.184*film.b);
  col+=wet*oil*(.035+.069*fresnel)*(.32+.39*cos(vec3(0.,2.09,4.18)+24.*puddle.r+film.b*3.+dir.y*13.));
  col+=shade*(.096+wet*.74)*gleam*(.51+.86*g.g)*vec3(1.,.68,.38)*sunSpec;
  // After dark each lantern lays a long broken streak on the wet road.
  if(streetGlow>0.){
   vec3 bounce=reflect(dir,normal);
   float streak=0.;
   for(int i=0;i<8;i++){
    float lz=i==0?3.15:i==1?-5.81:i==2?-14.77:i==3?-18.27:i==4?6.:i==5?-3.31:i==6?-12.62:-20.49;
    vec3 v=vec3(i<4?1.11:10.26,4.19,lz)-P;
    float l2=dot(v,v);
    streak+=lanternPower(lz)*pow(max(0.,dot(bounce,v*inversesqrt(l2))),mix(60.,260.,clear))*(1.+30./(10.+l2));
   }
   col+=vec3(1.,.66,.34)*streak*streetGlow*(.02+.5*wet)*(.5+.8*g.g);
  }
 #endif
 #ifdef CHALK
    col*=.863+.238*detail+.174*fine;
 #endif
 #ifdef BOTTLEGLASS
   vec3 ray=reflect(dir,n);
   float rim=pow(1.-abs(dot(n,dir)),2.);
   float bottleBeam=smoothstep(.409,.753,ray.y);
   float bloom=pow(max(0.,dot(ray,normalize(vec3(.544,.582,-.288)))),28.);
   float film=texture2D(grain,P.xz*1.31+P.xy*.73).r;
   float cloud=smoothstep(.521,.715,film+.211*pore.g);
   vec3 shell=albedo*mix(.522,1.14,bottleBeam)+vec3(.256,.214,.18)*rim;
   shell+=vec3(.397,.382,.296)*bloom+.119*cloud*(.49+.48*cos(vec3(0.,2.,4.)+21.*film+7.*rim));
   gl_FragColor=vec4(shell,.29+.331*rim+.19*cloud);return;
 #endif
 #ifdef PRISM
   // Recessed violet vault glass. Look squarely through the centre,
   // see the reflection at an angle, catch white wear at the arris.
   float rim=pow(1.-abs(dot(dir,n)),3.6);
   float wear=smoothstep(.7,.94,pore.r+.251*detail+.28*abs(fine));
   vec3 image=captured ? textureLod(streetscape,reflect(dir,n),1.+1.348*wear).rgb : vec3(.28,.32,.59);
   vec3 front=mix(albedo*.82,image,.173+rim*.663)+wear*.211;
   gl_FragColor=vec4(front,.116+.488*rim+.159*wear+(1.-abs(n.y))*.29);
   return;
 #endif
 #ifdef GOSSAMER
  if(dist>3.5)discard;
  float glint=pow(max(.0,align),7.);
  col=mix(col*.79,vec3(1.47,1.08,.54),.88*glint+.07);
 #endif
 #ifdef BRYUM
   float bud=texture2D(grain,xy*318.).g;
   float transmission=smoothstep(.324,.996,U.y+.73*(bud-.5));
   col*=.64+.47*U.y+.677*bud;
   col+=vec3(.439,.413,.37)*(.43+.48*shade+.21*(1.-abs(dot(dir,n))))*transmission;
 #endif
 #ifdef DEW
   vec3 ray=reflect(dir,n);
   float rim=pow(1.-abs(dot(dir,n)),3.);
   float daylight=smoothstep(.29,.78,ray.y);
   float wet=pow(max(0.,dot(ray,normalize(vec3(.322,1.,.482)))),82.);
   if(captured)col=mix(col,textureLod(streetscape,ray,2.2).rgb,.064+.243*rim);
   col+=vec3(.144,.132,.117)*(daylight*.39+.63*rim+wet*1.8);
 #endif
 #ifdef FILM
   // Water standing under a fallen leaf has no sky over it. From above it
   // is the same stone, darker and wetter; seen low across, it mirrors the
   // leaf's lit underside.
   float fresnel=.04+.96*pow(1.-abs(dot(dir,n)),5.);
   float pits=texture2D(grain,P.xz*900.).r;
   col=col*(.46+.16*pits)*(1.-fresnel)+vec3(.46,.25,.07)*(1.-night)*fresnel;
 #endif
 #ifdef RAINPOOL
   float ringlets=sin(length(P.xz-vec2(.759,-.643))*174.-time*3.61);
   vec2 ripple=(texture2D(grain,P.xz*vec2(2.29,5.37)).rb-.5)*.087+ringlets*.003;
   vec3 ray=reflect(dir,normalize(vec3(ripple.x,1.,ripple.y)));
   vec3 sky=captured?textureLod(streetscape,ray,1.58).rgb:vec3(.364,.412,.522);
   float edge=length(U-.5)*2.;
   if(pass==0&&reflectionsOn.z==1.){
     vec2 st=gl_FragCoord.xy/resolution;
     vec3 image=textureLod(wetImage,vec2(st.x,1.-st.y)+ripple,1.04+.732*edge).rgb;
     sky=mix(sky,image,.81);
   }
   float fresnel=pow(1.-abs(dir.y),2.);
   float film=texture2D(grain,P.xz*2.).r;
   col=mix(col*.39+vec3(.052,.033,.016),sky,.33+.59*fresnel-.18*edge*edge);
   col+=.064*(.55+.5*cos(film*19.+vec3(0.,2.1,4.2)+8.*dir.y))*smoothstep(.413,.59,film);
 #endif
 #ifdef ALLOY
   vec3 ray=reflect(dir,n);
   float rim=pow(1.-abs(dot(dir,n)),3.);
   float band=1.-smoothstep(.048,.185,abs(ray.y-.177-.112*ray.x));
   float arc=1.-smoothstep(.073,.189,abs(ray.y+.283));
   float blank=smoothstep(-.29,.625,ray.y);
   vec3 sky=vec3(.193,.237,.294)*blank+vec3(.339,.32,.28)*band+vec3(.175,.158,.144)*arc;
   float grit=smoothstep(.59,.859,pore.r+.268*detail);
   vec3 reflected=vec3(.0);
   if(captured && depth<0.){
     reflected=textureLod(streetscape,ray,.831+grit*.754).rgb;
     reflected=reflected*(reflected+.255)*.494;
     // The chrome walls of the coin return see only a small slot of street.
     if(abs(P.z+9.17)<.047 && P.x<10.606 && P.x>10.438 && abs(P.y-.996)<.053){
        float opening=smoothstep(.76,.992,ray.x)*(1.-smoothstep(.024,.214,abs(ray.y)));
        float bulb=smoothstep(.625,1.,dot(ray,normalize(vec3(.16,.7,.78))));
        reflected=reflected*(.025+.94*opening)+vec3(.42,.243,.093)*bulb;
     }
   }
   col=albedo*(irradiance*.216+vec3(.086,.072,.061)+sky*.794+.173*rim+.27*spec+reflected)*(.975+.031*detail+.024*fine-.091*grit);
 #endif
 #ifdef SIDEWALL
   float rim=pow(1.-abs(dot(dir,n)),3.82);
   float bloom=pow(max(dot(reflect(dir,n),normalize(vec3(.533,1.,.31))),0.),11.);
   col=albedo*(vec3(.355,.335,.309)+.6*irradiance)*(.939+.119*detail+.093*fine);
   col+=vec3(.073,.076,.079)*(.66*rim+.71*bloom+spec*1.79);
 #endif
 #ifdef STRIPING
   vec2 grit=P.xz*1713.;
   grit+=.347*sin(grit.yx*1.047+grit.xy*.273)+.61*sin(grit.yx*.378);
   vec2 cell=floor(grit);
   vec2 seed=fract(sin(vec2(dot(cell,vec2(19.04,1.095)),dot(cell,vec2(5.92,23.3))))*186.191);
   vec2 pt=(fract(grit)-.191-.618*seed)*(.89+.881*seed.y);
   float grainSize=length(pt);
   float visible=1.-smoothstep(.41,1.12,length(fwidth(grit)));
   float bead=(1.-smoothstep(.189,.297,grainSize))*visible;
   float specular=(1.-smoothstep(.021,.129,length(pt+vec2(.074,-.111))))*visible*(.29+.84*seed.x);
   float hole=step(.826,seed.x);
   float side=smoothstep(.17,.978,n.y);
   col=vec3(.651,.635,.553)*irradiance*(.523+.488*side)*(.911+.253*detail+.16*fine);
   col=col*(1.-bead*(.173+hole*.448))+vec3(1.,.97,.859)*specular*(1.-hole)*1.091;
 #endif
 #ifdef VINYL
   float gloss=pow(1.-abs(dot(dir,n)),2.);
   col=albedo*mix(irradiance,vec3(.77,.756,.714),.57)*(.971+.071*fine);
   col+=vec3(.11,.104,.104)*gloss*(1.+.29*fine)+vec3(.26,.213,.171)*spec;
 #endif
 ${enamel}
 #ifdef TAPWATER
  // One transparent skin. Longitudinal streaks run towards the sink.
  if(!gl_FrontFacing)discard;
  float run=P.y*84.+time*17.;
  float waves=sin(run+3.*sin(run*.371+P.x*83.))+sin(P.z*147.+run*.73);
  vec3 ray=reflect(dir,normalize(n+vec3(.067,.114,.036)*waves));
  float rim=pow(1.-clamp(abs(dot(dir,n)),0.,1.),2.);
  float band=smoothstep(.75,.981,abs(ray.x*.79+ray.y*.61));
  vec3 light=clamp(irradiance+roomDirect,vec3(.07),vec3(1.));
  vec3 water=mix(vec3(.21,.36,.42),vec3(.89,.96,1.),.23+.64*band+.19*rim);
  gl_FragColor=vec4(water*light*min(1.6,exposure),.27+.46*rim+.14*band+.029*waves);
  return;
 #endif
 #ifdef GLASS
  float windowLight=smoothstep(.34,.66,g.r);
  col=mix(col,vec3(.49,.53,.59),.16+.22*windowLight);
  col+=pow(max(0.,dot(reflect(dir,n),sun)),4.)*warm*.24*shade*sunSpec;
  if(captured&&depth<0.)col=mix(col,textureLod(streetscape,reflect(dir,n),1.42).rgb,.29);
 #endif
 #ifdef METAL
  float fresnel=pow(1.-min(1.,abs(dot(n,dir))),3.);
  col+=(vec3(.21,.15,.13)*fresnel+smoothstep(.63,.82,g.r)*vec3(.07,.039,.018))*(1.-inside*.51);
  col+=pow(max(0.,dot(reflect(dir,n),sun)),29.)*warm*.62*shade*sunSpec;
  if(inside>.01){
   // Grazing highlights and broad window reflections on turned metal.
   vec3 R=reflect(dir,n);
   vec3 look=vec3(-R.x*sign(P.x),R.y,R.z);
   float front=smoothstep(.25,.81,look.x);
   float slash=(1.-smoothstep(.02,.23,abs(look.y+.091)))*.216;
   float strip=1.-smoothstep(.186,.294,abs(fract(look.z*2.418)-.5));
   vec3 panel=vec3(.61,.728,.867)*front*(1.-smoothstep(.236,.521,abs(look.y-.112)))*(.196+strip*.682+slash);
   float flank=pow(max(.0,dot(R,normalize(vec3(-.416,.733,.551)))),26.);
   // What the metal mirrors follows the room's light: the windows by the
   // hour, the practical lamps by their switch.
   float dayIn=windowGain/1.1,onLamps=smoothstep(0.,.004,roomFill),seenLight=max(dayIn,onLamps);
   panel*=dayIn;
   // A broad sky reflection along edges turned towards the glazing.
   panel+=dayIn*vec3(.26,.51,.92)*smoothstep(.3,.96,look.x)*(.25+1.27*fresnel);
   // A grazing edge picks up the sky across the full width of the
   // opening, including rays reflected back past the near jamb.
   panel+=dayIn*vec3(.19,.51,.95)*fresnel*smoothstep(.05,.78,-n.x*sign(P.x));
   vec3 polish=vec3(1.,.59,.24)*flank*onLamps*.21;
   vec3 lustre=normalize(albedo+.002);
   col=col*(1.-.38*inside)+inside*(.29+.71*lustre)*(panel+polish)*(.46+.94*fresnel+lamp*.256);
   // Close to a lathe-turned or plated piece the mat and the practical
   // light overhead appear as distinct bands at opposite elevations.
   float table=1.-smoothstep(-.15,.037,R.y);
   bool bench=P.y<1.75&&P.z< -14.&&P.x>15.34;
   bool cabinet=abs(P.z-8.3)<2.3&&P.x< -4.&&P.y>10.36&&P.y<11.9;
   bool shelter= cabinet || (P.y>7.22&&P.y<7.46&&P.x< -6.);
   vec3 timber=mix(vec3(.197,.114,.074),vec3(.26,.17,.116),smoothstep(.043,.71,R.x));
   vec3 floorTint=bench?vec3(.119,.126,.075):cabinet?vec3(.231,.098,.072):timber;
   vec3 room=mix(shelter?vec3(.208,.131,.096):vec3(.331,.273,.214),floorTint,table)*mix(.1,1.,seenLight);
   float fixture=smoothstep(.784,.962,dot(R,normalize(vec3(.26,1.,-.243))));
   float longLight=smoothstep(.29,.472,look.x)*(1.-smoothstep(.042,.185,abs(look.y-.128)));
   float ledge=1.-smoothstep(.001,.043,abs(look.y+.146));
   room+=(shelter?.27:1.)*vec3(.93,.97,1.)*(panel+vec3(1.47*longLight*onLamps+.58*ledge*seenLight));
   room+=vec3(1.,.83,.61)*(1.42*fixture*onLamps+1.33*polish);
   vec3 plated=col*.246+(.066+.942*albedo)*room*(.77+.381*fresnel);
   col=mix(col,plated,inside*(1.-smoothstep(.065,.399,dist)));
  }
  if(P.x>2.7 && P.x<9.61 && P.y<.191 && P.y>-.107){
    vec3 R=reflect(dir,n);
    // Slivers of sky along the rocker panels, and the wet road below.
    float slot=smoothstep(.41,.994,abs(R.x))*(1.-smoothstep(.031,.329,abs(R.y+.078)));
    vec3 bounce=vec3(.051,.068,.097)*(1.-smoothstep(.187,.934,R.y));
    col=col*(.74+.156*g.r+.095*detail)+albedo*(bounce+vec3(.474,.389,.25)*slot);
    col+=vec3(.069,.082,.094)*fresnel;
  }
  // Only the kerbside metal shares the street probe. Fade out
  // towards the upper floors, back from the shopfront and near grade.
  float streetProbe=(1.-smoothstep(1.9,4.1,P.y))*(1.-smoothstep(-.25,.08,depth))*smoothstep(.19,.35,P.y);
  if(captured&&streetProbe>0.){
   vec3 surroundings=textureLod(streetscape,reflect(dir,n),3.2).rgb;
   col=mix(col,col*(.91+.15*surroundings)+surroundings*surroundings*(.042+.137*fresnel),streetProbe);
  }
 #endif
 #ifndef GLOW
  col*=mix(1.,burrow?.56:.716,inside);
  if(P.y>10.38&&P.y<13.36&&P.z< -19.91&&P.x< -6.821&&P.x> -9.455){
    vec3 lampPos=vec3(-8.883,13.088,-21.766)-P;
    float strength=smoothstep(20.,20.51,-P.z)*smoothstep(6.88,7.178,-P.x)*(1.-smoothstep(9.276,9.45,-P.x));
    float light=(.092+.91*max(.0,dot(n,normalize(lampPos))))/(.721+.213*dot(lampPos,lampPos));
    col=mix(col,col*vec3(.347,.146,.118)+albedo*vec3(.953,.116,.027)*(.177+.763*light),strength);
  }
  #ifdef SILVERPRINT
   // The loose 35 mm positive on Ruth's floor picks up the projector.
   if(P.y>4.1 && P.y<4.137 && abs(P.x+6.501)<.044 && abs(P.z-16.249)<.112) {
     float transmission=1.01+.092*cos(113.*time)+.19*max(0.,n.x);
     col+=vec3(.976,.7,.432)*tex.rgb*tex.rgb*transmission;
   }
  #endif
  #ifdef METAL
   // Warm alloys in the pockets of reflected green from the street.
   if(dist<1.1 && albedo.r>albedo.g*1.13 && albedo.g>albedo.b*1.14){
     float lift=max(0.,col.g*1.116+albedo.r*.053-col.r);
     col.r+=lift*(1.-smoothstep(1.,1.1,dist));
   }
  #endif
  ${relayLight}
  ${cellarLight}
 #endif
 // Haze scatters forwards. It glows towards the sun and thins to a
 // cool veil the other way.
 float toward=pow(align,hazeSpread);
 float fog=1.-exp(-(hazeNear+hazeSun*toward)*max(0.,dist-5.));
 if(cameraPosition.y<-.09&&cameraPosition.y>-.39&&P.y<-.09&&P.y>-.39&&
    (cameraPosition.y<-.13||P.y<-.13)){
   col=mix(col,vec3(.035,.019,.011),1.-exp(-.54*dist));
 }else{
 col=mix(col,mix(vec3(.74,.66,.7),vec3(1.22,.86,.52)*mix(vec3(1.),sunHue,.6),toward)*fogHue,fog);
 col+=vec3(1.,.62,.24)*pow(align,19.)*.15*smoothstep(0.,14.,dist)*(sunGain/1.75);
 }

 #if defined(SIGN) || defined(LABEL)
  // Expose the sheet, including both layers of a typed and annotated
  // letter, for its paper white. Keep black strokes legible under a lamp.
  float pageWhite=max(irradiance.r,max(irradiance.g,irradiance.b))*exposure;
  col*=mix(1.,min(1.,.855/max(.001,pageWhite)),inside*night);
 #endif
 col*=exposure*eyeWhite;
 #ifdef GLOW
  // After dark the eye is open and a lit shade ran off the scale to a flat
  // white. Its strongest channel now rolls off instead, keeping the hue:
  // warm cream at the bulb, never clipped. Indoors the same holds at any
  // hour: a hall's globe at five in the afternoon was a white cut-out.
  // Out of doors by day nothing changes.
  {
   float top=max(col.r,max(col.g,col.b));
   float open=max(night,inside);
   if(open>0.&&top>.72){
    float eased=.72+.26*tanh((top-.72)/.26);
    vec3 soft=mix(col*(eased/top),vec3(eased)*vec3(1.,.94,.84),.3*smoothstep(1.,2.6,top));
    soft=mix(soft,vec3(eased)*vec3(1.,.965,.808),.46*smoothstep(1.,1.67,top)*opal);
    col=mix(col,soft,open);
   }
  }
 #endif
 #if !defined(CITY) && !defined(LEDGE) && !defined(GLOW)
  // A film curve on luminance, so hue survives: darks sink a little and
  // sunlit highlights roll off to warm white in place of clipping.
  {
    vec3 v=max(vec3(0.),col);
    float y=dot(v,vec3(.251,.666,.083)),k=knee;
    float y1=y<k?y:k+(1.-k)*tanh((y-k)/(1.-k));
    y1*=1.-toe*(1.-smoothstep(0.,.45,y));
    vec3 film=v*(y1/max(.0001,y));
    col=mix(film,vec3(y1),smoothstep(.7,1.,y1)*.5);
    // On a bright surface preserve colour separation and grain rather
    // than clipping the first channel and bleaching the other two.
    if(inside>0.){
      vec3 shoulder=max(vec3(0.),v-.50);
      vec3 roll=v-shoulder+.5*(1.-exp(-2.*shoulder));
      roll*=1.-toe*(1.-smoothstep(0.,.45,y));
      col=mix(col,roll,inside);
    }
  }
 #endif
 #ifdef POWDER
   float grains=texture2D(grain,xy*47.).g-.5;
   gl_FragColor=vec4(col*(1.+.18*grains),tex.a);
 #elif defined(INK)
   gl_FragColor=vec4(col,tex.a);
 #else
   gl_FragColor=vec4(col,1.);
 #endif
}`;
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
    defines: { [mode.toUpperCase()]: 1, INK: !!ink, TRAIN: service === 'train', TIMBER: !!timber, TURNED: timber === 'turned' },
    vertexShader: vert,
    fragmentShader: service ? passageFragment : frag,
    side: T.DoubleSide,
  });
}
export function finish() {
  common.grain.value = textures.grain;
  // Every lamp that can have one gets a shadow tile, as far as the tallest
  // texture the card allows has rows for them over the eight of the floors.
  common.lamps.value = lampTable((Math.floor(renderer.capabilities.maxTextureSize / lampTile) - 8) * lampColumns);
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
    if (experiment && service !== 'train') m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false;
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
      if (experiment && mode === 'frontage')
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
      shelve(textures[map], m, redraw.get(map), experiment && (map === 'hallPostSheet' || map === 'handy'));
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
}
// Compiling a hundred shader programs is the longest single wait of the
// build. Ask for all of them at once, so the driver can compile them side by
// side, and report how many are ready while the page stays alive. The
// programs are the ones the shadow pass, the camera pass and the mirrors
// share, because all of those draw into a target with the same encoding.
export async function warm(report, breathe) {
  bindDepthMap(renderer, shadow);
  const waiting = [...renderer.compile(scene, sunEye)];
  renderer.setRenderTarget(null);
  // Without the extension a program can only say it is ready by finishing,
  // which blocks. Then there is nothing to wait for and nothing to report.
  if (renderer.extensions.has('KHR_parallel_shader_compile')) {
    const programs = () => waiting.map((m) => renderer.properties.get(m).currentProgram);
    for (let tries = 0; tries < 6000; tries++) {
      const ready = programs().filter((p) => !p || p.isReady()).length;
      report(ready / waiting.length);
      if (ready === waiting.length) break;
      await breathe();
    }
  }
  sunlight();
}

function sunlight() {
  collectSunCasters();
  common.baking.value = true;
  common.lampShade.value = null;
  daylight.bake();
  selectSunTile(0);
  renderer.setRenderTarget(shadow);
  renderer.render(scene, sunEye);
  lampShadows();
  renderer.setRenderTarget(null);
  common.baking.value = false;
  common.shadowMapTex.value = shadow.depthTexture;
}
// The strongest ceiling lamps of every room cast shadows. Each has a tile
// of one depth atlas, the view straight down from the lamp through a 120
// degree lens, drawn once with only its own room's pieces in the scene.
// 160 texels a tile, sixteen tiles a row. Each row uses 800 KiB of
// 16-bit depth, plus 400 KiB of colour on the compatibility path.
const lampTile = 160,
  lampColumns = 16,
  lampLens = new T.PerspectiveCamera(120, 1, 0.28, 12),
  taskLens = new T.PerspectiveCamera(120, 1, 0.115, 12),
  // Four half-resolution views share a tile. The small overlap keeps the
  // comparison filter inside its face, even along the diagonals.
  sideLens = new T.PerspectiveCamera(94, 1, lampLens.near, lampLens.far),
  sideAxes = [[1, 0], [-1, 0], [0, 1], [0, -1]];
lampLens.up.set(0, 0, -1);
taskLens.up.copy(lampLens.up);
let lampTarget = null;
// Each batch belongs to one section, but several sections can share
// a room. Gather the original meshes in scene order for tie-breaking.
// These temporary lists neither reparent meshes nor allocate new scenes.
function lampRooms(children) {
  const lists = new Map(), members = new Map();
  const key = (x, z, layer) => x + ',' + z + ',' + layer;
  for (const s of sections) {
    const layer = s.level === 'home' ? 1 : s.level === 'shop' ? 0 : s.level;
    const id = key(s.x, s.z, layer);
    if (!lists.has(id)) lists.set(id, []);
    for (const m of s.meshes) members.set(m, lists.get(id));
  }
  for (const m of children) members.get(m)?.push(m);
  return (x, z, layer) => lists.get(key(x, z, layer)) ?? [];
}
function lampShadows() {
  const casters = shadowCasters();
  if (!casters.length) return;
  const children = scene.children,
    shown = children.map((o) => o.visible),
    auto = scene.matrixWorldAutoUpdate,
    clear = renderer.autoClear,
    sky = scene.background;
  // This synchronous bake only moves the cameras. Three updates those
  // separately, even with automatic scene matrix updates disabled.
  if (auto) scene.updateMatrixWorld();
  scene.matrixWorldAutoUpdate = false;
  try {
    drawLampTiles(casters, shown, lampRooms(children));
  } finally {
    scene.children = children;
    children.forEach((o, i) => (o.visible = shown[i]));
    scene.matrixWorldAutoUpdate = auto;
    renderer.autoClear = clear;
    scene.background = sky;
  }
}
function drawLampTiles(casters, shown, room) {
  // The lamps' tiles fill the first rows; the last sixteen rows hold what
  // stands over each floor, seen from below and from above (underMaps,
  // below). A card that cannot hold an atlas that tall gets the view from
  // above only, as before.
  // Strong pendants occupy the first tiles. Standing lamps, table lamps
  // and stair globes emit much more sideways, so extend their coverage
  // first. Keep the floor maps even on a device with a small texture limit.
  const downRows = Math.ceil(casters.length / lampColumns),
    maxRows = Math.floor(renderer.capabilities.maxTextureSize / lampTile),
    both = downRows + 16 <= maxRows,
    floorRows = both ? 16 : 8,
    // Two rows for the eight street lanterns, sharing the room sampler.
    streetRows = downRows + floorRows + 2 <= maxRows ? 2 : 0,
    first = casters.filter((lamp) => lamp.strong).length,
    count = Math.max(0, Math.min(casters.length - first, (maxRows - floorRows - streetRows - downRows) * lampColumns)),
    sideOffset = downRows * lampColumns - first,
    // Eight 320px work lights per strip. Use the regular projection
    // when the device has no spare space after the required maps.
    detailStart = downRows + Math.ceil(count / lampColumns),
    strips = Math.min(Math.ceil(casters.filter((lamp) => lamp.detail != null).length / 8),
      Math.max(0, Math.floor((maxRows - floorRows - streetRows - detailStart) / 2))),
    lampRows = detailStart + 2 * strips + streetRows,
    rows = lampRows + floorRows;
  const m = taskLens.projectionMatrix.elements;
  common.lampDetail.value.set(detailStart, strips * 8, .5 - .5 * m[10], .5 * m[14]);
  common.lampSides.value.set(first, first + count, sideOffset, sideLens.projectionMatrix.elements[0]);
  if (!lampTarget) {
    lampTarget = new T.WebGLRenderTarget(lampColumns * lampTile, rows * lampTile, { format: T.RedFormat });
    const depth = (lampTarget.depthTexture = new T.DepthTexture(lampColumns * lampTile, rows * lampTile, T.UnsignedShortType));
    depth.compareFunction = T.LessEqualCompare;
    depth.minFilter = depth.magFilter = T.LinearFilter;
  }
  lampLens.position.set(0, 0, 0);
  lampLens.lookAt(0, -1, 0);
  lampLens.updateMatrixWorld();
  common.lampView.value.multiplyMatrices(lampLens.projectionMatrix, lampLens.matrixWorldInverse);
  common.lampAtlas.value.set(lampColumns, rows, lampTile, both ? 1 : 0);
  const children = scene.children;
  for (const o of children) o.visible = false;
  scene.background = null;
  renderer.autoClear = false;
  bindDepthMap(renderer, lampTarget);
  renderer.clear();
  for (const lamp of casters) {
    const [x, y, z] = lamp.at,
      storey = lamp.row >> 3,
      side = x < 5.675 ? -4 : 15.35,
      centre = 2 - 10 * Math.round((2 - z) / 10);
    scene.children = room(side, centre, lamp.stairs ? 'stairs' : storey);
    for (const m of scene.children) m.visible = true;
    const fine = lamp.detail < strips * 8,
      lens = fine ? taskLens : lampLens,
      size = fine ? 2 * lampTile : lampTile,
      tile = fine ? (detailStart + 2 * Math.floor(lamp.detail / 8)) * lampColumns + 2 * (lamp.detail % 8) : lamp.tile;
    lens.position.set(x, y, z);
    lens.lookAt(x, y - 1, z);
    lampTarget.viewport.set((tile % lampColumns) * lampTile, Math.floor(tile / lampColumns) * lampTile, size, size);
    renderer.setRenderTarget(lampTarget);
    renderer.render(scene, lens);
    if (lamp.tile >= first && lamp.tile < first + count) {
      const tile = lamp.tile + sideOffset,
        size = lampTile / 2,
        left = (tile % lampColumns) * lampTile,
        bottom = Math.floor(tile / lampColumns) * lampTile;
      sideLens.position.set(x, y, z);
      for (const [face, [dx, dz]] of sideAxes.entries()) {
        sideLens.lookAt(x + dx, y, z + dz);
        lampTarget.viewport.set(left + (face % 2) * size, bottom + (face >> 1) * size, size, size);
        renderer.setRenderTarget(lampTarget);
        renderer.render(scene, sideLens);
      }
    }
    for (const m of scene.children) m.visible = false;
  }
  if (streetRows) {
    scene.children = children;
    // Layer one is the exterior shell and street furniture. Keep moving
    // parts out of this one-time bake. Clip below the decorative collar
    // to keep it from projecting a hard black disc directly under the post.
    const lens = new T.PerspectiveCamera(125, 1, 1.08, 8),
      tile = 2 * lampTile,
      base = (lampRows - streetRows) * lampTile,
      m = lens.projectionMatrix.elements;
    lens.layers.set(1);
    lens.up.set(0, 0, -1);
    common.streetProjection.value.set(base, m[0], .5 - .5 * m[10], .5 * m[14]);
    scene.children.forEach((o, i) => (o.visible = shown[i] && !o.userData.heart));
    for (const [i, z] of [3.15, -5.81, -14.77, -18.27, 6, -3.31, -12.62, -20.49].entries()) {
      const x = i < 4 ? 1.11 : 10.26;
      lens.position.set(x, 4.166, z);
      lens.lookAt(x, 0, z);
      lampTarget.viewport.set(i * tile, base, tile, tile);
      renderer.setRenderTarget(lampTarget);
      renderer.render(scene, lens);
    }
    for (const o of scene.children) o.visible = false;
  }
  underMaps(lampRows * lampTile, room, both);
  lampTarget.viewport.set(0, 0, lampColumns * lampTile, rows * lampTile);
  common.lampShade.value = lampTarget.depthTexture;
}
// What stands over each point of a room. Every storey of every house is
// drawn once from above, from under its lamps (1.8 m over the floor) down
// to the boards, into a tile of the lamps' atlas: eight houses across, four
// storeys up, each tile two lamp tiles square (3.5 cm to a texel). The
// room light asks it whether a point has something over it (illumination.js,
// underThings): the floor under a bed, the legs under a table, the counter
// under a wall cupboard, and the last hand's width of floor round anything
// that stands or lies on it. Without it a room's returned light and the
// sky's fell on every floor alike and the furniture stood on the boards
// as if pasted there. A thing taller than the eye of the map is cut by it
// and casts nothing (its foot is in the floor maps already).
// The view from above knows only the top of a thing: the boards under an
// armchair and under a shelf at the ceiling looked alike to it, so the
// floor under a sofa stayed nearly as light as the open floor. Each storey
// is therefore drawn a second time from 3 cm over its boards looking up,
// into four more rows of tiles under the first four: the lowest thing over
// each point of the floor, and inside a thing that stands on the floor the
// inner side of its own top (every face is drawn from both sides). Only
// the floor itself asks this second map (illumination.js, underFloor).
const underTop = 1.8,
  underLens = new T.OrthographicCamera(-5.65, 5.65, 5.05, -5.05, 0.01, underTop + 0.2),
  overLens = new T.OrthographicCamera(-5.65, 5.65, 5.05, -5.05, 0.001, underTop);
underLens.up.set(0, 0, -1);
overLens.up.set(0, 0, -1);
function underMaps(base, room, both) {
  const tile = 2 * lampTile,
    down = base + (both ? 4 * tile : 0);
  for (let row = 0; row < 32; row++) {
    const b = row % 8,
      storey = row >> 3,
      east = b & 1,
      centre = 12 - 10 * (b >> 1),
      side = east ? 15.35 : -4,
      x = east ? 20.9 : -9.55,
      y = floors[storey] + underTop;
    scene.children = room(side, centre, storey);
    for (const m of scene.children) m.visible = true;
    underLens.position.set(x, y, centre);
    underLens.lookAt(x, y - 1, centre);
    underLens.updateMatrixWorld();
    lampTarget.viewport.set(b * tile, down + storey * tile, tile, tile);
    renderer.setRenderTarget(lampTarget);
    renderer.render(scene, underLens);
    if (both) {
      overLens.position.set(x, floors[storey] + 0.03, centre);
      overLens.lookAt(x, floors[storey] + 1.03, centre);
      overLens.updateMatrixWorld();
      lampTarget.viewport.set(b * tile, base + storey * tile, tile, tile);
      renderer.setRenderTarget(lampTarget);
      renderer.render(scene, overLens);
    }
    for (const m of scene.children) m.visible = false;
  }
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
// During native play, keep only the camera needed to recover each GL
// tile. The first cutaway or a lost device can rebuild it on demand.
const pendingGL = [null, null];
let nativePrefix = false;
function bakeNativeLists(tile, from, to) {
  for (let i = from; i < to; i++) {
    nativeView.bake(sunLists[i], sunEye, tile, i === 0, i === sunLists.length - 1,
      common.time.value, sectionCasters);
  }
}
function bakeGLLists(camera, tile, from, to) {
  const clear = renderer.autoClear, hidden = [];
  common.shadowMapTex.value = null;
  common.baking.value = true;
  renderer.autoClear = false;
  selectSunTile(tile);
  renderer.setRenderTarget(shadow);
  try {
    if (!from) renderer.clear();
    for (let i = from; i < to; i++) {
      const list = sunLists[i];
      // Undo section culling only. A parked, absent flock cannot cast.
      for (const m of list.children) if (!m.visible && sectionCasters.has(m)) {
        hidden.push(m);
        m.visible = true;
      }
      renderer.render(list, camera);
    }
  } finally {
    for (const m of hidden) m.visible = false;
    renderer.setRenderTarget(null);
    renderer.autoClear = clear;
    common.baking.value = false;
    common.shadowMapTex.value = shadow.depthTexture;
  }
}
function flushPendingSun() {
  for (let i = 0; i < 2; i++) if (pendingGL[i]) {
    bakeGLLists(pendingGL[i], i, 0, sunLists.length);
    pendingGL[i] = null;
  }
}
function drawSunList(finish) {
  const start = performance.now(), tile = 1 - sunTile;
  const to = finish ? sunLists.length : cursor + 1;
  if (nativeView) {
    try {
      bakeNativeLists(tile, cursor, to);
      nativePrefix = to < sunLists.length;
      if (!nativePrefix) pendingGL[tile] = sunEye.clone();
    } catch (e) {
      resumeGL(e);
    }
  }
  if (!nativeView) {
    pendingGL[tile] = null;
    bakeGLLists(sunEye, tile, nativePrefix ? 0 : cursor, to);
    nativePrefix = false;
  }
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
  nativePrefix = false;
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
let cube = null, cubeDirty = false, nativeCubeDirty = true;
export function reflections() {
  if (!cube) {
    const env = new T.WebGLCubeRenderTarget(384, {
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    });
    const camera = new T.CubeCamera(0.125, 395, env);
    camera.position.set(5.6, 1.81, -0.2);
    cube = { env, camera };
  }
  common.streetscape.value = null;
  common.captured.value = false;
  cube.camera.update(renderer, scene);
  common.streetscape.value = cube.env.texture;
  common.captured.value = true;
}
export function bakeStreetscape() {
  if (!cube) return;
  // Each renderer refreshes on its next frame, including after a cutaway.
  // The visible hour class changes on the same tick for every cube face.
  nativeCubeDirty = cubeDirty = true;
  if (!nativeView) refreshStreetscape();
}
function refreshStreetscape() {
  flushPendingSun();
  for (const s of sections) for (const m of s.meshes) m.visible = true;
  reflections();
  bakes.streetscape++;
  cubeDirty = false;
}
// A background tab, a driver reset or a card out of memory can take the
// graphics context away. Repainting in place was tried when the context came
// back, and left the sky and nothing else: so the page starts again instead,
// and the world is built as on a first visit. A second loss within two
// minutes stops there and says so, so that a card that cannot hold the
// street does not reload for ever.
function lostNotice(words) {
  let note = document.getElementById('lost-graphics');
  if (!note) {
    note = document.createElement('div');
    note.id = 'lost-graphics';
    note.style.cssText =
      'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:2em;' +
      'text-align:center;background:#11161b;color:#e8e2d4;font:18px/1.6 Georgia,serif';
    document.body.appendChild(note);
  }
  note.textContent = words;
}
renderer.domElement.addEventListener('webglcontextlost', () =>
  lostNotice('The browser has taken the picture away. The street starts again as soon as it gives it back; if nothing happens, reload the page.'),
);
renderer.domElement.addEventListener('webglcontextrestored', () => {
  let last = 0;
  try {
    last = +sessionStorage.getItem('lost-graphics') || 0;
    sessionStorage.setItem('lost-graphics', String(Date.now()));
  } catch {
    // No storage (a private window): nothing to remember the last time by.
  }
  if (Date.now() - last > 120000) location.reload();
  else lostNotice('The browser took the picture away twice in two minutes. Reload the page to go on; closing other tabs may help.');
});
// A reduced-resolution planar pass is shared by all wet patches. The projection
// stays registered while the observer walks, turns and changes height.
const photograph = cameraPass(renderer, eye, sun, shadow, common.sunMatrix.value, common.sunBlend);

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
export function draw(t, throughLens = false) {
  eye.updateMatrixWorld();
  frustum.setFromProjectionMatrix(viewProj.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse));
  const gazingBall = updateGazingBall(eye, frustum);
  const native = nativeView?.available(throughLens || gazingBall);
  if (!native) {
    flushPendingSun();
    if (cubeDirty) refreshStreetscape();
  }
  const beforeRead=seed;
  readNearby(eye.position, lens.reading);
  seed=beforeRead;
  air(lens.height);
  common.time.value = t;
  const within = adapt(eye.position);
  // Indoors above ground (below it the eye is already as open as it goes).
  metered.gain = darkEye(lens.height, metered, hourUniforms.night.value, within > 1.6 ? 0 : Math.min(1, Math.max(0, (within - 1) * 4)));
  common.exposure.value = within * hourExposure.value * metered.gain;
  const jump = nativeView && settlingEye();
  adaptColour(eye.position, hourUniforms.windowGain.value, common.eyeWhite.value);
  windClocks(t);
  updateDoorLight();
  renderer.getDrawingBufferSize(common.resolution.value);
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
      s.shown = visible;
      for (const m of s.meshes) {
        m.visible = visible;
        if (moving && visible) m.position.z = nose;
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
    s.shown = visible;
    for (const m of s.meshes) m.visible = visible;
  }
  motes(camera, floors.findLast((y) => y <= camera.y) ?? 0, address(camera.x, camera.z).center, t);
  if (native) {
    try {
      paintFootfalls(renderer, shadow, sun, hourUniforms.sunGain.value, nativeView.actors);
      nativeView.begin(common.resolution.value.x, common.resolution.value.y, jump);
      if (nativeCubeDirty) {
        nativeView.capture(common, within * hourExposure.value, sections);
        nativeCubeDirty = false;
        bakes.streetscape++;
      }
      reflectedDetail(eye, common.resolution.value.y, rules.empty, nativeView.indirectSort);
      mirrors.refresh(frustum, !!lost, nativeView.collect);
      eyeDetail(rules.empty);
      nativeView.collect('eye', eye, null, 0);
      nativeView.finish(common, within * hourExposure.value,
        {height:lens.height, night:hourUniforms.night.value, within, jump}, pixelArt.enabled);
      return;
    } catch (e) {
      resumeGL(e);
    } finally {
      allDetail();
    }
    flushPendingSun();
    if (cubeDirty) {
      refreshStreetscape();
      allDetail();
    }
  }
  paintFootfalls(renderer, shadow, sun, hourUniforms.sunGain.value);
  try {
    reflectedDetail(eye, common.resolution.value.y, rules.empty);
    mirrors.refresh(frustum, !!lost);
    eyeDetail(rules.empty);
    photograph(scene, common.resolution.value);
  } finally {
    allDetail();
  }
}
