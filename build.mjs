import { build } from 'esbuild';
import { readFileSync as read, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fontFaces, fontWait, fontLicences } from './tools/fonts.mjs';
// Only the profiling CLI requests a private output or game instrumentation.
const profile = process.argv[2] === '--profile' ? await import('./tools/profile/build.mjs') : null;
const test = process.argv.includes('--test');
const gpu = process.argv.includes('--webgpu');
if (test || gpu) mkdirSync('.local', { recursive: true });
// Keep the manuscripts out of the game. Only the five physical design
// choices at the end of each portrait are needed by the renderer.
const archive = {};
for (const file of readdirSync('docs/people').filter((f) => f.endsWith('.md') && f !== 'ruth.md')) {
  const story = read('docs/people/' + file, 'utf8');
  const record = story.match(/<!-- keepsake (\[.*\]) -->/);
  if (!record || !story.includes('<!-- page -->')) throw Error('Missing design record in ' + file);
  archive[file.slice(0, -3)] = JSON.parse(record[1]);
}
const entry = read('src/main.js', 'utf8') + (test ? '\n' + read('tests/probe.js', 'utf8') : '');
profile?.mark('Residents and entry');
const source = await build({
  ...profile?.options,
  stdin: { contents: profile?.instrument(entry) ?? entry, resolveDir: process.cwd() + '/src' },
  // The debug mode shows when the file was made, so a stale copy is obvious.
  define: {
    RESIDENTS: JSON.stringify(archive),
    BUILD: JSON.stringify(new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16).replace('T', ' ')),
  },
  bundle: true,
  write: false,
  minify: true,
  target: 'es2022',
  legalComments: 'none',
});
profile?.mark('Bundle and minify');
const code = gzipSync(profile?.javascript(source) ?? source.outputFiles[0].contents, { level: 9 }).toString('base64');
profile?.mark('Gzip and encode');
const images = {};
for (const name of readdirSync('art').filter(
  (x) =>
    x.endsWith('.webp') &&
    !['sky.webp', 'citizens.webp', 'flowers.webp', 'leaves.webp', 'market.webp'].includes(x),
)) {
  images[name.split('.')[0]] = 'data:image/webp;base64,' + read('art/' + name).toString('base64');
}
const sounds = {};
for (const file of readdirSync('art/sound').filter((name) => name.endsWith('.mp3'))) {
  sounds[file.split('.')[0]] = read('art/sound/' + file).toString('base64');
}
profile?.mark('Read and encode art and audio');
// Bounded lines keep the portable build usable in code editors.
const chunks = (s) =>
  s
    .match(/.{1,3072}/g)
    .map((x) => JSON.stringify(x))
    .join('+\n');
const data = (o) =>
  '{\n' +
  Object.entries(o)
    .map(([k, v]) => JSON.stringify(k) + ':' + chunks(v))
    .join(',\n') +
  '\n}';
const budget = profile?.measureGPU || test
  ? `(${(await import('./tools/profile/gpu-meter.mjs')).installGpuMeter})(${!!profile?.measureGPU});\n${read('tests/budget.js', 'utf8')}`
  : '';
const meter = profile?.measureGPU ? budget : test ? `if(location.search==='?budget'){\n${budget}\n}` : '';
const js = `${meter}
window.addEventListener('error',e=>{const el=document.querySelector('#loading');if(el)el.textContent='Could not start the game. '+e.message;});
window.art=${data(images)};
window.field=${data(sounds)};
(async()=>{try{
${fontWait}
const bytes = Uint8Array.from(atob(${chunks(code)}), c=>c.charCodeAt(0));
const source=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
const script=document.createElement('script');script.textContent=source;document.body.append(script)
}catch(err){document.querySelector('#loading').textContent=err.message;console.error(err)}})()`;
const html = read('src/page.html', 'utf8')
  .replace('/*styles*/', () => fontFaces() + read('src/style.css', 'utf8'))
  .replace('/*game*/', () => js)
  .replace('</body>', () => `<!--${read('node_modules/three/LICENSE', 'utf8')}-->\n<!--${fontLicences()}-->\n</body>`);
profile?.mark('Assemble HTML and fonts');
const gameFile = gpu ? (test ? '.local/test-webgpu.html' : '.local/webgpu.html') : (test ? '.local/test.html' : 'index.html');
writeFileSync(profile?.output ?? gameFile, html);
profile?.finish(source, html, images, sounds);
console.log(
  'Code (gzip + base64)',
  code.length,
  'images (base64)',
  JSON.stringify(images).length,
  'audio (base64)',
  JSON.stringify(sounds).length,
  'HTML bytes',
  Buffer.byteLength(html),
);
