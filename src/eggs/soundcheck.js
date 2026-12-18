// The film company's payphone on the east sidewalk is wired to a real
// line, 212 555 1953, and the Night Owl's back room has the number on
// the wall by its own phone from when the crew asked to use it. At the
// sound check before the nine o'clock set somebody rings it to hear how
// the room carries down a line. The first time a visitor walks past, it
// rings; lifted in time, the handset has the club at the other end: the
// upright, the bass, a brush on a snare, and June Lee calling the tune.
// World frame: the ringing is told from street(), the answer from the
// handset in payphone.js.
import { egg, every, play } from './kit.js';

// The handset, in world metres (payphone.js: group(10.514, 0, -9.091, pi/2)).
const X = 10.64,
  Z = -9.01;
let rang = -1,
  answered = false;
export function payphoneRings() {
  every((s) => {
    if (rang >= 0 || s.size !== 0 || Math.abs(s.feet) > 0.3) return;
    if (Math.hypot(s.x - X, s.z - Z) > 6) return;
    rang = performance.now();
    // Six double rings, four seconds apart, and then it gives up.
    for (let j = 0; j < 6; j++) setTimeout(() => !answered && play('phone', 1 - 0.1 * j), 400 + 4000 * j);
  });
}
// Called from the handset's mover with the same arguments as its 'then'.
export function handsetLifted(up, audio, notify) {
  if (!up || answered || rang < 0 || performance.now() - rang > 24000) return false;
  answered = true;
  audio.egg?.('soundcheck');
  notify?.(
    'A room, far off. An upright piano plays a B-flat, then the same B-flat again, louder. A bass under it, a brush on a snare. A woman, away from the phone: “Is it ringing? Vic, does it carry?” Then, nearer: “Sunday Coat. One, two, one two three four.” The line clicks off as they come in.',
    9000,
  );
  egg('owl-soundcheck', 'Sound check', 'Answered the payphone on Hudson Street as it rang and heard the June Lee Trio’s sound check at the Night Owl.');
  return true;
}
