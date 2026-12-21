// A sun list mixes buildings, moving parts, translucent cutouts and plants.
// Compare the actual indexed draws after culling and resolving texture
// bindings. The camera, time and object transforms live in shared buffers,
// so their contents can change without recording new commands.
export function createSunBundles(device, world, pipeline) {
  const lists = new WeakMap();
  const offsets = new Uint32Array(1);
  function record(draws, length) {
    const bundle = device.createRenderBundleEncoder({
      label: 'Sun casters', colorFormats: [], depthStencilFormat: 'depth16unorm',
    });
    bundle.setPipeline(pipeline);
    bundle.setVertexBuffer(0, world.vertices);
    bundle.setIndexBuffer(world.indices, world.indexFormat ?? 'uint32');
    let recipe, paint, grain;
    for (let i = 0; i < length; i++) {
      const d = draws[i];
      if (recipe !== d.recipe) bundle.setBindGroup(0, (recipe = d.recipe), offsets);
      if (paint !== d.paint) bundle.setBindGroup(1, (paint = d.paint));
      if (grain !== d.grain) bundle.setBindGroup(2, (grain = d.grain));
      bundle.drawIndexed(d.n, d.count, d.first, d.base, d.instance);
    }
    return bundle.finish();
  }
  return function begin(list) {
    let pages = lists.get(list);
    if (!pages) lists.set(list, (pages = []));
    const bundles = [];
    let index = 0, length = 0, saved = 0, recorded = 0;
    function draw(recipe, paint, grain, n, count, first, base, instance) {
      const page = (pages[index] ??= { draws: [] });
      const d = page.draws[length];
      if (!d || d.recipe !== recipe || d.paint !== paint || d.grain !== grain ||
          d.n !== n || d.count !== count || d.first !== first || d.base !== base || d.instance !== instance) {
        page.draws[length] = { recipe, paint, grain, n, count, first, base, instance };
        // Invalidate immediately. If a later caster throws, a retry must
        // never pair the new draw list with the old bundle.
        page.bundle = null;
      }
      length++;
    }
    // End at stable scene boundaries. A change in visibility cannot shift
    // every subsequent draw into a different page.
    function endPage() {
      const page = pages[index++];
      if (!page) return;
      if (page.draws.length !== length || !page.bundle) {
        page.bundle = null;
        page.draws.length = length;
        page.bundle = length ? record(page.draws, length) : null;
        recorded += length;
      } else saved += length;
      if (length) bundles.push(page.bundle);
      length = 0;
    }
    function finish(pass) {
      endPage();
      pages.length = index;
      if (bundles.length) pass.executeBundles(bundles);
      return { saved, recorded };
    }
    return { draw, endPage, finish };
  };
}
