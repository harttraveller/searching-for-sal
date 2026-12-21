// Things an eye is put to. A door viewer: every flat door has one at the
// height of an eye. From the room it gives the hall in a circle, bent the
// way a wide lens bends it. From the hall it works backwards, as a real one
// does: the room, tiny. And scope(), for anything else that is looked
// through or into: a telescope, a loupe, a keyhole, a kaleidoscope, a
// viewer with pictures in it.
import * as T from 'three';
import { eye, point, textures } from './render.js';
import { lens } from './lens.js';
import { touchBox } from './touch.js';
import { worked } from './works.js';

// The lens takes in 140 degrees. The picture is drawn flat at that width
// and bent afterwards, so its middle is a little soft, as a cheap
// viewer's is.
const span = (70 * Math.PI) / 180,
  brass = [0.21, 0.15, 0.07];
let active = null;
export const peep = {
  since: 0,
  get on() { return active; },
  set on(view) {
    active = view;
    document.body.classList.toggle('at-ball', !!view?.orbit);
  },
};
const from = new T.Vector3();
const kinds = { lens: 0, fisheye: 0, kaleidoscope: 1, keyhole: 2, slide: 3, mirror: 4 };

// Stood in the frame of a door built shut across its opening, the room on
// the +z side. 'leaf' is the door as works.js returns it.
export function viewer(y, leaf) {
  const origin = point(0, y, 0),
    inward = point(0, y, 1).sub(origin).normalize();
  const shut = () => leaf.state.s === 0 && leaf.state.goal === 0;
  for (const back of [false, true]) {
    const side = back ? -1 : 1;
    const view = {
      // The eye goes to the far glass and looks on the way it was looking.
      at: origin.clone().addScaledVector(inward, -side * 0.058),
      yaw: Math.atan2(side * inward.x, side * inward.z),
      pitch: 0,
      span,
      kind: 0,
      fill: back ? 0.15 : 0.94,
      near: 0.012,
      rim: brass,
      back,
    };
    // The place to aim at stands out past the door knob, so that the eye
    // finds the viewer before it finds the door it is set in.
    const target = touchBox(
      new T.Box3().setFromPoints([point(-0.06, y - 0.06, side * 0.03), point(0.06, y + 0.06, side * 0.16)]),
      1.3,
      () => (peep.on === view ? 'Step back' : 'Look through the peephole'),
      (audio) => {
        peep.on = peep.on === view ? null : view;
        peep.since = performance.now();
        from.copy(eye.position);
        audio.hand('key', !!peep.on);
        if (peep.on) worked.listen?.('peephole', view);
      },
    );
    target.available = () => peep.on === view || (!peep.on && shut());
  }
}

// Anything else an eye is put to. Stood in the current group's frame.
//   scope(x, y, z, {
//     title: ['Look through the telescope', 'Step back'],
//     kind: 'lens',          // a round picture; or 'fisheye', 'keyhole',
//                            // 'kaleidoscope', 'slide' (pictures, no world)
//     at: [x, y, z],         // where the eye goes (default: x, y, z)
//     toward: [x, y, z],     // a point it looks at, in the group's frame
//     world: [x, y, z],      // or a point in world metres (a telescope
//                            // aimed at a window across the street)
//     fov: 8,                // degrees across the whole circle
//     swing: 0.1,            // radians the hand may steer it either way
//     slides: ['name', …],   // for 'slide': textures by name; F goes on
//                            // to the next, walking off steps back
//     mirrors: 6,            // for 'kaleidoscope'; the hand turns the tube
//     orbit: controller,    // 'mirror': orbit the glass and frame its rim
//     box: [w, h, d],        // the place to aim at, about x, y, z
//     reach: 1.4, near: 0.02, fill: 0.9, rim: [r, g, b], sound: 'key',
//     id: 'telescope',       // told to worked.listen('scope', { id, kind })
//     ready: () => true,     // whether it can be used just now
//     fine: 0.25,            // set in a larger thing that also answers: it
//                            // is found first, by this many metres
//     hiddenBy: [x, y, z, r] // a ball (a door knob) that hides it from an
//                            // eye whose aim passes through the ball
//   })
export function scope(x, y, z, o = {}) {
  const at = point(...(o.at ?? [x, y, z])),
    to = o.world ? new T.Vector3(...o.world) : point(...(o.toward ?? [x, y, z - 1])),
    dir = to.sub(at).normalize(),
    kind = o.kind ?? 'lens',
    slides = o.slides ?? [],
    [w, h, d] = o.box ?? [0.1, 0.1, 0.1],
    titles = o.title ?? ['Look through', 'Step back'];
  const view = {
    at,
    yaw: Math.atan2(-dir.x, -dir.z),
    pitch: Math.asin(Math.max(-1, Math.min(1, dir.y))),
    span: (((o.fov ?? (kind === 'fisheye' ? 140 : kind === 'keyhole' ? 46 : 8)) / 2) * Math.PI) / 180,
    kind: kinds[kind] ?? 0,
    fill: o.fill ?? 0.9,
    near: o.near ?? 0.02,
    rim: o.rim ?? (kind === 'keyhole' ? [0, 0, 0] : brass),
    swing: o.swing ?? (kind === 'lens' ? 0.08 : 0),
    mirrors: o.mirrors ?? 6,
    orbit: o.orbit,
    slides,
    slide: 0,
    dx: 0,
    dy: 0,
    turn: 0,
  };
  const more = kind === 'slide' && slides.length > 1;
  const target = touchBox(
    new T.Box3().setFromPoints([
      point(x - w / 2, y - h / 2, z - d / 2),
      point(x + w / 2, y + h / 2, z + d / 2),
    ]),
    o.reach ?? 1.4,
    () => (peep.on === view ? (more ? 'Next picture' : titles[1]) : titles[0]),
    (audio) => {
      if (peep.on === view && more) {
        view.slide = (view.slide + 1) % slides.length;
        audio.hand(o.sound ?? 'key', true);
        return;
      }
      peep.on = peep.on === view ? null : view;
      if (peep.on) view.orbit?.reset();
      peep.since = performance.now();
      from.copy(eye.position);
      audio.hand(o.sound ?? 'key', !!peep.on);
      if (peep.on) worked.listen?.('scope', { id: o.id ?? titles[0], kind });
    },
  );
  if (o.fine) target.fine = o.fine;
  const ball = o.hiddenBy && point(o.hiddenBy[0], o.hiddenBy[1], o.hiddenBy[2]);
  const hidden = () => {
    if (!ball) return false;
    const along = eye.getWorldDirection(aim).dot(gap.copy(ball).sub(eye.position));
    return along > 0 && gap.lengthSq() - along * along < o.hiddenBy[3] ** 2;
  };
  target.available = () => peep.on === view || (!peep.on && (o.ready?.() ?? true) && !hidden());
  return view;
}
const aim = new T.Vector3(),
  gap = new T.Vector3();
// The hand on the mouse steers a glass a little way, and turns a
// kaleidoscope.
peep.turn = (dx, dy) => {
  const view = peep.on;
  if (!view) return;
  if (view.orbit) return view.orbit.turn(dx, dy);
  if (view.kind === 1) view.turn += dx * 2.4;
  if (!view.swing) return;
  const slow = Math.min(1, view.span / 0.6);
  view.dx = Math.max(-view.swing, Math.min(view.swing, view.dx - dx * slow));
  view.dy = Math.max(-view.swing, Math.min(view.swing, view.dy - dy * slow));
};

const kept = { position: new T.Vector3(), quaternion: new T.Quaternion(), fov: 0, near: 0 };

// Aim at the glass for this frame only. The WebGPU post pass bends the
// developed picture (or presents a slide) before we restore the player's eye.
peep.aim = () => {
  const view = peep.on;
  // Whoever has walked off is no longer at the door.
  if (eye.position.distanceTo(from) > 0.2) return (peep.on = null);
  kept.position.copy(eye.position);
  kept.quaternion.copy(eye.quaternion);
  kept.fov = eye.fov;
  kept.near = eye.near;
  const tanV = Math.tan(view.span) / Math.min(1, eye.aspect);
  eye.fov = (Math.atan(tanV) * 360) / Math.PI;
  eye.near = view.near;
  if (view.orbit) view.orbit.aim(eye, view);
  else {
    eye.position.copy(view.at);
    eye.rotation.set(view.pitch + (view.dy ?? 0), view.yaw + (view.dx ?? 0), 0, 'YXZ');
    eye.updateProjectionMatrix();
  }
  const now = performance.now();
  const t = Math.min(1, (now - peep.since) / 260);
  lens.instrument = {
    view,
    tanV,
    open: t * t * (3 - 2 * t),
    turn: (view.turn ?? 0) + (view.kind === 1 ? now * 0.00006 : 0),
    slide: view.kind === 3 ? textures[view.slides[view.slide]] : null,
  };
  return () => {
    lens.instrument = null;
    eye.position.copy(kept.position);
    eye.quaternion.copy(kept.quaternion);
    eye.fov = kept.fov;
    eye.near = kept.near;
    if (view.orbit) eye.clearViewOffset();
    else eye.updateProjectionMatrix();
  };
};
