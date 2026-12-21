// Field notes, end to end, with real key presses in the minified build.
//   node tools/claude/checks/notes.mjs [--file .local/test.html]
// Starts its own catcher on a spare port with a scratch folder, files a
// note, a wordless view and a cancelled note, then tries to plant notes the
// ways another site might.
import { connect, root, arg, until } from '../lib.mjs';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, statSync } from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const file = arg('file', '.local/test.html');
const port = 4750 + Math.floor(Math.random() * 40);
const dir = mkdtempSync(path.join(os.tmpdir(), 'sal-notes-'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, detail = '') => {
  results.push(ok);
  console.log((ok ? 'ok    ' : 'FAIL  ') + name + (detail ? '  ' + detail : ''));
};
const catcher = spawn('node', ['tools/reports.mjs', '--port', port, '--dir', dir, '--file', file], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let said = '';
catcher.stdout.on('data', (d) => (said += d));
catcher.stderr.on('data', (d) => (said += d));
await sleep(700);
const base = 'http://127.0.0.1:' + port;
const listing = () => readdirSync(dir).sort();
const post = (body, headers = {}) =>
  new Promise((done) => {
    const data = typeof body === 'string' ? body : JSON.stringify(body);
    const req = http.request({ host: '127.0.0.1', port, path: '/note', method: 'POST', headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(data), ...headers } }, (res) => {
      let text = '';
      res.on('data', (d) => (text += d));
      res.on('end', () => done({ code: res.statusCode, text, cors: res.headers['access-control-allow-origin'] }));
    });
    req.on('error', (e) => done({ code: 0, text: e.message }));
    req.end(data);
  });
const dimensions = (f) => {
  const out = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', f]).toString();
  return [+out.match(/pixelWidth: (\d+)/)[1], +out.match(/pixelHeight: (\d+)/)[1]];
};

const browser = await connect();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => m.type() === 'error' && errors.push('console.error: ' + m.text().slice(0, 300)));
page.on('response', (r) => r.status() >= 400 && errors.push(r.status() + ' ' + r.request().method() + ' ' + r.url()));
try {
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  await page.goto(base + '/', { waitUntil: 'load' });
  await page.bringToFront();
  await until(page, () => !document.querySelector('#loading') && !!window.probe);
  const token = await page.evaluate(() => window.salNotes.token);
  const state = () =>
    page.evaluate(() => ({
      hud: document.querySelector('#fieldhud')?.textContent,
      open: document.querySelector('#fieldnote')?.open,
      timer: document.querySelector('#timer span').textContent,
      note: document.querySelector('#note').hidden ? null : document.querySelector('#note').textContent,
      kind: document.querySelector('#fieldnote [aria-pressed=true]')?.dataset.kind,
      focus: document.activeElement?.tagName,
      to: document.querySelector('#fieldnote .to')?.textContent,
      img: document.querySelector('#fieldnote img')?.naturalWidth,
    }));
  // Stand at the toy shop window and start the clock with a real step.
  await page.evaluate(() => window.probe.at(13.2, -3.6, -1.2, 0.05, 0));
  await page.keyboard.down('KeyW');
  await sleep(1200);
  await page.keyboard.up('KeyW');
  await sleep(700);
  let s = await state();
  check('the HUD shows where you stand', /x \S+ {2}z \S+ {2}y \S+ · \d+° [NESW]+ · 1\.75 m · .+ · \d+ fps · built \d\d:\d\d/.test(s.hud || ''), JSON.stringify(s.hud));

  // 1. A note with words.
  const before = s.timer;
  await page.keyboard.press('KeyB');
  await sleep(500);
  s = await state();
  check('B opens the note with the cursor in the box', s.open && s.focus === 'TEXTAREA' && s.kind === 'issue' && s.img > 600, JSON.stringify({ open: s.open, focus: s.focus, kind: s.kind, img: s.img, to: s.to }));
  await sleep(2300);
  check('the game holds still while you write', (await state()).timer === before || (await state()).timer === s.timer, (await state()).timer + ' after 2.3 s, was ' + s.timer);
  await page.keyboard.type('The shelf boxes repeat: rocket, bunny, robot, sailor');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  s = await state();
  check('Tab changes the kind, typing b or f does not leak to the game', s.kind === 'idea' && s.open, s.kind);
  await page.keyboard.press('Enter');
  await sleep(1200);
  s = await state();
  let files = listing();
  check('Enter files it and says where', files.length === 2 && /^Filed in .+\.md$/.test(s.note || '') && !s.open, JSON.stringify(s.note) + ' ' + JSON.stringify(files));
  const md = files.find((f) => f.endsWith('.md')),
    jpg = files.find((f) => f.endsWith('.jpg'));
  const text = md ? readFileSync(path.join(dir, md), 'utf8') : '';
  check('the page has the words, the kind, the place and a retake line', /^# The shelf boxes repeat/.test(text) && text.includes('**Kind:** idea') && /\*\*Feet:\*\* x \S+, y \S+, z \S+/.test(text) && /\*\*Retake:\*\* `\{"name":"note-/.test(text) && text.includes('](' + jpg + ')') && /\*\*Looking at:\*\*/.test(text));
  const retake = JSON.parse(text.match(/\*\*Retake:\*\* `([^`]+)`/)?.[1] ?? '{}');
  check('the retake includes street time and the hour of day', Number.isFinite(retake.t) && retake.hour >= 0 && retake.hour <= 24);
  console.log(text.split('\n').map((l) => '        | ' + l).join('\n'));
  if (jpg) {
    const [w, h] = dimensions(path.join(dir, jpg));
    const kb = Math.round(statSync(path.join(dir, jpg)).size / 1024);
    check('the picture is the view plus its caption strip', w === 1280 && h > 720 && kb > 60, w + ' × ' + h + ', ' + kb + ' KB');
  }
  await sleep(600);
  const t1 = (await state()).timer;
  await page.keyboard.down('KeyW');
  await sleep(2200);
  await page.keyboard.up('KeyW');
  check('the game runs again after filing', (await state()).timer !== t1, t1 + ' → ' + (await state()).timer);

  // 2. The view alone.
  await page.keyboard.down('ShiftLeft');
  await page.keyboard.press('KeyB');
  await page.keyboard.up('ShiftLeft');
  await sleep(1200);
  s = await state();
  files = listing();
  check('Shift+B files the view with no form', files.length === 4 && !s.open && files.some((f) => /-view\.md$/.test(f)), JSON.stringify(files));

  // 3. Changing your mind.
  await page.keyboard.press('KeyB');
  await sleep(400);
  await page.keyboard.type('never mind');
  await page.keyboard.press('Escape');
  await sleep(600);
  s = await state();
  const t2 = s.timer;
  await page.keyboard.down('KeyW');
  await sleep(2200);
  await page.keyboard.up('KeyW');
  const menu = await page.evaluate(() => document.querySelector('#panel').open);
  check('Esc drops the note, files nothing and does not open the menu', listing().length === 4 && !s.open && !menu && (await state()).timer !== t2, 'menu ' + menu + ', ' + t2 + ' → ' + (await state()).timer);

  // 4. A note over the pause menu returns to the menu.
  await page.keyboard.press('Escape');
  await sleep(500);
  await page.keyboard.press('KeyB');
  await sleep(500);
  const both = await page.evaluate(() => [document.querySelector('#panel').open, document.querySelector('#fieldnote').open]);
  await page.keyboard.press('Escape');
  await sleep(500);
  const after = await page.evaluate(() => [document.querySelector('#panel').open, document.querySelector('#fieldnote').open]);
  check('B over the pause menu opens the note and Esc returns to the menu', both[0] && both[1] && after[0] && !after[1], JSON.stringify({ both, after }));
  await page.keyboard.press('Escape');
  await sleep(400);

  // 5. Ways another site might try to plant a note.
  const tiny = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==';
  const good = { token, name: 'planted', image: tiny, page: '# planted\n' };
  let r = await post({ ...good, token: 'x'.repeat(36) });
  check('a wrong key is refused', r.code === 403, r.code + ' ' + r.text);
  r = await post(good, { host: 'evil.example:' + port });
  check('a foreign Host name is refused (DNS rebinding)', r.code === 403, r.code + ' ' + r.text);
  r = await post(good, { origin: 'http://evil.example' });
  check('a foreign Origin is refused', r.code === 403 && !r.cors, r.code + ' ' + r.text);
  r = await post(JSON.stringify(good), { 'content-type': 'text/plain' });
  check('a form-style post is refused', r.code === 415, r.code + ' ' + r.text);
  r = await post({ ...good, image: 'data:text/html;base64,PGh0bWw+' });
  check('a picture that is not a JPEG is refused', r.code === 400, r.code + ' ' + r.text);
  r = await post({ ...good, name: '../../../escape/../x' });
  const inside = listing();
  check('a name with ../ stays in the folder', r.code === 200 && inside.includes('escape-x.md') && inside.length === 6, r.text + ' ' + JSON.stringify(inside.filter((f) => f.includes('escape'))));
  r = await post({ ...good, name: 'escape-x' });
  check('a second note of the same name does not overwrite', r.code === 200 && listing().includes('escape-x-2.md'), r.text);
  const other = await fetch(base + '/package.json');
  const up = await new Promise((done) => http.get({ host: '127.0.0.1', port, path: '/../package.json' }, (res) => done(res.statusCode)));
  check('nothing but the game is served', other.status === 404 && up === 404, other.status + ' ' + up);
  const preflight = await fetch(base + '/note', { method: 'OPTIONS', headers: { origin: 'http://evil.example', 'access-control-request-method': 'POST' } });
  check('no cross-origin permission is ever granted', !preflight.headers.get('access-control-allow-origin'), String(preflight.status));
  // 6. A note says what is heard there. The recordings ship only in the
  // real build, so this is also the check that a room's sound stays in it.
  const heardAt = async (x, z) => {
    await page.evaluate((x, z) => window.probe.at(x, z, 0, 0, 0), x, z);
    await page.keyboard.down('ArrowRight');
    await sleep(1800);
    await page.keyboard.up('ArrowRight');
    const had = listing();
    await page.keyboard.down('ShiftLeft');
    await page.keyboard.press('KeyB');
    await page.keyboard.up('ShiftLeft');
    await sleep(1300);
    const fresh = listing().find((f) => f.endsWith('.md') && !had.includes(f));
    const line = fresh ? readFileSync(path.join(dir, fresh), 'utf8').split('\n').find((l) => l.startsWith('- **Heard:**')) || '' : '';
    const level = (name) => +(line.match(new RegExp(name.replace(/[()]/g, '\\$&') + ' ([\\d.]+) under')) || [0, 0])[1];
    return { line, level };
  };
  let h = await heardAt(20.4, -0.2);
  check("by Luca's oven the fire is heard", h.level('oven (pizza)') > 0.1, h.line);
  h = await heardAt(19.5, -3.6);
  check('through the party wall the fire is a murmur and the trio is the room', h.level('oven (pizza)') < 0.03 && h.level('trio (club)') > 0.1, h.line);
  h = await heardAt(-0.5, 9.4);
  check('on the pavement the avenue is heard', h.level('avenue (road)') > 0.05, h.line);

  // 7. Revisit the first note without reloading or changing the round.
  const view = () => page.evaluate(() => ({
    ...window.probe.state(),
    clock: window.probe.stats().clock,
    held: !document.querySelector('#fieldhud button:last-child').hidden,
    pixel: document.querySelector('#view').classList.contains('pixel-art'),
  }));
  const original = await view();
  await page.keyboard.press('KeyT');
  check('T focuses the retake box', await page.evaluate(() => document.activeElement.id === 'retake-text'));
  await page.keyboard.sendCharacter(text);
  await page.keyboard.press('Enter');
  await sleep(600);
  const saved = await view();
  check('pasting the entire report restores the camera and holds street time',
    saved.held && saved.clock === retake.t && saved.spot === original.spot &&
    saved.xyz[0] === retake.x && saved.xyz[1] === retake.eyeY && saved.xyz[2] === retake.z &&
    saved.yaw === retake.yaw && saved.pitch === retake.pitch && saved.size === retake.n, JSON.stringify(saved));
  await page.keyboard.press('KeyB');
  await page.keyboard.press('Escape');
  check('closing a follow-up note keeps the view still', !(await state()).open && (await view()).clock === retake.t);
  await page.keyboard.press('KeyT');
  await page.keyboard.sendCharacter('{"x":1}');
  await page.keyboard.press('Enter');
  check('an incomplete retake stays in the dialog with an error', await page.evaluate(() =>
    document.querySelector('#fieldretake').open && !document.querySelector('#fieldretake [role=alert]').hidden));
  await page.keyboard.press('Escape');
  check('a cancelled edit leaves the previous view intact', JSON.stringify(await view()) === JSON.stringify(saved));
  await page.keyboard.press('Space');
  await sleep(600);
  const live = await view();
  check('Space resumes from the saved time', !live.held && live.clock > retake.t);
  await page.keyboard.press('KeyT');
  await page.keyboard.press('Enter');
  check('T then Enter replays the last successful jump', JSON.stringify(await view()) === JSON.stringify(saved));

  const old = { x: 0.226, z: 9.409, yaw: 0.112, pitch: -0.222, level: 0, n: 2, t: 35.2 };
  await page.evaluate((v) => window.retake(v), old);
  const legacy = await view();
  check('the console accepts old reports without eye height or settings',
    legacy.held && legacy.size === 2 && legacy.xyz[1] === 0.07 * 0.923 && legacy.clock === old.t);
  await page.evaluate((v) => { location.hash = 'retake=' + encodeURIComponent(JSON.stringify(v)); }, { ...retake, pixel: true });
  await until(page, () => document.querySelector('#view').classList.contains('pixel-art'));
  const linked = await view();
  check('a fragment seeks again and applies pixel art in the same game',
    linked.held && linked.pixel && linked.clock === retake.t && linked.spot === original.spot);
  await page.keyboard.press('KeyW');
  check('a movement key also releases the view', !(await view()).held);

  // 8. B must capture the reflection, even when the normal
  // camera outside the ball is still aimed down at the pedestal.
  await page.evaluate(() => window.retake({
    x: -19.013, z: -7.264, yaw: -3.894, pitch: -0.676, level: 0, n: 0, t: 391.6, hour: 17.24, pixel: false,
  }));
  await sleep(450);
  await page.keyboard.press('KeyF');
  await sleep(1600);
  const muralColors = () => page.$eval('#fieldnote img', async (img) => {
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 180;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, 320, 180);
    const { data } = ctx.getImageData(90, 20, 140, 140);
    let fish = 0, wave = 0;
    for (let i = 0; i < data.length; i += 4) {
      const x = (i / 4) % 140, r = data[i], g = data[i + 1], b = data[i + 2];
      if (x < 70 && r > 85 && r > 2 * g && r > 2 * b) fish++;
      if (x >= 70 && g > 65 && g > 1.6 * r && b > 1.6 * r) wave++;
    }
    return { fish, wave };
  });
  await page.keyboard.press('KeyB');
  const opening = await muralColors();
  check('entering the gazing ball leaves the painting hidden', opening.fish < 150 || opening.wave < 150, JSON.stringify(opening));
  await page.keyboard.press('Escape');
  // Sweep past the painting, complete a full revolution, then stop on
  // it on the next pass. A clamped pan cannot reach the same view.
  const sweep = async (pixels) => {
    await page.mouse.move(200, 360);
    await page.mouse.down();
    await page.mouse.move(200 + pixels, 360, { steps: 16 });
    await page.mouse.up();
  };
  await sweep(785);
  await sweep(786);
  await sleep(1200);
  await page.keyboard.press('KeyB');
  const loop = await muralColors();
  check('one turn returns to the opening view', Math.abs(loop.fish - opening.fish) < 100 && Math.abs(loop.wave - opening.wave) < 100, JSON.stringify(loop));
  await page.keyboard.press('Escape');
  await sweep(385);
  await sleep(180);
  await page.keyboard.press('KeyB');
  const arrived = await muralColors();
  await page.keyboard.press('Escape');
  await sleep(1600);
  await page.keyboard.press('KeyB');
  const colors = await muralColors();
  // At the normal field of view the painting fills less of the lens.
  // Check both the subject and its size across the discovery delay.
  check('the fish and wave are visible at the normal magnification',
    arrived.fish > 350 && arrived.wave > 230, JSON.stringify(arrived));
  check('lingering on the mural keeps the same framing',
    Math.abs(colors.fish - arrived.fish) < 60 && Math.abs(colors.wave - arrived.wave) < 60,
    JSON.stringify({ arrived, colors }));
  await page.keyboard.press('Escape');
  await page.keyboard.press('ArrowRight');
  check('arrow keys keep the player at the glass', await page.evaluate(() => document.body.classList.contains('at-ball')));
  await page.keyboard.press('KeyF');
  check('F steps back from the glass', await page.evaluate(() => !document.body.classList.contains('at-ball')));
  check('nothing on the console', errors.length === 0, errors.join(' | '));
} finally {
  await page.close();
  browser.disconnect();
  catcher.kill();
}
console.log('\ncatcher said:\n' + said.split('\n').map((l) => '    ' + l).join('\n'));
console.log(results.every(Boolean) ? 'PASS  ' + results.length + ' of ' + results.length : 'FAIL  ' + results.filter((x) => !x).length + ' of ' + results.length + ' failed');
console.log('scratch folder: ' + dir);
