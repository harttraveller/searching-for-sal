// Shared by the offline check and the viewer. Some setup steps depend on the
// specimen. A bee's flight path, for instance, is built from real flower heads.
import builders from 'studio:builders';
import { studioSeed } from '../../src/render.js';

export function prepare(name, args) {
  if (name === 'drying#weave') {
    builders[name]('geese');
    builders[name]('towel');
  } else if (name === 'street-gardens#flowers') {
    builders[name](args[0], args[1], 9, 0xffbb35);
  } else builders[name]();
}
export function buildModel(key, seed, args) {
  studioSeed(seed);
  const values = JSON.parse(JSON.stringify(args), (_, v) =>
    v?.$undefined ? undefined : v?.$builder ? builders[v.$builder] : v,
  );
  builders[key](...values);
  // The twine alone is thinner than a pixel. Include its attachment.
  if (key === 'duet-tree-kite#hanging') builders['duet-tree-kite#spool']();
}
