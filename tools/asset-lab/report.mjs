// Join the construction census to optional per-camera submissions. Large
// intermediates stay in .local. Only the per-builder review table is portable.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { idFor } from './names.js';

const read = path => JSON.parse(readFileSync(path, 'utf8'));

export function summarizeAssets({ rows, placements, assets, nonTriangles }, catalog, capture) {
  const preview = new Set(catalog.map(([id]) => idFor(id)));
  const parents = new Map(rows.map(r => [r.id, r.parent]));
  function model(id) {
    const visited = new Set();
    while (id && !visited.has(id)) {
      visited.add(id);
      const url = idFor(id);
      if (preview.has(url)) return url;
      id = parents.get(id);
    }
    return '';
  }
  const measured = new Map();
  for (const view of capture?.batches ?? []) {
    for (const [id, stats] of Object.entries(view)) {
      const value = (measured.get(id) ?? 0) + stats.eyeTriangles + stats.otherTriangles;
      measured.set(id, value);
    }
  }
  const report = rows.map(({ id, uses, calls }) => {
    const unique = new Set(), sections = new Set(), hot = new Map();
    let instances = 0, triangles = 0, potential = 0, indexed = 0, verified = 0, trials = 0;
    let shared = 0, pooled = 0, skips = 0, dominant = '', largest = 0;
    for (const [batch, count] of uses) {
      const p = placements[batch], g = assets[p.geometry];
      unique.add(g);
      sections.add(p.section);
      instances += count;
      triangles += count * g.triangles;
      potential += count * (g.proxy.best?.saved ?? 0);
      const n = (hot.get(g) ?? 0) + count * g.triangles;
      hot.set(g, n);
      if (n > largest) { largest = n; dominant = p.kind; }
      // Do not infer which individual instances survived a camera's cull.
      // Count a shared batch once, even when a builder used it many times.
      if (p.key && measured.has(p.key)) shared += measured.get(p.key);
    }
    for (const g of unique) {
      if (g.indexed) { indexed++; verified += g.indexed.saved; }
      pooled += g.shared;
      trials += g.proxy.trials.length;
      if (g.proxy.skipped) skips++;
    }
    const points = nonTriangles.filter(r => r.path.includes(id)).length;
    const action = [
      pooled && 'share buffers', indexed && 'index trial', potential && 'inspect LOD',
      (points || skips || (uses.length && !instances)) && 'special geometry',
    ].filter(Boolean).join(' + ') || (uses.length ? 'retain' : 'logic only');
    return { id, action, calls, instances, triangles, dominant, surfaces: unique.size, indexed, verified, trials,
      potential, pooled, shared: shared || '', preview: model(id), sections: [...sections].sort().join(',') || '(none)' };
  });
  report.sort((a, b) => b.triangles - a.triangles || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const header = ['Builder', 'Review', 'Calls during construction', 'Instances', 'Full detail triangles', 'Largest geometry by triangles',
    'Geometries', 'Reindexed in trial', 'Index trial bytes saved', 'Proxy trials', 'Potential triangles removed (unapproved)',
    'Shared buffer bytes saved (separate trial)'];
  if (capture) header.push('Triangles in related named batches across replay (shared)');
  header.push('Studio preview or parent', 'Sections');
  return [header, ...report.map(({ shared, preview, sections, ...values }) =>
    [...Object.values(values), ...(capture ? [shared] : []), preview, sections])].map(r => r.join('\t')).join('\n') + '\n';
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const data = read('.local/lab/geometry.json');
  const capture = process.argv[2] && read(process.argv[2]);
  const table = summarizeAssets(data, read('tools/asset-lab/models.json'), capture);
  writeFileSync('.local/lab/review.tsv', table);
  console.log(data.rows.length, 'builders in .local/lab/review.tsv');
}
