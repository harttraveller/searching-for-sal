import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [, , , dir, mode] = process.argv;
const runtime = mode === 'runtime';
const exact = mode === 'exact';
export const output = join(dir, mode + '.html');
export const options = runtime
  ? { sourcemap: 'external', outfile: 'game.js', sourcesContent: false }
  : { metafile: true };
export const meter = runtime ? readFileSync('tests/budget.js', 'utf8') : '';

const stages = {};
let last = performance.now();
export function mark(stage) {
  const now = performance.now();
  stages[stage] = now - last;
  last = now;
}
export function instrument(entry) {
  if (!runtime && !exact) return entry;
  // Preserve line numbers for the source map. Fail loudly if a hook moves.
  function insert(from, to) {
    if (entry.split(from).length !== 2) throw Error('Update profiler hook for ' + from);
    entry = entry.replace(from, () => to);
  }
  insert('if (playing && quality > 0.64)', 'if (false)');
  insert('        newRound(0);', '        newRound(0, hides[0][0]);');
  if (exact) {
    // Allow the world builder to yield normally. Only the game loop is manual.
    const loop = 'requestAnimationFrame(frame);';
    if (entry.split(loop).length !== 3) throw Error('Update replay frame hooks');
    return entry.replaceAll(loop, '') + '\n' + readFileSync('tools/profile/exact.js', 'utf8');
  }
  insert('function frame(now) {', 'function frame(now) { perfBegin(now);');
  insert('    last = now;\n    requestAnimationFrame(frame);', '    perfEnd(); last = now;\n    requestAnimationFrame(frame);');
  insert('    run();', '    perfMeasure(part, run);');
  insert('      drawView();\n      // Resolution', "      perfMeasure('draw', drawView);\n      // Resolution");
  insert('    done += share;', '    perfStage(name); done += share;');
  return entry + '\n' + readFileSync('tools/profile/browser.js', 'utf8');
}
export function javascript(source) {
  if (!runtime) return source.outputFiles[0].contents;
  writeFileSync(join(dir, 'game.js.map'), source.outputFiles.find(f => f.path.endsWith('.map')).contents);
  return source.outputFiles.find(f => f.path.endsWith('.js')).text + '\n//# sourceURL=sal-profile.js';
}
export function finish(source, html, images, sounds) {
  if (runtime || exact) return;
  mark('Write HTML');
  const inputs = Object.values(source.metafile.outputs)[0].inputs;
  const modules = Object.entries(inputs).map(([file, data]) => ({
    file: file === '<stdin>' ? 'src/main.js' : file, bytes: data.bytesInOutput,
  }));
  const assets = Object.entries({ ...images, ...sounds }).map(([name, data]) => ({ name, bytes: data.length }));
  for (const rows of [modules, assets]) rows.sort((a, b) => b.bytes - a.bytes);
  writeFileSync(join(dir, 'build.json'), JSON.stringify({
    stages, modules, assets, htmlBytes: Buffer.byteLength(html), peakRssKiB: process.resourceUsage().maxRSS,
  }));
}
