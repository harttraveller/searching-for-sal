// Only included by the offline inventory command. Record recipes, never meshes.
import { block } from '../../src/block.js';
import { shops } from '../../src/shops.js';
import { street } from '../../src/street.js';
import { animateStreet, litter } from '../../src/life.js';
import { pigeons } from '../../src/pigeons.js';
import { furnishSidewalk, person } from '../../src/characters.js';
import { atmosphere } from '../../src/skyline.js';
import { washLine } from '../../src/washline.js';
import { duet } from '../../src/duet.js';
import { underways } from '../../src/underways.js';
import { stationWorks } from '../../src/station.js';
import { claudecode } from '../../src/claudecode.js';
import { scene, preload, textures, shapes } from '../../src/render.js';
import { inkwell } from '../../src/handwriting.js';
import { geometryReview } from './geometry.js';
import { trialProxies } from './proxy.js';

const records = {},
  stack = [];
const maps = {},
  geometry = {};
let parts = 0,
  moves = 0;
function argsFor(args) {
  let remaining = 120;
  try {
    const v = JSON.stringify(args, (k, x) => {
      if (typeof x === 'function' && globalThis.__namedBuilders.has(x))
        return { $builder: globalThis.__namedBuilders.get(x) };
      if (
        --remaining < 0 ||
        typeof x === 'function' ||
        typeof x === 'symbol' ||
        (x?.constructor && typeof x === 'object' && ![Object, Array].includes(x.constructor))
      )
        throw 0;
      return x === undefined ? { $undefined: true } : x;
    });
    if (v.length < 1800) return JSON.parse(v);
  } catch {}
  return null;
}
const active = () => stack.at(-1)?.id;
const review = REVIEW_GEOMETRY ? geometryReview(trialProxies) : null;
const path = () => stack.map(x => x.id);
window.trace = {
  placement(id, batch) {
    review.part(id, batch, path());
  },
  enter(id, args, seed) {
    stack.push({ id, args, seed, parts, moves, children: 0, prior: active() });
  },
  leave() {
    const call = stack.pop();
    const count = parts - call.parts;
    if (!count && call.moves === moves) return;
    const { id, prior, seed } = call;
    const parent = stack.at(-1);
    if (parent) parent.children += count;
    const r = (records[id] ??= { hits: 0 });
    r.hits++;
    if ((r.args && count <= r.count) || (r.hits > 50 && r.count !== undefined)) return;
    const args = argsFor(call.args);
    if (!args && r.count !== undefined) return;
    Object.assign(r, { count, direct: count - call.children, prior, seed, args, moves: moves - call.moves });
  },
  part() {
    parts++;
  },
  move() {
    moves++;
  },
  map(name) {
    maps[name] = stack.slice(-4).map((x) => x.id);
  },
  shape(name) {
    geometry[name] = stack.slice(-4).map((x) => x.id);
  },
};
scene.addEventListener('childadded', ({ child }) => {
  parts++;
  review?.root(child, path());
});
await inkwell();
await preload();
await block(async () => {});
for (const build of [
  shops,
  street,
  litter,
  pigeons,
  furnishSidewalk,
  washLine,
  duet,
  underways,
  stationWorks,
  claudecode,
])
  build();
if (review) {
  globalThis.__packProfiles();
  atmosphere();
  animateStreet();
  person('sal', 1.73, 0, 0, 0);
}
window.inventory = { records, maps, geometry, parts, moves, review: review?.finish(shapes, scene, records) };
