// Loads the release index.html itself (not the review or the test build),
// waits for the world to build, moves a little and reads the page's faults.
//   node tools/claude/checks/smoke.mjs [file] [--shots dir]
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { connect, root, until, patience, stopChrome } from '../lib.mjs';

if (process.platform !== 'darwin') await stopChrome({ keep: true });
const browser = await connect();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push('console.error: ' + m.text().slice(0, 300));
});
// --shots dir: pictures of the loading screen while the world builds (800 by 450).
const shotsAt = process.argv.indexOf('--shots');
const shotsDir = shotsAt > 0 ? process.argv[shotsAt + 1] : null;
await page.setViewport(shotsDir ? { width: 800, height: 450, deviceScaleFactor: 1 } : { width: 320, height: 180, deviceScaleFactor: 1 });
const t0 = Date.now();
let shooting = null;
if (shotsDir) {
  const { mkdirSync } = await import('node:fs');
  mkdirSync(shotsDir, { recursive: true });
  shooting = (async () => {
    for (const at of [3, 12, 30, 50]) {
      await new Promise((r) => setTimeout(r, Math.max(0, at * 1000 - (Date.now() - t0))));
      try {
        const text = await page.evaluate(() => {
          const l = document.querySelector('#loading');
          return l ? l.innerText.replace(/\s+/g, ' ').trim() + ' | bar ' + (l.querySelector('b')?.style.transform || 'unset') : 'gone';
        });
        if (text === 'gone') break;
        await page.screenshot({ path: path.join(shotsDir, 'loading-' + at + 's.jpg'), type: 'jpeg', quality: 85 });
        console.log('loading at', at, 's:', text);
      } catch (e) {
        console.log('loading shot at', at, 's failed:', e.message);
      }
    }
  })();
}
try {
  await page.goto(pathToFileURL((process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.join(root, 'index.html'))).href, { waitUntil: 'domcontentloaded', timeout: patience });
  await page.bringToFront();
  await until(page, () => {
    const l = document.querySelector('#loading');
    return !l || l.hidden || getComputedStyle(l).display === 'none' || getComputedStyle(l).opacity === '0';
  }, 3 * patience);
  const built = ((Date.now() - t0) / 1000).toFixed(0);
  if (shooting) await shooting;
  // With --shots, three more pictures: the first frame a visitor sees (the
  // opening card on it), the same view after the first keys (the card
  // gone), and the pause menu.
  const picture = async (name) => {
    if (!shotsDir) return;
    await page.screenshot({ path: path.join(shotsDir, name + '.jpg'), type: 'jpeg', quality: 85 }).catch((e) => console.log(name, 'shot failed:', e.message));
  };
  if (shotsDir) await new Promise((r) => setTimeout(r, 1500));
  await picture('first-frame');
  // A few real key presses: walk, shrink, grow, use, zoom.
  for (const key of ['KeyW', 'KeyA', 'KeyQ', 'KeyE', 'KeyF', 'KeyZ', 'KeyZ']) {
    await page.keyboard.down(key);
    await new Promise((r) => setTimeout(r, 400));
    await page.keyboard.up(key);
  }
  await new Promise((r) => setTimeout(r, 3000));
  const state = await page.evaluate(() => ({
    title: document.title,
    place: document.querySelector('h1')?.textContent,
    globals: Object.keys(window).filter((k) => /^(claude|probe|railway|planTiming|artTiming)$/.test(k)),
    canvas: [document.querySelector('#view')?.width, document.querySelector('#view')?.height],
  }));
  console.log(`release page built in ${built} s`, JSON.stringify(state));
  await picture('after-keys');
  // The menu and its achievements page, as a visitor opens them: Esc, then
  // the row. The count is for this visit; nothing may be stored.
  await page.keyboard.press('Escape');
  await new Promise((r) => setTimeout(r, 800));
  await picture('menu');
  const feats = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('#content button.row')];
    const row = rows.find((b) => b.dataset.do === 'feats');
    if (!row) return { menu: rows.map((b) => b.textContent.trim()), row: null };
    const label = row.textContent.trim();
    row.click();
    return {
      row: label,
      count: document.querySelector('.feats-count')?.textContent ?? null,
      listed: document.querySelectorAll('.feats .feat').length,
      won: [...document.querySelectorAll('.feats .feat.won b')].map((b) => b.textContent),
      storage: [localStorage.length, sessionStorage.length],
    };
  });
  console.log('achievements in the menu:', JSON.stringify(feats));
  console.log(errors.length ? 'ERRORS:\n  ' + errors.slice(0, 12).join('\n  ') : 'no page errors, no console errors');
} catch (e) {
  console.log('smoke did not finish:', e.message, '\n', errors.slice(0, 12).join('\n  '));
} finally {
  await page.close();
  browser.disconnect();
}
