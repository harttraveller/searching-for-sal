import { cutout } from '../assets/miniatures.js';
// The vent covers in the roadway sit over the cut where the express runs
// under Hudson Street. Once a minute, as it goes through, the air it
// pushes ahead of it comes up through every opening in the street: the
// iron covers chatter in their seats and the plane leaf lying on the
// grille by the market lifts, turns over and settles again. Stand on a
// cover while it happens and it shakes under the feet. World frame, from
// street().
import { animateParts, add, line, group } from '../render.js';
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
      group(lx, ly, lz, 2.85, () => {
        const edge = [
          [0, -0.073],
          [0.034, -0.062],
          [0.03, -0.043],
          [0.073, -0.047],
          [0.059, -0.016],
          [0.083, 0.009],
          [0.034, 0.012],
          [0.047, 0.047],
          [0.022, 0.034],
          [0, 0.085],
        ];
        add(
          cutout(
            'ventLeaf',
            [
              ...edge,
              ...edge
                .slice(1, -1)
                .reverse()
                .map(([x, z]) => [-x, z]),
            ],
            0.0013,
          ),
          0,
          0,
          0,
          1,
          1,
          1,
          0xc88634,
          'stone',
          0,
          0,
          0,
          'petal',
        );
        for (const s of [-1, 1])
          for (const [x, z] of [
            [0.06, -0.039],
            [0.063, 0.006],
            [0.038, 0.037],
          ])
            line(0, 0.0015, -0.055, s * x, 0.0015, z, 0.00075, 0x894e18, 'twig');
        line(0, 0.0018, -0.071, 0, 0.0018, 0.072, 0.001, 0x874c1d, 'twig');
        line(0, 0.003, -0.064, 0, 0.001, -0.118, 0.0021, 0x7d512d, 'twig');
      });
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
      if (on)
        egg(
          'express',
          'The express',
          'Stood on a vent cover in Hudson Street as the express went through underneath and felt it shake.',
        );
    }
    was = a;
  });
}
