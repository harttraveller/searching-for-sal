// Small working objects share the tag controls. Keep their target in
// the same frame as the mesh, so moving a shop fixture moves its hit area.
import { point, solids } from './render.js';
import { lens } from './lens.js';
import { floors, roof, backWall } from './geography.js';
import { Box3, Raycaster, Vector2, Vector3 } from 'three';

const objects = [];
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
// Fine controls mounted on the room axes use their full visible faces.
// This distinguishes the shorter black keys from the longer white ones.
export function touchKey(x, y, z, w, h, d, reach, title, use) {
  const bounds = new Box3().setFromPoints([
    point(x - w / 2, y - h / 2, z - d / 2),
    point(x + w / 2, y + h / 2, z + d / 2),
  ]);
  return file({ at: point(x, y, z), bounds, reach, use }, title);
}
const raycaster = new Raycaster(),
  screen = new Vector2(),
  contact = new Vector3(),
  span = new Box3(),
  grown = new Box3();
// The thing the visitor's aim is on. An aim that is on nothing is helped a
// little: the nearest thing within a few degrees of it answers, nearest
// first, so a bell the size of a fist does not have to be hit dead centre.
const help = [0, 0.02, 0.04, 0.06];
export function withinReach(camera, u = 0, v = 0) {
  for (const slack of help) {
    const found = aimedAt(camera, u, v, slack);
    if (found) return found;
  }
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
  for (const slack of farHelp) {
    const found = aimedAt(camera, u, v, slack, 8, 7);
    if (found) return found;
  }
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
const storey = (y) => [...floors, roof].filter((f) => y + 0.3 >= f).length;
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
  const floor = floors.filter((f) => f > 0 && eye.y >= f - 0.02).pop();
  return floor !== undefined && thing.y < floor - 0.35;
}
function aimedAt(camera, u, v, slack, stretch = 1, past = 3.5) {
  const arm = Math.min(1, Math.max(0.16, lens.height / 1.1));
  let chosen;
  let best = Infinity;
  const ray = raycaster.ray;
  let cast = false;
  for (const o of objects) {
    // A long face is as near as its nearest point, not its middle.
    const d2 = o.bounds ? o.bounds.distanceToPoint(camera.position) ** 2 : camera.position.distanceToSquared(o.at);
    // Things worked at arm's length are reached with the arm the visitor
    // has now. A visitor the size of a mouse cannot throw a wall switch.
    const own = o.arm ? o.reach * arm : o.reach,
      reach = stretch > 1 ? Math.min(own * stretch, own + past * arm) : own;
    if (d2 > reach * reach || (!o.bounds && d2 > best) || (o.available && !o.available())) continue;
    if (stretch > 1 ? throughFloor(camera.position, o.at) : underFloor(camera.position, o.at)) continue;
    if (!cast) {
      camera.updateMatrixWorld();
      raycaster.setFromCamera(screen.set(u, v), camera);
      cast = true;
    }
    // How far the aim may miss this thing by, at its distance.
    const miss = slack * Math.sqrt(d2);
    let limit,
      score = d2;
    if (o.bounds) {
      if (!ray.intersectBox(miss ? grown.copy(o.bounds).expandByScalar(miss) : o.bounds, contact)) continue;
      score = contact.distanceToSquared(camera.position);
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
    // hide it. The cheap overlap test spares a ray test on every other one.
    span.makeEmpty().expandByPoint(camera.position).expandByPoint(ray.at(Math.max(0, limit), contact));
    if (
      solids.some(
        (box) =>
          span.intersectsBox(box) &&
          !o.skip?.includes(box) &&
          ray.intersectBox(box, contact) &&
          contact.distanceTo(camera.position) < limit,
      )
    )
      continue;
    chosen = o;
    best = score;
  }
  return chosen;
}
export function activate(camera, u, v, audio, notify) {
  const item = withinReach(camera, u, v);
  if (!item) return false;
  item.use(audio, notify);
  return true;
}
