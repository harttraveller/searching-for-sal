import { build } from 'esbuild';
import { writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve, relative } from 'node:path';
import { fontFaces } from '../fonts.mjs';
import { read, images, functions, residents, sources } from './source.mjs';
import { connect, patience } from '../claude/lib.mjs';

const definitions = {};
const geometry = process.argv.includes('--geometry');
for (const file of sources()) {
  const code = read('src/' + file);
  for (const [name, node] of functions(code)) definitions[file.slice(0, -3) + '#' + name] = node.loc.start.line;
}
function instrument(file) {
  let code = read('src/' + file);
  if (file === 'render.js') {
    if (geometry) {
      const start = 'const slot = batch.count++ % 32;';
      if (code.split(start).length !== 2) throw Error('Update asset placement hook');
      code = code.replace(start, 'window.trace?.placement(id, batch); ' + start);
      code += '\nglobalThis.__packProfiles = packProfiles;';
    }
    code = code
      .replace(/(export function add\(.*?\) \{)/, '$1 window.trace?.part();')
      .replace(/(export function animateParts\(.*?\) \{)/, '$1 window.trace?.move();')
      .replace(/(export function canvas\(.*?\) \{)/, '$1 window.trace?.map(name);')
      .replace('export const shapes = {', 'export const shapes = new Proxy({')
      .replace(
        /(export const shapes = new Proxy\(\{[\s\S]*?)\n\};/,
        '$1\n},{set(t,k,v){window.trace?.shape(k);t[k]=v;return true}});',
      );
    return code + '\nglobalThis.__seed=()=>seed;';
  }
  const edits = [],
    registrations = [];
  // Keep function arguments by identity, never by serializing executable code.
  // Closures without a module binding still belong to their enclosing model.
  for (const [name, node] of functions(code)) {
    if (node.async || node.generator) continue;
    const { body } = node;
    const args =
      node.type === 'ArrowFunctionExpression'
        ? '[' + node.params.map((n) => n.name || n.left?.name || 'undefined').join(',') + ']'
        : 'Array.from(arguments)';
    const block = body.type === 'BlockStatement';
    const id = file.slice(0, -3) + '#' + name;
    registrations.push('globalThis.__namedBuilders.set(' + name + ',' + JSON.stringify(id) + ');');
    const pre = 'globalThis.trace?.enter(' + JSON.stringify(id) + ',' + args + ',globalThis.__seed());try{';
    const post = '}finally{globalThis.trace?.leave()}';
    edits.push(
      [body.start + Number(block), block ? pre : '{' + pre + 'return ('],
      [body.end - Number(block), block ? post : ');' + post + '}'],
    );
  }
  for (const [i, value] of edits.reverse()) code = code.slice(0, i) + value + code.slice(i);
  return code + '\n' + 'globalThis.__namedBuilders ??= new WeakMap();\n' + registrations.join('\n');
}
const bundle = await build({
  entryPoints: ['tools/asset-lab/trace.js'],
  format: 'esm',
  bundle: true,
  write: false,
  define: { RESIDENTS: residents(), REVIEW_GEOMETRY: JSON.stringify(geometry) },
  plugins: [
    {
      name: 'inventory',
      setup(b) {
        b.onLoad({ filter: /\/src\/.*\.js$/ }, ({ path }) => {
          const file = relative('src', path);
          if (!file.startsWith('..')) return { contents: instrument(file) };
        });
      },
    },
  ],
});
mkdirSync('.local/lab', { recursive: true });

const art = Object.fromEntries(images.map((x) => [x, '../../art/' + x + '.webp']));
writeFileSync(
  '.local/lab/trace.html',
  '<!doctype html><style>' +
    fontFaces() +
    '</style><canvas id="view"></canvas><script>window.art=' +
    JSON.stringify(art) +
    '</script><script type=module>' +
    bundle.outputFiles[0].text.replaceAll('</script', '<\\/script') +
    '</script>',
);
const browser = await connect(),
  page = await browser.newPage();
try {
  const failure = new Promise((_, reject) => page.on('pageerror', reject));
  await Promise.race([
    failure,
    page.goto(pathToFileURL(resolve('.local/lab/trace.html')).href, {
      waitUntil: 'domcontentloaded',
      timeout: patience,
    }),
  ]);
  await Promise.race([failure, page.waitForFunction(() => window.inventory, { timeout: patience })]);
  const inventory = await page.evaluate(() => window.inventory);
  const { records, parts, moves } = inventory;
  if (geometry) {
    const { rows, placements, assets } = inventory.review;
    writeFileSync('.local/lab/geometry.json', JSON.stringify(inventory.review));
    console.log(placements.length, 'batches and scene meshes,', assets.length, 'distinct geometries');
  } else writeFileSync('.local/lab/inventory.json', JSON.stringify({ definitions, ...inventory }));
  console.log(
    Object.keys(definitions).length,
    'functions,',
    Object.keys(records).length,
    'builders,',
    parts,
    'parts,',
    moves,
    'animations',
  );
} finally {
  await page.close();
  browser.disconnect();
}
