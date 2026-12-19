// Report text and URL values are data. Only read the fields the game uses.
export function parseRetake(input) {
  let v = input;
  if (typeof input === 'string') {
    const raw = input.trim();
    // Raw JSON, a Markdown inline code span, the Retake line, or a full note.
    const text = raw.match(/(?:^|\n)\s*(?:-\s*)?(?:\*\*)?Retake:(?:\*\*)?\s*`?([^\n`]+)/i)?.[1]
      ?? raw.replace(/^`|`$/g, '');
    try {
      v = JSON.parse(text);
    } catch {
      throw Error('Paste the JSON between the braces, the Retake line, or the entire report.');
    }
  }
  const result = {};
  function number(key, min, max, optional = false, integer = false) {
    const x = v?.[key];
    if (optional && x === undefined) return;
    if (!Number.isFinite(x) || x < min || x > max || (integer && !Number.isInteger(x)))
      throw Error('Check “' + key + '”. Expected ' + (integer ? 'an integer' : 'a number') + ' from ' + min + ' to ' + max + '.');
    result[key] = x;
  }
  number('x', -100, 100);
  number('z', -100, 100);
  number('level', -20, 50);
  number('yaw', -1e6, 1e6);
  number('pitch', -Math.PI / 2, Math.PI / 2);
  number('n', 0, 3, false, true);
  number('t', 0, 1e8, true);
  number('peopleTime', 0, 1e8, true);
  number('hour', 0, 24, true);
  number('eyeY', v.level - 1, v.level + 3, true);
  number('zoom', -1, 2, true, true);
  for (const k of ['pixel', 'motion', 'focus']) {
    if (v[k] === undefined) continue;
    if (typeof v[k] !== 'boolean') throw Error('Check “' + k + '”. Expected true or false.');
    result[k] = v[k];
  }
  return result;
}

export const retakeParam = () => new URLSearchParams(location.hash.slice(1)).get('retake')
  ?? new URLSearchParams(location.search).get('retake');

// Install only in a debug session, after the world and the first round exist.
export function retakePanel({ hud, hold, held, redraw, restore, play, writing }) {
  const panel = document.createElement('dialog');
  panel.id = 'fieldretake';
  panel.className = 'glass';
  panel.setAttribute('aria-labelledby', 'retake-title');
  panel.innerHTML = `
    <h2 id="retake-title">Retake a view</h2>
    <label for="retake-text">Paste the JSON, the Retake line or a whole report.</label>
    <textarea id="retake-text" rows="5" spellcheck="false" autocomplete="off"></textarea>
    <p role="alert" hidden></p>
    <div><span>Enter to jump · Esc to cancel</span>
      <button type="button">Cancel</button><button class="gold" type="button">Jump</button>
    </div>`;
  document.querySelector('#game').append(panel);
  const text = panel.querySelector('textarea'), error = panel.querySelector('[role=alert]');
  const button = document.createElement('button'), resume = document.createElement('button');
  button.textContent = 'T · Retake';
  button.title = 'Go to a saved view (T)';
  resume.textContent = 'Space · Play';
  resume.hidden = true;
  hud.append(button, resume);

  let wasPaused = false, inspecting = false, frames = 0, lastView = '';
  function open() {
    if (writing() || panel.open) return;
    wasPaused = held();
    hold(true);
    error.hidden = true;
    panel.showModal();
    text.focus();
    text.select();
  }
  function cancel() {
    panel.close();
    text.value = lastView;
    if (!wasPaused) hold(false);
  }
  function jump(input) {
    if (writing()) return;
    if (input === undefined) return open();
    let v;
    try {
      v = parseRetake(input);
    } catch (e) {
      if (!panel.open) {
        text.value = typeof input === 'string' ? input : '';
        open();
      }
      error.textContent = e.message;
      error.hidden = false;
      text.focus();
      return false;
    }
    if (panel.open) panel.close();
    hold(true);
    restore(v);
    text.value = lastView = JSON.stringify(v);
    inspecting = true;
    resume.hidden = false;
    // Allow close prints and the exposure meter to settle at the new
    // position, without advancing either clock or starting another game.
    frames = 12;
    redraw();
    return true;
  }
  function run() {
    if (!inspecting || panel.open || writing()) return;
    inspecting = false;
    resume.hidden = true;
    play();
    hold(false);
  }
  function settle() {
    if (inspecting && frames > 0) {
      frames--;
      redraw();
    }
  }
  button.onclick = () => { button.blur(); open(); };
  resume.onclick = () => { resume.blur(); run(); };
  panel.querySelector('button').onclick = cancel;
  panel.querySelector('.gold').onclick = () => jump(text.value);
  panel.oncancel = (e) => { e.preventDefault(); cancel(); };
  panel.onkeydown = (e) => {
    e.stopPropagation();
    if (e.target === text && e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      if (!e.repeat) jump(text.value);
    }
  };
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || panel.open || writing()) return;
    if (e.code === 'KeyT') {
      e.preventDefault();
      e.stopImmediatePropagation();
      open();
    } else if (inspecting && /^(Space|Key[WASDQEZRFHPVM]|Arrow|Escape)/.test(e.code)) {
      if (e.code === 'Space') e.preventDefault();
      run();
    }
  }, true);
  addEventListener('pointerdown', (e) => {
    if (!hud.contains(e.target)) run();
  }, true);
  addEventListener('wheel', (e) => {
    if (e.target.id === 'view') run();
  }, { capture: true, passive: true });
  addEventListener('resize', () => { frames = 2; });
  addEventListener('hashchange', () => {
    const value = new URLSearchParams(location.hash.slice(1)).get('retake');
    if (value !== null) jump(value || undefined);
  });
  window.retake = jump;
  const initial = retakeParam();
  if (initial !== null) jump(initial || undefined);
  return settle;
}
