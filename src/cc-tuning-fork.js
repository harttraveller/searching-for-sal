import { sweep, oval } from './assets/wildlife.js';
// Joe Ferraro's tuning fork, left on the lid of the Night Owl's upright.
// He touched the piano up this afternoon for the June Lee Trio at nine and
// forgot the fork; his card under it says he will collect it Tuesday,
// which is the day he is due on Hudson Street anyway for June's own
// Hamburg upstairs. F strikes it: A, 440.
import { add, box, line, plane, group, section, canvas, pi } from './render.js';
import { write } from './handwriting.js';
import { touch } from './touch.js';
import { worked } from './works.js';

const steel = 0xc9ccd0;

function paint() {
  canvas('ccFerraroCard', 192, 112, (c, w, h) => {
    c.fillStyle = '#f4efe2';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#20212a';
    c.textAlign = 'center';
    c.font = 'bold 13px Georgia';
    c.fillText('FERRARO PIANO SERVICE', w / 2, 17);
    c.font = '9px Georgia';
    c.fillText('Tuning • Regulation • Rebuilding', w / 2, 29);
    c.fillText('212 Bleecker St • (212) 555-0174', w / 2, 40);
    c.fillRect(14, 46, w - 28, 1);
    write(c, 'Owl upright 10/29, A440,\ntouched up for tonight.\nFork stays, back Tues. Joe F.', 10, 62, {
      who: 'ferraro, piano tuner',
      px: 14,
      width: w - 16,
      color: '#1b2d5a',
      leading: 16,
    });
  });
}

// Lying on its side: stem toward -x, tines toward +x.
function fork() {
  line(-0.06, 0.004, 0, -0.012, 0.004, 0, 0.0028, steel, 'pole', 'white', 'metal');
  add('ball', -0.062, 0.0042, 0, 0.0085, 0.0085, 0.0085, steel, 'white', 0, 0, 0, 'metal');
  // Forged shoulders curve back into the tines. A hammer mark is stamped
  // in the flat of the plinth.
  sweep(
    'forkBend',
    [
      [0.005, 0.004, 0.0065, 0.0028],
      [-0.005, 0.004, 0.0063, 0.0029],
      [-0.011, 0.004, 0, 0.0035],
      [-0.005, 0.004, -0.0063, 0.0029],
      [0.005, 0.004, -0.0065, 0.0028],
    ],
    steel,
    'white',
    14,
    25,
  );
  for (const s of [-1, 1]) {
    line(0.004, 0.004, s * 0.0065, 0.095, 0.004, s * 0.0065, 0.00276, steel, 'pole', 'white', 'metal');
    oval(0.095, 0.004, s * 0.0065, 0.002, 0.0055, 0.0055, steel);
  }
  canvas('a440', 128, 32, (c, w, h) => {
    c.fillStyle = '#bcbdbf';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#313234';
    c.font = 'bold 27px Arial';
    c.fillText('A 440', 20, 26);
  });
  plane(-0.026, 0.0068, 0, 0.014, 0.0035, 0xffffff, 'a440', 0, -pi / 2);
}

export function tuningFork() {
  paint();
  // The Night Owl is 49, the second shop from the south on the east side.
  // The upright stands in the shop frame at (-3.972, 0, -5.623) turned a
  // quarter; its lid is at 1.3625 m, x ±0.846, z -0.345 to 0.258.
  group(15.35, 0, -8, -pi / 2, () =>
    section(1, false, 'shop', () =>
      group(-3.972, 0, -5.623, pi / 2, () =>
        group(0.25, 1.3625, -0.06, 0, () => {
          plane(0.005, 0.0006, 0.012, 0.088, 0.051, 0xffffff, 'ccFerraroCard', 0.18, -pi / 2, 0, 'label');
          group(0.01, 0.0006, 0.0, -0.32, fork);
          let struck = 0;
          touch(0.02, 0.01, 0, 0.06, 1.3, 'Strike the tuning fork', (audio, notify) => {
            // A fork rings long and almost pure: a low partial and the
            // faint clang overtone a fork has at about six times the pitch.
            audio?.toy?.('comb', [[69, 1]], 0.4);
            audio?.piano?.(69);
            notify?.('A, 440. It goes on sounding against the lid.');
            if (!struck++)
              worked.listen?.('egg', {
                id: 'cc-fork',
                name: 'Concert pitch',
                line: 'Struck the tuner’s fork left on the Night Owl’s upright.',
              });
          });
        }),
      ),
    ),
  );
}
