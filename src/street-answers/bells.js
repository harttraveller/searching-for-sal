// The bell panels by the eight street doors (callPanel in landings.js). One
// target covers the whole panel, so the dot opens on it from the kerb and
// from across half the road; the button nearest the aim is the one pressed.
// Who answers goes by the household's own hours (household() in hours.js):
// somebody in comes to the speaker, a second and a third time with what
// they are in the middle of, and after that lets it ring; a flat whose
// people are out rings on upstairs with nobody to hear it; late, a flat in
// bed gets one ring and nothing.
import * as T from 'three';
import { eye } from '../render.js';
import { touch } from '../touch.js';
import { day, household } from '../hours.js';

// Second and third answers, by building and button, where they are written.
// The first answer is the panel's own line (landings.js).
const more = {
  // 44: Ruth Ellison; Clara and Theo; Zoe and Ken.
  0: [
    [
      '“If that’s the reel from the Bijou, stand the can on its edge. Never flat.”',
      'A projector clatters behind her. “Four minutes left on this one. Ring after.”',
    ],
    [
      'A hiss of tape. “Theo, you’re on the recording. Say it again from the bottom of the stairs.”',
      '“The tape measure’s on the hook by the door. No, the long one.”',
    ],
    [
      '“Ken, it’s for you. Tell them the Sunday paper only.”',
      'The scale again, slower. The F this time, and the wrong note after it.',
    ],
  ],
  // 46: Iris Mora, second floor.
  2: [
    [
      '“Leave the stretchers on the landing. The edges are still tacky.”',
      '“Hold that. Don’t move your hands. I’ll be down when the light goes.”',
    ],
  ],
};
const answered = new Map();
let noon = null;
const ray = new T.Ray(),
  dir = new T.Vector3();
// The button the aim is nearest to.
function aimed(buttons) {
  eye.getWorldDirection(dir);
  ray.set(eye.position, dir);
  let best = 0,
    d = Infinity;
  buttons.forEach((p, j) => {
    const e = ray.distanceSqToPoint(p);
    if (e < d) (d = e), (best = j);
  });
  return best;
}
// Out for the evening or in bed: lamps out before eleven at night is out.
function state(row) {
  const h = household(row);
  if (!h || h.lit || !h.quiet) return 'in';
  const hour = day.hour;
  return hour >= 12 && hour < 23 ? 'out' : 'asleep';
}
export function bellPanel(id, at, buttons, first) {
  let last = -Infinity;
  // 'at' is in the panel's own frame (touch() places it); the buttons are
  // world points, for the aim.
  touch(...at, 0.22, 2.6, () => 'Buzz ' + (2 + aimed(buttons)) + 'F', (audio, notify) => {
    const now = performance.now();
    if (now - last < 900) return;
    last = now;
    // A new evening from noon: everybody answers again.
    const half = day.hour >= 12;
    if (noon !== null && half && !noon) answered.clear();
    noon = half;
    const j = aimed(buttons),
      row = id + 8 * (j + 1),
      key = row,
      how = state(row);
    audio.buzzer(j);
    if (how === 'out') {
      audio.bells?.('upstairs', j);
      notify('Somewhere up the stairs a buzzer rings and rings, and stops.', 3400);
      return;
    }
    if (how === 'asleep') {
      notify('One ring upstairs. Nobody stirs.', 2600);
      return;
    }
    const n = answered.get(key) ?? 0,
      lines = [first[j], ...(more[id]?.[j] ?? [])];
    answered.set(key, n + 1);
    if (n < lines.length) {
      audio.bells?.('speaker', n);
      notify(lines[n], 4140);
    } else if (lines.length > 1) {
      audio.bells?.('upstairs', j);
      notify('The buzzer goes upstairs. Nobody comes to the speaker this time.', 3200);
    } else {
      audio.bells?.('speaker', 0);
      notify(lines[0], 4140);
    }
  });
}
