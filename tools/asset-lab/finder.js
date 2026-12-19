// Decisions are shared by asset ID in this browser. Queue links only assign work.
import { reviewers } from './reviewers.js';
const $ = (id) => document.getElementById(id);
const statusKey = 'asset-studio.review.v1';
const undoKey = 'asset-studio.undo.v1';
const filterKey = 'asset-studio.search.v1';
const read = (storage, key) => {
  try {
    return JSON.parse(storage.getItem(key)) ?? {};
  } catch {
    return {};
  }
};
const write = (storage, key, value) => {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    return false;
  }
  return true;
};
const normal = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

export function finder(catalog) {
  let state = read(localStorage, statusKey);
  const team = reviewers(catalog, state, () => {
    sessionStorage.removeItem(filterKey);
    sessionStorage.removeItem(undoKey);
  });
  const { asset, queue } = team;
  if (!asset) return null;
  const filters = read(sessionStorage, filterKey);
  const dialog = $('library'),
    input = $('query'),
    list = $('results'),
    groups = $('category'),
    filter = $('filter'),
    status = $('status'),
    review = $('review');
  let leaving = false;
  const progress = $('progress');
  function select(id) {
    if (leaving) return;
    leaving = true;
    location.assign('?asset=' + encodeURIComponent(id));
  }
  for (const group of [...new Set(queue.map((a) => a.group))].sort()) {
    const opt = document.createElement('optgroup');
    opt.label = group;
    for (const a of queue.filter((a) => a.group === group)) opt.append(new Option(a.name, a.id));
    $('asset').append(opt);
    groups.add(new Option(group, group));
  }
  $('asset').value = asset.id;
  $('asset').onchange = (e) => select(e.target.value);
  $('browse').textContent = 'Browse ' + queue.length.toLocaleString();
  // Preserve earlier review marks without inferring a verdict for them.
  if (['new', 'Reviewed', 'Revisit'].includes(filters.filter)) {
    filters.status = filters.filter;
    filters.filter = '';
  }
  function legacyOptions() {
    for (const name of ['Revisit', 'Reviewed']) {
      if (!Object.values(state).includes(name) && filters.status !== name) continue;
      if (![...status.options].some((o) => o.value === name)) status.add(new Option(name, name));
      if (![...review.options].some((o) => o.value === name)) review.add(new Option(name, name));
    }
  }
  legacyOptions();
  for (const [element, key] of [
    [input, 'text'],
    [groups, 'group'],
    [filter, 'filter'],
    [status, 'status'],
  ]) {
    element.value = filters[key] ?? '';
    element.oninput = () => {
      filters[key] = element.value;
      write(sessionStorage, filterKey, filters);
      search();
    };
  }
  const index = queue.map((a) => [a, normal([a.name, a.group, a.source, a.fn, a.keywords, a.id].join(' '))]);
  let matches = [],
    active = 0,
    rendered = 0;
  function append() {
    const frag = document.createDocumentFragment();
    const until = Math.min(rendered + 60, matches.length);
    for (; rendered < until; rendered++) {
      const a = matches[rendered];
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'result';
      row.dataset.mark = state[a.id] ?? '';
      row.setAttribute('aria-current', String(a === asset));
      const title = document.createElement('strong'),
        file = document.createElement('small'),
        tags = document.createElement('span');
      title.textContent = a.name;
      file.textContent = a.group + '  /  ' + a.source.replace('src/', '');
      tags.textContent = [
        a.flags?.includes('p') ? 'Simple part' : '',
        a.flags?.includes('m') ? 'Motion' : '',
        a.flags?.includes('a') ? 'Action' : '',
        state[a.id],
      ]
        .filter(Boolean)
        .join(' · ');
      row.append(title, tags, file);
      row.onclick = () => select(a.id);
      frag.append(row);
    }
    list.append(frag);
  }
  function focus(i) {
    if (!matches.length) return;
    list.children[active]?.classList.remove('focused');
    active = Math.min(Math.max(i, 0), matches.length - 1);
    while (active >= rendered) append();
    list.children[active].classList.add('focused');
    if (dialog.open) list.children[active].scrollIntoView({ block: 'nearest' });
  }
  function search() {
    const words = normal(input.value).split(' ');
    const mode = filter.value;
    const scope = index
      .filter(([a, text]) => {
        if (groups.value && groups.value !== a.group) return false;
        if (mode === 'models' && a.flags?.includes('p')) return false;
        if (mode === 'parts' && !a.flags?.includes('p')) return false;
        if (mode === 'motion' && !a.flags?.includes('m')) return false;
        if (mode === 'action' && !a.flags?.includes('a')) return false;
        return words.every(
          (w) => text.includes(w) || (w.length > 3 && w.endsWith('s') && text.includes(w.slice(0, -1))),
        );
      })
      .map(([a]) => a);
    const counts = { new: 0, Passed: 0, Failed: 0, Reviewed: 0, Revisit: 0 };
    for (const a of scope) counts[state[a.id] || 'new']++;
    for (const option of status.options) {
      if (!option.value) continue;
      const name = option.value === 'new' ? 'Unreviewed' : option.value;
      option.textContent = name + ' (' + counts[option.value].toLocaleString() + ')';
    }
    matches = scope.filter((a) => !status.value || (state[a.id] || 'new') === status.value);
    review.value = review.dataset.mark = state[asset.id] ?? '';
    const undo = read(sessionStorage, undoKey);
    $('undo').disabled = !undo.id || state[undo.id] !== undo.mark || !queue.some((a) => a.id === undo.id);
    if (!$('undo').disabled)
      $('undo').title = 'Undo ' + (undo.mark || 'clear') + ' · ' + undo.name + ' (Backspace)';
    $('export').disabled = !catalog.some((a) => state[a.id]);
    progress.textContent =
      status.value && status.value !== 'new'
        ? matches.length.toLocaleString() + ' ' + status.value.toLowerCase()
        : counts.new.toLocaleString() + ' left';
    $('match').textContent = matches.length === 1 ? '1 result' : matches.length.toLocaleString() + ' results';
    list.replaceChildren();
    rendered = active = 0;
    if (!dialog.open) return;
    if (matches.length) {
      append();
      focus(0);
    } else list.textContent = 'No matches. Try another name or clear the filters.';
  }
  list.onscroll = () => {
    if (list.scrollTop + list.clientHeight >= list.scrollHeight - 250) append();
  };
  function save(id, mark) {
    // Merge the latest browser state so a second tab can review another model.
    const next = read(localStorage, statusKey);
    if (mark) next[id] = mark;
    else delete next[id];
    if (!write(localStorage, statusKey, next)) {
      review.value = state[asset.id] ?? '';
      progress.textContent = 'Could not save. Check browser storage.';
      return false;
    }
    state = next;
    team.update(state);
    return true;
  }
  function markCurrent(mark, advanceAfter) {
    if (leaving || (!$('loading').hidden && $('error').hidden)) return;
    const before = state[asset.id];
    // Use the position before marking. A change may immediately remove the
    // current asset from the filtered results.
    const i = matches.indexOf(asset);
    if (!save(asset.id, mark)) return;
    if (before !== mark)
      write(sessionStorage, undoKey, { id: asset.id, name: asset.name, before, mark: mark || undefined });
    const revisiting = status.value && status.value !== 'new';
    const next = revisiting
      ? matches[i + 1]
      : matches
          .slice(i + 1)
          .concat(matches.slice(0, Math.max(i, 0)))
          .find((a) => !state[a.id]);
    search();
    if (!advanceAfter) return;
    if (next) select(next.id);
    else progress.textContent = 'End of queue';
  }
  $('pass').onclick = () => markCurrent('Passed', true);
  $('fail').onclick = () => markCurrent('Failed', true);
  review.onchange = () => markCurrent(review.value, false);
  $('undo').onclick = () => {
    const undo = read(sessionStorage, undoKey);
    if (leaving || !undo.id || state[undo.id] !== undo.mark || !save(undo.id, undo.before)) return;
    write(sessionStorage, undoKey, {});
    search();
    if (undo.id !== asset.id) select(undo.id);
  };
  $('export').onclick = () => {
    const rows = catalog
      .filter((a) => state[a.id])
      .map(({ id, name, group, source, fn }) => ({ id, name, group, source, fn, status: state[id] }));
    const url = URL.createObjectURL(new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'asset-reviews.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  // Merge the other browser's exported decisions without overwriting local work.
  $('importReviews').onclick = () => $('reviewsFile').click();
  $('reviewsFile').onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    const result = $('importMessage');
    try {
      const rows = JSON.parse(await file.text());
      if (!Array.isArray(rows)) throw Error('Select an Asset Studio reviews export.');
      const ids = new Set(catalog.map((a) => a.id));
      const next = read(localStorage, statusKey);
      let imported = 0,
        skipped = 0;
      for (const row of rows) {
        if (
          !ids.has(row?.id) ||
          !['Passed', 'Failed', 'Reviewed', 'Revisit'].includes(row.status) ||
          next[row.id]
        ) {
          skipped++;
          continue;
        }
        next[row.id] = row.status;
        imported++;
      }
      if (!write(localStorage, statusKey, next)) throw Error('Cannot save reviews. Check browser storage.');
      refresh();
      result.textContent = imported + ' marks imported · ' + skipped + ' skipped';
    } catch {
      result.textContent = 'Import failed. Check the JSON file and browser storage.';
    }
  };
  function refresh() {
    state = read(localStorage, statusKey);
    team.update(state);
    legacyOptions();
    search();
  }
  window.addEventListener('storage', (e) => {
    if (!e.key || e.key === statusKey) refresh();
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      leaving = false;
      refresh();
    }
  });
  $('clear').onclick = () => {
    input.value = groups.value = filter.value = status.value = '';
    for (const key of Object.keys(filters)) delete filters[key];
    write(sessionStorage, filterKey, filters);
    search();
    input.focus();
  };
  function open() {
    dialog.showModal();
    search();
    input.focus();
    input.select();
  }
  $('browse').onclick = open;
  $('close').onclick = () => dialog.close();
  input.onkeydown = (e) => {
    if (e.key === 'Enter' && matches[active]) select(matches[active].id);
    if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
      focus(active + (e.key === 'ArrowUp' ? -1 : 1));
    }
  };
  function advance(by) {
    if (!matches.length) return open();
    const queue = matches;
    const i = queue.indexOf(asset);
    select(queue[i < 0 ? (by < 0 ? queue.length - 1 : 0) : (i + by + queue.length) % queue.length].id);
  }
  $('prev').onclick = () => advance(-1);
  $('next').onclick = () => advance(1);
  window.addEventListener('keydown', (e) => {
    if (
      $('team').open ||
      dialog.open ||
      e.defaultPrevented ||
      e.isComposing ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.target.isContentEditable ||
      /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)
    )
      return;
    const shortcut = { p: 'pass', f: 'fail', backspace: 'undo', home: 'fit' }[e.key.toLowerCase()];
    if (shortcut) {
      e.preventDefault();
      if (!e.repeat) $(shortcut).click();
      return;
    }
    if (e.key === '/') {
      e.preventDefault();
      open();
    }
    if (e.key === 'ArrowLeft') advance(-1);
    if (e.key === 'ArrowRight') advance(1);
  });
  search();
  return asset;
}
