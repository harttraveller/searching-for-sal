// Luca's Pizza, 47 Hudson: what this folder adds to the room built by
// pizza() in interiors.js. The oven's fire is luca/fire.js, called there
// in the oven's own frame; the booth seat is built by banquette() through
// boothSeat(). The rest is called once from pizza(), in the shop's frame.
import './words.js';
import { aisle } from './aisle.js';
import { room, boothSeat } from './room.js';
import { lucaDoor } from './answers-47.js';

export { boothSeat };
export function lucaRoom() {
  aisle();
  room();
  lucaDoor();
}
