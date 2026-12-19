// The closed platform at Hudson – Perry: a chalk cross on the platform,
// midway between two piers, where buskers stood in the 1950s for the
// sound, freshened since by whoever comes down. One clap there comes back
// from the tiles, the piers and both tunnel mouths. Built in the
// platform's group (world x and z, y from the platform).
import { group, box } from '../render.js';
import { touch } from '../touch.js';
import { egg } from './kit.js';

export function clapEcho() {
  const x = 6.9,
    z = 0.53;
  for (const a of [.75,-.75]) group(x,.0025,z,a,()=>{
    for(let j=0;j<38;j++){
      const h=j*.001-.019;
      box(.013*Math.sin(j*5),j*.00001,h,.311+.033*Math.sin(j*7),.00044,.00092,
        [0xc3bdaf,0xebe6d4,0xdad6d0,0xe8e4da][j%4],'white',.006*Math.sin(j),0,0,'petal');
      box(.17*Math.sin(j*41),.00041,h*1.5,.009,.00037,.0014,0xdcd5c9,'white',0,0,0,'petal');
    }
  });
  touch(x, 0.05, z, 0.3, 2.2, 'Clap', (audio) => {
    audio.egg?.('clap');
    egg('platform-clap', 'Both tunnels', 'Clapped once on the chalk cross on the closed platform and heard it come back from the tunnels.');
  });
}
