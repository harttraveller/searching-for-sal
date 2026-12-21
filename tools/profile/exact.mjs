import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

export function differences(current, previous) {
  if (!isDeepStrictEqual(current.settings, previous.settings) || current.rows.length !== previous.rows.length)
    throw Error('Exact baseline browser, settings, views or frame count differ');
  return current.rows.flatMap((row, i) => {
    const keys = ['width', 'height', 'quality', 'rgba', 'screen', 'meter'];
    const changed = keys.filter(k => !isDeepStrictEqual(row[k], previous.rows[i][k]));
    return changed.length ? [{ frame: i, changed }] : [];
  });
}

// Browser automation must explicitly accept the same Windows interlock as a player.
export async function confirmLoad(page, allow) {
  if (!(await page.$('#load-game'))) return;
  if (!allow) throw Error('Game startup needs confirmation. Use --full-game only on a cleared test machine.');
  await page.click('#load-game');
}

export async function replay(page, dir, settings, errors, allow) {
  const sharp = createRequire(new URL('../claude/package.json', import.meta.url))('sharp');
  await page.evaluateOnNewDocument(() => {
    window.exactTime = 10000;
    performance.now = () => window.exactTime;
    window.addEventListener('error', e => window.profileFailure = e.message);
  });
  await page.goto(pathToFileURL(join(dir, 'exact.html')).href, { timeout: 900000 });
  await page.waitForFunction(() => window.profileFailure || window.salProfile ||
    document.querySelector('#loading')?.textContent.includes('Could not'), { timeout: 900000 });
  await confirmLoad(page, allow);
  await page.addStyleTag({ content: '* { transition: none !important; animation: none !important }' });
  Object.assign(settings, await page.evaluate(() => {
    if (!window.salProfile) throw Error(window.profileFailure || document.querySelector('#loading').textContent);
    return window.salProfile.ready();
  }));
  const rows = [];
  for (const [i, view] of settings.views.entries()) {
    await page.evaluate(v => window.salProfile.prepare(v), view);
    for (let j = 0; j < settings.frames; j++) {
      const row = await page.evaluate(pan => window.salProfile.step(pan), (view.pan || 0) / settings.frames);
      const png = await page.screenshot({ path: join(dir, i + '-' + j + '.png') });
      const screen = await sharp(png).ensureAlpha().raw().toBuffer();
      row.screen = createHash('sha256').update(screen).digest('hex');
      if (errors.length) throw Error(errors.join('\n'));
      rows.push(row);
    }
    console.log('Replayed', view.name || i);
  }
  return { settings, rows };
}
