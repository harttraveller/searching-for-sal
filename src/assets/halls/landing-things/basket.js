import { loft } from '../../profiles.js';
import { eased } from '../../../edges.js';
import { add, box, line } from '../../../render.js';
import { swing } from '../../../works.js';

export function basket() {
  const w = 0.56,
    d = 0.4;
  add(loft('washingBasket',[[0,0],[0,.23,.149],[.23,.28,.2],[.246,.28,.2],[.248,.266,.187],[.021,.216,.14],[.021,0]],36),0,0,.2,1,1,1,0xb8925c);
  for(let j=0;j<36;j++){
    const x=Math.sin(j*Math.PI/18),z=Math.cos(j*Math.PI/18);
    line(x*.23,.003,.2+z*.149,x*.281,.245,.2+z*.2,.004,0x9a7145);
  }
  for(let j=1;j<=14;j++){
    const t=j/14;
    add(loft('willowBand',[[0,.98],[.002,1],[.007,1],[.01,.98]],36),0,.233*t,.2,.234+.05*t,1,.154+.051*t,0xcf9a63);
  }
  swing(0, 0.26, 0.04, -1.1, { axis: 'x', title: ['Lift the sheet', 'Fold it back'], sound: 'cloth', kind: 'thing', reach: 1.6 }, () => {
    for(let i=0;i<3;i++)eased(0,.252+i*.013,d/2,.414,.016,.273,0xeeeae0,i*.025,0,0,'lit','white',.37);
  });
  eased(0,.213,.2,.416,.074,.245,0xd9cfbf);
  // The peg bag on the rim.
  box(w / 2 - 0.08, 0.31, d / 2, 0.12, 0.14, 0.05, 0x7a8a62);
  for (let k = 0; k < 4; k++) box(w / 2 - 0.12 + k * 0.025, 0.39, d / 2, 0.008, 0.05, 0.012, 0xc8b08a);
}
