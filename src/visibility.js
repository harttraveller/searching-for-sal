// The same instance buffer feeds the main camera and all three reflected
// views. Group pieces by their apparent size, so a coarser pass can draw
// a shorter prefix without a second upload. Repartition only on movement.
import * as T from 'three';

const groups = [],
  coarse = new Map();
// The street trees' crowns (street-trees.js) choose their detail with a
// little hysteresis, which is a memory: left to choose anew for each
// mirror's camera as well as the eye's, a crown near a threshold changed
// its leaves from one frame to the next while the eye stood still. They
// choose once a frame here, from the eye, and every view draws that.
export const crowns = [];
const matrix = new T.Matrix4(),
  size = new T.Vector3(),
  center = new T.Vector3();
const anchor = new T.Vector3(Infinity, 0, 0);
const { min, max, hypot } = Math;
let lastPixels = 0;
// The leaves of vines.js are strips of thirteen rows of three points. Seen
// from a few metres off, these rows are enough to keep each outline (the
// fig's two lobes included) at a third to a half of the triangles.
const leafRows = { cordate: [0, 2, 4, 7, 10, 12], lanceolate: [0, 3, 6, 9, 12], figLeaf: [0, 2, 3, 5, 7, 10, 12] };
function fewerRows(source, rows) {
  const from = source.attributes.position,
    uvs = source.attributes.uv;
  if (!from || !uvs || from.count !== 39) return null;
  const position = [],
    uv = [],
    index = [];
  for (const [n, j] of rows.entries())
    for (let i = 0; i < 3; i++) {
      const k = j * 3 + i;
      position.push(from.getX(k), from.getY(k), from.getZ(k));
      uv.push(uvs.getX(k), uvs.getY(k));
      const v = n * 3 + i;
      if (n && i) index.push(v - 4, v - 1, v, v - 4, v, v - 3);
    }
  const g = new T.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}
// A leaf seen from so far that its outline is a few pixels: two
// triangles, base, the widest row's two edges and the tip, the width
// opened until the diamond covers what the leaf covers, so the ivy keeps
// its colour and its mass.
function diamond(source) {
  const from = source.attributes.position,
    uvs = source.attributes.uv;
  if (!from || !uvs || from.count !== 39) return null;
  let wide = 1,
    area = 0;
  for (let j = 0; j < 13; j++) {
    const w = from.getX(j * 3 + 2) - from.getX(j * 3);
    if (w > from.getX(wide * 3 + 2) - from.getX(wide * 3)) wide = j;
    if (j) area += ((w + from.getX(j * 3 - 1) - from.getX(j * 3 - 3)) / 2) * (from.getZ(j * 3 + 1) - from.getZ(j * 3 - 2));
  }
  const length = from.getZ(37) - from.getZ(1),
    span = from.getX(wide * 3 + 2) - from.getX(wide * 3),
    open = Math.min(1.6, Math.max(1, (2 * area) / (length * span)));
  const position = [],
    uv = [];
  for (const k of [1, wide * 3, 37, wide * 3 + 2]) {
    const x = from.getX(k),
      mid = from.getX(wide * 3 + 1);
    position.push(k === 1 || k === 37 ? x : mid + (x - mid) * open, from.getY(k), from.getZ(k));
    uv.push(uvs.getX(k), uvs.getY(k));
  }
  const g = new T.BufferGeometry();
  // The same turn as the strip's own faces (its first: k-4, k-1, k).
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}
// Shapes added for the cost of a frame that the review tools can switch
// off to compare (slim.on): the coarse tyre and fallen leaves, which the
// builders hang on their shape, and the vine leaves' far diamond.
export const slim = { on: true };
// How near a piece keeps a batch at full detail, per metre of the piece and
// pixel of the view (0.081: about 20 px wide). The far tyre loses only the
// tread's grooves, 8 mm deep, the picture still drawing them: under a pixel
// from 4.6 m at 800 by 450, so it may be used from there; the rim, two
// millimetres off round, as well.
const fineFrom = { tyre: 0.024, rimBead: 0.024 };
const added = new Set(),
  farther = new Map();
function farShape(kind, source) {
  if (!leafRows[kind]) return null;
  if (!farther.has(kind)) farther.set(kind, diamond(source));
  return farther.get(kind);
}
function alternate(kind, source) {
  if (coarse.has(kind)) return coarse.get(kind);
  let g;
  if (source?.userData?.coarse) {
    g = source.userData.coarse;
    added.add(kind);
  }
  else if (kind === 'ball') g = new T.SphereGeometry(0.5, 6, 4);
  else if (kind === 'hub' || kind === 'pole') g = new T.CylinderGeometry(0.5, 0.5, 1, 8);
  else if (kind === 'seed') g = new T.IcosahedronGeometry(0.5, 0);
  else if (kind === 'twig') g = new T.CylinderGeometry(0.32, 0.5, 1, 4);
  else if (kind.startsWith('ring0.')) g = new T.TorusGeometry(1, +kind.slice(4), 4, 12);
  else if (leafRows[kind]) g = fewerRows(source, leafRows[kind]);
  if (g) coarse.set(kind, g);
  return g;
}
export function distanceGroups(mesh, kind, mode, animated, room) {
  if (['crown', 'tenement', 'curtainwall', 'slab', 'ground'].includes(mode)) return;
  // The outdoor mode of the city round the block (city/, neighbors.js,
  // skyline.js, horizon.js) was left out of the size rule: its pieces
  // were all drawn from everywhere, sills and railings a pixel wide at
  // 60 m among them. It takes the rule now, as every other batch does.
  const optional = mode === 'ledge';
  // Moving parts use stable indices. Their root can move a long way
  // from its initial position, so keep the whole rig together.
  const count = mesh.count,
    source = mesh.geometry;
  const limits = animated ? null : new Float32Array(count * 4);
  const simple = alternate(kind, source);
  // The largest piece of a moving batch: the batch goes as a whole once
  // even that is too small to see from where the eye is.
  let reach = 0,
    west = Infinity,
    east = -Infinity;
  if (!source.boundingBox) source.computeBoundingBox();
  source.boundingBox.getSize(size);
  for (let j = 0; j < count; j++) {
    mesh.getMatrixAt(j, matrix);
    const m = matrix.elements,
      k = j * 4;
    const x = size.x * hypot(m[0], m[1], m[2]),
      y = size.y * hypot(m[4], m[5], m[6]),
      z = size.z * hypot(m[8], m[9], m[10]);
    const w = max(x, y, z),
      b = x + y + z - w - min(x, y, z);
    // Keep long fine rails, wires and inscriptions visible.
    const extent = w * (mode === 'glow' ? 2.5 : 0.691) + 0.309 * b;
    reach = max(reach, extent);
    if (!limits) continue;
    source.boundingBox.getCenter(center).applyMatrix4(matrix);
    limits[k] = center.x;
    limits[k + 1] = center.y;
    limits[k + 2] = center.z;
    limits[k + 3] = extent;
    // How far west and east the batch reaches, whichever way a piece is
    // turned: see streetSeen().
    const half = hypot(x, y, z) / 2;
    west = min(west, center.x - half);
    east = max(east, center.x + half);
  }
  const far = limits ? farShape(kind, source) : null;
  groups.push({ mesh, limits, count, source, simple, far, mine: added.has(kind), fine: fineFrom[kind] ?? 0.081, optional, coarseEnough: false, farEnough: false, room, near: count, mirror: count, reach, west, east, out: false });
}
// From inside a house whose own front is out of view, nothing east of the
// west row's front wall (or west of the east row's) can be seen: no line of
// sight leaves a house but through its own front or its own rear wall.
// `side` is -1 for an eye so placed in the west row, 1 in the east row and
// 0 for an eye that may see the street. A batch that lies wholly on the
// far side of that wall then draws nothing, in the eye's view and in every
// mirror's. Batches of a room or a yard have their own rules in render.js.
const westFront = -4.1,
  eastFront = 15.45;
export function streetSeen(side) {
  for (const g of groups) {
    if (g.room) continue;
    if (g.limits) g.out = side < 0 ? g.west > westFront : side > 0 ? g.east < eastFront : false;
    else {
      const s = g.mesh.boundingSphere;
      g.out = !!s && !!g.mesh.userData.heart && (side < 0 ? s.center.x - s.radius > westFront : side > 0 ? s.center.x + s.radius < eastFront : false);
    }
  }
}
function swap(a, i, j, n) {
  const l = i * n,
    r = j * n;
  for (let k = 0; k < n; k++) {
    const tmp = a[l + k];
    a[l + k] = a[r + k];
    a[r + k] = tmp;
  }
}
function sort(g, p, pixels) {
  const { mesh, limits, count } = g;
  if (!limits) return;
  const a = mesh.instanceMatrix,
    b = mesh.instanceColor;
  let changed = false,
    front = 0,
    end = count,
    coarseEnough = true,
    coarseNear = true,
    farEnough = true;
  const sill = g.room?.sill,
    facade = g.room?.x,
    side = facade < 0 ? -1 : 1,
    street = side * (facade - p.x),
    cull = sill != null && street > 0.8;
  const tags = mesh.userData.tags;
  function flip(i, j) {
    if (i === j) return;
    swap(a.array, i, j, 16);
    swap(b.array, i, j, 3);
    swap(limits, i, j, 4);
    // A lamp's glass or a switch's rocker keeps a handle on its instance.
    if (tags) {
      const t = tags[i];
      tags[i] = tags[j];
      tags[j] = t;
      if (tags[i]) tags[i].i = i;
      if (tags[j]) tags[j].i = j;
    }
    changed = true;
  }
  // Dutch flag partition. Only instances that cross a distance boundary
  // move, and the colour always travels with the transform.
  let i = 0;
  while (i < end) {
    const k = i * 4,
      x = limits[k] - p.x,
      y = limits[k + 1] - p.y,
      z = limits[k + 2] - p.z,
      r = limits[k + 3];
    const d = x * x + y * y + z * z;
    // A small room can have thousands of objects below its sill. From
    // the street reject those behind brick, retaining a guard band for
    // movement between updates and the full bay of the closest window.
    if (cull && x * side > street + 0.34) {
      const f = street / (x * side),
        y0 = p.y + f * y;
      const margin = 0.417 + 1.26 * r;
      if (y0 + margin < sill + 0.43 || y0 - margin > sill + 2.56) {
        flip(i, --end);
        continue;
      }
    }
    if (d > (0.61 + pixels * r) ** 2) {
      flip(i, --end);
      continue;
    }
    // Keep fine profiles on an entire batch whenever any visible piece
    // is close enough to show the difference (around 20 px wide).
    if (d < (0.58 + r * pixels * 0.081) ** 2) coarseEnough = false;
    if (d < (0.58 + r * pixels * g.fine) ** 2) coarseNear = false;
    // and the far shape on a whole batch only when every visible piece is
    // three times as far again (a leaf of 20 cm: 15 m at 800 by 450).
    if (d < (0.58 + r * pixels * 0.243) ** 2) farEnough = false;
    if (d < (0.23 + 41 * r) ** 2) flip(i++, front++);
    else i++;
  }
  if (changed) a.needsUpdate = b.needsUpdate = true;
  g.coarseEnough = coarseEnough;
  g.coarseNear = coarseNear;
  g.farEnough = farEnough;
  g.near = end;
  g.mirror = front;
}
// Moving parts keep their places in the buffer, so a moving batch is drawn
// whole or not at all. Its sphere (render.js, stray) holds every part
// wherever it has gone, and a part that swells counts at its largest. This
// is asked every frame: the batch may be coming toward a still eye.
function whole(g, p, pixels) {
  const u = g.mesh.userData,
    s = g.mesh.boundingSphere;
  if (!s || !u.heart) return;
  const d = hypot(s.center.x - p.x, s.center.y - p.y, s.center.z - p.z) - s.radius;
  g.near = g.mirror = d > 0.61 + pixels * g.reach * u.swell ? 0 : g.count;
}
// A batch of a room that has nothing to draw in a view (every piece too
// small from there, or below its sill, or the room itself out of sight)
// leaves that view altogether: left in, it still costs the frame its
// program, its textures and its uniforms for a draw of no instances. The
// room says each frame whether it is shown at all (render.js, draw).
export function reflectedDetail(camera, height, lean = true) {
  const pixels = Math.max(246, (height / (2 * Math.tan((camera.fov * Math.PI) / 360))) * 0.58);
  const update = anchor.distanceToSquared(camera.position) > 0.106 || lastPixels !== pixels;
  if (update) {
    anchor.copy(camera.position);
    lastPixels = pixels;
    for (const item of groups) sort(item, anchor, pixels);
  }
  for (const g of groups) if (!g.limits) whole(g, camera.position, pixels);
  for (const lod of crowns) lod.update(camera);
  for (const g of groups) {
    if (g.optional && !slim.on) {
      g.mesh.count = g.count;
      g.mesh.geometry = g.source;
      continue;
    }
    g.mesh.count = g.out ? 0 : g.mirror;
    const simple = slim.on || !g.mine ? g.simple : null;
    if (slim.on && g.far && g.farEnough) g.mesh.geometry = g.far;
    else if (simple) g.mesh.geometry = simple;
    else g.mesh.geometry = g.source;
    if (g.room) g.mesh.visible = g.room.shown && (!lean || g.mesh.count > 0);
  }
}
export function eyeDetail(lean = true) {
  for (const g of groups) {
    if (g.optional && !slim.on) {
      g.mesh.count = g.count;
      g.mesh.geometry = g.source;
      continue;
    }
    g.mesh.count = g.out ? 0 : g.near;
    const simple = slim.on || !g.mine ? g.simple : null;
    g.mesh.geometry = slim.on && g.far && g.farEnough ? g.far : simple && (slim.on ? g.coarseNear : g.coarseEnough) ? simple : g.source;
    if (g.room) g.mesh.visible = g.room.shown && (!lean || g.mesh.count > 0);
  }
}
export function allDetail() {
  for (const g of groups) {
    g.mesh.count = g.count;
    g.mesh.geometry = g.source;
    if (g.room) g.mesh.visible = g.room.shown;
  }
}
