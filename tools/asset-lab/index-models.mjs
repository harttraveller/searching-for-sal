// Keep recipes in version control. The scan's large intermediate files stay
// local, and opening an asset never runs a street or apartment inventory.
import { writeFileSync } from 'node:fs';
import { idFor } from './names.js';
import { read } from './source.mjs';

const { records, definitions } = JSON.parse(read('.local/lab/inventory.json'));
const audit = JSON.parse(read('.local/lab/audit.json'));
const setup = JSON.parse(read('tools/asset-lab/setup.json'));
const rows = [],
  report = [];
for (const key of Object.keys(records).sort()) {
  const { seed, args, count, prior } = records[key];
  const v = audit[key];
  const custom = ['duet-geese#geese', 'duet-airliner#airliner'].includes(key);
  const reason = !args
    ? 'Requires parent state'
    : !v || key === 'block#retail'
      ? 'World assembly'
      : !custom && v.error
        ? v.error
        : v.missing
          ? 'Needs ' + v.missing.slice(0, 4).join(', ')
          : !custom && (!v.size || v.size > 350)
            ? 'Unbounded or hidden'
            : '';
  report.push([key, definitions[key], count, prior ?? '', reason || 'Ready']);
  if (reason) continue;
  // Only the first cuckoo built on a page registers its pull chain.
  const interactive = v.actions || key === 'timepieces#cuckoo';
  const tag =
    (v.moves || custom ? 'm' : '') +
    (interactive ? 'a' : '') +
    (count < 4 && !v.moves && !interactive && !custom ? 'p' : '');
  rows.push([key, seed, args, tag, ...(setup[key] ?? [])]);
}
writeFileSync(
  'tools/asset-lab/models.json',
  '[\n' + rows.map((x) => '  ' + JSON.stringify(x)).join(',\n') + '\n]\n',
);
// Follow the recorded call chain to the nearest reviewable assembly.
const ready = new Set(rows.map((row) => row[0]));
const base = 'http://127.0.0.1:' + (process.env.ASSET_PORT || 4748) + '/?asset=';
let contained = 0;
const lines = report.map((row) => {
  let k = row[0];
  const seen = new Set();
  while (k && !ready.has(k) && !seen.has(k)) {
    seen.add(k);
    k = records[k]?.prior;
  }
  const hasView = ready.has(k);
  if (hasView && k !== row[0]) contained++;
  return [...row, hasView ? k : '', hasView ? base + encodeURIComponent(idFor(k)) : ''].join('\t');
});
writeFileSync(
  '.local/lab/coverage.tsv',
  'Source and builder\tLine\tParts\tCaller\tStatus\tNearest preview\tOpen in Asset Studio\n' +
    lines.join('\n') +
    '\n',
);
console.log(contained, 'additional builders have a reviewable parent.');
console.log(rows.length, 'of', report.length, 'builders indexed. See .local/lab/coverage.tsv for the breakdown.');
