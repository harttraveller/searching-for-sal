import {
  address,
  world,
  floors,
  floorIndex,
  building,
  plans,
  entrances,
  backWall,
  roofDoor,
  flightAt,
  onSlate,
  stairPortal,
  elevation,
} from './geography.js';

const small = 0.07;

// Waypoints are [x, z, feet]. Test the height of the floor at each step so
// that the same horizontal coordinates upstairs and downstairs stay distinct.
export function clear(fits, [x, z, y = 0], [X, Z, Y], h) {
  const dx = X - x,
    dz = Z - z;
  const count = Math.max(1, Math.ceil(Math.hypot(dx, dz) / Math.min(0.112, 0.277 * h)));
  for (let i = 0; i <= count; i++) {
    const a = x + (dx * i) / count,
      b = z + (dz * i) / count;
    if (!fits(a, b, h, y)) return false;
    y = elevation(a, b, y, h);
  }
  return Y === undefined || Math.abs(y - Y) < 0.025;
}

// Weighted A* on one level, with a min heap of candidate cells. Reuse the
// grid storage, resetting the cost map only for segments needing a search.
// Closed cells have cost -1. Updates push another candidate rather than
// scanning the heap, so discard duplicate entries at pop time.
let cache;
function search(fits, start, goal, height, step, minimum) {
  // A route sent to a smaller searcher must fit their clearance even
  // along a section a full-height adult can step across.
  const check = (a, b, h) => clear(fits, a, b, h) && (h === minimum || clear(fits, a, b, minimum));
  if (check(start, goal, height)) return [goal];
  const [x, z, y] = start,
    deck = y >= floors[4] || onSlate(address(x, z), y),
    [gx, gz] = goal;
  const width = Math.ceil(59 / step),
    size = width * Math.ceil(43 / step);
  if (!cache || cache.size < size) cache = { size, cost: new Float32Array(size), prev: new Int32Array(size) };
  const { cost, prev } = cache;
  cost.fill(Infinity, 0, size);
  const queue = [];
  const pos = (id) => [(id % width) * step - 24, Math.floor(id / width) * step - 24];
  const point = (id) => {
    const [a, b] = pos(id);
    return [a, b, elevation(a, b, y, height)];
  };
  const grid = (a, b) => Math.round((a + 24) / step) + Math.round((b + 24) / step) * width;
  function push(id, score) {
    let i = queue.length;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (queue[parent].score <= score) break;
      queue[i] = queue[parent];
      i = parent;
    }
    queue[i] = { id, score };
  }
  function pop() {
    const root = queue[0],
      tail = queue.pop();
    if (queue.length) {
      let i = 0;
      while (i * 2 + 1 < queue.length) {
        let k = i * 2 + 1;
        if (k + 1 < queue.length && queue[k + 1].score < queue[k].score) k++;
        if (queue[k].score >= tail.score) break;
        queue[i] = queue[k];
        i = k;
      }
      queue[i] = tail;
    }
    return root.id;
  }
  function visit(id, from, score, a, b) {
    cost[id] = score;
    prev[id] = from;
    push(id, score + 1.46 * (Math.abs(a - gx) + Math.abs(b - gz)));
  }
  const base = grid(x, z);
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const id = base + i + j * width,
        p = point(id);
      const penalty = check(start, p, height) ? 1 : height > minimum && check(start, p, minimum) ? 5 : 0;
      if (penalty) visit(id, -1, Math.hypot(x - p[0], z - p[1]) * penalty, p[0], p[1]);
    }
  const directions = [1, -1, width, -width];
  while (queue.length) {
    const id = pop(),
      g = cost[id];
    if (g < 0) continue;
    cost[id] = -1;
    const p = point(id);
    if (Math.abs(p[0] - gx) <= step * 1.6 && Math.abs(p[1] - gz) <= step * 1.6 && check(p, goal, minimum)) {
      const path = [goal];
      for (let i = id; i >= 0; i = prev[i]) path.push(point(i));
      path.push(start);
      return smooth(check, path.reverse(), height, minimum);
    }
    for (const delta of directions) {
      const k = id + delta;
      if (cost[k] <= g + step + 0.00001) continue;
      const q = point(k);
      if (Math.abs(q[2] - y) > 0.16 && (!deck || (q[2] < floors[4] && !onSlate(address(q[0], q[1]), q[2]))))
        continue;
      // Extra cost for passages that require shrinking. Sampling edge interiors
      // matters for little chair legs and the thin walls of the subway set.
      let next = g + step;
      if (!check(p, q, height)) {
        next += 4 * step;
        if (height <= minimum || cost[k] <= next + 0.00001 || !check(p, q, minimum)) continue;
      }
      visit(k, id, next, q[0], q[1]);
    }
  }
  return null;
}
// Pull the path taut, retaining walking-scale sections until reaching the
// first low obstacle. Find the next visible corner by exponential search.
function smooth(check, path, h, minimum) {
  const out = [];
  let i = 0;
  while (i + 1 < path.length) {
    const from = path[i];
    const scale = check(from, path[i + 1], h) ? h : minimum;
    let lo = i + 1,
      hi = path.length;
    for (let n = 2; i + n < path.length; n *= 2) {
      if (!check(from, path[i + n], scale)) {
        hi = i + n;
        break;
      }
      lo = i + n;
    }
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (check(from, path[mid], scale)) lo = mid;
      else hi = mid;
    }
    out.push(path[lo]);
    i = lo;
  }
  return out;
}

// Route by floor and by address. Only change floors along a real flight.

export function entryPaths({ i, left }, level) {
  const id = building(i, left);
  const { entry, street } = plans[id];
  const doors =
    level === 4
      ? [{ u: roofDoor[id], depth: backWall, closed: false }]
      : level
        ? entrances[id][level - 1]
        : [{ u: entry, depth: street ? 0 : backWall, closed: false }];
  return doors.map(({ u, depth, side, closed }) => {
    const point = (dist) => [
      ...world(i, left, u + (side || 0) * dist, depth + (side ? 0 : level ? -dist : dist)),
      floors[level],
    ];
    return { outside: point(-0.45), inside: point(0.46), closed };
  });
}

// The game's own way up one flight from `level`, as waypoints. The large
// sizes take the middle of the treads; a visitor of 7 cm or less goes up
// the top of the wall string, where no riser is in the way.
export function stairsPath({ i, left }, level, h = 1.75) {
  const p = plans[building(i, left)];
  const { dir, entry, end, hall, near, far, turn, flights } = p;
  const bottom = floors[level],
    top = floors[level + 1],
    mid = (top + bottom) / 2;
  const foot = stairPortal(p, true, level).approach,
    last = stairPortal(p, false, level + 1).approach;
  const at = (u, d, feet) => [...world(i, left, u, d), feet];
  // Small visitors keep to the inner edge of the string's capping, clear
  // of the door jambs in the rear wall.
  const lane = (f) => f.wall[0] + 0.03;
  const own = flights.filter((f) => f.j === level);
  const small = h <= 0.2;
  const a = small ? lane(own[0]) : near,
    b = small ? lane(own.at(-1)) : far;
  const head = dir * (end + (small ? 0.3 : 0.59));
  return [
    at(level ? 0 : entry, hall, bottom),
    at(foot, hall, bottom),
    at(foot, a, bottom),
    ...(turn ? [at(head, a, mid), at(dir * (end + 0.6), b, mid)] : small ? [at(head, a, top)] : []),
    at(last, b, top),
    at(last, hall, top),
    at(0, hall, top),
  ];
}
// The leg of a path nearest a point, as the index of its first waypoint.
function nearestLeg(path, [x, z, y]) {
  let best = 0,
    gap = Infinity;
  for (let k = 0; k + 1 < path.length; k++) {
    const [a, b, c] = path[k],
      [d, e, f] = path[k + 1];
    const len = (d - a) ** 2 + (e - b) ** 2 + (f - c) ** 2;
    const t = len ? Math.max(0, Math.min(1, ((x - a) * (d - a) + (z - b) * (e - b) + (y - c) * (f - c)) / len)) : 0;
    const g = (a + t * (d - a) - x) ** 2 + (b + t * (e - b) - z) ** 2 + (c + t * (f - c) - y) ** 2;
    if (g < gap) (gap = g), (best = k);
  }
  return best;
}
export function route(fits, x, z, feet, h, spot) {
  const goal = [spot[1], spot[2], elevation(spot[1], spot[2], spot.floor ?? 0)];
  const start = [x, z, feet],
    a = address(x, z),
    b = address(goal[0], goal[1]);
  if (!fits(x, z, h, feet) && !fits(x, z, small, feet)) return null;
  const onTop = onSlate(a, feet) || feet >= floors[4];
  const same = a.left === b.left && (a.i === b.i || (onTop && goal[2] >= floors[4]));
  const ends = [];
  let level = onTop ? 4 : floorIndex(feet);
  const target = floorIndex(goal[2]),
    to = same ? target : 0;
  const onStair = flightAt(a, feet);
  if (onStair) {
    const flight = onStair.j,
      goingUp = to > flight;
    const path = stairsPath(a, flight, h);
    const leg = nearestLeg(path, start);
    ends.push(...(goingUp ? path.slice(leg + 1) : path.slice(0, leg + 1).reverse()));
    level = flight + Number(goingUp);
  }
  while (level > to) ends.push(...stairsPath(a, --level, h).reverse());
  while (level < target) ends.push(...stairsPath(b, level++, h));
  ends.push(goal);
  let p = start;
  const way = [];
  for (const q of ends) {
    // A full-height target should have a full-height approach, unless we
    // are already on the wrong side of a low door or exploring a mouse run.
    // Up or down a flight each size keeps to its own line: the treads
    // for the tall, the wall string for the small.
    const lane = (w) => {
      if (w[0] >= -4 && w[0] <= 15.35) return false;
      const r = address(w[0], w[1]),
        plan = plans[building(r.i, r.left)];
      return !!plan && r.depth > plan.divide + 0.05 && r.depth < 11 && Math.abs(r.u) < 4.93;
    };
    const min = lane(p) && lane(q) ? h : Math.min(h, spot.clearance ?? small);
    const find = (height) => search(fits, p, q, h, 0.142, height) || search(fits, p, q, h, 0.065, height);
    const part = find(min) || (min > small && find(small));
    if (!part) return null;
    for (const next of part) {
      if (Math.abs(next[0] - p[0]) + Math.abs(next[1] - p[1]) + Math.abs(next[2] - p[2]) > 1e-6)
        way.push(next);
      p = next;
    }
  }
  way.pop();
  return way;
}
