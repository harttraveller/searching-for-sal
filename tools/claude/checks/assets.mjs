// Run with node tools/claude/checks/assets.mjs. Exercise the watcher in a
// disposable copy so tests never interrupt the artist's live preview.
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import path from 'node:path';
import { connect, root } from '../lib.mjs';

const port = 4800 + Math.floor(Math.random() * 100);
const url = 'http://127.0.0.1:' + port + '/';
mkdirSync(path.join(root, '.local'), { recursive: true });
const dir = mkdtempSync(path.join(root, '.local/asset-test-'));
for (const file of ['tools/asset-lab', 'tools/fonts.mjs', 'src', 'docs/people'])
  cpSync(path.join(root, file), path.join(dir, file), { recursive: true });
symlinkSync(path.join(root, 'art'), path.join(dir, 'art'), 'dir');
const server = spawn(process.execPath, ['tools/asset-lab/serve.mjs'], {
  cwd: dir,
  env: { ...process.env, ASSET_PORT: port },
});
let browser, page;
const errors = [];
server.stderr.on('data', (chunk) => errors.push(chunk.toString()));
try {
  await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(() => {
      throw Error(errors.join(''));
    }),
  ]);
  browser = await connect();
  page = await browser.newPage();
  await page.setViewport({ width: 1100, height: 750 });
  const ready = async () => {
    await page.waitForFunction(
      () =>
        !document.querySelector('#error').hidden ||
        (document.querySelector('#loading').hidden && document.querySelector('#live').className === 'ready'),
    );
    assert.equal(await page.$eval('#error', (e) => e.textContent), '');
  };
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto(url);
  await ready();
  const ids = await page.$$eval('#asset option', (options) => options.map((o) => o.value));
  assert.equal(new Set(ids).size, ids.length);
  assert(ids.length > 1000);
  console.log(ids.length, 'unique previews');
  await page.click('#drawer');
  await page.click('#grid');
  await page.mouse.move(515, 340);
  await page.mouse.down();
  await page.mouse.move(401, 410, { steps: 4 });
  await page.mouse.up();
  await page.evaluate(() => {
    // Capture the URL without touching the system clipboard.
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => {} } });
  });
  await page.click('#copy');
  const expected = page.url();
  assert(new URL(expected).searchParams.has('view'));
  await page.evaluate(() => history.replaceState(null, '', '/'));
  const file = path.join(dir, 'src/assets/cash-register.js');
  const original = readFileSync(file, 'utf8');
  const edit = async (code) => {
    const start = Date.now();
    const next = page.waitForNavigation();
    writeFileSync(file, code);
    await next;
    await ready();
    assert.equal(page.url(), expected);
    await page.evaluate(() => window.saveView());
    assert.equal(page.url(), expected);
    assert.equal(await page.$eval('#drawer', (el) => el.innerText), 'Close drawer');
    assert.equal(await page.$eval('#grid', (el) => el.getAttribute('aria-pressed')), 'true');
    console.log('Reloaded and restored view in', Date.now() - start, 'ms');
  };
  await edit(original + '\n// Simulate a save.\n');
  assert.deepEqual(errors, []);
  writeFileSync(file, original + '\nconst broken = ;');
  await page.waitForFunction(() => document.querySelector('#error').textContent.includes('cash-register.js'));
  errors.length = 0; // The expected esbuild syntax error.
  await edit(original);
  await page.keyboard.press('/');
  await page.type('#query', 'hamster');
  assert.equal(await page.$$eval('#results .result', (rows) => rows.length), 3);
  // Rate a whole filtered queue. Each mark changes which items match.
  const navigate = async (action) => {
    await Promise.all([page.waitForNavigation(), action()]);
    await ready();
    return page.$eval('#asset', (el) => el.value);
  };
  const press = (key) => navigate(() => page.keyboard.press(key));
  const mark = () => page.$eval('#review', (el) => el.value);
  const results = () => page.$$eval('#results .result strong', (els) => els.map((e) => e.textContent));
  await page.select('#status', 'new');
  const names = await results();
  assert.equal(names.length, 3);
  const first = await navigate(() => page.click('#results .result'));
  const second = await press('p');
  assert.notEqual(first, second);
  assert.equal(await page.$eval('#progress', (e) => e.textContent), '2 left');
  assert.equal(await press('Backspace'), first);
  assert.equal(await mark(), '');
  assert.equal(await press('p'), second);
  const third = await press('f');
  assert(![first, second].includes(third));
  await page.keyboard.press('p');
  assert.equal(await mark(), 'Passed');
  assert.equal(await page.$eval('#progress', (e) => e.textContent), 'End of queue');
  await page.reload();
  await ready();
  assert.equal(await mark(), 'Passed');
  await page.click('#browse');
  assert.deepEqual(await results(), []);
  await page.select('#status', 'Passed');
  assert.deepEqual(await results(), [names[0], names[2]]);
  await page.select('#status', 'Failed');
  assert.deepEqual(await results(), [names[1]]);
  assert.equal(await navigate(() => page.click('#results .result')), second);
  assert.equal(await mark(), 'Failed');
  await page.click('#browse');
  await page.click('#clear');
  await page.type('#query', 'pf');
  await page.keyboard.press('Escape');
  assert.equal(await mark(), 'Failed');
  await page.select('#review', '');
  assert.equal(await mark(), '');
  await page.click('#browse');
  await page.click('#clear');
  await page.keyboard.press('Escape');
  console.log('Pass, fail, undo, queue completion and saved filters passed.');
  // Reproduce independently selected queues with different local decisions,
  // including a v1 snapshot that had removed the very first ranked item.
  const queueIds = (tab) => tab.$$eval('#asset option', (options) => options.map((o) => o.value));
  const other = await browser.createBrowserContext();
  try {
    const adamPage = await other.newPage();
    const adamReady = () => adamPage.waitForFunction(() => document.getElementById('loading').hidden);
    const ranked = [...ids].sort();
    await adamPage.goto(url);
    await adamReady();
    await adamPage.evaluate((ids) => {
      localStorage.setItem(
        'asset-studio.split.v1',
        JSON.stringify({ names: ['Hart', 'Adam'], ids: ids.slice(1) }),
      );
      localStorage.setItem('asset-studio.review.v1', JSON.stringify({ [ids[0]]: 'Passed' }));
    }, ranked);
    await adamPage.reload();
    await adamReady();
    await adamPage.click('#reviewers');
    const code = await adamPage.$eval('#splitCode', (e) => e.textContent);
    await Promise.all([
      adamPage.waitForNavigation(),
      adamPage.click('#members div:nth-child(2) button:first-child'),
    ]);
    await adamReady();
    const independent = await queueIds(adamPage);
    await page.click('#reviewers');
    assert.equal(await page.$eval('#splitCode', (e) => e.textContent), code);
    await navigate(() => page.click('#members div:first-child button:first-child'));
    const local = await queueIds(page);
    assert.equal(independent.length, Math.floor(ids.length / 2));
    assert.deepEqual(new Set(independent), new Set(ranked.filter((_, i) => i % 2)));
    assert(!local.some((id) => independent.includes(id)));
    await page.goto(url + '?asset=' + encodeURIComponent(independent[0]) + '&view=0,0,0,0,0,0');
    await ready();
    assert.deepEqual(await queueIds(page), local);
    assert(local.includes(await page.$eval('#asset', (e) => e.value)));
    assert.equal(await page.$eval('#reviewers', (e) => e.textContent), 'Hart');
    assert(!new URL(page.url()).searchParams.has('view'));
    // Exact rebalancing requires the same snapshot on both browsers.
    await page.click('#reviewers');
    await page.click('#rebalance');
    const balancedCode = await page.$eval('#splitCode', (e) => e.textContent);
    await page.evaluate(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: (link) => {
            window.queueLink = link;
          },
        },
      }),
    );
    await page.click('[aria-label="Copy link for Adam"]');
    const link = await page.evaluate(() => window.queueLink);
    await navigate(() => page.click('#members div:first-child button:first-child'));
    const hart = await queueIds(page);
    await adamPage.goto(link);
    await adamReady();
    const adam = await queueIds(adamPage);
    assert.equal(await adamPage.$eval('#reviewers', (e) => e.textContent), 'Adam');
    await adamPage.click('#reviewers');
    assert.equal(await adamPage.$eval('#splitCode', (e) => e.textContent), balancedCode);
    assert(Math.abs(hart.length - adam.length) <= 1);
    assert.equal(hart.length + adam.length, ids.length - 2);
    assert.deepEqual(new Set([...hart, ...adam]), new Set(ids.filter((id) => id !== first && id !== third)));
    const voted = await page.$eval('#asset', (e) => e.value);
    assert(hart.includes(await press('f')));
    assert.deepEqual(await queueIds(page), hart);
    // Merge one teammate mark. Duplicate, conflicting and unknown rows
    // must leave existing local decisions intact.
    const file = path.join(dir, 'teammate.json');
    writeFileSync(
      file,
      JSON.stringify([
        { id: adam[0], status: 'Passed' },
        { id: voted, status: 'Passed' },
        { id: 'unknown', status: 'Passed' },
      ]),
    );
    await page.click('#browse');
    await (await page.$('#reviewsFile')).uploadFile(file);
    await page.waitForFunction(() => document.querySelector('#importMessage').textContent.includes('2 skipped'));
    assert.equal(
      await page.evaluate((id) => JSON.parse(localStorage.getItem('asset-studio.review.v1'))[id], voted),
      'Failed',
    );
    await page.click('#close');
    await page.click('#reviewers');
    await page.type('#reviewerName', 'hart');
    await page.click('#addReviewer button');
    assert.equal(await page.$$eval('#members div', (rows) => rows.length), 2);
    await page.$eval('#reviewerName', (e) => (e.value = 'Robin'));
    await page.click('#addReviewer button');
    assert.equal(await page.$$eval('#members div', (rows) => rows.length), 3);
    await navigate(() => page.click('#members div:last-child button:first-child'));
    const robin = await queueIds(page);
    assert.deepEqual(
      new Set(robin),
      new Set(ranked.filter((id, i) => i % 3 === 2 && ![voted, adam[0], first, third].includes(id))),
    );
    assert(!robin.some((id) => [voted, adam[0], first, third].includes(id)));
    await page.click('#reviewers');
    await navigate(() => page.click('#everyone'));
    assert.deepEqual(await queueIds(page), ids);
    console.log('Independent reviewer queues, result merge and redistribution passed.');
  } finally {
    await other.close();
  }
  const sample = [
    'register',
    'side-b',
    'sal',
    'manny',
    'lamp',
    'street-lamp',
    'piano',
    'bass',
    'drums',
    'bicycle',
    'car-sal',
    'car-silver',
    'pigeon',
    'squirrel',
    'sparrows',
    'gerbil',
    'gerbil-engine',
    'subway',
    'subway-car',
    'geese',
    'airliner',
    'toyroom:puppet',
    'timepieces:cuckoo',
    'owl/answers-49:candle',
    'ground/pavement:stamp',
    'street-gardens:nectar',
    'ground/places:places',
    'homes/post:tack',
    'suites:twoBedrooms',
  ];
  for (const id of process.argv.includes('--all') ? ids : sample) {
    await page.goto(url + '?asset=' + encodeURIComponent(id) + '&t=2.5');
    await ready();
    assert.equal(await page.$eval('#asset', (e) => e.value), id);
    if (id === 'pigeon' || id === 'squirrel' || id === 'sparrows') {
      const target = () =>
        page.evaluate(() => {
          window.saveView();
          return new URL(location.href).searchParams.get('view').split(',').slice(3).map(Number);
        });
      const first = await target();
      await page.click('#approach');
      await page.waitForFunction(() => document.querySelector('#time').valueAsNumber > 3.25);
      await page.click('#play');
      const after = await target();
      assert(Math.hypot(...after.map((v, i) => v - first[i])) > 0.1, id + ' did not react to Approach');
    } else if (['toyroom:puppet', 'timepieces:cuckoo', 'owl/answers-49:candle'].includes(id)) {
      await page.click('#use');
      await page.waitForFunction(() => document.querySelector('#time').valueAsNumber > 2.9);
      assert.equal(await page.$eval('#notice', (el) => el.hidden), true);
      if (id === 'owl/answers-49:candle')
        assert.match(await page.$eval('#action', (el) => el.options[0].textContent), /Light the candle/);
    } else if (id === 'lamp') {
      const before = await page.$eval('#use', (e) => e.textContent);
      await page.click('#use');
      await page.waitForFunction((text) => document.querySelector('#use').textContent !== text, {}, before);
    } else if (sample.includes(id) && (await page.$eval('#pose', (e) => !e.hidden))) {
      await page.click('#play');
      await page.waitForFunction(() => document.querySelector('#time').valueAsNumber > 2.5);
      await page.click('#play');
    }
    console.log(id, await page.$eval('#stats', (el) => el.innerText));
  }
  assert.deepEqual(errors, []);
} finally {
  await page?.close();
  browser?.disconnect();
  server.kill();
  rmSync(dir, { recursive: true, force: true });
}
