// Printed matter that two households would frame. At 49/3 Kay sets the
// tenants' bulletin and Rosie letters picket signs (docs/people/kay.md,
// rosie.md); at 50/2 Artie North keeps the list of every house that turned
// down his book and Vic's first card (docs/people/artie.md).
import { piece } from './registry.js';
import { css, tau, PI, paper, fade, foxing, salt } from './kit.js';
import { type } from './type.js';
import { hand, typed } from '../handwriting.js';

const W = 740,
  H = 1000;

// Kay's proof of the notice for the vote, pulled on her own press: wood
// type, a fine black border she kept from the old man, and the time set in
// the pair of sevens with a little ball at the tip.
piece('second-kay-notice', {
  family: 'poster',
  w: W,
  h: H,
  px: 115000,
  by: 'Kay',
  year: 2026,
  paint(g, w, h, r) {
    paper(g, w, h, '#f1ead3', r, 1);
    const ink = '#1c1b1a';
    g.strokeStyle = ink;
    g.lineWidth = 6;
    g.strokeRect(50, 50, w - 100, h - 100);
    g.lineWidth = 1.5;
    g.strokeRect(62, 62, w - 124, h - 124);
    type(g, 'TENANTS', w / 2, 210, 96, 'gothic', { align: 'center', colour: ink });
    type(g, 'OF 44–51 HUDSON ST.', w / 2, 260, 26, 'grot', { align: 'center', colour: ink });
    type(g, 'MEETING', w / 2, 380, 96, 'gothic', { align: 'center', colour: '#b22a20' });
    type(g, 'TO ELECT A CHAIR', w / 2, 440, 30, 'slab', { align: 'center', colour: ink });
    type(g, 'MONDAY', w / 2, 540, 40, 'slab', { align: 'center', colour: ink });
    // The time in the two sevens with ball terminals, drawn by hand-set type.
    g.fillStyle = ink;
    g.font = 'bold 150px Georgia';
    g.textAlign = 'center';
    g.font = 'bold 190px Georgia';
    g.fillText('7', w / 2, 735);
    for (const x of [w / 2 - 50]) {
      g.beginPath();
      g.arc(x, 606, 16, 0, tau);
      g.fill();
    }
    type(g, 'P.M.  ·  CELLAR OF No. 46', w / 2, 790, 26, 'grot', { align: 'center', colour: ink });
    type(g, 'BRING YOUR LEASE', w / 2, 840, 22, 'grot', { align: 'center', colour: ink });
    salt(g, 60, 60, w - 120, h - 120, r, '#f1ead3', 700, 1.4);
    // Her pencil: the proof mark and the count.
    g.fillStyle = '#4b4640';
    g.font = hand('Kay, a printer', 24, 'pencil');
    g.textAlign = 'left';
    g.fillText('proof 2 — use the 7s from the bottom drawer', 70, h - 20);
    g.save();
    g.translate(w - 90, 330);
    g.rotate(PI / 2);
    g.fillText('400 canary, Fri.', 0, 0);
    g.restore();
    fade(g, w, h, 0.2, 0.02);
  },
});

// Rosie's sign, lettered on board: three lines of cream on red, and the
// duck from the little chair traced in the corner.
piece('second-rosie-sign', {
  family: 'poster',
  w: W,
  h: H,
  px: 115000,
  by: 'Rosie',
  year: 2026,
  paint(g, w, h, r) {
    g.fillStyle = '#b8261e';
    g.fillRect(0, 0, w, h);
    salt(g, 0, 0, w, h, r, '#9c1f18', 1400, 2);
    const cream = '#f2e3c2';
    type(g, 'LET', w / 2, 300, 150, 'fat', { align: 'center', colour: cream });
    type(g, 'THE CASHIER', w / 2, 470, 88, 'gothic', { align: 'center', colour: cream });
    type(g, 'SIT', w / 2, 680, 190, 'fat', { align: 'center', colour: cream });
    // The duck, traced from the folding chair's seat.
    g.save();
    g.translate(560, 860);
    g.strokeStyle = cream;
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    g.ellipse(0, 0, 70, 40, 0, 0, tau);
    g.moveTo(50, -20);
    g.arc(64, -54, 26, 0, tau);
    g.moveTo(88, -56);
    g.lineTo(118, -50);
    g.lineTo(88, -44);
    g.moveTo(-70, -6);
    g.lineTo(-100, -26);
    g.stroke();
    g.restore();
    // A brush's lap marks on the letters: the board shows.
    for (let i = 0; i < 260; i++) {
      g.fillStyle = css('#000000', 0.04);
      g.fillRect(r() * w, r() * h, 30 + r() * 90, 2);
    }
    g.fillStyle = css(cream, 0.85);
    g.font = hand('Rosie, a sign letterer', 26, 'pen');
    g.fillText('Rosie — for the register at Eighth Ave', 50, h - 50);
  },
});

// The sample she held it up against: the laundry workers' picket sign of
// 1994, Kay's mother's local, a photograph of it on the line.
piece('second-kay-laundry', {
  family: 'photo',
  w: W,
  h: H,
  px: 100000,
  by: 'unknown',
  year: 1994,
  paint(g, w, h, r) {
    g.fillStyle = '#f0ede4';
    g.fillRect(0, 0, w, h);
    const x0 = 50,
      y0 = 50,
      iw = w - 100,
      ih = h - 230;
    g.save();
    g.beginPath();
    g.rect(x0, y0, iw, ih);
    g.clip();
    g.filter = 'grayscale(1) contrast(1.1) blur(2.2px)';
    const sky = g.createLinearGradient(0, y0, 0, y0 + ih);
    sky.addColorStop(0, '#c9c9c4');
    sky.addColorStop(1, '#6a6a66');
    g.fillStyle = sky;
    g.fillRect(x0, y0, iw, ih);
    // Hotel front behind, a line of women in white trousers, the signs.
    g.fillStyle = '#5a5a58';
    g.fillRect(x0, y0, iw, ih * 0.45);
    for (let i = 0; i < 6; i++) g.fillRect(x0 + 20 + i * 110, y0 + ih * 0.1, 60, 90);
    g.fillStyle = '#8c8c88';
    for (let i = 0; i < 6; i++) g.fillRect(x0 + 30 + i * 110, y0 + ih * 0.12, 40, 70);
    for (let i = 0; i < 5; i++) {
      const x = x0 + 40 + i * 130 + (r() - 0.5) * 30,
        lift = (r() - 0.5) * 30;
      g.save();
      g.translate(0, lift);
      g.fillStyle = '#3a3a38';
      g.beginPath();
      g.ellipse(x + 40, y0 + ih * 0.5, 22, 26, 0, 0, tau);
      g.fill();
      g.fillStyle = '#4a4a48';
      g.fillRect(x + 14, y0 + ih * 0.55, 52, ih * 0.2);
      g.fillStyle = '#efefea';
      g.fillRect(x + 16, y0 + ih * 0.75, 48, ih * 0.25);
      g.fillStyle = '#f2f2ee';
      g.fillRect(x - 10, y0 + ih * 0.42 - (i % 2) * 20, 100, 70);
      g.fillStyle = '#2a2a28';
      g.font = 'bold 15px Arial';
      g.textAlign = 'center';
      g.fillText(i % 2 ? 'LOCAL 6' : 'ON STRIKE', x + 40, y0 + ih * 0.42 - (i % 2) * 20 + 30);
      g.fillText(i % 2 ? 'LAUNDRY' : 'HOTEL TRADES', x + 40, y0 + ih * 0.42 - (i % 2) * 20 + 52);
      g.restore();
    }
    const v = g.createRadialGradient(w / 2, y0 + ih / 2, ih * 0.3, w / 2, y0 + ih / 2, ih * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.45)');
    g.fillStyle = v;
    g.fillRect(x0, y0, iw, ih);
    g.filter = 'none';
    g.restore();
    for (let i = 0; i < 1800; i++) {
      g.fillStyle = css(r() < 0.5 ? '#ffffff' : '#000000', 0.07);
      g.fillRect(x0 + r() * iw, y0 + r() * ih, 1.6, 1.6);
    }
    g.fillStyle = '#4b4640';
    g.font = hand('Kay, a printer', 28, 'pencil');
    g.fillText('Mom, 2nd from left — 51st St, Feb. 1994', x0, h - 110);
    g.fillText('their lettering, not ours', x0, h - 70);
  },
});

// Vic's first card to Artie, under the sun visor of the Checker: heavy
// cream stock with a ridge round the edge, set in an English script at his
// uncle's invitation shop. Framed on a wide mount.
piece('second-artie-card', {
  family: 'poster',
  w: 800,
  h: 1040,
  px: 120000,
  by: 'Vic',
  year: 2003,
  paint(g, w, h, r) {
    paper(g, w, h, '#e6dccb', r, 0.6);
    // The card, with its bevelled deckle ridge and shadow.
    const cw = 460,
      ch = 320,
      x = (w - cw) / 2,
      y = 300;
    g.fillStyle = 'rgba(40,30,20,0.25)';
    g.fillRect(x + 6, y + 8, cw, ch);
    g.fillStyle = '#f6efdc';
    g.fillRect(x, y, cw, ch);
    g.strokeStyle = '#e3d8bd';
    g.lineWidth = 6;
    g.strokeRect(x + 14, y + 14, cw - 28, ch - 28);
    g.fillStyle = '#2a2235';
    g.textAlign = 'center';
    g.font = hand('Vic, who sets wedding invitations', 30, 'felt');
    const lines = ['Would you care to see', 'the Mets play Montreal', 'on the sixth of June?', '', 'Kindly advise.'];
    lines.forEach((t, i) => g.fillText(t, w / 2, y + 80 + i * 44));
    // Artie's note on the mount, years later.
    g.fillStyle = '#4b4640';
    g.font = hand('Artie North', 26, 'pencil');
    g.fillText('under the visor, cab 4H17, May 1985', w / 2, y + ch + 90);
    g.fillText('— we left after the first game', w / 2, y + ch + 130);
    fade(g, w, h, 0.15, 0.02);
  },
});

// The list Vic started after Artie sent the whole book to the same woman
// twice: every house, the date, who said no, typed on the Royal and added
// to in pen.
piece('second-artie-list', {
  family: 'poster',
  w: 900,
  h: 900,
  px: 130000,
  by: 'Vic',
  year: 2026,
  paint(g, w, h, r) {
    paper(g, w, h, '#f3eee0', r, 1);
    g.fillStyle = '#26231f';
    g.font = typed(26);
    g.textAlign = 'left';
    g.fillText('THE OTHER SHIFT — submissions', 60, 80);
    const rows = [
      ['Knopf', 'Mar 09', 'no'],
      ['Farrar, Straus', 'Mar 09', 'no — "too quiet"'],
      ['Norton', 'Jun 09', 'no'],
      ['Grove', 'Jan 10', 'no reply'],
      ['Scribner', 'Jan 10', 'no'],
      ['Viking', 'Sep 11', 'no — liked the cab'],
      ['Little, Brown', 'Sep 11', 'no'],
      ['Riverhead', 'Apr 13', 'no'],
      ['Graywolf', 'Apr 13', 'no — "send the next"'],
      ['Knopf (again!)', 'Feb 15', 'no — same editor'],
      ['Coffee House', 'Feb 15', 'no'],
      ['New Directions', 'Oct 18', 'no'],
      ['Soho Press', 'Oct 18', 'no reply'],
      ['Tin House', 'May 22', 'no'],
      ['Melville House', 'May 22', 'no'],
      ['Akashic', 'Jan 26', ''],
    ];
    g.font = typed(22);
    rows.forEach(([a, b, c], i) => {
      const y = 140 + i * 42;
      g.fillStyle = '#26231f';
      g.fillText(String(i + 1).padStart(2, ' ') + '.  ' + a, 60, y);
      g.fillText(b, 460, y);
      g.fillStyle = '#1f3a7a';
      g.font = hand('Vic, who sets wedding invitations', 22, 'pen');
      g.fillText(c, 590, y);
      g.font = typed(22);
    });
    g.fillStyle = '#1f3a7a';
    g.font = hand('Vic, who sets wedding invitations', 26, 'pen');
    g.fillText('Artie — not Knopf again. Vic', 60, h - 50);
    // Beside the last line, small and in Artie's own pencil, later.
    g.fillStyle = 'rgba(75,70,64,0.85)';
    g.font = hand('Artie North', 17, 'pencil');
    g.fillText('rang Tues. — wants the first 3 ch. again', 590, 140 + 15 * 42);
    // Thumbtack holes and the tape's ghost at the top corners.
    for (const x of [40, w - 40]) {
      g.fillStyle = 'rgba(200,180,120,0.45)';
      g.fillRect(x - 30, 10, 60, 26);
    }
    foxing(g, w, h, r, 14, 0.5);
  },
});

export const kayTrio = ['second-kay-notice', 'second-rosie-sign', 'second-kay-laundry'];
