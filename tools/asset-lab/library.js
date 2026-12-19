import recipes from './models.json';
import builders from 'studio:builders';
import {studioSeed} from '../../src/render.js';
import {parking} from '../../src/curb.js';

const groups = [
  ['Wildlife', /pigeon|squirrel|canary|sparrow|gerbil|raccoon|tortoise|hawk|geese|goldfish|tabby|dog|window-cat|monarch|beehive|bee-|butterfl|mantis|duck-armada|moths|snail|cricket|ants$|bird-feeder/],
  ['Cars & bicycles', /^(cars|cabin|street-cars|wheels|livery|drivetrain|fascia|coachwork|assets\/bicycle)|skeleton-bike/],
  ['Trains & transit', /^(riders|express|station|railway|perry|underways|headhouse|conduit)|airliner/],
  ['Instruments & audio', /^(ivories|assets\/(double-bass|microphone|drum-kit))|radio/],
  ['Village Coffee', /^(coffee|espresso|pavement-cafe)/],
  ['Side B', /^(sideb|side-b|sleeves)/],
  ['Night Owl', /^owl/],
  ['Market', /^(market|groceries)/],
  ['Luca’s', /^luca/],
  ['Toys', /^(toys|toyroom)/],
  ['Books', /^(lenox|reading|manuscript)/],
  ['Clocks & workshop', /^(timepieces|horology|brass|movement|trio|workbench|clockpost)/],
  ['Apartments', /^(homes|suites|upstairs|flats|dwelling|floors|neighbors|number45|lease)/],
  ['Roofs & gardens', /^(yards|roof|towers|loft|court|garden|vines|high-life|drying|street-gardens|street-trees|washline|flowers)/],
  ['Stairs & landings', /^(landings|halls|lifts|doorways)/],
  ['Small discoveries', /^(cc-|duet-|eggs|small)/],
  ['Architecture', /^(city|far|block|facades|skyline|ends|horizon|shopfronts|walls-in)/],
  ['Shops', /^(interiors|shops|shop-life|bakeshop|night-things|assets\/cash-register)/],
  ['Ground level', /^(ground|sweepings|archaeology|leaf-litter)/],
];
const featured={
  'pigeons#bird':['pigeon','Street pigeon','bird flight startle'],
  'cc-sparrows#sparrows':['sparrows','Dust-bathing sparrows','birds flight flock'],
  'duet-squirrel#squirrel':['squirrel','Tree squirrel','grey squirrel climbing'],
  'duet-gerbil-engine#gerbilEngine':['gerbil-engine','Gerbil engine · cutaway','hamster wheel silver wagon'],
  'express#localTrain':['subway','A train · five cars','subway train metro'],
  'express#subwayCar':['subway-car','Subway car · A train','coach metro'],
  'ivories#upright':['piano','Upright piano','music keys'],
  'assets/double-bass#bass':['bass','Double bass','guitar strings jazz'],
  'assets/drum-kit#traps':['drums','Drum kit','music traps jazz'],
  'assets/microphone#mic':['microphone','Stage microphone','music jazz'],
  'assets/street-lamp#lamp':['street-lamp','Streetlamp','lighting lamp post'],
  'assets/fire-hydrant#hydrant':['hydrant','Fire hydrant'],
  'assets/bicycle#bicycle':['bicycle','Bicycle','bike'],
  'duet-geese#geese':['geese','Canada geese','birds flight'],
  'duet-airliner#airliner':['airliner','Airliner','plane jet'],
  'duet-canary#canary':['canary','Canary','bird'],
  'duet-hawk#hawk':['hawk','Red-tailed hawk','bird'],
  'duet-raccoon#raccoon':['raccoon','Raccoon'],
  'cc-window-cat#windowCat':['window-cat','Window cat'],
};
const cars=['Sal’s yellow cab','Estate wagon','Cherry coupe','Uptown taxi','Film unit wagon','Ivory coupe','Jade sedan','Silver wagon','Marine coupe'];
const skip=new Set(['coffee/register#coffeeRegister','sideb/first-counter#register44','assets/bankers-lamp#bankersLamp']);
const words=s=>s.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[-_/]/g,' ').replace(/^./,c=>c.toUpperCase());
export const library=[];
for(const [key,seed,args,flags,...init] of recipes) {
  if(skip.has(key))continue;
  const [file,fn]=key.split('#');
  const group=groups.find(([,pattern])=>pattern.test(file))?.[0]??'Street & city';
  const source='src/'+file+'.js';
  const label=words(fn);
  function add([id,name,keywords=''],values=args){
    const build=()=>{
      for(const f of init)builders[f]();
      studioSeed(seed);
      const args=JSON.parse(JSON.stringify(values),(_,v)=>v?.$undefined?undefined:v);
      builders[key](...args);
    };
    library.push({id,name,keywords,group,source,fn,flags,build,featured:!!featured[key]||key==='street-cars#car',images:['wood','stone','road','brick','faces','neighbours','sal','salFace']});
  }
  if(key==='street-cars#car'){
    Object.entries(parking).forEach(([id,[x,z,c,plate,taxi]],i)=>add(['car-'+id,cars[i], 'car vehicle '+plate+(taxi?' taxi cab':'')],[x,z,c,Math.PI,!!taxi,i,plate]));
  }else if(key==='duet-gerbil-engine#gerbilEngine'){
    add(['gerbil','Gerbil','hamster wheel'],['gerbil']);
    add(featured[key],['engine']);
    add(['gerbil-panel','Engine access panel','hamster'],[]);
  }else add(featured[key]??[file+':'+fn,label]);
}
library.sort((a,b)=>Number(b.featured)-Number(a.featured)||a.group.localeCompare(b.group)||a.name.localeCompare(b.name));
