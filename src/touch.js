// Small working objects share the tag controls. Keep their target in
// the same frame as the mesh, so moving a shop fixture moves its hit area.
import { point, solids } from './render.js';
import { lens } from './lens.js';
import { reachCandidates } from './reach.js';
import { floors, roof, backWall } from './geography.js';
import { Box3, Raycaster, Vector2, Vector3 } from 'three';

const objects = [];
const candidates = reachCandidates(objects);
// A title can be a function, for a thing whose next use depends on how it
// stands: 'Open' on a shut drawer, 'Close' on an open one.
function file(o, title) {
  if (typeof title === 'function') Object.defineProperty(o, 'title', { get: title });
  else o.title = title;
  objects.push(o);
  return o;
}
export function touch(x, y, z, radius, reach, title, use, available) {
  return touchAt(point(x, y, z), radius, reach, title, use, available);
}
export function touchAt(at, radius, reach, title, use, available) {
  return file({ at, radius, reach, use, available }, title);
}
// A whole face in world space, such as a door leaf. 'skip' lists the solids
// that are the thing itself, which must not hide it from the hand.
export function touchBox(bounds, reach, title, use, skip) {
  return file({ at: bounds.getCenter(new Vector3()), bounds, reach, use, skip, arm: true }, title);
}
// Fixtures only change their hit box when a motion settles. Other boxes
// can move at any time and stay on the live path above.
export function touchFixture(bounds, reach, title, use, skip) {
  const item = touchBox(bounds, reach, title, use, skip);
  item.mounted = true;
  return item;
}
export const movedFixture = candidates.moved;
// Fine controls mounted on the room axes use their full visible faces.
// This distinguishes the shorter black keys from the longer white ones.
export function touchKey(x, y, z, w, h, d, reach, title, use) {
  const bounds = new Box3().setFromPoints([
    point(x - w / 2, y - h / 2, z - d / 2),
    point(x + w / 2, y + h / 2, z + d / 2),
  ]);
  return file({ at: point(x, y, z), bounds, reach, use, mounted: true }, title);
}
const raycaster = new Raycaster(),
  screen = new Vector2(),
  contact = new Vector3(),
  span = new Box3(),
  grown = new Box3();

// 2D XZ spatial hash over world solids (rebuilt only if solids grows).
// 0.5 m padding covers the few sliding/hinged solids without per-frame reindexing.
const SOLID_CELL = 2,
  SOLID_PAD = 0.5;
const solidGrid = new Map();
let indexedSolids = 0,
  solidStamp = 0;
function ensureSolidGrid() {
  if (indexedSolids === solids.length) return;
  for (let i = indexedSolids; i < solids.length; i++) {
    const b = solids[i];
    const x0 = Math.floor((b.min.x - SOLID_PAD) / SOLID_CELL),
      x1 = Math.floor((b.max.x + SOLID_PAD) / SOLID_CELL);
    const z0 = Math.floor((b.min.z - SOLID_PAD) / SOLID_CELL),
      z1 = Math.floor((b.max.z + SOLID_PAD) / SOLID_CELL);
    for (let cx = x0; cx <= x1; cx++) {
      for (let cz = z0; cz <= z1; cz++) {
        const key = cx * 4096 + cz;
        let bucket = solidGrid.get(key);
        if (!bucket) {
          bucket = [];
          solidGrid.set(key, bucket);
        }
        bucket.push(b);
      }
    }
  }
  indexedSolids = solids.length;
}
function blockedBySolid(ray, origin, limit, skip) {
  ensureSolidGrid();
  const stamp = ++solidStamp;
  const x0 = Math.floor(span.min.x / SOLID_CELL),
    x1 = Math.floor(span.max.x / SOLID_CELL);
  const z0 = Math.floor(span.min.z / SOLID_CELL),
    z1 = Math.floor(span.max.z / SOLID_CELL);
  for (let cx = x0; cx <= x1; cx++) {
    for (let cz = z0; cz <= z1; cz++) {
      const bucket = solidGrid.get(cx * 4096 + cz);
      if (!bucket) continue;
      for (let i = 0; i < bucket.length; i++) {
        const box = bucket[i];
        if (box._tStamp === stamp) continue;
        box._tStamp = stamp;
        if (
          span.intersectsBox(box) &&
          (!skip || !skip.includes(box)) &&
          ray.intersectBox(box, contact) &&
          contact.distanceTo(origin) < limit
        )
          return true;
      }
    }
  }
  return false;
}
export function raySolidDistance(ray, origin, maxFar) {
  ensureSolidGrid();
  const end = ray.at(maxFar, contact);
  span.makeEmpty().expandByPoint(origin).expandByPoint(end);
  const stamp = ++solidStamp;
  let far = maxFar;
  const x0 = Math.floor(span.min.x / SOLID_CELL),
    x1 = Math.floor(span.max.x / SOLID_CELL);
  const z0 = Math.floor(span.min.z / SOLID_CELL),
    z1 = Math.floor(span.max.z / SOLID_CELL);
  for (let cx = x0; cx <= x1; cx++) {
    for (let cz = z0; cz <= z1; cz++) {
      const bucket = solidGrid.get(cx * 4096 + cz);
      if (!bucket) continue;
      for (let i = 0; i < bucket.length; i++) {
        const box = bucket[i];
        if (box._tStamp === stamp) continue;
        box._tStamp = stamp;
        if (span.intersectsBox(box) && ray.intersectBox(box, contact)) {
          const d = contact.distanceTo(origin);
          if (d < far) far = d;
        }
      }
    }
  }
  return far;
}
// The thing the visitor's aim is on. An aim that is on nothing is helped a
// little: the nearest thing within a few degrees of it answers, nearest
// first, so a bell the size of a fist does not have to be hit dead centre.
const help = [0, 0.02, 0.04, 0.06];
export function withinReach(camera, u = 0, v = 0) {
  return pick(camera, u, v, help, 1, 3.5);
}
// A thing on the aim that would answer from nearer. Up to eight reaches
// away, and never more than seven metres past its reach, the dot opens on
// it (main.js), so a visitor standing in a doorway can see what in the room
// is worth walking up to. Up to three reaches away, or a pace and a half
// past a short reach (never more than three and a half metres past it), it
// is nearly in the hand: there the prompt names it, dimmed, and says to
// step closer, so that an F pressed a pace too far away is answered with
// the reason.
// The aim is helped here as it is at arm's length, and a little more: a
// visitor looking a room or a house front over does not put the dot dead on
// a bell push, and a dot that never opens says nothing there answers.
const farHelp = [0.02, 0.045, 0.07];
export function beyondReach(camera, u = 0, v = 0) {
  return pick(camera, u, v, farHelp, 8, 7);
}
export function nearly(camera, o) {
  const arm = Math.min(1, Math.max(0.16, lens.height / 1.1)),
    own = o.arm ? o.reach * arm : o.reach,
    d = o.bounds ? o.bounds.distanceToPoint(camera.position) : camera.position.distanceTo(o.at);
  // Three reaches, and at least a pace and a half past the reach for a
  // thing with a short one (a switch, a bell push).
  return d <= Math.min(Math.max(own * 3, own + 1.6 * arm), own + 3.5 * arm);
}
// Which storey a height is on: a thing set a little into a floor belongs to
// the room above it. From farther than arm's length nothing answers through
// a floor, except up and down a stair hall, whose storeys are open to one
// another.
function storey(y) {
  let n = 0;
  const h = y + 0.3;
  for (let i = 0; i < floors.length; i++) if (h >= floors[i]) n++;
  if (h >= roof) n++;
  return n;
}
function throughFloor(eye, thing) {
  if (storey(eye.y) === storey(thing.y)) return false;
  const depth = eye.x < 5.6 ? -4 - eye.x : eye.x - 15.35;
  return depth < backWall || depth > 11.05;
}
// In the rooms upstairs nothing answers through the floor the visitor
// stands on, however near: a visitor the size of a cat in a flat is within
// a lamp's reach of the shop's pendants under the boards.
function underFloor(eye, thing) {
  const depth = eye.x < 5.6 ? -4 - eye.x : eye.x - 15.35;
  if (depth < 0.2 || depth > backWall) return false;
  let floor;
  for (let i = floors.length - 1; i >= 0; i--) {
    const f = floors[i];
    if (f > 0 && eye.y >= f - 0.02) {
      floor = f;
      break;
    }
  }
  return floor !== undefined && thing.y < floor - 0.35;
}
const candObj = [],
  candD2 = [];
function pick(camera, u, v, slacks, stretch = 1, past = 3.5) {
  const arm = Math.min(1, Math.max(0.16, lens.height / 1.1));
  const pos = camera.position;
  let count = 0;
  const nearby = stretch > 1 ? candidates.far(pos) : candidates.near(pos);
  for (let i = 0; i < nearby.length; i++) {
    const o = nearby[i];
    // A long face is as near as its nearest point, not its middle.
    const d2 = o.bounds ? o.bounds.distanceToPoint(pos) ** 2 : pos.distanceToSquared(o.at);
    // Things worked at arm's length are reached with the arm the visitor
    // has now. A visitor the size of a mouse cannot throw a wall switch.
    const own = o.arm ? o.reach * arm : o.reach,
      reach = stretch > 1 ? Math.min(own * stretch, own + past * arm) : own;
    if (d2 > reach * reach || (o.available && !o.available())) continue;
    if (stretch > 1 ? throughFloor(pos, o.at) : underFloor(pos, o.at)) continue;
    candObj[count] = o;
    candD2[count] = d2;
    count++;
  }
  if (!count) return undefined;
  camera.updateMatrixWorld();
  raycaster.setFromCamera(screen.set(u, v), camera);
  const ray = raycaster.ray;
  for (let s = 0; s < slacks.length; s++) {
    const slack = slacks[s];
    let chosen;
    let best = Infinity;
    for (let i = 0; i < count; i++) {
      const o = candObj[i],
        d2 = candD2[i];
      if (!o.bounds && d2 > best) continue;
      // How far the aim may miss this thing by, at its distance.
      const miss = slack ? slack * Math.sqrt(d2) : 0;
      let limit,
        score = d2;
      if (o.bounds) {
        if (!ray.intersectBox(miss ? grown.copy(o.bounds).expandByScalar(miss) : o.bounds, contact)) continue;
        score = contact.distanceToSquared(pos);
        limit = Math.sqrt(score) - 0.003;
        // A small control set in a larger thing (a keyhole in a door) is
        // found before the thing it is set in, by 'fine' metres.
        if (o.fine) score = Math.max(0, Math.sqrt(score) - o.fine) ** 2;
        if (score >= best) continue;
      } else {
        const r = o.radius + miss;
        if (ray.distanceSqToPoint(o.at) > r * r) continue;
        limit = Math.sqrt(d2) - r;
      }
      // A near miss looks past the thing at whatever it stands on or in,
      // which must not count as hiding it.
      // (From afar the allowance stops at a hand's breadth and a half: a wide
      // miss must not find a switch through the wall it is on the far side of.)
      if (miss) limit -= (stretch > 1 ? Math.min(miss, 0.14) : miss) + 0.05;
      // Only a solid that overlaps the stretch from the eye to the thing can
      // hide it. The spatial hash skips all distant solids.
      span.makeEmpty().expandByPoint(pos).expandByPoint(ray.at(Math.max(0, limit), contact));
      if (blockedBySolid(ray, pos, limit, o.skip)) continue;
      chosen = o;
      best = score;
    }
    if (chosen) return chosen;
  }
  return undefined;
}
export function activate(camera, u, v, audio, notify) {
  const item = withinReach(camera, u, v);
  if (!item) return false;
  item.use(audio, notify);
  return true;
}
