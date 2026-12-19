// The vent covers in the roadway sit over the cut where the express runs
// under Hudson Street. Once a minute, as it goes through, the air it
// pushes ahead of it comes up through every opening in the street: the
// iron covers chatter in their seats and the plane leaf lying on the
// grille by the market lifts, turns over and settles again. Stand on a
// cover while it happens and it shakes under the feet. World frame, from
// street().
import { animateParts, box } from '../render.js';
import { vents } from '../curb.js';
import { surge } from '../survey.js';
import { egg, every, play, visitor } from './kit.js';

const road = -0.12;
export function express() {
  // A dry plane-tree leaf on the first grille, the one a visitor from the
  // start crosses toward the toy shop.
  const [x, z] = vents[0];
  let lift = 0;
  const lx = x + 0.12,
    ly = road + 0.016,
    lz = z - 0.07;
  animateParts(
    lx,
    ly,
    lz,
    (m) => {
      const t = visitor.clock,
        a = surge(t);
      lift += (a - lift) * (a > lift ? 0.2 : 0.035);
      const y = 0.34 * lift + 0.04 * lift * Math.sin(t * 7.1),
        spin = 2.6 * lift * Math.sin(t * 2.3);
      m.makeRotationY(spin)
        .multiply(m.clone().makeRotationX(lift * 1.4 * Math.sin(t * 5.3)))
        .setPosition(0.05 * lift * Math.sin(t * 3.1), y, 0.04 * lift);
    },
    () => {
      // Built where it lies; the pose lifts it about its middle.
      const tan = 0x9a7a45;
      box(lx, ly, lz, 0.15, 0.002, 0.12, tan, 'white', 0.4, 0, 0, 'lit');
      for (const s of [-1, 1]) box(lx + s * 0.06, ly, lz - 0.03, 0.06, 0.0021, 0.07, 0x8c6c3c, 'white', 0.4 + s * 0.5, 0, 0, 'lit');
      box(lx - 0.03, ly + 0.0012, lz + 0.07, 0.008, 0.002, 0.07, 0x6e5530, 'white', 0.4, 0, 0, 'lit');
    },
    14,
  );
  let was = 0;
  every((s) => {
    const a = surge(s.clock);
    if (a > 0.25 && was <= 0.25) {
      // How near the closest cover is decides how loud.
      let d = 99,
        on = false;
      for (const [vx, vz] of vents) {
        const e = Math.hypot(s.x - vx, s.z - vz);
        d = Math.min(d, e);
        if (e < 0.42 && s.feet < road + 0.05 && s.feet > road - 0.05) on = true;
      }
      if (d < 12) play('express', Math.max(0.08, 1 - d / 12) + (on ? 0.6 : 0));
      if (on) egg('express', 'The express', 'Stood on a vent cover in Hudson Street as the express went through underneath and felt it shake.');
    }
    was = a;
  });
}
