import { studioActions } from '../../src/touch.js';
import { soundscape } from '../../src/sound.js';

const $ = (id) => document.getElementById(id);
// Actions are the real objects registered by touch(), touchKey() and wire().
// No player movement, tag ray, ambient audio or progress storage in the studio.
export function interactions({ drawer, params, pose, approach, follow, run, reset }) {
  const action = $('action'),
    use = $('use'),
    sound = $('sound');
  const items = studioActions.filter((x) => x !== drawer?.target);
  const audio = soundscape();
  let timer;
  function notify(text) {
    $('notice').textContent = String(text);
    $('notice').hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => ($('notice').hidden = true), 3000);
  }
  function label(item) {
    try {
      return item.title || 'Use';
    } catch {
      return 'Use';
    }
  }
  function refresh() {
    const counts = new Map();
    for (const item of items) counts.set(label(item), (counts.get(label(item)) ?? 0) + 1);
    const seen = new Map();
    items.forEach((item, i) => {
      const name = label(item);
      const nth = (seen.get(name) ?? 0) + 1;
      seen.set(name, nth);
      action.options[i].textContent = counts.get(name) > 1 ? name + ' · ' + nth : name;
    });
    if (items.length === 1) use.textContent = label(items[0]);
  }
  $('actions').hidden = !(items.length || approach || follow || pose);
  $('reset').onclick = reset;
  if (items.length) {
    for (let i = 0; i < items.length; i++) action.add(new Option('', i));
    action.value = String(Math.max(0, Math.min(items.length - 1, parseInt(params.get('control'), 10) || 0)));
    refresh();
    action.hidden = items.length < 2;
    sound.hidden = use.hidden = false;
    sound.onclick = () => {
      const on = audio.toggle();
      sound.textContent = on ? 'Sound on' : 'Sound off';
      sound.setAttribute('aria-pressed', String(on));
    };
    use.onclick = () => {
      const item = items[action.selectedIndex];
      try {
        if (item.available && !item.available()) return notify('This action needs a different state in the game.');
        item.use(audio, notify);
        run();
        refresh();
        setTimeout(refresh, 600);
      } catch (e) {
        notify('Needs game context · ' + e.message);
      }
    };
  }
  if (approach) {
    $('approach').hidden = false;
    $('approach').onclick = () => {
      approach();
      run();
    };
  }
  if (follow) {
    $('follow').hidden = false;
    $('follow').onclick = follow;
  }
}
