export function distribution(values) {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  const n = sorted.length;
  if (!n) return null;
  const at = p => sorted[Math.ceil(p * n) - 1];
  return { n, mean: sorted.reduce((a,b) => a + b, 0) / n, median: at(.5), p95: at(.95), p99: at(.99), max: at(1) };
}

export function summarize(rows) {
  const metric = key => distribution(rows.map(r => r[key]));
  const interval = metric('intervalMs');
  const names = key => [...new Set(rows.flatMap(r => Object.keys(r[key])))];
  const parts = names('parts').map(name => ({
    name, ...distribution(rows.map(r => r.parts[name] ?? 0)),
  })).sort((a, b) => b.p95 - a.p95);
  const passes = names('passes').map(name => {
    const stats = key => distribution(rows.map(r => r.passes[name]?.[key] ?? 0));
    return { name, ms: stats('ms'), calls: stats('calls'), triangles: stats('triangles'), renders: stats('renders') };
  });
  return {
    fps: 1000 / interval.mean, interval, work: metric('workMs'), gpu: metric('gpuMs'),
    over20ms: rows.filter(r => r.intervalMs > 20).length,
    over34ms: rows.filter(r => r.intervalMs > 34).length,
    heap: metric('heap'), calls: metric('calls'), triangles: metric('triangles'), parts, passes,
    worst: rows.map((r, index) => ({ index, ...r })).sort((a,b) => b.intervalMs - a.intervalMs).slice(0, 5),
  };
}

// Charge a native or Three.js leaf sample once to the closest game caller.
export function hotspots(profile, map, mainLines) {
  const self = new Map(), game = new Map();
  const nodes = new Map(profile.nodes.map(n => [n.id, n]));
  const add = (table, key, hits) => table.set(key, (table.get(key) || 0) + hits);
  function visit(id, caller) {
    const { callFrame: f, children, hitCount } = nodes.get(id);
    const loc = f.url.endsWith('sal-profile.js') && map.findEntry(f.lineNumber, f.columnNumber);
    const appended = loc?.originalSource === '<stdin>' && loc.originalLine >= mainLines;
    const file = appended ? 'tools/profile/browser.js' :
      loc?.originalSource === '<stdin>' ? 'src/main.js' : loc?.originalSource;
    const line = loc?.originalLine + 1 - (appended ? mainLines : 0);
    const label = file ? file + ':' + line + ' ' + (loc.name || f.functionName || '(anonymous)') : f.functionName || '(anonymous)';
    if (file?.startsWith('src/')) caller = label;
    if (hitCount && f.functionName !== '(idle)') {
      add(self, label, hitCount);
      if (caller) add(game, caller, hitCount);
    }
    for (const child of children || []) visit(child, caller);
  }
  visit(profile.nodes[0].id);
  const rank = table => [...table].sort((a,b) => b[1]-a[1]).slice(0, 50);
  return { self: rank(self), game: rank(game) };
}
