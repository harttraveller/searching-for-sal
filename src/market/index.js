// Hudson Market's working things, each in its own file, called once from
// market() in shops.js. The deli counter's are called from the deli case's
// own group (deli.js).
import { cold } from './cold.js';
import { register } from './till.js';
import { mill } from './mill.js';
import { small } from './small.js';
import { pantryFloor } from './barrel.js';
import { firstSmall } from './first-small.js';

export function marketWorks() {
  cold();
  register();
  mill();
  small();
  pantryFloor();
  firstSmall();
}
