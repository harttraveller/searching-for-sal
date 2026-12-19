import { featured, manual, originOf, idFor } from './names.js';
import recipes from './models.json';
import { prepare, buildModel } from './recipe.js';
import { parking } from '../../src/curb.js';

const groups = [
  [
    'Wildlife',
    /pigeon|squirrel|canary|sparrow|gerbil|raccoon|tortoise|hawk|geese|goldfish|tabby|dog|window-cat|monarch|beehive|bee-|butterfl|mantis|duck-armada|moths|snail|cricket|ants$|bird-feeder/,
  ],
  [
    'Cars & bicycles',
    /^(cars|cabin|street-cars|wheels|livery|drivetrain|fascia|coachwork|assets\/bicycle)|skeleton-bike/,
  ],
  ['Trains & transit', /^(riders|express|station|railway|perry|underways|headhouse|conduit)|airliner/],
  ['Instruments & audio', /^(ivories|assets\/(double-bass|microphone|drum-kit))|radio/],
  ['Village Coffee', /^(coffee|espresso|pavement-cafe)/],
  ['Side B', /^(sideb|side-b|sleeves)/],
  ['Night Owl', /^owl/],
  ['Market', /^(market|groceries)/],
  ['Luca’s', /^luca/],
  ['Toys', /^(toys|toyroom)/],
  ['Books', /^(lenox|reading|manuscript)/],
  ['Clocks & workshop', /^(timepieces|horology|brass|movement|trio|workbench|clockpost)/],
  ['Apartments', /^(homes|suites|upstairs|flats|dwelling|floors|neighbors|number45|lease)/],
  [
    'Roofs & gardens',
    /^(yards|roof|towers|loft|court|garden|vines|high-life|drying|street-gardens|street-trees|washline|flowers)/,
  ],
  ['Stairs & landings', /^(landings|halls|lifts|doorways)/],
  ['Small discoveries', /^(cc-|duet-|eggs|small)/],
  ['Architecture', /^(city|far|block|facades|skyline|ends|horizon|shopfronts|walls-in)/],
  ['Shops', /^(interiors|shops|shop-life|bakeshop|night-things|assets\/cash-register)/],
  ['Ground level', /^(ground|sweepings|archaeology|leaf-litter)/],
];
const cars = [
  'Sal’s yellow cab',
  'Estate wagon',
  'Cherry coupe',
  'Uptown taxi',
  'Film unit wagon',
  'Ivory coupe',
  'Jade sedan',
  'Silver wagon',
  'Marine coupe',
];
const words = (s) =>
  s
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[-_/]/g, ' ')
    .replace(/^./, (c) => c.toUpperCase());
const counts = new Map();
for (const [key] of recipes) {
  const fn = key.split('#')[1];
  counts.set(fn, (counts.get(fn) ?? 0) + 1);
}
export const library = [];
for (const [key, seed, args, flags, ...init] of recipes) {
  if (manual[key]) continue;
  const [file, fn] = key.split('#');
  const origin = originOf(file);
  const group = groups.find(([, pattern]) => pattern.test(origin))?.[0] ?? 'Street & city';
  const source = 'src/' + file + '.js';
  const label = words(fn) + (counts.get(fn) > 1 ? ' · ' + words(origin.split('/').at(-1)) : '');
  function add([id, name, keywords = ''], values = args) {
    const build = () => {
      for (const f of init) prepare(f, values);
      buildModel(key, seed, values);
    };
    library.push({
      id,
      name,
      keywords,
      group,
      source,
      fn,
      flags,
      build,
      featured: !!featured[key] || key === 'street-cars#car',
      images: ['wood', 'stone', 'road', 'brick', 'faces', 'neighbours', 'sal', 'salFace'],
    });
  }
  if (key === 'street-cars#car') {
    Object.entries(parking).forEach(([id, [x, z, c, plate, taxi]], i) =>
      add(
        ['car-' + id, cars[i], 'car vehicle ' + plate + (taxi ? ' taxi cab' : '')],
        [x, z, c, Math.PI, !!taxi, i, plate],
      ),
    );
  } else if (key === 'duet-gerbil-engine#gerbilEngine') {
    add(['gerbil', 'Gerbil', 'hamster wheel'], ['gerbil']);
    add(featured[key], ['engine']);
    add(['gerbil-panel', 'Engine access panel', 'hamster'], []);
  } else add(featured[key] ?? [idFor(key), label, fn === 'upright' ? 'piano' : '']);
}
library.sort(
  (a, b) =>
    Number(b.featured) - Number(a.featured) || a.group.localeCompare(b.group) || a.name.localeCompare(b.name),
);
