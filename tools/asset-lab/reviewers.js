// Assignments are a snapshot of unfinished work. A decision changes the
// shared mark for an asset, never its position in someone else's queue.
const planKey = 'asset-studio.split.v1';
const selectionKey = 'asset-studio.reviewer.v1';
const $ = (id) => document.getElementById(id);
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

// Rank the full catalog before skipping any local decisions. Otherwise one
// mark in one browser reverses every later assignment for a two-person team.
// Only a deliberate, shared rebalance changes the ranking.
export function split(ids, names, marks, order = ids) {
  return { names, order, ids: ids.filter((id) => !marks[id]) };
}

export function assigned(plan, name) {
  const slot = plan.names.indexOf(name);
  const eligible = new Set(plan.ids);
  return new Set(plan.order.filter((id, i) => i % plan.names.length === slot && eligible.has(id)));
}

// A compact membership mask keeps a queue link short even with thousands
// of models. Use a fixed ID order across locales and reject other catalogs.
function catalogTag(ids) {
  let sum = 0;
  for (const ch of ids.join('\n')) sum = (Math.imul(sum, 31) + ch.charCodeAt(0)) >>> 0;
  return ids.length + '-' + sum.toString(36);
}
function mask(ids, members) {
  const included = new Set(members);
  const bits = Array(Math.ceil(ids.length / 6)).fill(0);
  ids.forEach((id, i) => {
    if (included.has(id)) bits[Math.floor(i / 6)] |= 1 << (i % 6);
  });
  return bits.map((b) => alphabet[b]).join('');
}

function unmask(ids, text) {
  const bits = [...(text ?? '')].map((ch) => alphabet.indexOf(ch));
  if (bits.length !== Math.ceil(ids.length / 6) || bits.includes(-1)) throw Error('Incomplete review link.');
  return ids.filter((_, i) => bits[Math.floor(i / 6)] & (1 << (i % 6)));
}

export function encodePlan(ids, plan, marks = {}) {
  return new URLSearchParams({
    catalog: catalogTag(ids),
    team: JSON.stringify(plan.names),
    // Older studios interpret queue as the ranking. Keep it separate from
    // the marks to skip, including any decisions since the original split.
    queue: mask(ids, plan.order),
    remaining: mask(
      ids,
      plan.ids.filter((id) => !marks[id]),
    ),
  }).toString();
}

function validNames(names) {
  return (
    Array.isArray(names) &&
    names.length >= 2 &&
    names.every((n) => typeof n === 'string' && n.trim() && n.length <= 40) &&
    new Set(names.map((n) => n.toLowerCase())).size === names.length
  );
}
export function decodePlan(ids, fragment) {
  const data = new URLSearchParams(fragment);
  if (data.get('catalog') !== catalogTag(ids))
    throw Error('Different asset catalog. Use the same project revision and request a fresh link.');
  const names = JSON.parse(data.get('team'));
  if (!validNames(names)) throw Error('Incomplete review link.');
  const listed = unmask(ids, data.get('queue'));
  // V1 links carried only the filtered list. Rebuild ownership using the
  // canonical order so they agree with independently selected reviewers.
  if (!data.has('remaining')) return { names, ids: listed, order: ids };
  return { names, ids: unmask(ids, data.get('remaining')), order: listed };
}

export function reviewers(catalog, marks, clearFilters) {
  const ids = catalog.map((a) => a.id).sort();
  const dialog = $('team');
  const message = $('teamMessage');
  let plan,
    selected = sessionStorage.getItem(selectionKey) ?? localStorage.getItem(selectionKey) ?? '';
  try {
    const saved = JSON.parse(localStorage.getItem(planKey));
    if (validNames(saved?.names) && Array.isArray(saved.ids)) {
      // Saved v1 splits also need the full ranking. Never erase decisions.
      const eligible = new Set(saved.ids);
      const order = saved.catalog === catalogTag(ids) && Array.isArray(saved.order) ? saved.order : ids;
      plan = { names: saved.names, ids: ids.filter((id) => eligible.has(id)), order };
    }
  } catch {}
  let frozen = !!plan,
    redistributed = false;
  plan ??= split(ids, ['Hart', 'Adam'], marks);
  function persist() {
    localStorage.setItem(planKey, JSON.stringify({ ...plan, catalog: catalogTag(ids) }));
    frozen = true;
  }
  function choose(name) {
    selected = name;
    sessionStorage.setItem(selectionKey, name);
    localStorage.setItem(selectionKey, name);
    clearFilters();
  }
  const params = new URLSearchParams(location.search);
  const invited = params.get('reviewer');
  let warning = '';
  if (invited) {
    try {
      const shared = decodePlan(ids, location.hash.slice(1));
      if (!shared.names.includes(invited)) throw Error('Reviewer not found in this split.');
      plan = shared;
      persist();
      choose(invited);
    } catch (e) {
      warning = e.message;
    }
    history.replaceState(null, '', location.pathname);
  }
  if (!plan.names.includes(selected)) selected = '';
  const mine = selected ? assigned(plan, selected) : null;
  const requested = invited ? null : params.get('asset');
  const queue = mine ? catalog.filter((a) => mine.has(a.id)) : catalog;
  const asset =
    queue.find((a) => a.id === requested) ?? (selected ? queue.find((a) => !marks[a.id]) : null) ?? queue[0];
  // Stale links and saved cameras must never switch a reviewer to the entire
  // catalog. Discard the foreign model's camera and resume in the same queue.
  if (selected && requested && !mine.has(requested)) {
    history.replaceState(null, '', location.pathname + (asset ? '?asset=' + encodeURIComponent(asset.id) : ''));
  }
  $('reviewers').textContent = selected || 'Reviewers';
  $('reviewers').setAttribute('aria-pressed', String(!!selected));
  $('reviewers').onclick = () => {
    message.textContent = '';
    render();
    dialog.showModal();
  };
  $('closeTeam').onclick = () => dialog.close();

  function launch(name) {
    if (name) persist();
    choose(name);
    location.assign(location.pathname + (name || !asset ? '' : '?asset=' + encodeURIComponent(asset.id)));
  }
  $('everyone').onclick = () => launch('');
  function render() {
    if (!frozen) plan = split(ids, plan.names, marks);
    $('splitCode').textContent =
      'Split ' +
      catalogTag([...plan.names, '', ...plan.order])
        .split('-')[1]
        .toUpperCase();
    const rows = $('members');
    rows.replaceChildren();
    for (const name of plan.names) {
      const set = assigned(plan, name);
      const left = [...set].filter((id) => !marks[id]).length;
      const row = document.createElement('div');
      const start = document.createElement('button'),
        count = document.createElement('small'),
        share = document.createElement('button');
      start.textContent = name;
      start.setAttribute('aria-pressed', String(name === selected));
      start.disabled = !set.size;
      start.onclick = () => launch(name);
      count.textContent = left.toLocaleString() + ' left of ' + set.size.toLocaleString();
      share.disabled = !left;
      share.textContent = 'Copy link';
      share.setAttribute('aria-label', 'Copy link for ' + name);
      share.onclick = async () => {
        persist();
        const url = new URL(location.pathname, location.origin);
        url.searchParams.set('reviewer', name);
        url.hash = encodePlan(ids, plan, marks);
        try {
          await navigator.clipboard.writeText(url.href);
          message.textContent = 'Copied ' + name + '’s queue link.';
        } catch {
          prompt('Copy ' + name + '’s queue link', url.href);
        }
      };
      row.append(start, count, share);
      rows.append(row);
    }
  }
  $('addReviewer').onsubmit = (e) => {
    e.preventDefault();
    const input = $('reviewerName');
    const name = input.value.trim().replace(/\s+/g, ' ');
    const names = [...plan.names, name];
    if (!validNames(names)) {
      message.textContent = 'Enter a new, unique reviewer name.';
      return;
    }
    input.value = '';
    redistribute(names, ids);
  };
  // A common snapshot can also give both people exactly half of the work
  // left after merging results. Never do this implicitly on import or reload.
  function redistribute(names, order) {
    plan = split(plan.ids, names, marks, order);
    redistributed = true;
    persist();
    render();
    message.textContent = 'Remaining work redistributed. Send fresh links to everyone.';
  }
  $('rebalance').onclick = () =>
    redistribute(
      plan.names,
      plan.ids.filter((id) => !marks[id]),
    );
  dialog.addEventListener('close', () => {
    if (selected && redistributed && assigned(plan, selected).size) launch(selected);
    else if (!asset || (selected && redistributed)) dialog.showModal();
  });
  if (!asset || warning) {
    render();
    message.textContent = warning || 'No assignments left. Choose another reviewer or browse all assets.';
    dialog.showModal();
  }
  // Returning through the browser history can restore an entire stale queue.
  const initialPlan = localStorage.getItem(planKey);
  window.addEventListener('pageshow', (e) => {
    if (
      e.persisted &&
      ((sessionStorage.getItem(selectionKey) ?? localStorage.getItem(selectionKey) ?? '') !== selected ||
        initialPlan !== localStorage.getItem(planKey))
    )
      location.reload();
  });
  window.addEventListener('storage', (e) => {
    if (e.key === planKey) location.reload();
  });
  return {
    asset,
    queue,
    update(state) {
      marks = state;
      if (dialog.open) render();
    },
  };
}
