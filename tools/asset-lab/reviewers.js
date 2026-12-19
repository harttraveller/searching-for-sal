// Assignments are a snapshot of unfinished work. A decision changes the
// shared mark for an asset, never its position in someone else's queue.
const planKey = 'asset-studio.split.v1';
const selectionKey = 'asset-studio.reviewer.v1';
const $ = (id) => document.getElementById(id);
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

export function split(ids, names, marks) {
  return { names, ids: ids.filter((id) => !marks[id]) };
}

export function assigned(plan, name) {
  const slot = plan.names.indexOf(name);
  return new Set(plan.ids.filter((_, i) => i % plan.names.length === slot));
}

// A compact membership mask keeps a queue link short even with thousands
// of models. Use a fixed ID order across locales and reject other catalogs.
function catalogTag(ids) {
  let sum = 0;
  for (const ch of ids.join('\n')) sum = (Math.imul(sum, 31) + ch.charCodeAt(0)) >>> 0;
  return ids.length + '-' + sum.toString(36);
}
export function encodePlan(ids, plan) {
  const included = new Set(plan.ids);
  const bits = Array(Math.ceil(ids.length / 6)).fill(0);
  ids.forEach((id, i) => {
    if (included.has(id)) bits[Math.floor(i / 6)] |= 1 << (i % 6);
  });
  return new URLSearchParams({
    catalog: catalogTag(ids),
    team: JSON.stringify(plan.names),
    queue: bits.map((b) => alphabet[b]).join(''),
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
  const bits = [...(data.get('queue') ?? '')].map((ch) => alphabet.indexOf(ch));
  if (!validNames(names) || bits.length !== Math.ceil(ids.length / 6) || bits.includes(-1))
    throw Error('Incomplete review link.');
  return { names, ids: ids.filter((_, i) => bits[Math.floor(i / 6)] & (1 << (i % 6))) };
}

export function reviewers(catalog, marks, clearFilters) {
  const ids = catalog.map((a) => a.id).sort();
  const dialog = $('team');
  const message = $('teamMessage');
  let plan,
    selected = sessionStorage.getItem(selectionKey) ?? localStorage.getItem(selectionKey) ?? '';
  try {
    const saved = JSON.parse(localStorage.getItem(planKey));
    if (validNames(saved?.names) && Array.isArray(saved.ids)) plan = saved;
  } catch {}
  let frozen = !!plan,
    redistributed = false;
  plan ??= split(ids, ['Hart', 'Adam'], marks);
  function persist() {
    localStorage.setItem(planKey, JSON.stringify(plan));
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
  if (invited) {
    try {
      const shared = decodePlan(ids, location.hash.slice(1));
      if (!shared.names.includes(invited)) throw Error('Reviewer not found in this split.');
      plan = shared;
      persist();
      choose(invited);
    } catch (e) {
      message.textContent = e.message;
      render();
      dialog.showModal();
    }
    history.replaceState(null, '', location.pathname);
  }
  if (!plan.names.includes(selected)) selected = '';
  const mine = selected ? assigned(plan, selected) : null;
  const requested = invited ? null : params.get('asset');
  // A direct link to another model is an explicit one-off inspection.
  const scoped = mine && (!requested || mine.has(requested)) ? catalog.filter((a) => mine.has(a.id)) : catalog;
  const queue = scoped.length ? scoped : catalog;
  const active = queue !== catalog ? selected : '';
  const asset =
    queue.find((a) => a.id === requested) ?? (active ? queue.find((a) => !marks[a.id]) : null) ?? queue[0];
  $('reviewers').textContent = active || 'Reviewers';
  $('reviewers').setAttribute('aria-pressed', String(!!active));
  $('reviewers').onclick = () => {
    message.textContent = '';
    render();
    dialog.showModal();
  };
  $('closeTeam').onclick = () => dialog.close();

  function launch(name) {
    if (name) persist();
    choose(name);
    location.assign(location.pathname + (name ? '' : '?asset=' + encodeURIComponent(asset.id)));
  }
  $('everyone').onclick = () => launch('');
  function render() {
    if (!frozen) plan = split(ids, plan.names, marks);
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
      share.disabled = !set.size;
      share.textContent = 'Copy link';
      share.setAttribute('aria-label', 'Copy link for ' + name);
      share.onclick = async () => {
        persist();
        const url = new URL(location.pathname, location.origin);
        url.searchParams.set('reviewer', name);
        url.hash = encodePlan(ids, plan);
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
    plan = split(plan.ids, names, marks);
    redistributed = true;
    persist();
    input.value = '';
    render();
    message.textContent = 'Remaining work redistributed. Send fresh links to everyone.';
  };
  dialog.addEventListener('close', () => {
    if (active && redistributed) launch(assigned(plan, active).size ? active : '');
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
