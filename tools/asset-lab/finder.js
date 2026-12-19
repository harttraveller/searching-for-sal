// The review queue belongs to this browser, not the world or a shared URL.
const $ = (id) => document.getElementById(id);
const statusKey = 'asset-studio.review.v1';
const filterKey = 'asset-studio.search.v1';
const read = (storage,key) => {
  try {return JSON.parse(storage.getItem(key)) ?? {}} catch {return {}}
};
const write = (storage,key,value) => {
  try {storage.setItem(key,JSON.stringify(value))} catch {}
};
const normal = s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();

export function finder(catalog,asset) {
  const state=read(localStorage,statusKey);
  const filters=read(sessionStorage,filterKey);
  const dialog=$('library'), input=$('query'), list=$('results'), groups=$('category'), filter=$('filter');
  const select=id=>location.assign('?asset='+encodeURIComponent(id));
  for(const group of [...new Set(catalog.map(a=>a.group))].sort()){
    const opt=document.createElement('optgroup');
    opt.label=group;
    for(const a of catalog.filter(a=>a.group===group)) opt.append(new Option(a.name,a.id));
    $('asset').append(opt);
    groups.add(new Option(group,group));
  }
  $('asset').value=asset.id;
  $('asset').onchange=e=>select(e.target.value);
  $('browse').textContent='Browse '+catalog.length.toLocaleString();
  $('review').value=state[asset.id]??'';
  for(const [element,key] of [[input,'text'],[groups,'group'],[filter,'filter']]){
    element.value=filters[key]??'';
    element.oninput=()=>{filters[key]=element.value;write(sessionStorage,filterKey,filters);search()};
  }
  const index=catalog.map(a=>[a,normal([a.name,a.group,a.source,a.fn,a.keywords,a.id].join(' '))]);
  let matches=[],active=0,rendered=0;
  function append(){
    const frag=document.createDocumentFragment();
    const until=Math.min(rendered+60,matches.length);
    for(;rendered<until;rendered++){
      const a=matches[rendered];
      const row=document.createElement('button');
      row.type='button';
      row.className='result';
      row.setAttribute('aria-current',String(a===asset));
      const title=document.createElement('strong'),file=document.createElement('small'),tags=document.createElement('span');
      title.textContent=a.name;
      file.textContent=a.group+'  /  '+a.source.replace('src/','');
      tags.textContent=[a.flags?.includes('m')?'Motion':'', a.flags?.includes('a')?'Action':'',state[a.id]].filter(Boolean).join(' · ');
      row.append(title,tags,file);
      row.onclick=()=>select(a.id);
      frag.append(row);
    }
    list.append(frag);
  }
  function focus(i){
    if(!matches.length)return;
    list.children[active]?.classList.remove('focused');
    active=Math.min(Math.max(i,0),matches.length-1);
    while(active>=rendered)append();
    list.children[active].classList.add('focused');
    if(dialog.open)list.children[active].scrollIntoView({block:'nearest'});
  }
  function search(){
    const words=normal(input.value).split(' ');
    const mode=filter.value;
    matches=index.filter(([a,text])=>{
      if(groups.value && groups.value!==a.group)return false;
      if(mode==='motion'&&!a.flags?.includes('m'))return false;
      if(mode==='action'&&!a.flags?.includes('a'))return false;
      if(mode==='new'&&state[a.id])return false;
      if(['Revisit','Reviewed'].includes(mode)&&state[a.id]!==mode)return false;
      return words.every(w=>text.includes(w));
    }).map(([a])=>a);
    $('match').textContent=matches.length.toLocaleString()+' results';
    list.replaceChildren();
    rendered=active=0;
    if(!dialog.open)return;
    if(matches.length) {append();focus(0)}
    else list.textContent='No matches. Try another name or clear the filters.';
  }
  list.onscroll=()=>{if(list.scrollTop+list.clientHeight>=list.scrollHeight-250)append()};
  $('review').onchange=e=>{
    if(e.target.value)state[asset.id]=e.target.value;
    else delete state[asset.id];
    write(localStorage,statusKey,state);
    search();
  };
  $('clear').onclick=()=>{
    input.value=groups.value=filter.value='';
    for(const key of Object.keys(filters))delete filters[key];
    write(sessionStorage,filterKey,filters);
    search();input.focus();
  };
  function open(){dialog.showModal();search();input.focus();input.select()}
  $('browse').onclick=open;
  $('close').onclick=()=>dialog.close();
  input.onkeydown=e=>{
    if(e.key==='Enter'&&matches[active])select(matches[active].id);
    if(['ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault();
      focus(active+(e.key==='ArrowUp'?-1:1));
    }
  };
  function advance(by){
    const queue=matches.length?matches:catalog;
    const i=queue.indexOf(asset);
    select(queue[(i<0?(by<0?queue.length-1:0):(i+by+queue.length)%queue.length)].id);
  }
  $('prev').onclick=()=>advance(-1);
  $('next').onclick=()=>advance(1);
  window.addEventListener('keydown',e=>{
    if(dialog.open || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT/.test(e.target.tagName))return;
    if(e.key==='/'){e.preventDefault();open()}
    if(e.key==='ArrowLeft')advance(-1);
    if(e.key==='ArrowRight')advance(1);
  });
  search();
}
