// The Night Owl's own additions, called once from jazz() in interiors.js,
// in the shop frame. The kit, the bass and the microphone are wired from
// inside their own builders in owl.js (stage.js).
import { room } from './room.js';
import { bar } from './bar.js';
import { board } from './stage.js';
import { small } from './small.js';
import { owlDoor } from './answers-49.js';

export function owlNight() {
  room();
  bar();
  board();
  small();
  owlDoor();
}
