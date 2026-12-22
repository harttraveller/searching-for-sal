import { neighborhood } from './nearby.js';

// The longest possible reach is at full stature. Keep movable targets
// (including lift buttons and animals) in both lists unconditionally.
// The exact reach, line of sight and availability tests still run in
// registration order at the player's current size.
export function reachCandidates(objects) {
  const near = neighborhood(objects, (o, center, pad) =>
    !o.mounted || o.bounds.distanceToPoint(center) <= o.reach + pad);
  const far = neighborhood(objects, (o, center, pad) =>
    !o.mounted || o.bounds.distanceToPoint(center) <= Math.min(o.reach * 8, o.reach + 7) + pad);
  function moved(target) {
    target.bounds.getCenter(target.at);
    near.invalidate();
    far.invalidate();
  }
  return { near, far, moved };
}
