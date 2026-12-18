// What the things in this folder share. Each egg is a thing in the world
// that answers a whim; it reports itself once, when it is found.
import { worked } from '../works.js';
import { on, sounds } from '../feats.js';
import { point } from '../render.js';

const told = new Set();
export function egg(id, name, line) {
  if (told.has(id)) return;
  told.add(id);
  worked.listen?.('egg', { id, name, line });
}
// The visitor, as the achievements see them each frame:
// { x, z, eye, feet, size, h, place, yaw, pitch, clock }.
export const visitor = { x: 0, z: 0, eye: 0, feet: 0, size: 0, h: 1.75, yaw: 0, pitch: 0, clock: 0 };
on('tick', (s) => Object.assign(visitor, s));
export const every = (fn) => on('tick', fn);
export const play = (kind, k) => sounds?.egg?.(kind, k);
// A point of the current group's frame in world metres, as [x, y, z].
export function at(x, y, z) {
  const p = point(x, y, z);
  return [p.x, p.y, p.z];
}
export const near = (s, [x, , z], r) => Math.hypot(s.x - x, s.z - z) < r;
// A small private generator, so nothing here moves the global one.
export function generator(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}
