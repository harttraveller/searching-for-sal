// The finds on the way in from the street, called from street() with one
// line: what a visitor meets in the first ten minutes.
import { skully } from './skully.js';
import { buzzedIn } from './buzzed.js';
import { bellBack } from './bellback.js';
import { pipes } from './pipes.js';
import { kite } from './kite.js';
import { owlDoor } from './owl-door.js';
import { bowl } from './bowl.js';
import { thump } from './thump.js';

export function pathEggs() {
  skully();
  buzzedIn();
  bellBack();
  pipes();
  kite();
  owlDoor();
  bowl();
  thump();
}
