// Small helpers for the street's workings. Every moving piece is built
// where it rests, inside the mover, in the frame of the group it is called
// in; (x, y, z) is only the pivot. Sounds are audio.bells(kind) (sound.js).
import { mover, swing } from '../works.js';

const ease = (s) => s * s * (3 - 2 * s);
// Taken up in the hand and turned over: rises by 'up', turns by 'turn'
// radians about local x (the side that sat in the crate comes round), and
// leans by 'lean' about z. Two rests: in its place, and held.
export function lifted(x, y, z, o, build) {
  const { up = 0.28, turn = 2.6, lean = 0.4, toward = [0, 0, 0.12] } = o;
  return mover(
    x,
    y,
    z,
    (m, s) => {
      const t = ease(s);
      m.makeRotationX(turn * t);
      m.premultiply(tmp.makeRotationZ(lean * t));
      m.setPosition(toward[0] * t, up * Math.sin((t * Math.PI) / 2) + toward[1] * t, toward[2] * t);
    },
    {
      title: o.title,
      reach: o.reach ?? 1.6,
      time: o.time ?? 0.55,
      sound: 'none',
      kind: o.kind ?? 'street-lift',
      then: (on, audio, notify) => {
        audio.bells?.(o.sound ?? 'fruit', on ? 1 : 0);
        if (on && o.line) notify(o.line, 3600);
      },
    },
    build,
  );
}
import { Matrix4 } from 'three';
const tmp = new Matrix4();
// Hung from a point and set swinging: swings about local 'axis' and
// settles back where it hung. The two rests look alike; the title says
// which way the next flick goes.
export function flicked(x, y, z, o, build) {
  const { amp = 0.7, swings = 3.5, axis = 'x' } = o;
  return mover(
    x,
    y,
    z,
    (m, s) => {
      const a = amp * Math.sin(s * Math.PI * 2 * swings) * Math.exp(-3.2 * s) * (1 - s);
      if (axis === 'x') m.makeRotationX(a);
      else if (axis === 'z') m.makeRotationZ(a);
      else m.makeRotationY(a);
    },
    {
      title: o.title,
      reach: o.reach ?? 1.6,
      time: o.time ?? 1.6,
      sound: 'none',
      kind: o.kind ?? 'street-flick',
      hit: o.hit,
      then: (on, audio, notify) => {
        audio.bells?.(o.sound ?? 'card', on ? 1 : 0);
        if (o.line) notify(typeof o.line === 'function' ? o.line(on) : o.line, 3400);
      },
    },
    build,
  );
}
// A leaf, flap or gate on a hinge, with a sound of what it is made of.
export function hinged(x, y, z, angle, o, build) {
  return swing(
    x,
    y,
    z,
    angle,
    {
      axis: o.axis ?? 'y',
      title: o.title,
      reach: o.reach ?? 1.6,
      time: o.time ?? 0.5,
      sound: 'none',
      kind: o.kind ?? 'street-hinge',
      hit: o.hit,
      then: (on, audio, notify) => {
        audio.bells?.(o.sound ?? 'iron', on ? 1 : 0);
        if (on && o.line) notify(o.line, 3400);
      },
    },
    build,
  );
}
// Turned about an axis by 'angle' and back (a sign on its pole, a crank).
export const turned = hinged;
// Any other pose between two rests: pose(m, t) with t eased 0 to 1.
export function posed(x, y, z, o, pose, build) {
  return mover(
    x,
    y,
    z,
    (m, s) => pose(m, ease(s)),
    {
      title: o.title,
      reach: o.reach ?? 1.6,
      time: o.time ?? 0.6,
      sound: 'none',
      kind: o.kind ?? 'street-pose',
      hit: o.hit,
      then: (on, audio, notify) => {
        audio.bells?.(o.sound ?? 'iron', on ? 1 : 0);
        if (on && o.line) notify(o.line, 3400);
      },
    },
    build,
  );
}
