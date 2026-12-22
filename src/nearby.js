import { Vector3 } from 'three';

// Cache a conservative list around a fixed point until the eye has
// travelled the padding distance. Small steps accumulate from that point.
// Keep the original order for callbacks and tie breaking. Callers still
// apply their exact, current-frame tests to every candidate.
export function neighborhood(records, include, padding = 1) {
  const center = new Vector3(), focus = new Vector3();
  const candidates = [];
  let count = -1, focused = false;
  function nearby(eye, reading) {
    const size = records.length ?? records.size;
    if (count === size && center.distanceToSquared(eye) < padding * padding &&
        focused === !!reading && (!reading || focus.distanceToSquared(reading) < padding * padding))
      return candidates;
    count = size;
    center.copy(eye);
    focused = !!reading;
    if (reading) focus.copy(reading);
    candidates.length = 0;
    for (const record of records.values()) {
      if (include(record, center, padding, reading)) candidates.push(record);
    }
    return candidates;
  }
  nearby.invalidate = () => { count = -1; };
  return nearby;
}
