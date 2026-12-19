import { mm, sectioned, coat } from './assets/wildlife.js';
// Lou Park's tooth. It had been loose for a week and came out on
// Thursday coming in from school, somewhere between the street door and
// the stairs, and nobody could find it. It is in the corner where the
// lobby floor of 45 meets the partition wall, just inside the door, lying
// on its side: a milk tooth, a lower front one, its root all but gone.
// To a person it is a grain of rice in a dark corner. At 8 mm it is a
// white stone as tall as you are.
import { add, ball, group, section, pi } from './render.js';
import { touch } from './touch.js';
import { worked } from './works.js';
import { lens } from './lens.js';

const enamel = 0xf2eee1;

function tooth() {
  // A thin biting edge and a scooped, resorbed root, facing the floor.
  group(
    0,
    0.00175,
    0,
    0,
    () =>
      sectioned(
        'milkIncisor',
        [
          [-2.49, 0, 0, 0],
          [-2.64, 0.82, 0.64],
          [-3.56, 1.14, 0.97],
          [-3.72, 1.64, 1.21],
          [-3.32, 1.93, 1.38],
          [-2.03, 2.18, 1.64],
          [0.12, 2.56, 1.74],
          [2.4, 2.79, 1.25, 0.34],
          [3.09, 2.7, 0.76, 0.5],
          [3.32, 2.3, 0.53, 0.5],
          [3.38, 0, 0, 0.5],
        ],
        0xffffff,
        coat('milkEnamel', ['#fffef1', '#fffbe9', '#f0e9d2', '#e0cfa9', '#70513d']),
      ),
    0.001,
    pi / 2,
  );
}

export function louTooth() {
  // 45's lobby in the shop frame: the partition wall's lobby face is at
  // x 3.544 and the floor at y 0.004; the jamb at the street ends at
  // z -0.15. The tooth is in the corner a little inside it.
  group(15.35, 0, 12, -pi / 2, () =>
    section(-1, false, 'shop', () =>
      group(3.5525, 0.004, -0.36, 0.5, () => {
        tooth();
        let found = 0;
        touch(
          0,
          0.002,
          0,
          0.006,
          0.06,
          'A tooth',
          (audio, notify) => {
            notify?.(
              'A milk tooth, a front one. Lou Park lost it coming in from school on Thursday. The envelope for the tooth fairy upstairs is still empty.',
            );
            if (!found++)
              worked.listen?.('egg', {
                id: 'cc-lou-tooth',
                name: 'For the fairy',
                line: 'Found the tooth Lou Park lost in the lobby at 45.',
              });
          },
          () => lens.height < 0.4,
        );
      }),
    ),
  );
}
