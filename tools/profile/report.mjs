import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(new URL('../claude/package.json', import.meta.url));

export async function compare(report, dir, baseline) {
  const old = JSON.parse(readFileSync(join(baseline, 'report.json'), 'utf8'));
  const diff = { wallMs: report.wallMs - old.wallMs, htmlBytes: report.build.htmlBytes - old.build.htmlBytes };
  if (!report.startup) return diff;
  if (report.sampling !== old.sampling || report.chrome !== old.chrome || report.frames !== old.frames ||
      ['renderer','width','height','quality','reduced'].some(k => report.startup[k] !== old.startup?.[k]) ||
      report.scenes.length !== old.scenes.length)
    throw Error('Baseline browser, settings or scene count differ');
  const sharp = require('sharp');
  diff.startupMs = report.startup.buildTimes.at(-1)[1] - old.startup.buildTimes.at(-1)[1];
  diff.scenes = [];
  for (const [i, s] of report.scenes.entries()) {
    const prev = old.scenes[i];
    if (JSON.stringify(s.view) !== JSON.stringify(prev.view) ||
        ['width','height','quality'].some(k => s[k] !== prev[k])) throw Error('Baseline view or resolution differs at ' + i);
    const pixels = path => sharp(join(path, i + '.png')).removeAlpha().raw().toBuffer();
    const a = await pixels(dir), b = await pixels(baseline);
    if (a.length !== b.length) throw Error('Screenshot dimensions changed');
    let changed = 0;
    for (let j = 0; j < a.length; j += 3)
      if (Math.max(...[0,1,2].map(k => Math.abs(a[j+k] - b[j+k]))) > 16) changed++;
    diff.scenes.push({
      changedPct: 300 * changed / a.length,
      fps: s.stats.fps - prev.stats.fps,
      p95Ms: s.stats.interval.p95 - prev.stats.interval.p95,
      workMs: s.stats.work.mean - prev.stats.work.mean,
      heapBytes: s.memory.heap - prev.memory.heap,
      calls: s.stats.calls.mean - prev.stats.calls.mean,
      triangles: s.stats.triangles.mean - prev.stats.triangles.mean,
    });
  }
  return diff;
}

const fmt = n => n.toFixed(1);
const mb = n => fmt((n || 0) / 1e6);
const ranking = rows => rows.slice(0, 8).map(([name, hits]) => '  ' + hits + '  ' + name).join('\n');
const cpu = data => data ? ranking(data.self) + '\nNearest game callers (includes library and native work)\n' + ranking(data.game) : 'Sampling disabled';
export function summary({ build, wallMs, startup, scenes, delta }) {
  const lines = ['Packaging ' + fmt(wallMs) + ' ms, HTML ' + mb(build.htmlBytes) + ' MB'];
  for (const [name, ms] of Object.entries(build.stages).sort((a,b) => b[1]-a[1]))
    lines.push('  ' + fmt(ms) + ' ms  ' + name);
  lines.push('Largest bundled modules (bytes before gzip)');
  for (const m of build.modules.slice(0, 6)) lines.push('  ' + m.bytes + '  ' + m.file);
  if (startup) {
    lines.push('', startup.renderer, 'World startup (elapsed ms, cumulative JS heap and tracked GPU MB)');
    for (const [name, ms] of startup.buildTimes) {
      const m = startup.stages.find(s => s.name === name)?.memory;
      lines.push('  ' + ms + '  ' + name + (m ? '  heap ' + mb(m.heap) + ', GPU ' + mb((m.textures || 0)+(m.buffers || 0)+(m.targets || 0)) : ''));
    }
    lines.push('Startup CPU self samples', cpu(startup.cpu));
  }
  for (const [i, scene] of scenes.entries()) {
    const { stats: s, memory: m } = scene;
    lines.push('', i + ' ' + (scene.view.name || '') + ' ' + scene.width + 'x' + scene.height,
      fmt(s.fps) + ' FPS, p50/p95/p99/max ms ' + [s.interval.median,s.interval.p95,s.interval.p99,s.interval.max].map(fmt).join('/'),
      s.over20ms + '/' + s.interval.n + ' over 20 ms, ' + s.over34ms + ' over 34 ms',
      'p95 callback ' + fmt(s.work.p95) + ' ms, GPU ' + (s.gpu ? fmt(s.gpu.p95) + ' ms (' + s.gpu.n + ' samples)' : 'unavailable'),
      'p95 ms by system  ' + s.parts.slice(0,6).map(p => p.name + ' ' + fmt(p.p95)).join(', '),
      'Mean indirect commands / candidate triangles / draw CPU ms per frame');
    for (const p of s.passes) lines.push('  ' + p.name + '  ' + [p.calls.mean,p.triangles.mean,p.ms.mean].map(fmt).join(' / '));
    lines.push('MB  ' + ['heap','textures','buffers','imageBytes','audio'].map(k => k + ' ' + mb(m[k])).join(', '),
      'CPU self samples', cpu(scene.cpu));
  }
  if (delta) lines.push('', 'Change vs baseline (current minus previous). Review both PNGs.', JSON.stringify(delta, (k,v) => typeof v === 'number' ? +v.toFixed(3) : v, 2));
  return lines.join('\n') + '\n';
}
