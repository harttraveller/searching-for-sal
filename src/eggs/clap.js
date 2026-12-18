// The closed platform at Hudson – Perry: a chalk cross on the platform,
// midway between two piers, where buskers stood in the 1950s for the
// sound, freshened since by whoever comes down. One clap there comes back
// from the tiles, the piers and both tunnel mouths. Built in the
// platform's group (world x and z, y from the platform).
import { box } from '../render.js';
import { touch } from '../touch.js';
import { egg } from './kit.js';

export function clapEcho() {
  const x = 6.9,
    z = 0.53;
  for (const a of [0.75, -0.75]) box(x, 0.0025, z, 0.34, 0.003, 0.035, 0xe8e4da, 'white', a, 0, 0, 'dew');
  touch(x, 0.05, z, 0.3, 2.2, 'Clap', (audio) => {
    audio.egg?.('clap');
    egg('platform-clap', 'Both tunnels', 'Clapped once on the chalk cross on the closed platform and heard it come back from the tunnels.');
  });
}
