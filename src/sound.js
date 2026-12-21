import { capsuleZ, below } from './conduit.js';
import { trio } from './trio.js';
import { trainTime, timeOfDay, clockAt } from './time.js';
import { strikers, bench, changes, quarters } from './brass/strikes.js';
import { takeoffs } from './pigeons.js';
import { heard } from './streetworks/ear.js';

// All field recordings are included in the page. See docs/field-recordings.md.
// Separate the acoustic spaces so the listener can hear through an open
// shop door, or through the masonry above the tracks, without a music switch.
export function soundscape() {
  let responseBytes = 0;
  let ac,
    master,
    verb,
    playing = false,
    paused = false;
  let lastMix = -1,
    level = 0,
    now = 0,
    rate = 1,
    streetTime = 0,
    previous = null;
  // The wind on the line across the street (see wind() below).
  let gale = null;
  // The bar sink's tap at Village Coffee while it runs.
  let coffeeTap = null;
  // How much of Luca's fire is heard: less with the oven door shut.
  let lucaHeat = 1;
  const samples = {},
    voices = new Set(),
    beds = [],
    due = new Map();
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
  const ease = (p, value, time = 0.17) => p.setTargetAtTime(value, now, time);

  function init() {
    ac = new AudioContext();
    master = ac.createGain();
    master.gain.value = 0.73;
    const limit = ac.createDynamicsCompressor();
    limit.threshold.value = -9;
    limit.knee.value = 8;
    limit.ratio.value = 5;
    master.connect(limit).connect(ac.destination);
    // A short stereo room response. No noise source plays on its own.
    const response = ac.createBuffer(2, Math.ceil(ac.sampleRate * 1.29), ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = response.getChannelData(c);
      for (let j = 0; j < data.length; j++) {
        const t = j / ac.sampleRate;
        data[j] = t < 0.014 ? 0 : rand(-1, 1) * Math.exp(-5.42 * t);
      }
    }
    responseBytes = response.length * response.numberOfChannels * 4;
    const room = ac.createConvolver(),
      warm = ac.createBiquadFilter();
    room.buffer = response;
    warm.frequency.value = 3720;
    verb = ac.createGain();
    verb.gain.value = 0.036;
    verb.connect(warm).connect(room).connect(master);
    for (const [key, str] of Object.entries(window.field || {})) {
      const bytes = Uint8Array.from(atob(str), (c) => c.charCodeAt(0));
      ac.decodeAudioData(bytes.buffer)
        .then((sound) => (samples[key] = sound))
        .catch(() => {});
    }
    addBeds();
    // Keep the first input frame responsive while assembling the trio.
    const render = () => (samples.trio = trio(ac));
    if (window.requestIdleCallback) requestIdleCallback(render, { timeout: 2100 });
    else setTimeout(render, 521);
    samples.tick = impact(0.077, 1480, 74, 0.22);
    samples.tock = impact(0.098, 1097, 88, 0.36);
    samples.landing = impact(0.122, 104, 38, 0.26);
    samples.catch = impact(0.266, 187, 21, 0.76);
    // The switch and the latch rise over about a millisecond, not 0.4 ms:
    // still a click under the hand, without the tick of a spark.
    samples.snap = impact(0.034, 2650, 190, 0.5, 900);
    samples.latch = impact(0.095, 610, 56, 0.6, 900);
    samples.wood = impact(0.21, 142, 27, 0.5);
    // The wood sample for a knuckle (tap): less grain, and a rise of 2 ms,
    // since the smallest visitor plays it three times fast.
    samples.knuckle = impact(0.21, 142, 27, 0.35, 450);
    samples.runners = rush(0.34, 0.5);
    samples.leaf = rush(0.16, 0.2);
  }
  // A breath of noise that swells and dies away: runners, paper, cloth.
  function rush(length, peak) {
    const sample = ac.createBuffer(1, Math.round(length * 22050), 22050);
    const d = sample.getChannelData(0);
    let low = 0;
    for (let j = 0; j < d.length; j++) {
      const u = j / d.length;
      low += 0.16 * (rand(-1, 1) - low);
      d[j] = 0.5 * low * Math.sin(Math.PI * Math.min(1, u / peak, (1 - u) / (1 - peak)) * 0.5) ** 2;
    }
    return sample;
  }
  // A short dry sample straight to the room, for something under the hand.
  function knock(key, volume, rate = 1, delay = 0, output = null) {
    if (!playing || !samples[key]) return;
    const sound = ac.createBufferSource(),
      top = ac.createBiquadFilter(),
      weight = ac.createGain();
    sound.buffer = samples[key];
    sound.playbackRate.value = rate * rand(0.96, 1.04);
    // A soft ceiling: the noise in these samples, played fast, would
    // otherwise reach far above anything a knuckle or a latch makes.
    top.frequency.value = 6800;
    top.Q.value = 0.5;
    weight.gain.value = volume;
    sound.connect(top).connect(weight).connect(output ?? master);
    if (!output) weight.connect(verb);
    sound.start(ac.currentTime + delay);
    sound.onended = () => {
      sound.disconnect();
      top.disconnect();
      weight.disconnect();
    };
  }
  // A dry hinge: a narrow band that climbs as the leaf swings.
  function creak(length, from, to, volume, delay = 0) {
    if (!playing) return;
    const o = ac.createOscillator(),
      band = ac.createBiquadFilter(),
      g = ac.createGain();
    const at = ac.currentTime + delay;
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(from, at);
    o.frequency.linearRampToValueAtTime(to, at + length);
    band.type = 'bandpass';
    band.frequency.value = 1150;
    band.Q.value = 5;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(volume, at + length * 0.3);
    g.gain.linearRampToValueAtTime(0, at + length);
    o.connect(band).connect(g).connect(master);
    g.connect(verb);
    o.start(at);
    o.stop(at + length);
    o.onended = () => {
      for (const v of [o, band, g]) v.disconnect();
    };
  }
  function impact(length, hz, decay, noise, rise = 2351) {
    const sample = ac.createBuffer(1, Math.round(length * 22050), 22050);
    const d = sample.getChannelData(0);
    for (let j = 0; j < d.length; j++) {
      const t = j / 22050,
        a = 6.283185 * t * hz;
      d[j] =
        Math.min(1, rise * t) *
        Math.exp(-decay * t) *
        (0.174 * Math.sin(a) + 0.073 * Math.sin(1.7 * a) + noise * rand(-1, 1));
    }
    return sample;
  }
  function chime(freq, offset, length, volume, type = 'sine', pan = 0, output = null) {
    if (!playing) return;
    const o = ac.createOscillator(),
      g = ac.createGain(),
      side = ac.createStereoPanner();
    const start = ac.currentTime + offset;
    side.pan.value = pan;
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, start);
    // A note shorter than the usual 17 ms rise was silent: the fall was due
    // before the rise ended. Rise over at most two fifths of the note.
    g.gain.linearRampToValueAtTime(volume, start + Math.min(0.017, length * 0.4));
    g.gain.exponentialRampToValueAtTime(0.00001, start + length);
    o.connect(g).connect(side).connect(output ?? master);
    if (!output) side.connect(verb);
    o.start(start);
    o.stop(start + length);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
      side.disconnect();
    };
  }
  function ring(root, delay, vol, pan = 0, scale = 1, output = null) {
    for (const [partial, loud, decay] of [
      [1, 1, 2.45],
      [2.01, 0.29, 1.5],
      [3.081, 0.19, 0.79],
      [5.74, 0.05, 0.39],
    ])
      chime(root * partial * scale, delay / scale, decay / scale, loud * vol, 'sine', pan, output);
  }
  // ---- Eggs a visitor meets on the way (src/eggs, second set) ----
  function eggsMet(kind, k) {
    const hz = (m) => 440 * 2 ** ((m - 69) / 12);
    if (kind === 'chalk') {
      // A row of the chalk court: one step of a major scale from C5.
      const f = hz(72 + [0, 2, 4, 5, 7, 9, 12][k % 7]);
      chime(f, 0, 0.9, 0.022, 'triangle');
      chime(2 * f, 0, 0.35, 0.006);
      knock('tick', 0.05, 0.6);
    } else if (kind === 'phone') {
      // A bell telephone across the street: two bursts of the 20 Hz ringer.
      for (const at of [0, 0.55])
        for (let j = 0; j < 9; j++) chime(1090 + (j % 2) * 140, at + j * 0.05, 0.07, 0.011 * k, 'triangle', 0.4);
    } else if (kind === 'soundcheck') {
      // Down a phone line: thin, no bass below 300 Hz but the bass player's
      // overtones, the piano's B-flat twice, a brush, a count.
      const line = (m, t, v, len = 1.3) => {
        const f = hz(m);
        for (const r of [1, 2, 3]) if (f * r > 280 && f * r < 3400) chime(f * r, t, len / r, v / r, 'sine', -0.2);
      };
      line(58, 0.3, 0.02);
      line(58, 1.5, 0.034);
      line(70, 1.5, 0.012);
      for (const [m, t] of [[34, 2.3], [41, 2.8], [46, 3.3], [41, 3.8]]) line(m + 12, t, 0.016, 0.5);
      for (let j = 0; j < 8; j++) knock('leaf', 0.03, 1.5, 2.3 + j * 0.25);
      for (const [m, t] of [[58, 5.6], [62, 5.6], [65, 5.6], [68, 5.6]]) line(m, t, 0.012, 2.4);
    } else if (kind === 'express') {
      // The express in the cut: a long low roll, iron chattering in a seat.
      chime(46, 0, 4.2, 0.03 * k, 'triangle');
      chime(61, 0.4, 3.4, 0.02 * k, 'triangle');
      for (let j = 0; j < 22; j++) knock('latch', (0.05 + 0.05 * Math.sin(j * 0.6)) * k, 0.62 + 0.04 * (j % 3), 0.5 + j * 0.13);
    } else if (kind === 'shopbell') {
      // A shop bell on a spring: three strikes as it swings, up, or down.
      const notes = k ? [2637, 2349, 1976, 1760] : [1760, 1976, 2349, 2637];
      notes.forEach((f, j) => ring(f / 2, j * 0.11, 0.012 - 0.002 * j, 0.1));
    } else if (kind === 'boat') {
      // Tin on wet asphalt, then on cast iron.
      if (k === 0) for (let j = 0; j < 3; j++) chime(380 + 70 * j, j * 0.11, 0.18, 0.005);
      else {
        knock('tick', 0.09, 1.25);
        knock('tick', 0.04, 1.3, 0.24);
      }
    } else eggsPath(kind, k);
  }
  // ---- Eggs on the way in, third set (src/eggs: skully, buzzed, bellback,
  // knocks) ----
  function eggsPath(kind, k) {
    if (kind === 'skully') {
      // A waxed crown cap: the flick of a fingernail, the skid over
      // bluestone, the click as it stops. 0 is picking it up.
      if (k === 0) return knock('tick', 0.05, 1.5);
      knock('snap', 0.1, 1.25);
      knock('runners', 0.045, 2.1, 0.02);
      knock('tick', 0.06, 1.12, 0.46);
      if (k === 13) knock('tick', 0.035, 0.9, 0.54);
    } else if (kind === 'release') {
      // A street door's electric strike: a coarse 120 Hz hum, then the
      // latch letting go.
      for (let j = 0; j < 4; j++) {
        chime(120, j * 0.28, 0.36, 0.016, 'sawtooth', -0.1);
        chime(240, j * 0.28, 0.3, 0.005, 'square', -0.1);
      }
      knock('latch', 0.09, 0.9, 1.12);
    } else if (kind === 'bellback') {
      // Another rider's bell, a thumb bell pitched higher, a block off,
      // twice and then twice again a little nearer.
      for (const [t, v, pan] of [[0, 0.004, -0.7], [0.15, 0.004, -0.7], [0.95, 0.006, -0.5], [1.1, 0.006, -0.5]]) {
        chime(2093, t, 0.9, v, 'sine', pan);
        chime(2101, t, 0.7, v * 0.7, 'sine', pan);
        chime(4304, t, 0.3, v * 0.4, 'sine', pan);
      }
    } else if (kind === 'kite') {
      // Out of the leaves, the paper slapping as it sideslips; then down.
      if (k === 0) {
        for (let j = 0; j < 4; j++) knock('leaf', 0.12, 0.8 + 0.1 * j, j * 0.09);
        for (let j = 0; j < 6; j++) knock('runners', 0.05, 1.6 + 0.2 * (j % 2), 0.5 + j * 0.31);
      } else knock('leaf', 0.1, 0.7);
    } else if (kind === 'coin') {
      // A quarter let go in a coin chute: down the steel, then into the
      // return's cup, spinning out.
      for (let j = 0; j < 5; j++) knock('tick', 0.05 - 0.006 * j, 1.5 + 0.1 * j, 0.07 * j);
      knock('latch', 0.08, 1.4, 0.42);
      for (let j = 0; j < 7; j++) chime(3900 + 120 * (j % 2), 0.48 + 0.045 * j * (1 - j * 0.06), 0.12, 0.004 * (1 - j / 8));
    } else if (kind === 'lap') {
      // A tongue in a steel bowl: quick small wet clicks, twice over.
      for (let j = 0; j < 7; j++) {
        knock('snap', 0.03, 0.5 + 0.06 * (j % 3), 0.28 * j + (j > 3 ? 0.3 : 0));
        chime(900 + 140 * (j % 3), 0.28 * j + 0.01 + (j > 3 ? 0.3 : 0), 0.08, 0.003);
      }
    } else if (kind === 'tape') {
      // A tape stopped, spooled back, and the knocks played out of a small
      // speaker in the room above: thin, a little slow, with hiss.
      creak(0.5, 900, 2600, 0.006);
      for (let j = 0; j < k; j++) {
        knock('tock', 0.035, 0.85, 1.1 + j * 0.27);
        chime(1650, 1.1 + j * 0.27, 0.1, 0.003);
      }
      knock('runners', 0.03, 2.4, 1.0);
    } else if (kind === 'broom') {
      // A broom handle on the floor above, twice, hard.
      knock('landing', 0.22, 0.75, 0);
      knock('landing', 0.2, 0.78, 0.38);
    } else if (kind === 'rap') {
      // A knock answered: k is how many raps, a little apart, through a
      // wall or down a pipe (k >= 10: on iron, ringing).
      const n = k % 10,
        iron = k >= 10;
      for (let j = 0; j < n; j++) {
        knock(iron ? 'tock' : 'wood', iron ? 0.05 : 0.09, iron ? 0.7 : 0.8, j * 0.24);
        if (iron) chime(310, j * 0.24, 0.6, 0.004, 'sine', 0.1);
      }
    } else if (kind === 'taps') {
      // Shuffle, ball, change on the boards above (pipes.js asks for it; it
      // had no voice and was silent): a brush out and back, then three
      // taps of the shoes, heard through the ceiling, low and soft.
      knock('runners', 0.05, 1.4, 0);
      knock('wood', 0.07, 0.75, 0.12);
      knock('wood', 0.06, 0.85, 0.24);
      knock('wood', 0.08, 0.7, 0.42);
    }
  }
  // A voice is a source in metres or an ambient bed with no position.
  // One-shots keep moving through the field after the listener turns.
  function start(key, space, volume, point = null, range = 1, pitch = 1, loop = false, offset = 0) {
    const clip = samples[key];
    if (!playing || !clip) return;
    const src = ac.createBufferSource(),
      filter = ac.createBiquadFilter(),
      amp = ac.createGain(),
      pan = ac.createStereoPanner();
    src.buffer = clip;
    src.loop = loop;
    filter.Q.value = -0.4;
    filter.frequency.value = 2800;
    amp.gain.value = 0;
    src.connect(filter).connect(amp).connect(pan).connect(master);
    pan.connect(verb);
    const voice = { key, space, src, volume, point, range, pitch, filter, amp, pan };
    voices.add(voice);
    src.playbackRate.value = rate * pitch;
    src.start(0, offset % clip.duration);
    src.onended = () => {
      voices.delete(voice);
      for (const v of [src, filter, amp, pan]) v.disconnect();
    };
    return voice;
  }
  function addBeds() {
    beds.push(
      ['avenue', 'road', 0.395, null, 1, 0.964, true, rand(0, 7)],
      ['motors', 'road', 0.287, null, 1, 0.876, true, rand(0, 6)],
      ['footsteps', 'cafe', 0.223, [-7.84, 1.4, -8.79], 4.21, 0.91, true],
      ['footsteps', 'telly', 0.178, [17.176, 11.356, 11.337], 2.35, 1.074, true, 3.6],
      ['oven', 'pizza', 0.463, [21.29, 1.41, -1.26], 3.44, 1, true],
      ['trio', 'radio', 0.25, [-6.578, 14.121, -16.743], 2.821, 0.993, true, 18.67],
      ['trio', 'club', 0.379, [19.72, 1.16, -10.28], 5.74, 1, true],
      ['motors', 'duct', 0.252, null, 1, 0.46, true, 3.47],
    );
  }
  // ---- Brass & Bell (51 Hudson): the striking clocks, the music box, the
  // time signal. Each clock strikes the quarters by its own hands.
  function brassQuarters(p, t) {
    if (p.x < 11 || p.z > -10 || p.y > 4) return;
    for (const c of strikers) {
      const was = Math.floor((clockAt(t) + c.err) / 900),
        now = Math.floor((clockAt(streetTime) + c.err) / 900);
      if (was === now) continue;
      const [x, y, z] = c.at,
        vol = (0.05 * c.loud) / (1 + (Math.hypot(p.x - x, p.z - z, p.y - y) / 3.4) ** 3);
      if (vol < 0.0004) continue;
      const q = ((now % 4) + 4) % 4;
      let at = 0;
      if (c.ting) {
        // Ting-tang: one pair a quarter, then the hours on the low note.
        for (let k = 0; k < (q || 4); k++, at += 0.95) {
          ring(c.ting[0], at, vol, 0.1, rate);
          ring(c.ting[1], at + 0.42, vol, 0.1, rate);
        }
      } else
        for (const n of quarters[q]) {
          for (const [i, f] of changes[n].entries()) ring(f * 2 * c.scale, at + i * 0.62, vol, 0.12, rate);
          at += 3.1;
        }
      if (q === 0) {
        const hour = Math.floor((clockAt(streetTime) + c.err) / 3600) % 12 || 12;
        for (let k = 0; k < hour; k++) {
          ring(c.hour, at + 0.8 + k * 1.9, vol * 1.4, 0.1, rate);
          chime(c.hour * 0.5, at + 0.8 + k * 1.9, 3.2, vol * 0.5, 'sine', 0.1);
        }
      }
    }
    if (bench.signal && Math.floor(t) !== Math.floor(streetTime)) {
      // The shortwave on the shelf: a tick each second, none at 29 and 59,
      // and a long tone at the top of the minute, as the standard stations send.
      const s = Math.floor(timeOfDay + streetTime) % 60;
      if (s === 0) chime(1000, 0, 0.8, 0.02, 'sine', 0.3);
      else if (s !== 29 && s !== 59) chime(1000, 0, 0.005, 0.03, 'sine', 0.3);
      if (s === 0 || s % 10 === 0) chime(500, 0.03, 0.04, 0.005, 'triangle', 0.3);
    }
  }
  function occasional(key, early, late, first, fn) {
    if (!due.has(key)) due.set(key, streetTime + first);
    if (streetTime < due.get(key)) return;
    due.set(key, streetTime + rand(early, late));
    fn();
  }
  function events(p, pipe, vault, yaw) {
    occasional('car', 26, 44, 1.7, () => start('traffic', 'road', 0.41, null, 1, rand(0.927, 1.078)));
    occasional('turn', 16, 37, 18, () =>
      start('turn', 'road', 0.63, [6, 1, Math.random() < 0.5 ? 20.78 : -26], 17, rand(0.89, 1.1)),
    );
    occasional('milk', 26, 57, 6.5, () =>
      start('wand', 'cafe', 0.174, [-7, 1.1, -5.37], 3.71, rand(0.937, 1.05)),
    );
    occasional('cup', 10, 27, 2.27, () =>
      start('cup', 'cafe', 0.222, [-7.3, 1, -7.1], 4.82, rand(0.91, 1.14)),
    );
    occasional('oven', 9.2, 14.1, 5.99, () =>
      start('oven', 'pizza', 0.2 * lucaHeat, [21.31, 1.7, -1.38], 2.5, rand(0.66, 1.02)),
    );
    occasional('dove', 9, 26, 3.66, () => {
      const point = p.y > 12 ? [-6.635, 14.1, 5.06] : p.x < 6 ? [-1.02, 0.29, 1.33] : [11.79, 0.33, -3.11];
      start('dove', 'bird', 0.442, point, 4.6, rand(0.868, 1.064));
    });
    if (previous && p.y > 10) {
      const phase = (streetTime + 2) % 27.72,
        old = (previous.t + 2) % 27.72;
      if ((phase >= 7.5 && old < 7.5) || (phase >= 19.52 && old < 19.52))
        start('wings', 'bird', 0.51, [-7.254, 14.931, 5.133], 5.165, 1.21);
      if ((streetTime - 0.351) % 2.419 < (previous.t - 0.351) % 2.419)
        start('drip', 'bird', 0.193, [18.456, 13.557, -15.243], 1.532, 1.22);
    }
    if (vault || pipe)
      occasional('water', 2.48, 9.36, 1.22, () =>
        start(
          'drip',
          'water',
          0.258,
          [p.x + rand(-0.4, 0.4), p.y, p.z + rand(-0.32, 0.32)],
          0.52,
          rand(0.77, 1.31),
        ),
      );
    if (p.y >= 13.4)
      occasional('boat', 73, 116, 5, () => {
        for (let f of [97.917, 146.83, 195.83]) chime(f * rate, 0.13, 3.25 / rate, 0.007, 'sine', -0.623);
      });
    const a = trainTime(streetTime);
    if (
      a >= 0 &&
      samples.local &&
      ![...voices].some((v) => v.key === 'local') &&
      (!previous || trainTime(previous.t) < 0 || previous.t < streetTime - a)
    ) {
      start('local', 'train', 0.776, null, 1, 1, false, a);
    }
    if (previous) {
      const { t, x, z } = previous;
      if (Math.floor(t * 2) !== Math.floor(streetTime * 2)) {
        const key = Math.floor(streetTime * 2) % 2 ? 'tick' : 'tock';
        if (p.y > 10.32 && p.x < -4 && Math.hypot(p.x + 6.47, p.z - 8.19, p.y - 10.46) < 2.2)
          start(key, 'heirloom', 0.115, [-6.47, 10.46, 8.19], 0.37, rate < 0.45 ? 0.732 : 1.13);
        if (p.x > 11 && p.z < -11 && p.y < 4 && !pipe) {
          // The metronome crosses four quarter beats in two seconds.
          if (bench.metronome) start(key, 'watch', 0.157, [17.227, 1.418, -15.095], 1.891, rate < 0.4 ? 0.83 : 1.035);
          if (Math.floor(t) !== Math.floor(streetTime)) {
            const side = Math.floor(streetTime) % 2;
            start(
              side ? 'tick' : 'tock',
              'watch',
              0.321,
              [18.98, 1.434, -13.91],
              2.679,
              rate < 0.4 ? 0.572 : 0.704,
            );
          }
        }
      }
      brassQuarters(p, t);
      if (vault && p.y < -3.4) {
        const distance = Math.hypot(p.x - 4.43, p.y + 4.717, p.z + 2.944);
        const phase = (streetTime + 15) % 60;
        const lastPhase = (t + 15) % 60;
        if (distance < 11)
          for (const strike of [7.88, 9.03, 10.27, 12.65, 14.14, 15.33]) {
            if (lastPhase <= strike && phase > strike)
              ring(
                1441,
                0.008,
                0.032 / (1 + 0.49 * distance),
                (0.61 * ((4.43 - p.x) * Math.cos(yaw) + (2.944 + p.z) * Math.sin(yaw))) / (distance + 0.08),
                Math.sqrt(rate),
              );
          }
      }
      const side = +(p.x > 0);
      const last = capsuleZ(side, t) - z,
        next = capsuleZ(side, streetTime) - p.z;
      if (
        pipe &&
        Math.abs(next) < 0.181 &&
        last * next <= 0 &&
        last !== next &&
        Math.abs(last - next) < 0.55
      ) {
        start('catch', 'water', 0.151);
        start('wand', 'water', 0.099, null, 1, 1.624, false, 2.07);
      }
      if (level === 0 && p.y < 3) {
        for (const [u, v] of [
          [-0.941, 1.44],
          [11.73, -3.101],
        ]) {
          if (Math.hypot(u - p.x, v - p.z) < 1.283 && Math.hypot(u - x, v - z) >= 1.283)
            occasional('wings' + v, 13, 15, 0, () =>
              start('wings', 'bird', 0.373, [u, 0.9, v], 3.65, rand(0.92, 1.17)),
            );
        }
      }
    }
    previous = { x: p.x, z: p.z, t: streetTime };
  }
  function listen(p, feet, speed, yaw, t, animate) {
    if (!playing || paused || ac.currentTime - lastMix < 0.037) return;
    now = lastMix = ac.currentTime;
    streetTime = t;
    rate = speed;
    // Pigeons put up from wherever they had settled (pigeons.js).
    for (const at of takeoffs.splice(0)) start('wings', 'bird', 0.5, at, 4.2, rand(0.95, 1.15));
    for (const [, name, kind, on, at] of heard.splice(0)) keep(name, kind, on, at);
    const depth = Math.max(0, -4 - p.x, p.x - 15.35);
    const vault = feet < -0.404,
      pipe = below(p.x, feet);
    // The last flight and the open roof door gradually let the street in.
    // Use the feet as reference so shrinking on the landing keeps the mix.
    const rise = clamp((feet - 11.18) / 2.37),
      openSky = rise * rise * (3 - 2 * rise),
      room = (1 - openSky) * clamp(depth / 2.98) * (1 - 0.68 * clamp((depth - 10.502) / 1.438));
    const quiet = vault || pipe,
      up = p.y > 3.94;
    for (let i = beds.length - 1; i >= 0; i--) if (start(...beds[i])) beds.splice(i, 1);
    tend();
    const air = airing(p);
    if (animate) events(p, pipe, vault, yaw);
    else previous = null;
    ease(verb.gain, quiet ? 0.48 : 0.049 + room * 0.112 + 0.074 * level, 0.39);
    for (const voice of voices) {
      const { key, space, src, volume, point, range, pitch, filter, amp, pan } = voice;
      let dx = 0,
        dz = 0,
        d = 0,
        gain = volume,
        lp = 15600,
        side = 0;
      if (point) {
        dx = point[0] - p.x;
        dz = point[2] - p.z;
        d = Math.hypot(dx, dz, (p.y - point[1]) * 1.21);
        gain /= 1 + (d / range) ** 2.88;
        side = (Math.cos(yaw) * dx - Math.sin(yaw) * dz) / (d + 0.17);
      }
      if (space === 'lift') {
        if (!voice.motor && now >= voice.until) {
          releaseLift(voice);
          continue;
        }
        // A shaft is open between floors. Muffle the car continuously
        // as it travels, without a volume jump at each landing.
        lp = 450 + 3350 * gain / volume;
        gain *= clamp((14 - d) / 4);
      } else if (space === 'road' || space === 'bird') {
        const m =
          key === 'avenue'
            ? 0.844 + 0.228 * Math.sin(0.221 * t) + 0.081 * Math.sin(0.809 * t)
            : key === 'motors'
              ? 0.83 + 0.277 * Math.sin(0.137 * t)
              : 1;
        gain *=
          m * (quiet ? 0.041 : (1 - 0.741 * room) * (up ? 0.74 - 0.042 * openSky : 1)) * (1 - 0.113 * level);
        lp = quiet ? 263 : 15350 / (1 + room * (up ? 17 : 11) + level * 0.32);
        gain *= 1 + 2.6 * air;
        lp *= 1 + 5 * air;
        if (!point)
          side = key === 'motors' ? -0.263 + 0.16 * Math.cos(0.127 * t) : 0.229 * Math.sin(0.19 * t);
      } else if (space === 'radio') {
        gain *= 0.019 + 0.981 * openSky;
        lp = 351 + 1687 * openSky;
      } else if (space === 'train') {
        const distance = Math.hypot(p.x - 5.4, p.y + 1.53);
        gain *= vault ? 0.937 : pipe ? 0.487 : 0.239 / (1 + (distance / 8.41) ** 2);
        lp = vault ? 11570 : pipe ? 396 : 191;
        side = 0.842 * Math.sin(0.215 * trainTime(t) - 1.49) * Math.sin(yaw);
      } else if (space === 'duct') {
        gain *= pipe ? 0.981 : vault ? 0.577 : 0;
        lp = 551;
      } else if (space === 'water') {
        gain *= quiet ? 1 : 0;
        lp = pipe ? 3240 : 10600;
      } else {
        // A sound made in a room is heard in full only in that room: the
        // same house and the same storey. Next door it comes through the
        // party wall as its low notes. From the street it comes through
        // the shopfront, and only near that front.
        const storey = (y) => (y < 3.94 ? 0 : 1 + Math.min(3, Math.floor((y - 3.94) / 3.15)));
        const house = (z) => Math.round((2 - z) / 10);
        const sameSide = p.x < 5.675 === point[0] < 5.675,
          doors = Math.abs(house(p.z) - house(point[2]));
        const open = storey(p.y) === storey(point[1]);
        const outside = depth === 0 || !open;
        const indoors = depth > 0;
        const nextDoor = !quiet && indoors && sameSide && doors === 1 && open;
        const wall =
          quiet || (depth > 0 && !sameSide) || (indoors ? doors > 0 : Math.abs(p.z - point[2]) > 5.24);
        let transmission = nextDoor ? 0.05 : wall ? 0.015 : !open ? 0.063 : outside ? 0.42 : 1;
        lp = nextDoor
          ? 300
          : wall
          ? 507
          : !open
            ? 650
            : outside
              ? 2060
              : space === 'heirloom'
                ? 1527
                : space === 'telly'
                  ? 2510
                  : 12900;
        if (openSky && indoors) {
          // Sounds in the flat below also fade through the stair door.
          const throughWall = !sameSide || Math.abs(p.z - point[2]) > 5.24;
          transmission += openSky * ((throughWall ? 0.015 : 0.063) - transmission);
          lp += openSky * ((throughWall ? 507 : 650) - lp);
        }
        gain *= transmission;
      }
      voice.gain = gain;
      voice.lp = lp;
      if (src) ease(src.playbackRate, rate * pitch, 0.098);
      ease(amp.gain, gain, space === 'lift' ? 0.065 : src.loop ? 0.194 : 0.021);
      ease(filter.frequency, lp, 0.189);
      ease(pan.pan, clamp(side, -0.934, 0.934), 0.065);
    }
  }
  // ---- Fixtures in the flats ------------------------------------------
  // A tap left running, a fridge standing open, a kettle, a radio: each is
  // one looped voice where the thing stands, kept by name so that it stops
  // on the second use and comes back if the sound is switched on later.
  // An open sash is a place where the street comes in louder.
  const kept = new Map(),
    later = [],
    airs = new Map();
  const beds3 = {
    tap: ['faucet', 'room', 0.067, 1.5, 1],
    bath: ['faucet', 'room', 0.11, 2.2, 0.78],
    refill: ['water', 'room', 0.05, 1.6, 1.45],
    gas: ['water', 'room', 0.03, 0.9, 1.9],
    hum: ['hum', 'room', 0.1, 1.1, 1],
    kettle: ['wand', 'room', 0.12, 1.6, 0.8],
    radio: ['trio', 'telly', 0.34, 2.4, 1],
    record: ['trio', 'heirloom', 0.42, 2.6, 0.94],
    talk: ['mumble', 'telly', 0.3, 2.2, 1],
  };
  // A seamless bed of noise: 'body' keeps the low end, 'gurgle' lets it surge.
  function wash(length, body, gurgle) {
    const n = Math.round(length * 22050),
      fade = 1800,
      raw = new Float32Array(n + fade);
    let low = 0,
      slow = 0;
    for (let j = 0; j < raw.length; j++) {
      const white = rand(-1, 1);
      low += 0.2 * (white - low);
      slow += 0.004 * (rand(-1, 1) - slow);
      raw[j] = ((1 - body) * (white - low) * 0.5 + body * low) * (1 + gurgle * slow);
    }
    const sample = ac.createBuffer(1, n, 22050),
      d = sample.getChannelData(0);
    for (let j = 0; j < n; j++) d[j] = j < fade ? (raw[j] * j + raw[n + j] * (fade - j)) / fade : raw[j];
    return sample;
  }
  function make(key) {
    if (samples[key] || !ac) return;
    if (key === 'faucet') {
      // A low continuous stream punctuated by little collapsing bubbles.
      // Each starts a short rising resonance. Wrap the tails into the start
      // of the loop, leaving the steam wand and gas jets on their own wash.
      const sample = (samples.faucet = wash(4.3, 0.93, 4)),
        d = sample.getChannelData(0);
      let low = 0;
      for (let i = 0; i < d.length; i++) {
        low += 0.23 * (d[i] - low);
        d[i] = 0.38 * low;
      }
      for (let i = 0; i < 865; i++) {
        const start = Math.floor(rand(0, d.length)),
          frequency = 360 + 2280 * Math.pow(Math.random(), 1.71),
          life = 0.002 + 3.4 / frequency,
          volume = rand(0.013, 0.079);
        for (let j = 0; j < life * 5 * sample.sampleRate; j++) {
          const s = j / sample.sampleRate;
          d[(start + j) % d.length] += volume * Math.sin(6.283185 * frequency * s * (1 + 5 * s)) *
            Math.min(1, 1800 * s) * Math.exp(-s / life);
        }
      }
    } else if (key === 'water') {
      // Running water, its hiss rolled off above about 3.5 kHz. Two poles,
      // run twice round the loop so that the end leads into the start.
      const sample = (samples.water = wash(1.6, 0.35, 40)),
        d = sample.getChannelData(0);
      let a = 0,
        b = 0;
      for (let pass = 0; pass < 2; pass++)
        for (let j = 0; j < d.length; j++) {
          a += 0.62 * (d[j] - a);
          b += 0.62 * (a - b);
          if (pass) d[j] = b;
        }
    }
    else if (key === 'hum') {
      // Twenty-four turns of a sixty-cycle motor, so the loop has no seam.
      const sample = (samples.hum = ac.createBuffer(1, 8820, 22050)),
        d = sample.getChannelData(0);
      for (let j = 0; j < 8820; j++) {
        const a = (6.283185 * 60 * j) / 22050;
        d[j] = 0.4 * Math.sin(a) + 0.3 * Math.sin(2 * a + 1) + 0.14 * Math.sin(3 * a) + 0.06 * Math.sin(7 * a + 2);
      }
    } else if (key === 'cistern') {
      // The rush opens at once, narrows as the bowl empties, and the trap gulps.
      const n = Math.round(3.3 * 22050),
        sample = (samples.cistern = ac.createBuffer(1, n, 22050)),
        d = sample.getChannelData(0);
      let low = 0;
      for (let j = 0; j < n; j++) {
        const t = j / 22050,
          g = t - 2.25;
        low += (0.5 * Math.exp(-0.8 * t) + 0.03) * (rand(-1, 1) - low);
        const gulp = g > 0 ? Math.sin(6.283185 * (150 - 40 * g) * g) * Math.exp(-3.4 * g) * Math.min(1, g * 30) : 0;
        d[j] =
          Math.min(1, t * 12, (3.3 - t) * 5) *
          (low * (0.9 * Math.exp(-0.9 * t) + 0.12) * (1 + 0.45 * Math.min(1, t) * Math.sin(69 * t)) + 0.2 * gulp);
      }
    } else if (key === 'mumble') {
      // A voice on a small loudspeaker in the next room: thirteen syllables
      // of a buzz passed through two moving resonances, and no words.
      const n = Math.round(2.8 * 22050),
        sample = (samples.mumble = ac.createBuffer(1, n, 22050)),
        d = sample.getChannelData(0);
      let phase = 0,
        a1 = 0,
        a2 = 0,
        b1 = 0,
        b2 = 0;
      for (let j = 0; j < n; j++) {
        const u = j / n,
          at = u * 13,
          k = Math.floor(at);
        const stress = [1, 0.6, 0.9, 0, 0.8, 1, 0.5, 0.7, 0, 1, 0.6, 0.9, 0.4][k];
        const env = stress * Math.sin(Math.PI * Math.min(1, (at - k) * 1.25)) ** 2;
        phase += (118 + 22 * Math.sin(12.566 * u) + 9 * Math.sin(31.416 * u)) / 22050;
        const buzz = (2 * (phase % 1) - 1) * env;
        const f1 = [620, 380, 720, 500, 300, 660, 450][k % 7],
          f2 = [1250, 2100, 1150, 1700, 2300, 1000, 1500][k % 7];
        const y = 1.92 * Math.cos((6.283185 * f1) / 22050) * a1 - 0.9216 * a2 + 0.05 * buzz;
        a2 = a1;
        a1 = y;
        const w = 1.9 * Math.cos((6.283185 * f2) / 22050) * b1 - 0.9025 * b2 + 0.04 * buzz;
        b2 = b1;
        b1 = w;
        d[j] = 0.5 * y + 0.35 * w;
      }
      // The two resonators ring to about twice full scale: bring the
      // peak to 0.3, near the radio's level.
      let peak = 0;
      for (let j = 0; j < n; j++) peak = Math.max(peak, Math.abs(d[j]));
      for (let j = 0; j < n; j++) d[j] *= 0.3 / (peak || 1);
    }
  }
  // Start whatever should be sounding and is not, and keep appointments.
  function tend() {
    for (const f of kept.values())
      if (!f.voice || !voices.has(f.voice)) {
        make(f.bed[0]);
        f.voice = start(f.bed[0], f.bed[1], f.bed[2], f.at, f.bed[3], f.bed[4] * f.pitch, true, rand(0, 9));
      }
    for (let i = later.length - 1; i >= 0; i--)
      if (ac.currentTime >= later[i][0]) later.splice(i, 1)[0][1]();
  }
  function keep(name, kind, on, at, pitch = 1) {
    const f = kept.get(name);
    if (f?.voice) {
      f.voice.volume = 0;
      f.voice.src.stop(ac.currentTime + 0.4);
    }
    kept.delete(name);
    if (on) kept.set(name, { bed: beds3[kind], at, pitch, voice: null });
  }
  // How much of the street an open window lets in where the listener is.
  function airing(p) {
    let most = 0;
    for (const a of airs.values())
      most = Math.max(most, 1 / (1 + (Math.hypot(a[0] - p.x, a[1] - p.y, a[2] - p.z) / 2.4) ** 2));
    return most;
  }
  function sync() {
    if (ac) (playing && !paused ? ac.resume() : ac.suspend()).catch(() => {});
  }
  // A moving car has one positional mix for the motor, gate, rail
  // joints and bell. Both the direct sound and room send follow it.
  const cars = new Map();
  function liftVoice(point) {
    let v = cars.get(point);
    if (!v) {
      const filter = ac.createBiquadFilter(), amp = ac.createGain(), pan = ac.createStereoPanner();
      filter.Q.value = -1;
      amp.gain.value = 0;
      filter.connect(amp).connect(pan).connect(master);
      pan.connect(verb);
      v = { key: 'hoist', space: 'lift', point, volume: 0.42, range: 2.5, filter, amp, pan, motor: null };
      cars.set(point, v);
      voices.add(v);
      lastMix = -1;
    }
    // Leave time for the longest bell partial to decay.
    v.until = ac.currentTime + 3;
    return v;
  }
  function releaseLift(v) {
    if (v.motor) for (const source of [v.motor.hum, v.motor.whine, v.motor.hiss]) source.stop();
    for (const node of [v.filter, v.amp, v.pan]) node.disconnect();
    voices.delete(v);
    cars.delete(v.point);
  }
  function hoist(voice, level) {
    const t = ac.currentTime;
    if (!voice.motor && level > 0) {
      const hum = ac.createOscillator(),
        whine = ac.createOscillator(),
        hiss = ac.createBufferSource(),
        low = ac.createBiquadFilter(),
        band = ac.createBiquadFilter(),
        gain = ac.createGain(),
        hissGain = ac.createGain();
      hum.type = 'triangle';
      hum.frequency.value = 60;
      whine.type = 'sine';
      whine.frequency.value = 90;
      low.type = 'lowpass';
      low.frequency.value = 180;
      band.type = 'bandpass';
      band.frequency.value = 1450;
      band.Q.value = 0.7;
      samples.liftHiss ??= wash(1.3, 0.2, 6);
      hiss.buffer = samples.liftHiss;
      hiss.loop = true;
      gain.gain.value = hissGain.gain.value = 0;
      hum.connect(low);
      whine.connect(low);
      low.connect(gain).connect(voice.filter);
      hiss.connect(band).connect(hissGain).connect(voice.filter);
      for (const o of [hum, whine, hiss]) o.start();
      voice.motor = { hum, whine, hiss, low, band, gain, hissGain };
    }
    const m = voice.motor;
    if (!m) return;
    m.whine.frequency.setTargetAtTime(90 + 150 * level, t, 0.1);
    m.low.frequency.setTargetAtTime(180 + 340 * level, t, 0.12);
    m.gain.gain.setTargetAtTime(0.024 * Math.sqrt(level), t, level > 0 ? 0.14 : 0.07);
    m.hissGain.gain.setTargetAtTime(0.026 * level, t, 0.1);
    if (level === 0) {
      voice.motor = null;
      m.hum.onended = () => {
        for (const node of Object.values(m)) node.disconnect();
      };
      for (const o of [m.hum, m.whine, m.hiss]) o.stop(t + 0.55);
    }
  }
  return {
    listen,
    // What reaches the listener now, loudest first, for a field note.
    heard: () =>
      [...voices]
        .filter((v) => v.gain > 0.003)
        .sort((a, b) => b.gain - a.gain)
        .map((v) => [v.key, v.space, +v.gain.toFixed(3), Math.round(v.lp)]),
    piano(midi) {
      const f = 440 * 2 ** ((midi - 69) / 12),
        pan = (midi - 64) * 0.011;
      const hold = Math.min(4.2, (2.61 * 440) / Math.max(297, f) + 0.48);
      // Two slightly detuned strings and a short felt impact.
      for (let [ratio, weight, len] of [
        [1, 0.063, 1],
        [1.00167, 0.046, 0.81],
        [2.002, 0.033, 0.56],
        [3.006, 0.023, 0.34],
        [4.021, 0.013, 0.239],
        [6.073, 0.009, 0.18],
      ]) {
        if (f * ratio < 11500) chime(f * ratio, 0, hold * len, weight, 'sine', pan);
      }
      chime(112 + 0.345 * f, 0, 0.081, 0.008, 'triangle', pan);
    },
    bytes() {
      return (
        responseBytes + Object.values(samples).reduce((n, b) => n + b.length * b.numberOfChannels * 4, 0)
      );
    },
    toggle() {
      if (!window.AudioContext) return false;
      if (!ac) init();
      playing = !playing;
      if (!playing) for (const v of cars.values()) releaseLift(v);
      lastMix = -1;
      previous = null;
      sync();
      return playing;
    },
    // A retake crosses no doorways, and may rewind the street clock.
    seek(t) {
      streetTime = t;
      previous = null;
      due.clear();
      takeoffs.length = 0;
    },
    pause(state) {
      paused = state;
      sync();
    },
    depth(n) {
      level = n;
      lastMix = -1;
    },
    land(force) {
      if (!playing) return;
      const sound = ac.createBufferSource(),
        weight = ac.createGain();
      sound.buffer = samples.landing;
      sound.playbackRate.value = 0.93 + rand(0, 0.13);
      weight.gain.value = 0.116 + 0.169 * force;
      sound.connect(weight).connect(master);
      sound.start();
    },
    // Fixtures in the flats. 'at' is the place in the world, [x, y, z], and
    // also the thing's name: the same kind at the same place is one voice.
    //   tap, bath, gas, hum, kettle, radio, record, talk   run while 'on'
    //   flush      the cistern empties, refills for some seconds and shuts
    //   air        a sash stands open here: the street comes in louder
    //   cord, sash, rings, toaster, pop, strike   one short sound each
    fixture(kind, on = true, at = null, pitch = 1) {
      const name = kind + (at ? at.map((v) => v.toFixed(2)).join() : '');
      if (kind === 'air') {
        if (on) airs.set(name, at);
        else airs.delete(name);
        lastMix = -1;
        return;
      }
      if (!ac) return;
      if (beds3[kind]) return keep(name, kind, on, at, pitch);
      if (!playing) return;
      if (kind === 'flush') {
        make('cistern');
        start('cistern', 'room', 0.12, at, 2.3, rand(0.95, 1.05));
        later.push([ac.currentTime + 2.7, () => keep(name, 'refill', true, at)]);
        later.push([
          ac.currentTime + 10.5,
          () => {
            keep(name, 'refill', false);
            knock('latch', 0.05, 0.7);
          },
        ]);
      } else if (kind === 'cord') {
        knock('snap', 0.1, on ? 0.8 : 0.7);
        knock('tick', 0.05, 1.3, 0.07);
      } else if (kind === 'sash') {
        knock('runners', 0.3, on ? 0.55 : 0.5);
        knock('wood', 0.12, on ? 0.8 : 0.6, 0.3);
        chime(1730, 0.31, 0.2, 0.004);
      } else if (kind === 'rings') {
        for (let j = 0; j < 7; j++) knock('tick', 0.05, rand(1.5, 2.2), 0.05 * j + rand(0, 0.03));
        knock('runners', 0.12, 0.7);
      } else if (kind === 'toaster') {
        knock('latch', 0.12, 1.4);
        for (let j = 1; j < 9; j++) knock('tick', 0.03, 0.9, j * 0.5);
      } else if (kind === 'pop') {
        knock('latch', 0.16, 1.8);
        chime(330, 0.01, 0.4, 0.008, 'triangle');
      } else if (kind === 'strike') {
        for (let j = 0; j < 3; j++) knock('tick', 0.07, 1.6, j * 0.11);
        knock('leaf', 0.12, 0.5, 0.36);
      }
    },
    // The small sounds of hands on things. 'opening' is false on the way
    // back: a door meets its frame, a drawer its stop.
    hand(kind = 'door', opening = true) {
      if (!playing || kind === 'none') return;
      if (kind === 'switch') knock('snap', 0.11, opening ? 1.08 : 0.9);
      else if (kind === 'locked') {
        knock('latch', 0.13, 1.22);
        knock('latch', 0.1, 1.3, 0.12);
        knock('wood', 0.06, 1.2, 0.02);
      } else if (kind === 'door') {
        if (opening) {
          knock('latch', 0.1, 1);
          if (Math.random() < 0.45) creak(0.42, rand(150, 190), rand(215, 260), 0.007, 0.06);
        } else {
          knock('wood', 0.17, 0.95, 0.4);
          knock('latch', 0.09, 0.84, 0.43);
        }
      } else if (kind === 'cupboard') {
        if (opening) knock('tock', 0.07, 0.62);
        else knock('wood', 0.09, 1.7, 0.33);
      } else if (kind === 'drawer') {
        knock('runners', 0.2, opening ? 1 : 1.12);
        knock('wood', 0.07, opening ? 1.5 : 1.25, opening ? 0.3 : 0.27);
      } else if (kind === 'fridge') {
        if (opening) {
          knock('landing', 0.1, 1.9);
          knock('leaf', 0.1, 0.7, 0.02);
        } else knock('landing', 0.16, 1.5, 0.36);
      } else if (kind === 'lid') knock('wood', 0.07, opening ? 2 : 1.6, opening ? 0 : 0.3);
      else if (kind === 'paper') knock('leaf', 0.16, 1.5);
      else if (kind === 'cloth') knock('runners', 0.12, 0.6);
      else if (kind === 'glass') {
        chime(2093, 0, 0.5, 0.011);
        chime(3144, 0.004, 0.28, 0.006);
      } else if (kind === 'metal') {
        knock('latch', 0.1, 1.6);
        chime(880, 0, 0.22, 0.006, 'triangle');
      } else if (kind === 'ding') ring(1568, 0, 0.03);
      else if (kind === 'thud') knock('landing', 0.2, 0.9);
      else if (kind === 'key') knock('tick', 0.09, 0.8);
      else knock('tock', 0.08, 1);
    },
    // A knuckle on a thing that has no working of its own (knock.js): two
    // raps, in the voice of what it is made of. A smaller visitor raps
    // higher and lighter.
    tap(what = 'plain', size = 0) {
      if (!playing) return;
      const high = [1, 1.2, 1.5, 1.9][size] ?? 1,
        soft = [1, 0.8, 0.62, 0.48][size] ?? 1;
      const twice = (key, volume, rate) => {
        knock(key, volume * soft, rate * high);
        knock(key, volume * soft * 0.8, rate * high * 1.05, 0.14);
      };
      if (what === 'wood') twice('knuckle', 0.11, 1.6);
      else if (what === 'stone') twice('landing', 0.11, 1.8);
      else if (what === 'metal') {
        twice('latch', 0.08, 1.5);
        chime(880 * high, 0, 0.32, 0.005 * soft, 'triangle');
        chime(1320 * high, 0.14, 0.27, 0.004 * soft, 'triangle');
      } else if (what === 'glass')
        for (const t of [0, 0.14]) {
          chime(2093 * high, t, 0.42, 0.009 * soft);
          chime(3144 * high, t + 0.004, 0.24, 0.005 * soft);
        }
      else if (what === 'china') {
        chime(1568 * high, 0, 0.5, 0.008 * soft);
        chime(2637 * high, 0.003, 0.3, 0.004 * soft);
      } else if (what === 'soft') knock('runners', 0.08 * soft, 0.6 * high);
      // A leaf is one soft brush; paper two dry, higher taps (they measured
      // alike as one brush each).
      else if (what === 'leaf') knock('leaf', 0.1 * soft, 1.0 * high);
      else if (what === 'paper') twice('leaf', 0.1, 2.2);
      else {
        // Plain (paint on plaster, board): a dull thud with a faint top,
        // not a quieter wood, which it measured as.
        twice('landing', 0.1, 0.85);
        twice('knuckle', 0.022, 1.3);
      }
    },
    travel(up) {
      // A brushed resonance follows the change of scale.
      if (!playing) return;
      const f = up ? 523.25 : 392;
      chime(f, 0, 0.317, 0.021);
      chime(f * (up ? 1.334 : 0.75), 0.083, 0.58, 0.012);
    },
    buzzer(index) {
      for (let j = 1; j <= 5; j++) chime((103 + index * 11) * j, 0, 0.694, 0.019 / j, 'triangle');
      chime(959, 0.423, 0.063, 0.004, 'square');
    },
    bicycle() {
      for (let t of [0, 0.124]) {
        chime(1580, t, 1.23, 0.023);
        chime(1591, t, 0.835, 0.016);
        chime(3229, t, 0.363, 0.009);
      }
    },
    keypad(row, column, calling) {
      if (!playing) return;
      // Each key closes a row and column at once. The old film phone
      // only talks to a small playback box inside the pedestal.
      for (const f of [[697, 770, 852, 941][row], [1209, 1336, 1477][column]]) chime(f, 0, 0.247, 0.033);
      if (calling) for (const f of [440, 480]) chime(f, 0.241, 0.671, 0.021);
    },
    receipt() {
      if (!playing) return;
      for (let j = 0; j < 11; j++) {
        const t = j * 0.047;
        chime(392 + (j % 3) * 101, t, 0.023, 0.019, 'triangle');
        chime(1152, t + 0.009, 0.02, 0.005, 'square');
      }
      chime(316, 0.635, 0.061, 0.016, 'triangle');
    },
    counter(twice) {
      ring(1271.5, 0, 0.038);
      ring(1281, 0.011, 0.017);
      if (!twice) return;
      for (let d of [0.671, 1.921]) {
        chime(752, d, 0.65, 0.054, 'sine', -0.67);
        chime(1482, d, 0.34, 0.009, 'sine', -0.67);
        chime(618, d + 0.316, 0.706, 0.049, 'sine', -0.67);
        chime(1223, d + 0.342, 0.323, 0.008, 'sine', -0.67);
      }
    },
    // ---- Freight lifts (lifts.js) ----------------------------------------
    // gate (opening, wooden): the rattle of a gate on the move; shut: it
    // meets its stop; latched: tried on an empty shaft; contactor (on): the
    // controller pulls in or drops out; pass: a shoe over the rail joint at
    // a landing going by; motor (0…1): the hoist's hum and gear whine as it
    // runs; bell: the landing bell; button: a push under the thumb.
    lift(kind, a, b, point) {
      if (!ac || !playing) return;
      // A call button or a locked latch answers at the player's hand,
      // even when the car is several floors away.
      if (kind === 'button') return knock('tick', 0.06, 0.62);
      if (kind === 'latched') {
        knock('latch', 0.07, 1.1);
        knock('latch', 0.05, 1.25, 0.11);
        return;
      }
      const voice = liftVoice(point);
      if (kind === 'motor') return hoist(voice, a);
      const hit = (key, volume, pitch, delay) => knock(key, volume, pitch, delay, voice.filter);
      if (kind === 'gate') {
        const n = b ? 6 : 10;
        for (let j = 0; j < n; j++)
          hit(b ? 'wood' : 'latch', b ? 0.05 : 0.035, b ? rand(0.8, 1.35) : rand(1.3, 2.1), j * 0.075 + rand(0, 0.04));
        hit('runners', 0.15, a ? 0.72 : 0.6);
      } else if (kind === 'shut') {
        hit(a ? 'wood' : 'catch', 0.16, a ? 0.72 : 1.15);
        hit('latch', 0.11, 0.85, 0.04);
      } else if (kind === 'contactor') {
        hit('snap', 0.12, a ? 0.72 : 0.6);
        hit('catch', 0.08, a ? 1.45 : 1.2, 0.025);
        if (!a) hit('landing', 0.11, 0.75, 0.18);
      } else if (kind === 'pass') {
        hit('catch', 0.06, 1.7);
        hit('wood', 0.04, 1.2, 0.05);
        for (let j = 0; j < 3; j++) hit('latch', 0.02, rand(1.6, 2.2), 0.08 + j * 0.06);
      } else if (kind === 'bell') {
        ring(698, 0, 0.022, 0, 0.9, voice.filter);
        chime(1404, 0.002, 0.6, 0.003, 'sine', 0, voice.filter);
      }
    },
    // Brass & Bell: a cylinder music box plays its tune once through; a
    // cuckoo pulled by its chain; the safe's bolts.
    musicBox() {
      if (!playing) return;
      const D = 587.33,
        tune = [
          [D, 0], [D, 1], [740, 2], [880, 3], [880, 5], [1760, 7], [1760, 8], [1480, 10], [1480, 11],
          [D, 13], [D, 14], [740, 15], [880, 16], [880, 18], [1760, 20], [1760, 21], [1568, 23], [1568, 24],
          [554.4, 26], [554.4, 27], [659.3, 28], [987.8, 29], [987.8, 31], [1975.5, 33], [1975.5, 34], [1568, 36], [1568, 37],
          [554.4, 39], [554.4, 40], [659.3, 41], [987.8, 42], [987.8, 44], [1975.5, 46], [1975.5, 47], [1760, 49], [1760, 50],
        ];
      for (const [f, beat] of tune) {
        const at = beat * 0.2;
        chime(f, at, 1.6, 0.016, 'sine', -0.2);
        chime(f * 2.01, at, 0.5, 0.005, 'sine', -0.2);
        chime(f * 1.003, at, 1.1, 0.005, 'triangle', -0.2);
      }
    },
    cuckoo() {
      if (!playing) return;
      for (let d of [0.3, 1.5]) {
        chime(752, d, 0.65, 0.054, 'sine', -0.4);
        chime(1482, d, 0.34, 0.009, 'sine', -0.4);
        chime(618, d + 0.316, 0.706, 0.049, 'sine', -0.4);
        chime(1223, d + 0.342, 0.323, 0.008, 'sine', -0.4);
      }
      knock('runners', 0.08, 1.6);
    },
    safe(open) {
      if (!playing) return;
      knock('latch', 0.16, 0.6);
      knock('latch', 0.12, 0.7, 0.14);
      knock('landing', 0.12, open ? 0.7 : 0.6, open ? 0.25 : 0.4);
      chime(140, 0.02, 0.5, 0.01, 'triangle');
    },
    dial() {
      if (!playing) return;
      for (let j = 0; j < 4; j++) knock('tick', 0.05, 2.1, j * 0.035);
    },
    // The railway at Tiny Town (railway.js): the engine's two-note whistle
    // and the bell at the level crossing, as loud as the train is near.
    railway(kind, level = 1) {
      if (!playing || level < 0.03) return;
      if (kind === 'whistle') {
        for (const t of [0, 0.55]) {
          chime(659, t, 0.42, 0.02 * level, 'triangle');
          chime(784, t, 0.42, 0.016 * level, 'triangle');
          chime(1318, t, 0.36, 0.003 * level);
        }
      } else if (kind === 'bell') for (let j = 0; j < 4; j++) ring(1760, j * 0.36, 0.01 * level);
    },
    win() {
      // The car stops ticking when the search ends, but the audio keeps playing.
      for (const v of cars.values()) if (v.motor) hoist(v, 0);
      [329, 415, 493, 659, 830].forEach((n, i) => ring(n, i * 0.122, 0.044));
    },
    // Toy xylophone bars hung as a chime in the yard at 45: struck by a
    // hand, they knock each other for a while, out of tune with age.
    chimes() {
      [1046, 1178, 1311, 1571, 1752, 2093].forEach((f, i) => {
        for (let k = 0; k < 3; k++) if (Math.random() < 0.7) chime(f, i * 0.07 + k * 0.31 + rand(0, 0.09), 1.6, 0.012 / (k + 1));
      });
    },
    // ---- Lenox Books, 50 Hudson ------------------------------------------
    // ladder   rubber wheels on the boards, the hook on the brass rail
    // book     cloth drawn over its neighbours, a board set down
    // card     a small drawer on dry runners, the cards riffle
    // key      a typebar on the platen; return: the bell and the carriage
    // globe    a push, and the bearing running on
    // till     the bell of no sale and the drawer on its spring
    // bell     the desk bell, a little flat
    books(kind, opening = true) {
      if (!playing) return;
      if (kind === 'ladder') {
        knock('runners', 0.24, 0.42);
        knock('runners', 0.18, 0.36, 0.34);
        knock('runners', 0.12, 0.4, 0.8);
        for (let j = 0; j < 5; j++) knock('tick', 0.02, 0.55, 0.12 + 0.24 * j);
        knock('wood', 0.12, opening ? 0.75 : 0.68, 1.55);
        chime(612, 1.56, 0.25, 0.004, 'triangle');
      } else if (kind === 'book') {
        knock('leaf', 0.16, opening ? 0.85 : 1.05);
        knock('runners', 0.06, 1.9, 0.02);
        knock('wood', 0.06, opening ? 1.9 : 2.2, opening ? 0.36 : 0.12);
      } else if (kind === 'card') {
        knock('runners', 0.15, opening ? 1.7 : 1.9);
        for (let j = 0; j < 6; j++) knock('leaf', 0.025, 2.6 + 0.1 * j, 0.2 + 0.035 * j);
        knock('wood', 0.08, opening ? 2.3 : 2.6, opening ? 0.33 : 0.3);
      } else if (kind === 'key') {
        knock('snap', 0.09, rand(0.78, 0.9));
        knock('tock', 0.05, 1.7, 0.012);
      } else if (kind === 'return') {
        if (opening) ring(2794, 0, 0.014);
        knock('runners', 0.16, 1.5, 0.06);
        knock('latch', 0.1, 1.1, 0.4);
      } else if (kind === 'globe') {
        knock('runners', 0.14, 0.32);
        for (let j = 0; j < 14; j++) knock('tick', 0.012 * (1 - j / 16), 2.8, 0.18 * j + 0.012 * j * j);
      } else if (kind === 'till') {
        if (opening) {
          ring(1975, 0, 0.026);
          knock('runners', 0.26, 0.85, 0.05);
          knock('latch', 0.15, 0.7, 0.24);
        } else {
          knock('runners', 0.18, 1.0);
          knock('latch', 0.15, 0.95, 0.16);
        }
      } else if (kind === 'case') {
        // A loaded bay on piano hinges: a catch, a long dry creak, the stop.
        knock('latch', 0.12, 0.62);
        creak(1.3, 70, opening ? 120 : 95, 0.011, 0.05);
        knock('wood', 0.2, 0.5, 1.4);
        knock('leaf', 0.06, 0.6, 0.5);
      } else if (kind === 'bell') {
        ring(1688, 0, 0.036);
        ring(1702, 0.007, 0.015);
      }
    },
    // ---- Village Coffee, 48 Hudson (src/coffee) ---------------------------
    // shot    the pump's buzz while a shot runs and the drip into the cup
    // wand    the steam valve opened over the pitcher (the recording)
    // grind   burrs through a dose: a rasp that empties to a whine
    // dome    the glass cake dome lifted off its stand ('k' 1) or set back
    // coin    a quarter into the tip jar; 'k' is how many are in it
    // tap     the bar sink's tap, running while 'k' is 1
    // clock   a chess clock pressed; flag: the flag falls
    // pour    sugar from a glass pourer
    // gauge   a fingernail on a gauge glass, and the needle settling
    // 'at' is where in the world, for the two that are field recordings.
    coffee(kind, k = 0, at = null) {
      if (!ac) return;
      if (kind === 'tap' && !k) {
        if (coffeeTap) {
          coffeeTap.volume = 0;
          coffeeTap.src.stop(ac.currentTime + 0.3);
          coffeeTap = null;
        }
        knock('latch', 0.06, 1.9);
        return;
      }
      if (!playing) return;
      if (kind === 'shot') {
        knock('latch', 0.08, 1.3);
        chime(100, 0.05, 2.6, 0.012, 'sawtooth', -0.1);
        chime(50, 0.05, 2.8, 0.02, 'triangle', -0.1);
        for (let j = 0; j < 16; j++) chime(rand(900, 1300), 2.6 + j * rand(0.35, 0.6), 0.05, 0.003);
      } else if (kind === 'wand') {
        knock('latch', 0.06, 1.6);
        if (at) start('wand', 'cafe', 0.17, at, 3.2, rand(0.96, 1.04));
      } else if (kind === 'grind') {
        knock('snap', 0.06, 0.8);
        creak(2.4, 90, 140, 0.012);
        creak(2.4, 180, 260, 0.006);
        for (let j = 0; j < 30; j++) knock('tick', 0.02, rand(1.4, 2.2), j * 0.075 + rand(0, 0.03));
        knock('runners', 0.08, 1.6, 0.1);
      } else if (kind === 'dome') {
        chime(1864, k ? 0 : 0.28, 0.9, 0.008);
        chime(2797, k ? 0.005 : 0.285, 0.5, 0.004);
        if (!k) knock('tick', 0.06, 0.9, 0.28);
      } else if (kind === 'coin') {
        const f = 2400 + 160 * Math.min(k, 12);
        chime(f, 0.32, 0.4, 0.01);
        chime(f * 1.52, 0.322, 0.25, 0.005);
        knock('tick', 0.05, 1.8, 0.32);
        if (k > 2) chime(f * 0.92, 0.41, 0.3, 0.005);
      } else if (kind === 'tap') {
        knock('latch', 0.06, 1.7);
        make('faucet');
        if (!coffeeTap && at) coffeeTap = start('faucet', 'cafe', 0.083, at, 2.6, 1.35, true);
      } else if (kind === 'clock') {
        knock('snap', 0.16, k ? 0.62 : 0.7);
        knock('tock', 0.06, 1.6, 0.01);
      } else if (kind === 'flag') {
        knock('tick', 0.06, 2.4);
        chime(1320, 0, 0.12, 0.004, 'triangle');
      } else if (kind === 'pour') {
        for (let j = 0; j < 5; j++) knock('leaf', 0.06, 2.4 + 0.2 * j, 0.25 + j * 0.09);
        knock('tick', 0.04, 2.6, 0.05);
      } else if (kind === 'gauge') {
        knock('tick', 0.08, 2.2);
        chime(3520, 0, 0.12, 0.004);
        knock('tick', 0.02, 2.8, 0.18);
      }
    },
    // ---- Tiny Town's toys (src/toys) -----------------------------------
    // 'notes' are [midi, beat] pairs, 'beat' the seconds of one beat.
    toy(kind, notes = [], beat = 0.4) {
      if (!playing) return;
      const hz = (m) => 440 * 2 ** ((m - 69) / 12);
      if (kind === 'comb') {
        // A steel tooth plucked by a pin: bright, quick, a little detuned.
        let t = 0;
        for (const [m, b] of notes) {
          const f = hz(m);
          chime(f, t, 1.6, 0.03);
          chime(f * 2.01, t, 0.5, 0.008);
          chime(f * 5.4, t, 0.09, 0.004, 'triangle');
          t += b * beat;
        }
      } else if (kind === 'paper') {
        // Paper peeled off paste and let fall back.
        knock('leaf', 0.09, 1.2);
        knock('leaf', 0.05, 1.7, 0.09);
        knock('leaf', 0.06, 0.9, 1.1);
      } else if (kind === 'stems') {
        // Wet stems out of a pail: a rustle, then drips back into it.
        knock('leaf', 0.08, 0.9);
        for (let j = 0; j < 5; j++) chime(1900 + 260 * ((j * 3) % 4), 0.25 + j * 0.17, 0.08, 0.004);
      } else if (kind === 'button') {
        // A steel push button in a cast box: a stiff click and its return.
        knock('snap', 0.09, 1.5);
        knock('tick', 0.05, 1.1, 0.12);
      } else if (kind === 'crank') {
        let t = 0;
        for (const [m, b] of notes) {
          chime(hz(m), t, 0.35, 0.02, 'triangle');
          knock('tick', 0.03, 1.4, t);
          t += b * beat;
        }
      } else if (kind === 'pop') {
        knock('landing', 0.12, 1.6);
        creak(0.25, 300, 620, 0.01, 0.02);
      } else if (kind === 'wind') {
        for (let j = 0; j < 7; j++) knock('tick', 0.05, 1.3 + 0.02 * j, j * 0.09);
      } else if (kind === 'whirr') {
        for (let j = 0; j < 9; j++) chime(170 + 9 * j, j * 0.05, 0.9, 0.006, 'sawtooth');
        knock('tock', 0.05, 1.9);
      } else if (kind === 'till') {
        for (let j = 0; j < 4; j++) knock('latch', 0.07, 1.1 + 0.1 * j, j * 0.06);
        ring(2093, 0.28, 0.034);
        knock('runners', 0.2, 0.9, 0.3);
      } else if (kind === 'marble') {
        let t = 0;
        for (const [m, b] of notes) {
          chime(hz(m), t, 0.25, 0.012);
          knock('tick', 0.025, 2.2, t);
          t += b * beat;
        }
      }
    },
    // ---- What the east row's shop things answer (src/toys/answers-45.js,
    // src/luca/answers-47.js, src/owl/answers-49.js, src/brass/answers-51.js).
    // 'k' is a count, an index or a midi note, by kind.
    answers(kind, k = 0) {
      if (!playing) return;
      const hz = (m) => 440 * 2 ** ((m - 69) / 12);
      if (kind === 'dominoes') {
        // A run of k wooden tiles going over one on the next, quickening.
        let t = 0;
        for (let j = 0; j < k; j++) {
          knock('tick', 0.05, 1.25 + 0.006 * j, t);
          t += 0.085 - 0.0012 * Math.min(j, 25);
        }
        knock('wood', 0.06, 1.9, t + 0.05);
      } else if (kind === 'stand') {
        for (let j = 0; j < 6; j++) knock('tick', 0.025, 1.6, j * 0.16);
      } else if (kind === 'ratchet') {
        // A pawl over the teeth of a wheel, slowing as the wheel coasts.
        let t = 0;
        for (let j = 0; j < k; j++) {
          knock('tick', 0.045, 1.9, t);
          t += 0.09 + 0.012 * j;
        }
      } else if (kind === 'growl') {
        // An old bear's growler: a reed and a bellows, tipped.
        creak(0.75, 150, 98, 0.05);
        creak(0.55, 300, 196, 0.012, 0.05);
      } else if (kind === 'wagon') {
        knock('runners', 0.12, 0.55);
        knock('tock', 0.04, 0.7, 0.28);
      } else if (kind === 'block') {
        knock('wood', 0.14, 1.7);
        knock('tock', 0.05, 1.35, 0.06);
      } else if (kind === 'beads') {
        for (let j = 0; j < Math.max(1, k); j++) knock('tick', 0.07, 1.15 + 0.03 * j, j * 0.045);
      } else if (kind === 'doll') {
        // The halves of a turned doll parting on their lip.
        knock('tock', 0.08, 1.25);
        knock('wood', 0.04, 2.1, 0.04);
      } else if (kind === 'propeller') {
        for (let j = 0; j < 16; j++) knock('tick', 0.035 * (1 - j / 18), 2.4 - 0.04 * j, j * (0.03 + 0.004 * j));
      } else if (kind === 'shopbell') {
        // A brass bell on a coiled spring over a shop door: struck, and
        // struck again, smaller, as the spring bounces.
        for (let j = 0; j < 5; j++) ring(hz(k || 86), j * 0.13, 0.024 * 0.55 ** j, 0.2, 1);
      } else if (kind === 'note') {
        // A struck bar: a xylophone key, a glass, a bell plate.
        const f = hz(k);
        chime(f, 0, 0.9, 0.032, 'triangle');
        chime(f * 3.98, 0, 0.16, 0.007);
        knock('tick', 0.03, 1.8);
      } else if (kind === 'drum') {
        knock('landing', 0.22, 0.8 + 0.05 * k);
        knock('catch', 0.05, 1.5);
      } else if (kind === 'paper') {
        knock('leaf', 0.1, 1.1);
        knock('leaf', 0.06, 1.4, 0.12);
      } else if (kind === 'clink') {
        chime(2637, 0, 0.35, 0.012);
        chime(3951, 0.01, 0.25, 0.006);
        knock('tick', 0.04, 2.4);
      } else if (kind === 'spring') {
        creak(0.35, 380, 520, 0.012);
        knock('latch', 0.06, 1.6, 0.3);
      } else if (kind === 'tick') {
        for (let j = 0; j < Math.max(1, k); j++) knock(j % 2 ? 'tock' : 'tick', 0.05, 1.4, j * 0.5);
      }
    },
    // ---- The parked cars (cars/) ----
    // radio    a dispatcher on the cab's two-way: a squelch, a voice
    //          through a small speaker ('k' picks the cadence), a tail
    // click    the two-way's switch, or a dash switch
    // horn     a car's horn, two notes a minor third apart ('k' the car)
    // tick     a hazard or indicator relay
    // latch    a boot or a bonnet catch
    cars(kind, k = 0) {
      if (!playing) return;
      const at = ac.currentTime;
      const hiss = (start, length, volume) => {
        const b = ac.createBuffer(1, Math.round(length * 22050), 22050),
          d = b.getChannelData(0);
        for (let j = 0; j < d.length; j++) d[j] = rand(-1, 1);
        const src = ac.createBufferSource(),
          band = ac.createBiquadFilter(),
          g = ac.createGain();
        src.buffer = b;
        band.type = 'bandpass';
        band.frequency.value = 2400;
        band.Q.value = 0.7;
        g.gain.setValueAtTime(volume, at + start);
        g.gain.linearRampToValueAtTime(0, at + start + length);
        src.connect(band).connect(g).connect(master);
        src.start(at + start);
        src.onended = () => [src, band, g].forEach((v) => v.disconnect());
      };
      if (kind === 'radio') {
        // A voice in a three-inch speaker: a buzzing glottal source through
        // a narrow band, its pitch and loudness moving syllable by syllable.
        hiss(0, 0.09, 0.03);
        const o = ac.createOscillator(),
          low = ac.createBiquadFilter(),
          band = ac.createBiquadFilter(),
          g = ac.createGain();
        o.type = 'sawtooth';
        low.type = 'highpass';
        low.frequency.value = 420;
        band.type = 'bandpass';
        band.Q.value = 1.6;
        const n = 7 + (k % 5) * 2;
        let t = at + 0.1;
        g.gain.setValueAtTime(0, at);
        for (let j = 0; j < n; j++) {
          const len = 0.09 + 0.07 * ((j * 7 + k) % 4) * 0.5,
            f = 118 + 22 * Math.sin(j * 1.9 + k) + (j === n - 1 ? -14 : 0);
          o.frequency.setValueAtTime(f, t);
          band.frequency.setValueAtTime(900 + 500 * (((j * 5 + k * 3) % 7) / 6), t);
          g.gain.linearRampToValueAtTime(0.05, t + 0.02);
          g.gain.linearRampToValueAtTime(j % 3 === 2 ? 0 : 0.03, t + len);
          t += len + (j % 3 === 2 ? 0.12 : 0.015);
        }
        g.gain.linearRampToValueAtTime(0, t + 0.04);
        o.connect(low).connect(band).connect(g).connect(master);
        o.start(at + 0.08);
        o.stop(t + 0.1);
        o.onended = () => [o, low, band, g].forEach((v) => v.disconnect());
        hiss(t - at + 0.05, 0.16, 0.035);
      } else if (kind === 'click') {
        knock('tick', 0.09, 1.3);
        hiss(0.02, 0.05, 0.012);
      } else if (kind === 'horn') {
        const root = [392, 415, 370, 440, 349, 466, 330, 400, 360][k % 9];
        for (const f of [root, root * 1.19]) chime(f, 0, 0.55, 0.02, 'square');
      } else if (kind === 'tick') {
        knock('tick', 0.07, 0.9);
      } else if (kind === 'latch') {
        knock('latch', 0.12, 0.8);
        knock('landing', 0.05, 1.2, 0.08);
      } else if (kind === 'mew') {
        // A cat's short reply, half a trill: up a fifth and down again.
        const o = ac.createOscillator(),
          g = ac.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(520, at);
        o.frequency.linearRampToValueAtTime(780, at + 0.12);
        o.frequency.linearRampToValueAtTime(600, at + 0.32);
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(0.018, at + 0.04);
        g.gain.linearRampToValueAtTime(0, at + 0.34);
        o.connect(g).connect(master);
        o.start(at);
        o.stop(at + 0.36);
        o.onended = () => [o, g].forEach((v) => v.disconnect());
      }
    },
    // ---- The street's furniture (streetworks/) ----
    // post     a letter down the mailbox chute onto the others: 'n' is how
    //          many have gone, so the pile answers higher as it grows
    // keys     a pay station key; slip: its printer
    // dial     the payphone's dial tone while the handset is off
    // coin     a quarter dropping into the coin return
    // shutter  the newsstand's roll shutter
    street(kind, n = 0) {
      if (!playing) return;
      if (kind === 'post') {
        knock('leaf', 0.12, 1.3, 0.12);
        knock('leaf', 0.08, 1.1, 0.42);
        knock('landing', 0.05, 1.5 + 0.06 * n, 0.5);
      } else if (kind === 'keys') {
        knock('tick', 0.12, 1.7);
        chime(2350, 0.01, 0.05, 0.006, 'square');
      } else if (kind === 'slip') {
        for (let j = 0; j < 14; j++) chime(310 + (j % 2) * 40, j * 0.06, 0.05, 0.012, 'square');
        knock('snap', 0.06, 1.6, 0.9);
      } else if (kind === 'dial') {
        for (const f of [350, 440]) chime(f, 0, 2.6, 0.016);
      } else if (kind === 'coin') {
        chime(3520, 0.04, 0.18, 0.012);
        knock('latch', 0.08, 2.1, 0.05);
        chime(2960, 0.16, 0.25, 0.008);
        knock('tick', 0.06, 1.8, 0.22);
      } else if (kind === 'shutter') {
        for (let j = 0; j < 9; j++) knock('tick', 0.07, 0.7 + 0.02 * j, j * 0.05);
        knock('landing', 0.12, 0.8, 0.5);
      }
    },
    // ---- What answers a hand on the street (src/street-answers) ----
    bells(kind, k = 0) {
      if (!playing) return;
      if (kind === 'upstairs') {
        // A buzzer in an empty flat three floors up, through the stair
        // hall: low, thin, three long rings and a short one.
        for (const [t, l] of [[0.7, 0.9], [1.8, 0.9], [2.9, 1.1], [4.3, 0.3]])
          for (let j = 1; j <= 3; j++) chime((96 + k * 9) * j, t, l, 0.006 / j, 'triangle');
      } else if (kind === 'speaker') {
        // The speaker opening: a click, a crackle, the line live.
        knock('snap', 0.07, 2.3, 0.62 + 0.1 * k);
        for (let j = 0; j < 6; j++) knock('tick', 0.025, 2.6 + 0.3 * (j % 3), 0.66 + 0.1 * k + j * 0.035);
        chime(60, 0.66 + 0.1 * k, 1.6, 0.006, 'square');
      } else if (kind === 'fruit') {
        // Fruit lifted from a crate of fruit: a soft knock on slats.
        knock('wood', 0.05, 1.9);
        knock('leaf', 0.06, 0.8, 0.03);
      } else if (kind === 'card') {
        // A card on a wire clip, flicked: a tick and a dry flutter.
        knock('tick', 0.08, 1.9);
        for (let j = 0; j < 5; j++) knock('leaf', 0.04 * (1 - j / 6), 2.3, 0.08 + j * 0.11);
      } else if (kind === 'chain') {
        for (let j = 0; j < 7; j++) knock('tick', 0.05, 1.3 + 0.08 * (j % 3), j * 0.045);
        chime(1400, 0, 0.2, 0.003, 'triangle');
      } else if (kind === 'iron') {
        // Cast iron lifted and let fall on its hinge or its stop.
        knock('latch', 0.12, 0.8);
        knock('landing', 0.14, 0.7, 0.05);
        chime(520 + 40 * k, 0.04, 0.5, 0.005, 'triangle');
      } else if (kind === 'tin') {
        knock('latch', 0.08, 1.4);
        chime(1180, 0, 0.3, 0.004, 'triangle');
        chime(1760, 0.01, 0.18, 0.003, 'triangle');
      } else if (kind === 'wood') {
        knock('wood', 0.1, 1.1);
        knock('knuckle', 0.05, 1.4, 0.06);
      } else if (kind === 'bell') {
        // A shop's door bell on its spring.
        for (let j = 0; j < 6; j++) chime(2210 + 30 * (j % 2), j * 0.09, 0.5, 0.009 * (1 - j / 7));
        chime(3315, 0.01, 0.3, 0.003);
      } else if (kind === 'crank') {
        for (let j = 0; j < 8; j++) knock('tick', 0.06, 0.9 + 0.05 * (j % 2), j * 0.09);
        creak(0.7, 140, 120, 0.004, 0.05);
      }
    },
    // ---- Things found by chance (src/eggs) ----
    // One method for all of them, by kind. 'k' is a number some kinds take.
    egg(kind, k = 0) {
      if (!playing) return;
      if (kind === 'clank') {
        // A loose iron cover rocking in its frame: one edge, then the other.
        knock('landing', 0.32, 0.62);
        knock('latch', 0.16, 0.55, 0.11);
        chime(523, 0.11, 0.5, 0.006, 'triangle');
      } else if (kind === 'scrape') {
        creak(0.3, 210, 150, 0.026);
        creak(0.26, 230, 160, 0.022, 0.42);
        knock('wood', 0.05, 0.55, 0.05);
      } else if (kind === 'riser') {
        // A dry riser, cast iron, capped at the roof 14 m up: the knock, the
        // ring of the pipe and the knock coming back down it, 82 ms a trip.
        knock('tock', 0.26, 0.42);
        ring(196, 0.01, 0.022, 0.1, 0.7);
        for (let j = 1; j < 10; j++) knock('tick', 0.09 * 0.74 ** j, 0.46, j * 0.082);
      } else if (kind === 'pebble') {
        // A pebble down a flue: off the walls, quicker as it falls, then
        // ash in a grate four floors down.
        let t = 0.16;
        for (let j = 0; j < 9; j++) {
          knock('tick', 0.08 * 0.82 ** j, 0.8 + 0.05 * (j % 3), t);
          t += 0.2 * 0.84 ** j;
        }
        knock('landing', 0.05, 0.7, 1.62);
      } else if (kind === 'vane') {
        creak(0.9, 190, 380, 0.012);
        creak(1.4, 300, 170, 0.008, 1);
      } else if (kind === 'spoons') {
        // Old spoons on strings: thin plated steel, high and inharmonic.
        for (let j = 0; j < 5; j++) {
          const f = [2310, 2740, 1980, 3150, 2520][(j + k) % 5];
          chime(f, j * 0.13, 1.2, 0.006, 'sine', 0.3 - 0.15 * j);
          chime(f * 2.76, j * 0.13, 0.4, 0.002, 'sine', 0.3 - 0.15 * j);
        }
      } else if (kind === 'clap') {
        // One clap on a tiled platform, and the tunnels giving it back.
        knock('snap', 0.34, 0.5);
        for (const [d, v] of [[0.09, 0.12], [0.17, 0.09], [0.31, 0.07], [0.47, 0.05], [0.68, 0.035], [0.94, 0.02]]) knock('snap', v, 0.46, d);
      } else if (kind === 'drip') {
        chime(1400 + 300 * k, 0, 0.09, 0.008);
        chime(2100 + 300 * k, 0.012, 0.06, 0.004);
      } else if (kind === 'hop') {
        knock('wood', 0.05, 1.6 + 0.08 * k);
      } else if (kind === 'tick') knock('tick', 0.06, 1 + 0.1 * k);
      else if (kind === 'squeak') {
        // A dry pulley on its pin: two short rising squeals. 'k' is nearness.
        const v = 0.004 + 0.012 * k;
        creak(0.16, 820, 1240, v);
        creak(0.12, 900, 1320, v * 0.7, 0.19);
      } else eggsMet(kind, k);
    },
    // ---- Side B Records, 44 Hudson (src/sideb) ---------------------------
    // Things that run while 'on', each one voice where it stands ('at', in
    // the world), 'pitch' for a record played at the wrong speed:
    //   trio     the Park Row Trio side on the left deck
    //   band     the test pressing on the right deck
    //   crackle  the surface of a record under the stylus
    //   tape     Theo's reel: the Battery before light
    //   valves   the amplifier's hum once it has warmed
    // and one short sound each: cue (the arm let down or lifted), speed,
    // flip (a sleeve tipped forward in a bin), till, tab (a number torn
    // off a notice), amp (the mains switch), fish, reel (the tape's keys).
    sideB(kind, on = true, at = null, pitch = 1) {
      if (!ac) return;
      const loops = {
        trio: ['trio', 0.4, 2.7],
        band: ['sbBand', 0.22, 2.7],
        crackle: ['sbCrackle', 0.09, 1.3],
        tape: ['sbSea', 0.22, 2.3],
        valves: ['hum', 0.03, 0.6],
      };
      if (loops[kind]) {
        const [key, volume, range] = loops[kind];
        // Each made once, from noise and sines, the first time it is wanted.
        const fill = (seconds, f) => {
          const n = Math.round(seconds * 22050),
            fade = 2205,
            raw = new Float32Array(n + fade);
          for (let j = 0; j < raw.length; j++) raw[j] = f(j / 22050);
          const sample = ac.createBuffer(1, n, 22050),
            d = sample.getChannelData(0);
          let peak = 0;
          for (let j = 0; j < n; j++) peak = Math.max(peak, Math.abs(raw[j]));
          for (let j = 0; j < n; j++)
            d[j] = (j < fade ? (raw[j] * j + raw[n + j] * (fade - j)) / fade : raw[j]) * (0.6 / (peak || 1));
          return sample;
        };
        if (key === 'sbCrackle' && !samples.sbCrackle) {
          // One turn at 33⅓ is 1.8 s: the scratch comes round with it.
          let low = 0,
            click = 0;
          samples.sbCrackle = fill(1.8, (t) => {
            low += 0.02 * (rand(-1, 1) - low);
            // Ticks well under the hiss's peaks: a played record, not frying.
            if (Math.random() < 0.0011) click = rand(0.08, 0.3) * (Math.random() < 0.5 ? -1 : 1);
            click *= 0.82;
            const scratch = t > 0.61 && t < 0.616 ? Math.sin(t * 9000) * 0.6 : 0;
            return 0.5 * low + click + scratch;
          });
        } else if (key === 'sbBand' && !samples.sbBand) {
          // A test pressing: four bars of a slow soul instrumental, bass,
          // drums and an organ, E minor seventh to A seventh and back.
          const beat = 0.6,
            hz = (m) => 440 * 2 ** ((m - 69) / 12),
            bass = [
              [0, 40, 0.7], [0.75, 40, 0.2], [1.5, 47, 0.45], [2, 50, 0.45], [2.5, 52, 0.4], [3, 50, 0.45], [3.5, 47, 0.45],
            ],
            chords = [
              [52, 55, 59, 62],
              [55, 57, 61, 64],
            ];
          let hiss = 0;
          samples.sbBand = fill(16 * beat, (t) => {
            const bar = Math.floor(t / (4 * beat)) % 4,
              u = (t % (4 * beat)) / beat,
              lift = bar % 2 ? 5 : 0;
            let s = 0;
            // Kick on one, the and of two, and three; snare on two and four.
            for (const k of [0, 1.5, 2]) {
              const a = (u - k) * beat;
              if (a >= 0 && a < 0.3) s += 0.8 * Math.sin(6.283 * (52 * a + 160 * (1 - Math.exp(-a * 30)) / 30)) * Math.exp(-a * 14);
            }
            hiss += 0.5 * (rand(-1, 1) - hiss);
            for (const k of [1, 3]) {
              const a = (u - k) * beat;
              if (a >= 0 && a < 0.25) s += (0.35 * rand(-1, 1) + 0.2 * Math.sin(6.283 * 190 * a)) * Math.exp(-a * 20);
            }
            const h = ((u * 2) % 1) * beat * 0.5;
            s += 0.07 * (rand(-1, 1) - hiss) * Math.exp(-h * 70);
            for (const [k, m, len] of bass) {
              const a = (u - k) * beat;
              if (a < 0 || a > len * beat + 0.05) continue;
              const f = 6.283 * hz(m + lift) * a;
              s += (0.5 * Math.sin(f) + 0.25 * Math.sin(2 * f) + 0.1 * Math.sin(3 * f)) * Math.exp(-a * 3) * Math.min(1, (len * beat + 0.05 - a) * 30);
            }
            for (const k of [0.5, 2.5, 3.5]) {
              const a = (u - k) * beat;
              if (a < 0 || a > 0.26) continue;
              for (const m of chords[bar % 2]) {
                const f = 6.283 * hz(m) * a * (1 + 0.003 * Math.sin(37 * t));
                s += 0.07 * (Math.sin(f) + 0.5 * Math.sin(2 * f) + 0.3 * Math.sin(3 * f)) * Math.min(1, (0.26 - a) * 40);
              }
            }
            return s;
          });
        } else if (key === 'sbSea' && !samples.sbSea) {
          // The Battery before light: the harbour against the wall in four
          // swells, wind on the microphone, the bell buoy off Governors
          // Island twice and a ferry far off.
          let low = 0,
            air = 0;
          samples.sbSea = fill(16, (t) => {
            low += 0.05 * (rand(-1, 1) - low);
            air += 0.25 * (rand(-1, 1) - air);
            let swell = 0.15;
            for (const w of [0, 4.2, 8.9, 12.7, 16]) {
              const a = t - w;
              if (a > -1.4 && a < 3.4) swell += a < 0 ? (1 + a / 1.4) ** 2 : Math.exp(-a * 1.1);
            }
            let s = 1.4 * low * swell + 0.05 * air * (1 + Math.sin(t * 0.9));
            for (const w of [5.1, 11.3]) {
              const a = t - w;
              if (a > 0 && a < 3)
                for (const [p, v] of [[1, 1], [2.41, 0.5], [3.01, 0.35], [4.52, 0.2]])
                  s += 0.05 * v * Math.sin(6.283 * 412 * p * a) * Math.exp(-a * (1.2 + p * 0.4));
            }
            const horn = t - 7.6;
            if (horn > 0 && horn < 2.6) {
              const e = Math.min(1, horn / 0.4, (2.6 - horn) / 0.8);
              s += 0.07 * e * (Math.sin(6.283 * 98 * horn) + 0.6 * Math.sin(6.283 * 147 * horn) + 0.3 * Math.sin(6.283 * 196 * horn));
            }
            return s;
          });
        } else if (key === 'hum') make('hum');
        beds3['sb' + kind] ??= [key, 'sideb', volume, range, 1];
        return keep('sb' + kind + (at ? at.map((v) => v.toFixed(2)).join() : ''), 'sb' + kind, on, at, pitch);
      }
      if (!playing) return;
      if (kind === 'cue') {
        if (on) {
          knock('tick', 0.05, 1.6);
          knock('landing', 0.05, 2.6, 1.9);
          knock('snap', 0.015, 0.5, 1.92);
        } else {
          knock('snap', 0.03, 0.6);
          knock('tick', 0.05, 1.3, 0.08);
        }
      } else if (kind === 'speed') {
        knock('latch', 0.08, 1.9);
        knock('tick', 0.03, 2.2, 0.03);
      } else if (kind === 'flip') {
        knock('leaf', 0.13, on ? 1.15 : 1.35);
        knock('wood', 0.03, 2.4, on ? 0.14 : 0.1);
      } else if (kind === 'till') {
        if (on) {
          ring(2349, 0, 0.028);
          knock('runners', 0.26, 0.9, 0.05);
          knock('latch', 0.16, 0.75, 0.25);
        } else {
          knock('runners', 0.18, 1.05);
          knock('latch', 0.15, 0.9, 0.17);
        }
      } else if (kind === 'tab') {
        knock('leaf', 0.16, 2.4);
        knock('leaf', 0.1, 2.9, 0.05);
      } else if (kind === 'amp') {
        knock('snap', 0.12, 0.7);
        if (on) knock('landing', 0.05, 1.7, 0.02);
      } else if (kind === 'fish') {
        for (let j = 0; j < 7; j++) knock('leaf', 0.04, rand(1.7, 2.7), j * 0.12 + rand(0, 0.03));
      } else if (kind === 'reel') {
        knock('latch', 0.1, 1.4);
        if (on) creak(0.6, 55, 130, 0.004, 0.06);
        else knock('wood', 0.05, 2, 0.1);
      }
    },
    // ---- Luca's Pizza, 47 Hudson (src/luca) ------------------------------
    // Things that run while 'on', one voice where each stands ('at'):
    //   fizz     soda from a fountain tap
    //   mixer    the dough mixer's motor and its hook in the bowl
    //   cold     the fridge's compressor, heard while its door is open
    //   tone     the dial tone in the wall phone's receiver
    // and one short sound each: ovenDoor (the iron door on its pins, and
    // the fire heard through it or not), log (a split laid on the coals:
    // a soft settling, the flare's breath, two quiet ticks), dough (a
    // round pressed out on floured marble), shake (a shaker), seat (the
    // booth's lid), frame (a frame turned on its nail), bellows (a glove
    // finger squeezed: two short breaths), phone (the receiver lifted
    // or hung up), radio (the knob's click), crossed (somebody else's
    // call on the line).
    luca(kind, on = true, at = null) {
      if (!ac) return;
      const loops = {
        fizz: ['lcFizz', 0.16, 1.4, 1],
        mixer: ['hum', 0.07, 2.2, 0.62],
        cold: ['hum', 0.05, 1.6, 1.9],
        tone: ['lcTone', 0.05, 0.9, 1],
      };
      if (loops[kind]) {
        const [key, volume, range, pitch] = loops[kind];
        if (key === 'lcFizz' && !samples.lcFizz) {
          // Carbonated water into a cup: fine bright noise with bubbles.
          const n = 2 * 22050,
            s = (samples.lcFizz = ac.createBuffer(1, n, 22050)),
            d = s.getChannelData(0);
          let low = 0;
          for (let j = 0; j < n; j++) {
            const w = rand(-1, 1);
            low += 0.6 * (w - low);
            d[j] = 0.25 * (w - low) + (Math.random() < 0.004 ? rand(-0.6, 0.6) : 0) + 0.15 * low;
          }
          // Take the top off the fizz (one pole near 5 kHz), round the loop.
          let soft = 0;
          for (let pass = 0; pass < 2; pass++)
            for (let j = 0; j < n; j++) {
              soft += 0.75 * (d[j] - soft);
              if (pass) d[j] = soft;
            }
        } else if (key === 'lcTone' && !samples.lcTone) {
          // 350 and 440 together, the North American dial tone.
          const n = 22050,
            s = (samples.lcTone = ac.createBuffer(1, n, 22050)),
            d = s.getChannelData(0);
          for (let j = 0; j < n; j++) d[j] = 0.3 * Math.sin((6.283185 * 350 * j) / 22050) + 0.3 * Math.sin((6.283185 * 440 * j) / 22050);
        } else make(key);
        beds3['lc' + kind] ??= [key, 'pizza', volume, range, pitch];
        return keep('lc' + kind + (at ? at.map((v) => v.toFixed(2)).join() : ''), 'lc' + kind, on, at, 1);
      }
      if (!playing) return;
      if (kind === 'ovenDoor') {
        lucaHeat = on ? 1 : 0.3;
        for (const v of voices)
          if (v.key === 'oven') {
            v.base ??= v.volume;
            v.volume = v.base * lucaHeat;
          }
        knock('latch', 0.12, 0.7);
        knock('landing', on ? 0.06 : 0.12, 0.75, on ? 0.05 : 0.6);
        creak(0.7, 90, 120, 0.004, 0.05);
      } else if (kind === 'log') {
        knock('wood', 0.1, 0.62);
        knock('landing', 0.06, 0.55, 0.08);
        knock('leaf', 0.08, 0.35, 0.2);
        knock('runners', 0.06, 0.4, 0.5);
        knock('tick', 0.025, 0.9, 1.1);
        knock('tick', 0.02, 1.1, 1.9);
      } else if (kind === 'dough') {
        knock('landing', 0.06, 1.7);
        knock('leaf', 0.05, 0.6, 0.04);
      } else if (kind === 'shake') {
        for (let j = 0; j < 4; j++) knock('tick', 0.03, rand(2.4, 3), j * 0.09);
      } else if (kind === 'seat') {
        knock('wood', 0.1, on ? 1.1 : 0.9, on ? 0 : 0.35);
        knock('runners', 0.06, 0.5);
      } else if (kind === 'frame') {
        knock('tick', 0.06, 1.4);
        knock('leaf', 0.06, 1.2, 0.1);
        knock('wood', 0.04, 1.8, 0.3);
      } else if (kind === 'bellows') {
        knock('runners', 0.09, 2.4);
        knock('runners', 0.07, 2.6, 0.32);
      } else if (kind === 'phone') {
        knock('latch', 0.1, on ? 1.3 : 1.1);
        if (!on) chime(1180, 0.02, 0.05, 0.004, 'triangle');
      } else if (kind === 'radio') knock('snap', 0.08, 1.5);
      else if (kind === 'crossed') {
        make('mumble');
        start('mumble', 'pizza', 0.2, at, 0.9, 1.15);
      }
    },
    // ---- The west row's answers (src/*/answers*.js) -----------------------
    // One short sound each. k is 1 on the way out or up, 0 on the way back.
    // fruit, pumpkin (taken up, set down), salami (pushed), steady (a hand
    // on them), page (a book opened or shut), slide (a book drawn out a
    // hand's length), stack (a book off a pile), board (a hinged board or
    // a flap), tape (a cassette out of its rack, or turned), grille (a
    // speaker's cloth frame), stool (a turn on its pin), mat, umbrella,
    // vu (needles thrown), box (a carton's flaps), cup (china set down).
    westAnswers(kind, k = 1) {
      if (!playing) return;
      if (kind === 'fruit') {
        if (k) knock('leaf', 0.06, 1.8);
        else knock('tock', 0.05, 1.5, 0.02);
      } else if (kind === 'pumpkin') {
        if (k) knock('leaf', 0.08, 1.2);
        else knock('wood', 0.09, 0.62, 0.05);
      } else if (kind === 'salami') {
        knock('leaf', 0.1, 0.8);
        for (let j = 0; j < 5; j++) knock('tick', 0.012, 0.5 + 0.05 * j, 0.25 + 0.31 * j);
      } else if (kind === 'steady') knock('leaf', 0.08, 1.1);
      else if (kind === 'page') {
        knock('leaf', 0.12, k ? 1.3 : 1.05);
        knock('leaf', 0.05, 2.1, 0.08);
        if (!k) knock('wood', 0.05, 2.4, 0.18);
      } else if (kind === 'slide') {
        knock('runners', 0.05, 2.2);
        knock('leaf', 0.05, 1.6, 0.03);
      } else if (kind === 'stack') {
        knock('leaf', 0.08, 0.9);
        knock('wood', 0.05, k ? 2.1 : 1.8, k ? 0.02 : 0.2);
      } else if (kind === 'board') {
        knock('wood', 0.08, k ? 1.4 : 1.2, k ? 0 : 0.25);
        knock('latch', 0.04, 1.4, 0.02);
      } else if (kind === 'tape') {
        knock('snap', 0.05, 1.9);
        knock('tick', 0.04, 1.4, 0.05);
      } else if (kind === 'grille') {
        knock('snap', 0.08, 0.7);
        knock('wood', 0.05, 1.5, 0.06);
      } else if (kind === 'stool') {
        creak(0.5, 120, k ? 160 : 140, 0.008);
        knock('tick', 0.03, 0.8, 0.45);
      } else if (kind === 'mat') {
        knock('runners', 0.12, 0.45);
        knock('leaf', 0.06, 0.6, 0.05);
      } else if (kind === 'umbrella') {
        knock('runners', 0.09, k ? 1.1 : 1.25);
        knock('latch', 0.05, 1.1, k ? 0.25 : 0.2);
      } else if (kind === 'vu') {
        knock('snap', 0.12, 0.75);
        if (k) for (let j = 0; j < 3; j++) knock('tick', 0.02, 2.4, 0.08 + j * 0.05);
      } else if (kind === 'box') {
        knock('leaf', 0.1, k ? 0.7 : 0.8);
        knock('leaf', 0.06, 0.9, 0.12);
      } else if (kind === 'cup') knock('tock', 0.07, k ? 2.3 : 2.1);
      else knock('tock', 0.06, 1.2);
    },
    // ---- Hudson Market, 46 Hudson (src/market) ----------------------------
    // 'slicer' runs while 'on', where it stands ('at'). One short sound
    // each: switch, bell, tab (a number torn off), serve (the display
    // moving on), scale (the ham on or off the pan, the ticket printed),
    // till, cooler (a glass door unsealed or shut), lid (the freezer
    // chest), barrel (the pickle barrel's lid), grind (the coffee mill),
    // squeak (a cat's toy).
    market(kind, on = true, at = null) {
      if (!ac) return;
      if (kind === 'slicer') {
        if (!samples.mkSlicer) {
          // A small induction motor and the blade's hiss, two seconds.
          const n = 2 * 22050,
            sample = ac.createBuffer(1, n, 22050),
            d = sample.getChannelData(0);
          let low = 0;
          for (let j = 0; j < n; j++) {
            const t = j / 22050,
              a = 6.283185 * 120 * t;
            low += 0.3 * (rand(-1, 1) - low);
            d[j] = 0.22 * Math.sin(a) + 0.12 * Math.sin(2 * a + 1) + 0.05 * Math.sin(5 * a) + 0.16 * low * (1 + 0.3 * Math.sin(6.283185 * 3 * t));
          }
          samples.mkSlicer = sample;
        }
        beds3.mkSlicer ??= ['mkSlicer', 'market', 0.16, 1.8, 1];
        return keep('mkSlicer' + (at ? at.map((v) => v.toFixed(2)).join() : ''), 'mkSlicer', on, at);
      }
      if (!playing) return;
      if (kind === 'switch') {
        knock('snap', 0.12, on ? 0.8 : 0.9);
        knock('latch', 0.06, 1.3, 0.02);
      } else if (kind === 'bell') {
        // A desk bell: struck steel dome, bright and long.
        ring(1568, 0, 0.05, 0, 1);
        knock('tick', 0.05, 1.8);
      } else if (kind === 'tab') {
        knock('leaf', 0.14, 2.6);
        knock('snap', 0.03, 1.6, 0.06);
      } else if (kind === 'serve') {
        knock('latch', 0.1, 1.5);
        chime(1318.5, 0.05, 0.5, 0.03);
      } else if (kind === 'scale') {
        knock('leaf', 0.1, on ? 1.5 : 1.7);
        if (on) {
          // The pan takes the weight on its spring, and the ticket prints.
          creak(0.3, 300, 180, 0.006, 0.5);
          knock('landing', 0.08, 1.4, 0.5);
          for (let j = 0; j < 9; j++) knock('tick', 0.025, 2.4 + 0.1 * (j % 3), 0.8 + j * 0.045);
        }
      } else if (kind === 'till') {
        if (on) {
          ring(1760, 0, 0.03);
          knock('runners', 0.24, 0.8, 0.05);
          knock('latch', 0.18, 0.7, 0.24);
        } else {
          knock('runners', 0.16, 1.0);
          knock('wood', 0.12, 1.3, 0.16);
        }
      } else if (kind === 'cooler') {
        // The gasket lets go with a suck; shut, the door thumps on it.
        if (on) {
          knock('leaf', 0.12, 0.5);
          knock('latch', 0.05, 0.6, 0.03);
        } else {
          knock('landing', 0.14, 1.1, 0.25);
          knock('tick', 0.04, 0.8, 0.27);
        }
      } else if (kind === 'lid') {
        if (on) {
          knock('leaf', 0.14, 0.45);
          creak(0.4, 210, 260, 0.004);
        } else {
          knock('landing', 0.2, 0.75, 0.3);
          knock('wood', 0.08, 0.9, 0.32);
        }
      } else if (kind === 'grind') {
        // Beans cracked between burrs, two and a half turns of the wheels.
        for (let j = 0; j < 46; j++) knock(j % 4 ? 'tick' : 'snap', 0.03 + 0.02 * Math.random(), 0.7 + 0.5 * Math.random(), j * 0.055);
        creak(2.6, 70, 90, 0.003);
      } else if (kind === 'barrel') {
        // Wet oak lifted off brine, or set back on the rim.
        knock('wood', on ? 0.1 : 0.16, on ? 1.1 : 0.9, on ? 0 : 0.3);
        knock('leaf', 0.08, 0.35, on ? 0.05 : 0.33);
      } else if (kind === 'squeak') {
        creak(0.12, 1500, 2300, 0.02);
        creak(0.1, 2200, 1600, 0.014, 0.14);
      }
    },
    // ---- The first two shops (src/sideb/first-*, src/market/first-*) -----
    // tear: butcher paper torn across the cutter's teeth; sleeve (on: out,
    // off: back): a record's sleeve drawn up out of a bin or slipped back
    // among the others; turn: a sleeve turned over in the hand; jar: a
    // glass lid lifted off a jar or set back on it; slip: a paper tag
    // turned; trap: a mousetrap's bar coming down on its board.
    firstShops(kind, on = true) {
      if (!playing) return;
      if (kind === 'tear') {
        for (let j = 0; j < 14; j++) knock(j % 3 ? 'leaf' : 'tick', 0.05 + 0.01 * (j % 4), 1.6 + 0.08 * (j % 5), j * 0.018);
        knock('snap', 0.05, 2.2, 0.27);
      } else if (kind === 'sleeve') {
        knock('leaf', 0.09, on ? 0.9 : 1.15);
        knock('leaf', 0.06, on ? 1.3 : 0.8, 0.12);
        if (!on) knock('wood', 0.05, 1.4, 0.3);
      } else if (kind === 'turn') {
        knock('leaf', 0.06, 1.2);
      } else if (kind === 'jar') {
        knock('latch', 0.06, on ? 1.9 : 1.6);
        if (!on) knock('tick', 0.05, 2.6, 0.05);
      } else if (kind === 'slip') {
        knock('leaf', 0.05, 1.7);
      } else if (kind === 'trap') {
        knock('snap', 0.16, 1.3);
        knock('wood', 0.1, 1.6, 0.01);
      }
    },
    // ---- The Night Owl, 49 Hudson (src/owl) ------------------------------
    // One short sound each, by kind: kick, snare, tom (k: 0 rack, 1 floor),
    // ride, crash (the cracked one), hat (k: 1 closed by the pedal), pluck
    // (k: the bass string's MIDI note), mic (k: 1 on), pour, ice, knob (the
    // cigarette machine's pull).
    owl(kind, k = 0) {
      if (!playing) return;
      // Struck skins and plates, each made once from noise and sines.
      const make = (key, seconds, f) => {
        if (samples[key]) return;
        const n = Math.round(seconds * 22050),
          sample = ac.createBuffer(1, n, 22050),
          d = sample.getChannelData(0);
        let low = 0;
        for (let j = 0; j < n; j++) {
          const t = j / 22050;
          low += 0.35 * (rand(-1, 1) - low);
          d[j] = Math.min(1, 900 * t, (seconds - t) / 0.04) * f(t, rand(-1, 1), low);
        }
        samples[key] = sample;
      };
      if (kind === 'kick') {
        // The head's pitch falls as it settles; felt beater, no click.
        make('owlKick', 0.45, (t, n) => Math.exp(-9 * t) * (0.7 * Math.sin(6.283 * (52 * t + 9 * (1 - Math.exp(-30 * t)))) + 0.05 * n * Math.exp(-60 * t)));
        knock('owlKick', 0.16, 1);
      } else if (kind === 'snare') {
        make('owlSnare', 0.32, (t, n) => Math.exp(-16 * t) * (0.25 * Math.sin(6.283 * 196 * t) + 0.45 * n * Math.exp(-4 * t)));
        knock('owlSnare', 0.28, 1);
      } else if (kind === 'tom') {
        make('owlTom', 0.6, (t, n) => Math.exp(-7 * t) * (0.6 * Math.sin(6.283 * (130 * t + 4 * (1 - Math.exp(-20 * t)))) + 0.04 * n * Math.exp(-40 * t)));
        knock('owlTom', 0.14, k ? 0.72 : 1.12);
      } else if (kind === 'ride' || kind === 'crash' || kind === 'hat') {
        // A bright inharmonic wash; the cracked crash buzzes and dies early.
        make('owlPlate', 2.4, (t, n, low) => Math.exp(-1.7 * t) * (0.5 * (n - low) + 0.1 * Math.sin(6.283 * 3170 * t) * Math.exp(-3 * t)));
        if (kind === 'ride') {
          knock('owlPlate', 0.07, 1);
          for (const [f, v] of [[612, 0.006], [1471, 0.004], [2240, 0.003]]) chime(f, 0, 2.2, v, 'sine', -0.2);
          knock('tick', 0.06, 1.6);
        } else if (kind === 'crash') {
          knock('owlPlate', 0.08, 0.82);
          chime(431, 0, 0.6, 0.006, 'sawtooth', -0.2);
        } else {
          make('owlHat', 0.16, (t, n, low) => Math.exp(-30 * t) * 0.6 * (n - low));
          knock(k ? 'owlHat' : 'owlPlate', k ? 0.16 : 0.05, k ? 1 : 1.4);
          if (k) knock('tick', 0.05, 1.2, 0.01);
        }
      } else if (kind === 'pluck') {
        // A gut string pulled by the side of the finger: low, round, short.
        const hz = 440 * 2 ** ((k - 69) / 12);
        chime(hz, 0, 1.5, 0.05, 'triangle');
        chime(hz * 2, 0, 0.7, 0.016);
        chime(hz * 3, 0, 0.3, 0.006);
        knock('wood', 0.05, 0.6);
      } else if (kind === 'mic') {
        // The PA comes up with a thump and a faint mains hum.
        knock('landing', k ? 0.3 : 0.18, k ? 0.62 : 0.8);
        if (k) {
          chime(60, 0.03, 1.4, 0.008);
          chime(120, 0.03, 1.1, 0.004);
        }
      } else if (kind === 'pour') {
        for (let j = 0; j < 7; j++) chime(330 + j * 34 + (j % 2) * 20, 0.05 + j * 0.085, 0.07, 0.01, 'triangle');
        knock('leaf', 0.06, 2.2, 0.05);
      } else if (kind === 'ice') {
        for (let j = 0; j < 4; j++) {
          knock('tick', 0.06, 1.9 + 0.2 * (j % 3), j * 0.06 + 0.02 * (j % 2));
          chime(2700 + 310 * j, j * 0.06, 0.12, 0.004);
        }
        knock('runners', 0.05, 2.4);
      } else if (kind === 'knob') {
        knock('latch', 0.16, 0.8);
        knock('runners', 0.08, 1.6, 0.08);
        knock('wood', 0.12, 1.3, 0.3);
        knock('landing', 0.08, 1.7, 0.36);
      }
    },
    // ---- Achievements and the line across the street ----
    // An achievement: two soft struck notes, a fourth apart, well under
    // the street.
    feat() {
      if (!playing) return;
      ring(587.3, 0, 0.012, 0.18, 0.5);
      ring(784, 0.16, 0.009, -0.12, 0.5);
    },
    // Wind at height. 'level' 0 is still air, 1 a gust on the line; it
    // eases there. A filtered noise loop, made on first use.
    wind(level) {
      if (!ac) return;
      if (!gale) {
        const length = 4 * 22050,
          sample = ac.createBuffer(1, length, 22050),
          d = sample.getChannelData(0);
        let low = 0;
        for (let j = 0; j < length; j++) {
          low += 0.05 * (rand(-1, 1) - low);
          // A slow swell, so the loop does not drone.
          d[j] = low * (0.7 + 0.3 * Math.sin((6.283185 * j) / length));
        }
        const source = ac.createBufferSource(),
          band = ac.createBiquadFilter(),
          gain = ac.createGain();
        source.buffer = sample;
        source.loop = true;
        band.type = 'bandpass';
        band.frequency.value = 520;
        band.Q.value = 0.7;
        gain.gain.value = 0;
        source.connect(band).connect(gain).connect(master);
        source.start();
        gale = { band, gain };
      }
      const t = ac.currentTime,
        on = playing && !paused ? clamp(level) : 0;
      gale.gain.gain.setTargetAtTime(on * 0.34, t, 0.6);
      gale.band.frequency.setTargetAtTime(380 + 520 * on, t, 0.8);
    },
  };
}
