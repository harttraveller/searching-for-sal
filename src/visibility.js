// The same instance buffer feeds the main camera and all three reflected
// views. Group pieces by their apparent size, so a coarser pass can draw
// a shorter prefix without a second upload. Repartition only on movement.
import * as T from 'three';
import { registerPanel, registerPrint } from './print-visibility.js';
import { adaptiveScenery } from './geometry-detail.js';

const clipped = [],
  covered = [],
  groups = [],
  streetGroups = [],
  movingGroups = [],
  roomList = [],
  touched = [],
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
  const sillBounds = limits && room?.sill != null ? new Float32Array(count * 2) : null;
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
    if (room && kind === 'box' && mode === 'lit') registerPanel(mesh, room, j, matrix);
    source.boundingBox.getCenter(center).applyMatrix4(matrix);
    limits[k] = center.x;
    limits[k + 1] = center.y;
    limits[k + 2] = center.z;
    limits[k + 3] = extent;
    if (sillBounds) {
      // Half-extents normal to the facade and along its vertical axis.
      sillBounds[2 * j] = 0.5 * (size.x * Math.abs(m[0]) + size.y * Math.abs(m[4]) + size.z * Math.abs(m[8]));
      sillBounds[2 * j + 1] = 0.5 * (size.x * Math.abs(m[1]) + size.y * Math.abs(m[5]) + size.z * Math.abs(m[9]));
    }
    // How far west and east the batch reaches, whichever way a piece is
    // turned: see streetSeen().
    const half = hypot(x, y, z) / 2;
    west = min(west, center.x - half);
    east = max(east, center.x + half);
  }
  if (room && limits && count === 1 && kind === 'plane' &&
      (mode === 'sign' || mode === 'label' || mode === 'lit')) {
    registerPrint(mesh, room, matrix, mode);
  }
  const far = limits ? farShape(kind, source) : null;
  const group = {
    mesh,
    limits,
    sillBounds,
    count,
    source,
    simple,
    far,
    mine: added.has(kind),
    fine: fineFrom[kind] ?? 0.081,
    optional,
    coarseEnough: false,
    farEnough: false,
    room,
    near: count,
    mirror: count,
    reach,
    west,
    east,
    out: false,
    sortEpoch: 0,
    touched: false,
  };
  groups.push(group);
  if (!limits) movingGroups.push(group);
  if (room) {
    if (!room._groups) {
      room._groups = [];
      roomList.push(room);
    }
    room._groups.push(group);
  } else {
    streetGroups.push(group);
  }
  // Only the fixed world-space batches use these centres. Exclude shader
  // displacement, apart from the vine blades with a known sway envelope.
  if (limits && count && !['linen', 'leaf', 'scatter', 'forager', 'pile', 'farland'].includes(mode)) {
    const box = source.boundingBox;
    box.getCenter(center);
    let scale = 1;
    for (const shape of [simple, far]) {
      if (!shape) continue;
      if (!shape.boundingBox) shape.computeBoundingBox();
      for (const axis of ['x', 'y', 'z']) {
        const lo = shape.boundingBox.min[axis], hi = shape.boundingBox.max[axis];
        if (lo >= box.min[axis] && hi <= box.max[axis]) continue;
        if (!size[axis]) return;
        scale = max(scale, 2 * max(center[axis] - lo, hi - center[axis]) / size[axis]);
      }
    }
    if (mode === 'sprig' && (!leafRows[kind] || size.z < 1)) return;
    // Each vine blade spans local Z from 0 to 1 and has UV.y in [0,1].
    // Its sway is bounded by .048 * length(m[2]), at most .070 * extent.
    group.scale = 1.51 * scale + (mode === 'sprig' ? 0.071 : 0);
    if (count > 1) clipped.push(group);
    if (count > 1 || room?.level !== 'post') covered.push(group);
  }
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
let lastSide = null,
  lastStreetLen = 0;
export function streetSeen(side) {
  if (side === lastSide && streetGroups.length === lastStreetLen) return;
  lastSide = side;
  lastStreetLen = streetGroups.length;
  for (let i = 0; i < streetGroups.length; i++) {
    const g = streetGroups[i];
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
// Native draws can address an arbitrary storage slot. Move only the slot
// index on a distance change. Selection and object handles keep their
// physical indices. Keep the partition algorithm and logical draw IDs.
function sort(g, p, pixels, indirect) {
  const { mesh, limits, count, sillBounds } = g;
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
    cull = sillBounds && street > 0.8;
  // Extend the lower and upper window edges into the room as two planes.
  // Allow the eye to move 0.42 m on either axis between sorts (the anchor
  // moves after 0.326 m). The steepest ray depends on the sign of the rise.
  const guard = 0.42;
  const low = cull ? sill + 0.43 - p.y - guard : 0,
    high = cull ? sill + 2.56 - p.y + guard : 0,
    lowerSlope = cull ? low / (street + (low < 0 ? -guard : guard)) : 0,
    upperSlope = cull ? high / (street + (high < 0 ? guard : -guard)) : 0;
  const order = indirect && count > 1
    ? (mesh.userData.slotOrder ??= Uint32Array.from({length:count}, (_, i) => i))
    : null;
  const tags = mesh.userData.tags;
  function flip(i, j) {
    if (i === j) return;
    if (order) {
      const tmp = order[i];
      order[i] = order[j];
      order[j] = tmp;
      changed = true;
      return;
    }
    swap(a.array, i, j, 16);
    swap(b.array, i, j, 3);
    swap(limits, i, j, 4);
    if (sillBounds) swap(sillBounds, i, j, 2);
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
    const idx = order ? order[i] : i;
    const k = idx * 4,
      x = limits[k] - p.x,
      y = limits[k + 1] - p.y,
      z = limits[k + 2] - p.z,
      r = limits[k + 3];
    const d = x * x + y * y + z * z;
    // Reject only boxes entirely behind the brick. A flat ceiling may
    // have a visible near edge even if its centre projects below the sill.
    if (cull) {
      const depth = x * side - street,
        halfX = sillBounds[idx * 2],
        halfY = sillBounds[idx * 2 + 1] + 0.08 * r;
      if (depth > halfX + 0.34 && (
        y + halfY < low + lowerSlope * depth - Math.abs(lowerSlope) * halfX ||
        y - halfY > high + upperSlope * depth + Math.abs(upperSlope) * halfX
      )) {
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
  if (changed && order) mesh.userData.slotVersion = (mesh.userData.slotVersion || 0) + 1;
  else if (changed) a.needsUpdate = b.needsUpdate = true;
  g.coarseEnough = coarseEnough;
  g.coarseNear = coarseNear;
  g.farEnough = farEnough;
  g.near = end;
  g.mirror = front;
  // A nearby wheel or fallen leaf used to keep the entire street's batch
  // at full detail. Find a contiguous distant suffix in the existing order.
  // Never reorder for this split. The mirrors still need their own prefix,
  // and shader depth bias depends on the logical slot. The camera anchor
  // can move 0.326 m between sorts, inside the usual 0.58 m allowance.
  if (adaptiveScenery && g.mine && order) {
    let split = end;
    if (!coarseNear) {
      const threshold = pixels * Math.max(0.047, g.fine);
      while (split > 0) {
        const k = 4 * order[split - 1];
        const x = limits[k] - p.x, y = limits[k + 1] - p.y, z = limits[k + 2] - p.z;
        if (x * x + y * y + z * z < (0.58 + limits[k + 3] * threshold) ** 2) break;
        split--;
      }
    }
    g.fineCount = split;
  }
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
// Three sets up the program, textures and uniforms even for zero instances.
// Rooms own their visibility. Elsewhere only undo our own changes, including
// when a batch is empty in the mirrors but visible to the eye.
const hidden = [];
function showBatch({ mesh, room }, lean) {
  if (room) mesh.visible = room.shown && (!lean || mesh.count > 0);
  else if (lean && mesh.count === 0 && mesh.visible && !mesh.children.length) {
    hidden.push(mesh);
    mesh.visible = false;
  }
}
function restoreHidden() {
  for (const mesh of hidden) mesh.visible = true;
  hidden.length = 0;
}
let usingSlots = false,
  sortEpoch = 0;
function applyReflected(g, pixels, indirect, lean) {
  if (g.limits && g.sortEpoch !== sortEpoch) {
    sort(g, anchor, pixels, indirect);
    g.sortEpoch = sortEpoch;
  }
  if (!g.touched) {
    g.touched = true;
    touched.push(g);
  }
  if (g.optional && !slim.on) {
    g.mesh.count = g.count;
    g.mesh.geometry = g.source;
    return;
  }
  g.mesh.count = g.out ? 0 : g.mirror;
  const simple = slim.on || !g.mine ? g.simple : null;
  if (slim.on && g.far && g.farEnough) g.mesh.geometry = g.far;
  else if (simple) g.mesh.geometry = simple;
  else g.mesh.geometry = g.source;
  showBatch(g, lean);
}
function applyEye(g, lean) {
  if (!g.touched) {
    g.touched = true;
    touched.push(g);
  }
  if (g.optional && !slim.on) {
    g.mesh.count = g.count;
    g.mesh.geometry = g.source;
    return;
  }
  g.mesh.count = g.out ? 0 : g.near;
  if (g.mine) g.mesh.userData.fineCount = slim.on && g.mesh.userData.slotOrder ? g.fineCount : undefined;
  const simple = slim.on || !g.mine ? g.simple : null;
  g.mesh.geometry =
    slim.on && g.far && g.farEnough ? g.far : simple && (slim.on ? g.coarseNear : g.coarseEnough) ? simple : g.source;
  showBatch(g, lean);
}
function restoreCrowns() {
  for (let i = 0; i < crowns.length; i++) {
    const lod = crowns[i];
    const lvl = lod._eyeLevel;
    if (lvl === undefined) continue;
    const last = lod.levels.length - 1;
    if (lvl !== last) {
      lod.levels[last].object.visible = false;
      lod.levels[lvl].object.visible = true;
    }
  }
}
export function reflectedDetail(camera, height, lean = true, indirect = false) {
  if (usingSlots && !indirect) {
    for (const g of groups) {
      if (g.mesh.userData.slotOrder) {
        delete g.mesh.userData.slotOrder;
        g.mesh.userData.slotVersion = (g.mesh.userData.slotVersion || 0) + 1;
      }
    }
    anchor.x = Infinity;
  }
  usingSlots = indirect;
  const pixels = Math.max(246, (height / (2 * Math.tan((camera.fov * Math.PI) / 360))) * 0.58);
  const update = anchor.distanceToSquared(camera.position) > 0.106 || lastPixels !== pixels;
  if (update) {
    anchor.copy(camera.position);
    lastPixels = pixels;
    sortEpoch++;
  }
  for (let i = 0; i < movingGroups.length; i++) {
    const g = movingGroups[i];
    if (!g.room || g.room.shown) whole(g, camera.position, pixels);
  }
  // Choose each tree crown's LOD once from the eye (preserving hysteresis),
  // then temporarily switch crowns to coarsest LOD for blurred reflection passes.
  for (let i = 0; i < crowns.length; i++) {
    const lod = crowns[i];
    lod.update(camera);
    const lvl = lod.getCurrentLevel();
    lod._eyeLevel = lvl;
    const last = lod.levels.length - 1;
    if (lvl !== last) {
      lod.levels[lvl].object.visible = false;
      lod.levels[last].object.visible = true;
    }
  }
  for (let i = 0; i < streetGroups.length; i++) applyReflected(streetGroups[i], pixels, indirect, lean);
  for (let r = 0; r < roomList.length; r++) {
    const room = roomList[r],
      list = room._groups;
    if (!room.shown) {
      if (room._wasShown !== false) {
        room._wasShown = false;
        for (let i = 0; i < list.length; i++) list[i].mesh.visible = false;
      }
      continue;
    }
    room._wasShown = true;
    for (let i = 0; i < list.length; i++) applyReflected(list[i], pixels, indirect, lean);
  }
}
export function eyeDetail(lean = true) {
  restoreHidden();
  restoreCrowns();
  for (let i = 0; i < streetGroups.length; i++) applyEye(streetGroups[i], lean);
  for (let r = 0; r < roomList.length; r++) {
    const room = roomList[r];
    if (!room.shown) continue;
    const list = room._groups;
    for (let i = 0; i < list.length; i++) applyEye(list[i], lean);
  }
}
export function allDetail() {
  restoreHidden();
  restoreCrowns();
  for (let i = 0; i < touched.length; i++) {
    const g = touched[i];
    g.touched = false;
    g.mesh.count = g.count;
    g.mesh.geometry = g.source;
    if (g.room) g.mesh.visible = g.room.shown;
  }
  touched.length = 0;
}

// Apply this only to the eye. Trimming reflections too made long frames
// worse at the shop. The side planes are independent of reversed depth.
// The distance sort gives us world centres and extents in current slot order.
// For transformed box edge lengths a >= b >= c, the radius is at most
// (a+b+c)/2 <= 1.5*(.691*a+.309*b), even under shear.
const sideVolume = new T.Frustum(), projection = new T.Matrix4();
const changed = [];
// Of the 23 opaque panels in a straight, uncut mail tube (underways.js),
// the middle 21 span -1.90 to 1.90 radians. Their inner faces meet
// at .02115*tan(.095) < .002175 m from each panel centre. Both ends
// are below the eye. Any upward ray from this central strip hits the
// roof within .030 m of transverse travel, unless it leaves the run.
export const tubeRoofs = [];
function opaque(mesh) {
  const m = mesh.material;
  return mesh.renderOrder === 0 && !m.transparent && m.depthWrite && m.depthTest && m.depthFunc === T.LessEqualDepth;
}
export function roofSpan(camera, height) {
  const p = camera.position;
  if (p.y >= 0) return 0;
  // Stay clear of the near plane and keep a subpixel overlap at the seams.
  const h = Math.tan(camera.fov * Math.PI / 360) / camera.zoom;
  if (!(camera.near * hypot(1, h, h * camera.aspect) < 0.003 && height / (2 * h) >= 500)) return 0;
  for (const t of tubeRoofs) {
    if (Math.abs(p.x - t.x) > 0.002 || p.y - t.y < 0.007 || p.y - t.y > 0.008) continue;
    const span = min(p.z - t.lo, t.hi - p.z) - 0.02;
    if (span <= 0) continue;
    // Handles follow the distance sort. Require every panel to participate
    // in this eye pass, and leave this whole batch intact while in use.
    if (t.panels.length !== 23) return 0;
    for (const { mesh, i } of t.panels) {
      if (!mesh?.visible || !(i < mesh.count) || !mesh.layers.test(camera.layers) ||
          !opaque(mesh) || !mesh.boundingSphere?.containsPoint(p)) return 0;
    }
    return min(0.2, span);
  }
  return 0;
}

function inside(a, j, scale, planes, eye, span) {
  const x = a[j], y = a[j + 1], z = a[j + 2];
  const margin = a[j + 3] * scale + 0.04;
  if (span && y - margin > eye.y + 0.001) {
    // Bound every ray to the piece. Require at least twice the roof
    // distance and leave anything that could see through an open end.
    const cross = max(Math.abs(x - eye.x), y - eye.y) - margin;
    if (cross > 0.06 && (Math.abs(z - eye.z) + margin) * 0.03 < cross * span) return false;
  }
  if (!planes) return true;
  for (let i = 0; i < 4; i++) {
    const p = planes[i], n = p.normal;
    if (n.x * x + n.y * y + n.z * z + p.constant < -margin) return false;
  }
  return true;
}

export function renderView(renderer, scene, camera, span = 0) {
  sideVolume.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  const planes = sideVolume.planes;
  try {
    for (const g of span ? covered : clipped) {
      const m = g.mesh;
      if (!m.visible || !m.count || !m.layers.test(camera.layers) || m.children.length) continue;
      if (span && g.room?.level === 'post') continue;
      const roof = span && opaque(m) ? span : 0;
      if (g.count === 1 && !roof) continue;
      // Avoid scanning a long batch that Three can quickly reject on its own.
      if (m.count > 32 && m.boundingSphere && !sideVolume.intersectsSphere(m.boundingSphere)) continue;
      let count = m.count;
      while (count && !inside(g.limits, (count - 1) * 4, g.scale, g.count > 1 ? planes : null, camera.position, roof)) count--;
      if (count === m.count) continue;
      // Trim only the tail. Slot numbers seed grain and coplanar depth ties.
      g.previousCount = m.count;
      changed.push(g);
      m.count = count;
      if (!count) m.visible = false;
    }
    renderer.render(scene, camera);
  } finally {
    for (const g of changed) {
      g.mesh.count = g.previousCount;
      g.mesh.visible = true;
    }
    changed.length = 0;
  }
}
