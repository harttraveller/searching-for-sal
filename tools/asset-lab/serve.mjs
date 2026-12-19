// Loopback only. The viewer has no filesystem API and never writes the game build.
import { context, formatMessages } from 'esbuild';
import { readFileSync, watch } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { builders, dependencies } from './builders.mjs';
import { images as names, read, residents } from './source.mjs';
import { fontFaces } from '../fonts.mjs';

process.chdir(fileURLToPath(new URL('../../', import.meta.url)));
const port = Number(process.env.ASSET_PORT || 4748);
const clients = new Set();
const files = new Map();
let error = '',
  revision = Date.now();
const event = () => 'data: ' + JSON.stringify({ revision, error }) + '\n\n';
function publish(message = '') {
  error = message;
  if (!error) revision++;
  for (const res of clients) res.write(event());
}

const bundler = await context({
  absWorkingDir: process.cwd(),
  entryPoints: ['tools/asset-lab/viewer.js'],
  outdir: '.local/asset-lab',
  write: false,
  bundle: true,
  format: 'esm',
  target: 'es2022',
  define: { RESIDENTS: residents() },
  plugins: [
    builders(() =>
      JSON.parse(read('tools/asset-lab/models.json')).flatMap(([key, , args, , ...setup]) => [
        key,
        ...setup,
        ...dependencies(args),
      ]),
    ),
    {
      name: 'live-preview',
      setup(build) {
        build.onEnd(async (result) => {
          if (result.errors.length) {
            publish((await formatMessages(result.errors, { kind: 'error' })).join('\n'));
            return;
          }
          for (const file of result.outputFiles) files.set('/' + file.path.split('/').pop(), file.contents);
          publish();
        });
      },
    },
  ],
});
await bundler.watch();
watch('tools/asset-lab', (_, file) => {
  if (file === 'index.html') publish(error);
});
const fonts = fontFaces();
const images = new Set(names.map((n) => '/' + n + '.webp'));
watch('art', (_, file) => {
  if (images.has('/' + file)) publish(error);
});
const server = createServer((req, res) => {
  const send = (type, value, status = 200) => {
    res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    res.end(value);
  };
  if (req.method !== 'GET' || !['127.0.0.1', 'localhost'].some((host) => req.headers.host === host + ':' + port))
    return send('text/plain', 'Local preview only', 403);
  const path = req.url.split('?')[0];
  if (path === '/events') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
    clients.add(res);
    res.on('close', () => clients.delete(res));
    return res.write(event());
  }
  if (path === '/') {
    const html = readFileSync('tools/asset-lab/index.html', 'utf8');
    return send('text/html; charset=utf-8', html.replace('BUILD_ID', revision));
  }
  if (path === '/fonts.css') return send('text/css', fonts);
  if (images.has(path)) return send('image/webp', readFileSync('art' + path));
  if (files.has(path)) return send(path.endsWith('.js') ? 'text/javascript' : 'text/css', files.get(path));
  if (path === '/viewer.js' || path === '/viewer.css')
    return send(path.endsWith('.js') ? 'text/javascript' : 'text/css', '');
  send('text/plain', 'Not found', 404);
});
server.listen(port, '127.0.0.1', () => console.log('Asset studio · http://127.0.0.1:' + port + '/'));
