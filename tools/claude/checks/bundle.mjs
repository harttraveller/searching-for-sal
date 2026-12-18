// Bundles the game in memory, writing nothing, to find syntax and import
// errors in seconds (a world build in a browser takes minutes).
//   node tools/claude/checks/bundle.mjs            the game and tests/probe.js
//   node tools/claude/checks/bundle.mjs --review   the same with tools/claude/probe-extra.js
//   node tools/claude/checks/bundle.mjs --root /path/to/another/checkout
import { readFileSync as read } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const at = process.argv.indexOf('--root');
const root = at > 0 ? path.resolve(process.argv[at + 1]) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const review = process.argv.includes('--review');
const { build } = await import(pathToFileURL(path.join(root, 'node_modules/esbuild/lib/main.js')).href);
let entry = read(root + '/src/main.js', 'utf8') + '\n' + read(root + '/tests/probe.js', 'utf8');
if (review) entry += '\n' + read(root + '/tools/claude/probe-extra.js', 'utf8');
try {
  const r = await build({ stdin: { contents: entry, resolveDir: root + '/src' }, define: { RESIDENTS: '{}', BUILD: '"x"' }, bundle: true, write: false, minify: false, target: 'es2022', legalComments: 'none', logLevel: 'warning' });
  // The review bundle always has one warning: the probe's direct eval.
  console.log(review ? 'review bundle ok' : 'bundle ok', r.outputFiles[0].contents.length, 'bytes', r.warnings.length, 'warnings');
} catch (e) {
  console.log(review ? 'review bundle FAILED' : 'bundle FAILED');
  process.exit(1);
}
