// Photographs on the walls: Dee's prints, Ken's type, Sun's old street,
// a frame enlarged from a wedding film.
import { photograph } from './painted-photo.js';
import { band, shape, orb, css, mix } from './painter.js';
import { rng, noise, tau, sin, cos, min, max, PI, clamp, lerp } from './kit.js';

// Soft-edged blob for photographic tone: a radial fall-off, no outline.
function glow(s, x, y, rx, ry, colour, a = 1) {
  s.save();
  s.translate(x, y);
  s.scale(1, ry / rx);
  const g = s.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, css(colour, a));
  g.addColorStop(1, css(colour, 0));
  s.fillStyle = g;
  s.fillRect(-rx, -rx, 2 * rx, 2 * rx);
  s.restore();
}

// Dee's father at the newsstand, from the first frames of a roll: the
// light got to the film before the numbers started, so half the frame is
// fog and the other half is Pop from the ear east. Printed full frame
// with the film's edge showing, as she prints everything.
photograph('dee-pop', {
  w: 1100,
  h: 820,
  px: 190000,
  film: 'bw',
  border: 0.07,
  grain: 0.6,
  grainSize: 0.0035,
  focus: [520, 200, 300, 200],
  soft: 0.16,
  scene(s, w, h, r) {
    // The stand: racks of magazines behind, the green shutter, an awning.
    band(s, 0, 0, w, h, ['#5a5a54', '#2a2a28']);
    for (let row = 0; row < 4; row++)
      for (let i = 0; i < 14; i++) {
        const x = 360 + i * 54 + (r() - 0.5) * 6,
          y = 40 + row * 120;
        shape(s, [x, y, x + 46, y + 4, x + 44, y + 108, x - 2, y + 104], mix('#d8d4c8', '#6a6a62', r()));
        s.fillStyle = css(mix('#2a2a28', '#f0ece0', r()), 0.8);
        s.fillRect(x + 4, y + 10, 36, 14);
      }
    shape(s, [0, 0, w, 0, w, 30, 0, 50], '#1a1a18');
    // The stack of TV Guides on the counter, and the counter.
    shape(s, [300, 640, w, 610, w, h, 300, h], '#3a3a36');
    for (let i = 0; i < 9; i++) shape(s, [820, 600 - i * 9, 960, 596 - i * 9, 962, 604 - i * 9, 822, 608 - i * 9], i % 2 ? '#e8e4d8' : '#b8b4a8');
    // Pop: the back of his head, his ear, the collar of the good raincoat.
    shape(s, [560, h, 600, 560, 700, 500, 830, 520, 900, 600, 930, h], '#8c8a82');
    shape(s, [600, 560, 650, 520, 700, 540, 690, 640, 620, 650], '#c9c6bc');
    orb(s, 700, 380, 128, 150, '#a49e92', { light: [0.6, -0.4], dark: 0.45, glow: 0.35 });
    // Hair, short and grey, and the cap.
    orb(s, 690, 300, 132, 88, '#d0ccc2', { light: [0.4, -0.6], dark: 0.5 });
    shape(s, [560, 270, 600, 200, 720, 180, 820, 230, 830, 280, 700, 260], '#2a2a28');
    // The ear, lit from the street side.
    orb(s, 810, 390, 26, 44, '#c4bcb0', { light: [0.6, -0.2], dark: 0.5, glow: 0.5 });
    glow(s, 806, 395, 10, 22, '#4a4640', 0.8);
    // The front page folded under his arm.
    shape(s, [850, 640, 1000, 600, 1030, 700, 880, 740], '#efebe0');
    s.fillStyle = '#2a2a28';
    for (let i = 0; i < 6; i++) s.fillRect(870 + i * 3, 652 + i * 14, 120, 5);
  },
  inside(g, w, h) {
    // Fog from the left: where the light reached the film it went black,
    // and black on a negative is white on a print.
    const f = g.createLinearGradient(0, 0, w * 0.62, 0);
    f.addColorStop(0, 'rgba(250,250,247,1)');
    f.addColorStop(0.6, 'rgba(244,244,240,0.92)');
    f.addColorStop(1, 'rgba(240,240,236,0)');
    g.fillStyle = f;
    g.fillRect(0, 0, w, h);
  },
  after(g, w, h, r, [x, y, iw, ih]) {
    // The film rebate: black, with the sprocket holes and the edge print.
    g.fillStyle = '#121212';
    g.fillRect(x - 16, y - 34, iw + 32, 34);
    g.fillRect(x - 16, y + ih, iw + 32, 34);
    g.fillStyle = '#f2efe8';
    for (let i = 0; i < 16; i++) {
      g.fillRect(x + i * 70 - 4, y - 26, 22, 18);
      g.fillRect(x + i * 70 - 4, y + ih + 8, 22, 18);
    }
    g.font = '600 13px Helvetica, Arial, sans-serif';
    g.fillStyle = 'rgba(242,239,232,0.75)';
    g.fillText('KODAK  400TX', x + 380, y + ih + 22);
    g.fillText('1', x + 700, y + ih + 22);
    g.fillText('➞1A', x + 900, y + ih + 22);
  },
});

// Ken's print: Evelyn Glass's name in the composing stick, as he set it
// for her cards at six one morning, photographed in raking light so that
// every dent in the face of a letter shows. Printed this week.
photograph('ken-stick', {
  w: 1200,
  h: 900,
  px: 210000,
  film: 'warm',
  border: 0.06,
  grain: 0.35,
  focus: [600, 430, 380, 120],
  soft: 0.18,
  scene(s, w, h, r) {
    // The bench, dark wood going out of focus.
    band(s, 0, 0, w, h, ['#3a3430', '#5a4e44', '#2a2420']);
    // The stick: a steel tray with a knee, seen from above at a slant.
    shape(s, [80, 330, 1120, 300, 1140, 560, 90, 600], '#9a9a94');
    shape(s, [80, 330, 1120, 300, 1122, 320, 82, 352], '#d8d8d2');
    shape(s, [90, 580, 1140, 540, 1140, 560, 90, 600], '#5a5a56');
    // The knee at the right.
    shape(s, [980, 300, 1030, 298, 1040, 560, 990, 564], '#c8c8c2');
    // Type: the bodies of the letters, the faces reading backward.
    const word = 'SSALG  NYLEVE';
    for (let i = 0; i < word.length; i++) {
      const x = 130 + i * 64,
        y0 = 360 - i * 1.2;
      shape(s, [x, y0, x + 62, y0 - 1, x + 62, y0 + 190, x, y0 + 191], i % 3 ? '#7a766c' : '#6c685e');
      shape(s, [x, y0, x + 62, y0 - 1, x + 62, y0 + 10, x, y0 + 11], '#c8c4b8');
      if (word[i] === ' ') continue;
      s.save();
      s.translate(x + 31, y0 + 110);
      s.scale(-1, 1);
      s.font = '700 92px Georgia, serif';
      s.textAlign = 'center';
      s.fillStyle = '#e8e4d6';
      s.fillText(word[i], 0, 30);
      s.fillStyle = '#2a2824';
      s.fillText(word[i], 3, 33);
      s.restore();
    }
    // Light raking from the window: a bright edge along the top of the type.
    glow(s, 600, 340, 700, 60, '#fff6e0', 0.35);
  },
});

// The street in Sunset Park: Forty-sixth Street on a September morning,
// the brick houses with their broad brown steps, from across the road.
// One of the drawerful Sun took of the old block; enlarged for the room.
photograph('sun-street', {
  w: 1200,
  h: 820,
  px: 200000,
  film: 'faded',
  border: 0,
  grain: 0.3,
  focus: [520, 420, 500, 260],
  soft: 0.35,
  vignette: 0.25,
  scene(s, w, h, r) {
    band(s, 0, 0, w, 260, ['#a9c4d8', '#dfe4dc']);
    // A row of four brick houses, one cornice line, each with its stoop.
    const brick = ['#a5543a', '#8c4a36', '#b06448', '#9a5a40'];
    for (let i = 0; i < 4; i++) {
      const x = -40 + i * 320;
      shape(s, [x, 120, x + 318, 120, x + 318, 640, x, 640], brick[i]);
      // Courses of brick, and the odd darker one.
      for (let y = 124; y < 640; y += 9) {
        s.fillStyle = css('#e0cfc0', 0.16);
        s.fillRect(x, y, 318, 1.6);
        for (let k = 0; k < 4; k++) {
          s.fillStyle = css(r() < 0.5 ? '#5a2a1a' : '#d08a6a', 0.18);
          s.fillRect(x + r() * 300, y + 2, 16, 6);
        }
      }
      shape(s, [x, 110, x + 318, 110, x + 318, 140, x, 140], '#e2dccc');
      for (const fl of [190, 330])
        for (let k = 0; k < 3; k++) {
          const wx = x + 40 + k * 90;
          shape(s, [wx, fl, wx + 58, fl, wx + 58, fl + 100, wx, fl + 100], mix('#2e3438', '#8a9aa6', r() * 0.5));
          if (r() < 0.6) shape(s, [wx + 2, fl + 2, wx + 56, fl + 2, wx + 56, fl + 20 + r() * 50, wx + 2, fl + 20 + r() * 40], mix('#e8e0cc', '#c8b89a', r()));
          shape(s, [wx - 6, fl - 10, wx + 64, fl - 10, wx + 64, fl, wx - 6, fl], '#d8d0bc');
          glow(s, wx + 18, fl + 30, 18, 30, '#c8d8e4', 0.5);
        }
      // The broad brown steps, a railing either side.
      for (let st = 0; st < 7; st++) shape(s, [x + 190 - st * 8, 470 + st * 24, x + 300 + st * 4, 470 + st * 24, x + 300 + st * 4, 494 + st * 24, x + 190 - st * 8, 494 + st * 24], st % 2 ? '#6a4a34' : '#7a5a40');
      shape(s, [x + 200, 380, x + 290, 380, x + 290, 470, x + 200, 470], '#3a2a22');
      s.strokeStyle = '#1a1a1a';
      s.lineWidth = 4;
      s.beginPath();
      s.moveTo(x + 186, 470);
      s.lineTo(x + 130, 640);
      s.moveTo(x + 304, 470);
      s.lineTo(x + 330, 640);
      s.stroke();
    }
    // Sidewalk, a little tree in a pit, a parked car's roof in the front.
    band(s, 0, 640, w, 80, ['#bdb6a8', '#a39c8e']);
    band(s, 0, 720, w, 100, ['#4a4a4c', '#3a3a3c']);
    s.fillStyle = '#4a3a2a';
    s.fillRect(880, 470, 12, 180);
    for (let i = 0; i < 10; i++) glow(s, 886 + (r() - 0.5) * 140, 420 + (r() - 0.5) * 120, 60, 50, '#5a7a3a', 0.8);
    shape(s, [-20, 760, 380, 740, 460, 820, -20, 820], '#7a2a24');
    // A child on the steps with a new bag, turned round to show it.
    shape(s, [520, 560, 548, 560, 552, 610, 516, 610], '#e0b030');
    orb(s, 534, 545, 12, 13, '#8a5a40');
    shape(s, [520, 610, 530, 610, 530, 640, 520, 640], '#2a3a6a');
    shape(s, [538, 610, 548, 610, 548, 640, 538, 640], '#2a3a6a');
  },
  after(g, w, h) {
    // The date the lab printed into the corner, orange, as cameras did.
    g.font = '700 26px "Courier New", monospace';
    g.fillStyle = 'rgba(255,140,60,0.85)';
    g.fillText("'18 9 10", w - 190, h - 34);
  },
});

// Eleven seconds from Arlene and Howie's wedding film, the frame where the
// two waitresses pass through the one door: a white sleeve going by in
// front, the service doors, two short white jackets, a silver dish held
// high. Enlarged from Super 8: the grain is the size of a fingernail.
photograph('nina-peas', {
  w: 1000,
  h: 740,
  px: 170000,
  film: 'super8',
  border: 0.05,
  grain: 0.75,
  grainSize: 0.007,
  focus: null,
  soft: 0.12,
  vignette: 0.55,
  scene(s, w, h, r) {
    // The ballroom wall in tungsten light, warm and dim.
    band(s, 0, 0, w, h, ['#6a3a22', '#3a2014']);
    // The service doors, swung open, light behind.
    shape(s, [420, 120, 640, 120, 640, 600, 420, 600], '#e8b070');
    glow(s, 530, 340, 220, 260, '#fff0c0', 0.9);
    shape(s, [380, 110, 430, 120, 430, 610, 380, 620], '#5a2a1a');
    shape(s, [640, 120, 700, 100, 700, 630, 640, 600], '#5a2a1a');
    // Two women in short white jackets, turning past each other, laughing.
    shape(s, [440, 600, 450, 330, 520, 320, 540, 600], '#f4ece0');
    orb(s, 488, 290, 34, 40, '#c48a64', { light: [0.3, -0.6] });
    shape(s, [450, 260, 530, 250, 520, 230, 460, 236], '#2a1a14');
    shape(s, [540, 600, 548, 340, 612, 330, 630, 600], '#ece2d2');
    orb(s, 584, 300, 32, 38, '#a8704c', { light: [-0.3, -0.6] });
    shape(s, [552, 276, 620, 270, 612, 250, 556, 256], '#1a1210');
    // The silver dish riding high on her left palm.
    orb(s, 430, 236, 72, 18, '#e8e6e0', { glow: 0.8, dark: 0.6 });
    shape(s, [450, 330, 470, 250, 488, 252, 470, 334], '#c48a64');
    glow(s, 430, 228, 50, 14, '#8ab060', 0.7);
    // The bride's sleeve going through the foreground, all blur.
    glow(s, 180, 420, 300, 360, '#fbf6ee', 1);
    glow(s, 120, 520, 260, 300, '#fbf6ee', 1);
  },
  after(g, w, h, r, [x, y, iw, ih]) {
    // The rounded corners of the projector gate, printed in.
    g.strokeStyle = '#0c0b0a';
    g.lineWidth = 26;
    g.strokeRect(x - 6, y - 6, iw + 12, ih + 12);
  },
});

// The chess player by the river, Dee's picture that ran in the paper: a
// boy who is now a man, the board on the bench between them, and at the
// left edge an elbow in a darned sweater.
photograph('dee-manny', {
  w: 1100,
  h: 860,
  px: 190000,
  film: 'bw',
  border: 0.06,
  grain: 0.5,
  focus: [560, 540, 260, 90],
  soft: 0.14,
  scene(s, w, h, r) {
    // The river and New Jersey, flat and grey, an awning edge at the top.
    band(s, 0, 0, w, 420, ['#c8c8c4', '#9a9a96']);
    shape(s, [0, 300, 300, 290, 600, 296, 900, 286, w, 292, w, 330, 0, 330], '#6a6a66');
    for (let x = 30; x < w; x += 50 + r() * 60) shape(s, [x, 300, x, 240 - r() * 50, x + 24, 240 - r() * 50, x + 24, 300], '#7a7a76');
    band(s, 0, 330, w, 100, ['#8a8a86', '#5a5a56']);
    shape(s, [0, 0, w, 0, w, 60, 0, 80], '#2a2a28');
    for (let x = 0; x < w; x += 90) shape(s, [x, 60, x + 45, 90, x + 90, 60], '#2a2a28');
    // The bench and the board.
    shape(s, [80, 560, 1040, 540, 1060, 600, 60, 620], '#4a4a46');
    shape(s, [380, 520, 760, 508, 790, 572, 370, 590], '#d8d8d2');
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 4; j++)
        if ((i + j) % 2) {
          const x = 380 + i * 50 + j * 4,
            y = 520 + j * 16 - i * 1.5;
          shape(s, [x, y, x + 48, y - 1, x + 50, y + 15, x + 2, y + 16], '#3a3a38');
        }
    for (let i = 0; i < 9; i++) orb(s, 420 + r() * 330, 500 + r() * 50, 9, 14, i % 2 ? '#f0f0ea' : '#1e1e1c', { glow: 0.5 });
    // Manny: hunched over, cap, hand on a piece.
    shape(s, [700, 860, 720, 460, 860, 420, 980, 470, 1000, 860], '#3a3a38');
    orb(s, 820, 380, 70, 80, '#8a8680', { light: [-0.5, -0.4] });
    shape(s, [740, 350, 900, 330, 910, 300, 760, 300], '#1e1e1c');
    shape(s, [720, 470, 640, 510, 600, 500, 610, 520, 660, 530, 740, 500], '#7a7670');
    // The elbow at the left edge, in a sweater with a darn in it.
    orb(s, 60, 600, 170, 130, '#b8b4ac', { light: [0.5, -0.4], dark: 0.55 });
    shape(s, [90, 560, 140, 552, 148, 590, 96, 598], '#8a867e');
    for (let i = 0; i < 6; i++) {
      s.strokeStyle = '#d8d4cc';
      s.lineWidth = 2;
      s.beginPath();
      s.moveTo(96, 560 + i * 6);
      s.lineTo(144, 556 + i * 6);
      s.stroke();
    }
  },
});
