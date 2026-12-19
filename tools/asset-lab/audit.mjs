import { build } from 'esbuild';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { connect, patience } from '../claude/lib.mjs';
import { read, images, residents } from './source.mjs';
import { builders, dependencies } from './builders.mjs';
import { fontFaces } from '../fonts.mjs';
const { records } = JSON.parse(read('.local/lab/inventory.json'));
const init = JSON.parse(read('tools/asset-lab/setup.json'));
const jobs = Object.entries(records)
  .filter(([id, v]) => v.args && v.count < 12500)
  .map(([id, v]) => [id, v.seed, v.args, init[id] ?? []])
  .sort();
const bundle = await build({
  entryPoints: ['tools/asset-lab/audit.js'],
  format: 'esm',
  bundle: true,
  write: false,
  define: { RESIDENTS: residents() },
  plugins: [
    builders(
      jobs.flatMap(([id, , args, init]) => [id, ...init, ...dependencies(args)]),
      { audit: true },
    ),
  ],
});
const art = Object.fromEntries(images.map((x) => [x, '../../art/' + x + '.webp']));
const html =
  '<!doctype html><style>' +
  fontFaces() +
  '</style><canvas id="view"></canvas><script>window.art=' +
  JSON.stringify(art) +
  ';window.jobs=' +
  JSON.stringify(jobs) +
  '</script><script type=module>' +
  bundle.outputFiles[0].text.replaceAll('</script', '<\\/script') +
  '</script>';
writeFileSync('.local/lab/audit.html', html);
const browser = await connect(),
  page = await browser.newPage();
try {
  const failure = new Promise((_, reject) => page.on('pageerror', reject));
  await Promise.race([
    failure,
    page.goto(pathToFileURL(resolve('.local/lab/audit.html')).href, {
      waitUntil: 'domcontentloaded',
      timeout: patience,
    }),
  ]);
  await Promise.race([failure, page.waitForFunction(() => window.results, { timeout: patience })]);
  const results = await page.evaluate(() => window.results);
  writeFileSync('.local/lab/audit.json', JSON.stringify(results, null, 1));
  console.log(
    Object.keys(results).length,
    'tested',
    Object.values(results).filter((v) => v.size && !v.missing).length,
    'passed',
  );
} finally {
  await page.close();
  browser.disconnect();
}
