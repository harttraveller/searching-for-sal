// Finds inside the flats, called with one line from the flat builder in
// upstairs.js, in the flat's own frame (x along the front, z negative
// into the house, y from the floor).
import { kaleidoscope } from '../assets/eggs/rooms/kaleidoscope.js';
import { looseBoard } from '../assets/eggs/rooms/loose-board.js';

// Where Lou Byrne's loose board lies: x, z, yaw in the flat's frame.
const BOARD = [3.6, -0.75, Math.PI / 2];
export function roomEggs(id, j) {
  if (id === 1 && j === 2) kaleidoscope();
  if (id === 1 && j === 1) looseBoard(BOARD[0], BOARD[1], BOARD[2]);
}

export { looseBoard };
