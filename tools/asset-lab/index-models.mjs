// Keep recipes in version control. The scan's large intermediate files stay
// local, and opening an asset never runs a street or apartment inventory.
import { writeFileSync } from 'node:fs';
import { read } from './source.mjs';

const { records, definitions } = JSON.parse(read('.local/lab/inventory.json'));
const audit = JSON.parse(read('.local/lab/audit.json'));
const setup = JSON.parse(read('tools/asset-lab/setup.json'));
const rows=[], report=[];
for(const key of Object.keys(records).sort()){
  const {seed,args,count,prior}=records[key];
  const v=audit[key];
  const custom=['duet-geese#geese','duet-airliner#airliner'].includes(key);
  const reason = !args ? 'Requires parent state' :
    !v ? 'World assembly' :
    !custom && v.error ? v.error :
    v.missing ? 'Needs '+v.missing.slice(0,4).join(', ') :
    !custom && (!v.size||v.size>350) ? 'Unbounded or hidden' : '';
  report.push([key,definitions[key],count,prior??'',reason||'Ready'].join('\t'));
  if(reason)continue;
  const tag = (v.moves||custom?'m':'')+(v.actions?'a':'')+ (count<4 && !v.moves && !v.actions && !custom?'p':'');
  rows.push([key,seed,args,tag,...setup[key]??[]]);
}
writeFileSync('tools/asset-lab/models.json','[\n'+rows.map(x=>'  '+JSON.stringify(x)).join(',\n')+'\n]\n');
writeFileSync('.local/lab/coverage.tsv','Source and builder\tLine\tParts\tCaller\tStatus\n'+report.join('\n')+'\n');
console.log(rows.length,'of',report.length,'builders indexed. See .local/lab/coverage.tsv for the breakdown.');
