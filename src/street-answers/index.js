// The street answers a hand: everything here is called from street() in
// src/street.js with one line. The bell panels are wired from callPanel in
// landings.js (bells.js), the farm crate's card and pumpkin from
// market-day.js (start.js).
import { startAnswers } from './start.js';
import { pavementAnswers } from './pavement.js';

export function streetAnswers() {
  startAnswers();
  pavementAnswers();
}
