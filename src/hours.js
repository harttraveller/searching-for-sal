// The hour of the day drives the light. One number, hourAt(clock) in
// time.js, gives the sun's (or the moon's) direction, the colour and
// strength of the key, the fill and the haze, the sky, the window
// daylight, the street lamps, the households upstairs, the far city's
// windows and the exposure. The values at 5:05 pm are exactly those the
// game was lit with before the hour could change.
//
// The key moves continuously. Each new map retains offscreen casters,
// with a short transition from the last view of the block.
import { shadowDue } from './sunlight.js';
import * as T from 'three';
import { hourUniforms as U, hourSky, hourExposure, hourFilm } from './weather.js';
import { hourAt, setHour as setClockHour, startHour, startsAsBefore } from './time.js';
import { lampHour, morning } from './moment.js';
import { roomLamps, quietHome } from './illumination.js';
import { neighbors } from './characters.js';
import { light, worked } from './works.js';
import { bakeSun, bakeStreetscape, followSun, sunReady, bakedKey, bakes, eye } from './render.js';
import { attend, here } from './sidewalk.js';
import { nightTick } from './night-things.js';

const deg = Math.PI / 180;
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const wrap = (h) => ((h % 24) + 24) % 24;
// Hours from a to b going forward round the clock.
const ahead = (a, b) => wrap(b - a);

// ---- The sun and the moon -------------------------------------------------
// Sunrise 7:25, sunset 5:56 (Celeste's almanac). The sun is the painter's
// sun of weather.js: it always stands east of the street, so the west row
// takes the beam through its glass, and it swings from the south-east in
// the morning to the bearing of 5:05 and down. At 5:05 it is exactly
// sunBearing.
const rise = 7 + 25 / 60,
  set = 17 + 56 / 60,
  first = 17 + 5 / 60,
  az0 = Math.atan2(0.317, 0.8929),
  el0 = Math.asin(0.3197),
  shape = 0.52,
  dayArc = (h) => Math.sin((Math.PI * (h - rise)) / (set - rise)),
  peak = el0 / dayArc(first) ** shape;
export { set as sunset };
function sunAt(h) {
  let el;
  if (h >= rise && h <= set) el = peak * Math.max(0, dayArc(h)) ** shape;
  else el = -18 * deg * Math.sin((Math.PI * ahead(set, h)) / (24 - (set - rise)));
  const az = az0 + 10.3 * deg * (first - h);
  return { el, az };
}
// The moon, three days past full on 29 October 2026, rises in the east in
// the evening, stands highest in the small hours and sets in the morning.
const moonRise = 19 + 40 / 60,
  moonSpan = 14.8;
function moonAt(h) {
  const f = ahead(moonRise, h) / moonSpan;
  const el = f <= 1 ? 52 * deg * Math.sin(Math.PI * f) : -10 * deg;
  const az = (118 - 120 * Math.min(1, f)) * deg;
  return { el, az };
}
const toward = ({ el, az }, v = new T.Vector3()) =>
  v.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));

// ---- The light of each hour ----------------------------------------------
// Key frames, eased between. [hour, values]. The first is the opening
// moment and must stay as it is. Through the middle of the day the sky
// at the glass is the rooms' whole light (the sun is along the street and
// on neither row's fronts): windowGain and dayFill are highest then. At
// 1.3 and 0.6 a flat at noon was as dark as one at night with its lamps
// out.
const keys = [
  [first, { sunGain: 1.75, skyGain: 0.72, shadeCool: 1, hazeNear: 0.003, hazeSun: 0.013, roomBase: 0.1, windowGain: 1.1, lampGain: 1.3, beamGain: 2.1, bounceGain: 1.3, dayFill: 0.5,
    sunHue: [1, 1, 1], skyHue: [1, 1, 1], fogHue: [1, 1, 1], night: 0, poolGain: 1, sunSpec: 1, exposure: 1, sky: [1, 0, 0, 0], shafts: 1, edges: 1 }],
  [17 + 50 / 60, { sunGain: 1.2, skyGain: 0.6, shadeCool: 1, hazeNear: 0.0034, hazeSun: 0.016, roomBase: 0.1, windowGain: 0.9, lampGain: 1.35, beamGain: 1.3, bounceGain: 0.85, dayFill: 0.4,
    sunHue: [1, 0.74, 0.5], skyHue: [0.97, 0.9, 0.95], fogHue: [1, 0.86, 0.8], night: 0.05, poolGain: 1.3, sunSpec: 0.8, exposure: 1.05, sky: [1, 0, 0, 0], shafts: 0.8, edges: 1 }],
  [set + 2 / 60, { sunGain: 0, skyGain: 0.45, shadeCool: 1, hazeNear: 0.0036, hazeSun: 0.008, roomBase: 0.1, windowGain: 0.62, lampGain: 1.4, beamGain: 0, bounceGain: 0.12, dayFill: 0.3,
    sunHue: [1, 0.6, 0.4], skyHue: [0.82, 0.84, 1.02], fogHue: [0.78, 0.66, 0.66], night: 0.18, poolGain: 1.8, sunSpec: 0.15, exposure: 1.12, sky: [0.55, 0.45, 0, 0], shafts: 0, edges: 0.95 }],
  [18 + 20 / 60, { sunGain: 0, skyGain: 0.2, shadeCool: 1, hazeNear: 0.004, hazeSun: 0.004, roomBase: 0.1, windowGain: 0.26, lampGain: 1.5, beamGain: 0, bounceGain: 0, dayFill: 0.11,
    sunHue: [0.6, 0.7, 1], skyHue: [0.62, 0.78, 1.25], fogHue: [0.36, 0.38, 0.52], night: 0.6, poolGain: 2, sunSpec: 0.1, exposure: 1.32, sky: [0, 1, 0, 0], shafts: 0, edges: 0.85 }],
  [18 + 55 / 60, { sunGain: 0, skyGain: 0.075, shadeCool: 1, hazeNear: 0.0045, hazeSun: 0.002, roomBase: 0.08, windowGain: 0.04, lampGain: 1.6, beamGain: 0, bounceGain: 0, dayFill: 0.015,
    sunHue: [0.55, 0.66, 1], skyHue: [0.82, 0.78, 0.92], fogHue: [0.17, 0.14, 0.14], night: 1, poolGain: 2.4, sunSpec: 0.12, exposure: 1.55, sky: [0, 0.2, 0.8, 0], shafts: 0, edges: 0.7 }],
  [5 + 50 / 60, { sunGain: 0, skyGain: 0.065, shadeCool: 1, hazeNear: 0.0045, hazeSun: 0.002, roomBase: 0.08, windowGain: 0.03, lampGain: 1.6, beamGain: 0, bounceGain: 0, dayFill: 0.012,
    sunHue: [0.55, 0.66, 1], skyHue: [0.82, 0.78, 0.92], fogHue: [0.15, 0.13, 0.13], night: 1, poolGain: 2.4, sunSpec: 0.12, exposure: 1.58, sky: [0, 0, 1, 0], shafts: 0, edges: 0.7 }],
  [6 + 45 / 60, { sunGain: 0, skyGain: 0.24, shadeCool: 1, hazeNear: 0.0045, hazeSun: 0.004, roomBase: 0.1, windowGain: 0.3, lampGain: 1.5, beamGain: 0, bounceGain: 0, dayFill: 0.13,
    sunHue: [0.7, 0.75, 1], skyHue: [0.66, 0.78, 1.2], fogHue: [0.42, 0.44, 0.58], night: 0.55, poolGain: 1.9, sunSpec: 0.1, exposure: 1.3, sky: [0, 1, 0, 0], shafts: 0, edges: 0.85 }],
  [rise + 5 / 60, { sunGain: 0.2, skyGain: 0.48, shadeCool: 1, hazeNear: 0.0042, hazeSun: 0.012, roomBase: 0.1, windowGain: 0.7, lampGain: 1.4, beamGain: 0.3, bounceGain: 0.2, dayFill: 0.32,
    sunHue: [1, 0.62, 0.42], skyHue: [0.86, 0.86, 1], fogHue: [0.86, 0.74, 0.74], night: 0.15, poolGain: 1.6, sunSpec: 0.3, exposure: 1.1, sky: [0.6, 0.4, 0, 0], shafts: 0.6, edges: 0.95 }],
  [8 + 30 / 60, { sunGain: 1.6, skyGain: 0.74, shadeCool: 0.9, hazeNear: 0.0032, hazeSun: 0.011, roomBase: 0.1, windowGain: 1.45, lampGain: 1.3, beamGain: 1.9, bounceGain: 1.2, dayFill: 0.62,
    sunHue: [1, 0.93, 0.86], skyHue: [0.98, 1, 1.04], fogHue: [0.98, 0.98, 1.02], night: 0, poolGain: 1, sunSpec: 0.9, exposure: 1, sky: [0.75, 0, 0, 0.25], shafts: 0.9, edges: 1 }],
  [10 + 30 / 60, { sunGain: 1.95, skyGain: 0.92, shadeCool: 0.55, hazeNear: 0.0026, hazeSun: 0.006, roomBase: 0.1, windowGain: 2, lampGain: 1.3, beamGain: 2.1, bounceGain: 1.3, dayFill: 0.9,
    sunHue: [1, 1.12, 1.4], skyHue: [1.02, 1.08, 1.12], fogHue: [0.98, 1.08, 1.22], night: 0, poolGain: 0.8, sunSpec: 1, exposure: 0.9, sky: [0, 0, 0, 1], shafts: 0.6, edges: 1 }],
  [15 + 0 / 60, { sunGain: 1.95, skyGain: 0.9, shadeCool: 0.6, hazeNear: 0.0027, hazeSun: 0.007, roomBase: 0.1, windowGain: 1.9, lampGain: 1.3, beamGain: 2.1, bounceGain: 1.3, dayFill: 0.85,
    sunHue: [1, 1.08, 1.3], skyHue: [1.02, 1.06, 1.1], fogHue: [0.98, 1.06, 1.18], night: 0, poolGain: 0.8, sunSpec: 1, exposure: 0.92, sky: [0, 0, 0, 1], shafts: 0.7, edges: 1 }],
  [16 + 20 / 60, { sunGain: 1.85, skyGain: 0.8, shadeCool: 0.85, hazeNear: 0.0029, hazeSun: 0.011, roomBase: 0.1, windowGain: 1.18, lampGain: 1.3, beamGain: 2.1, bounceGain: 1.3, dayFill: 0.53,
    sunHue: [1, 1.03, 1.1], skyHue: [1, 1.02, 1.04], fogHue: [1, 1.02, 1.06], night: 0, poolGain: 0.9, sunSpec: 1, exposure: 0.96, sky: [0.6, 0, 0, 0.4], shafts: 0.9, edges: 1 }],
];
const names = Object.keys(keys[0][1]);
const state = Object.fromEntries(names.map((k) => [k, Array.isArray(keys[0][1][k]) ? [...keys[0][1][k]] : keys[0][1][k]]));
function lightAt(h) {
  let i = keys.length - 1;
  for (let k = 0; k < keys.length; k++) if (ahead(keys[k][0], h) < ahead(keys[i][0], h)) i = k;
  const [a, A] = keys[i],
    [b, B] = keys[(i + 1) % keys.length];
  const span = ahead(a, b) || 24,
    t = ahead(a, h) / span,
    s = t * t * (3 - 2 * t);
  for (const k of names) {
    const x = A[k],
      y = B[k];
    if (Array.isArray(x)) for (let j = 0; j < x.length; j++) state[k][j] = x[j] + (y[j] - x[j]) * s;
    else state[k] = x + (y - x) * s;
  }
  return state;
}

// ---- The households upstairs ---------------------------------------------
// Row b + 8 * storey of the lamp table; b runs 44, 45, 46 ... 51 as
// 0 to 7, storey 1 is the second floor. Each household has an evening
// (lamps on, lamps off) and a morning, in hours, and a way of lighting
// its flat: 'all' its lamps, 'back' one lamp at the back (the kitchen),
// 'front' one lamp by the windows, 'one' the strongest lamp alone.
// Out: Ed Vega (51, second floor) is on the night shift, from half past
// five; June Lee (49, second floor) goes down to the Night Owl for the
// nine o'clock set and comes up after the late one; Celeste (48, fourth)
// is at the club from the late set; Dario and Nina (51, third) dance
// tonight. Asha (51, fourth) puts her lamps out to watch the sky.
const homes = [
  // 44
  { row: 8, evening: [[17.5, 23.7, 'all']], morning: [6.9, 8.1, 'back'] },
  { row: 16, evening: [[17.75, 25.1, 'all']], morning: [7.2, 8.4, 'back'] },
  { row: 24, evening: [[18.15, 24.5, 'all']], morning: [7.5, 8.6, 'front'] },
  // 45
  { row: 9, evening: [[18.3, 22.25, 'all']], morning: [6.6, 7.6, 'back'] },
  { row: 17, evening: [[17.3, 21.5, 'all'], [21.5, 23.2, 'back']], morning: [6.4, 8.0, 'all'] },
  { row: 25, evening: [[17.0, 22.85, 'front']], morning: [6.2, 7.9, 'back'] },
  // 46
  { row: 10, evening: [[18.65, 26.0, 'all']], morning: [9.2, 9.9, 'back'] },
  { row: 18, evening: [[19.15, 23.5, 'all']], morning: [7.0, 7.9, 'back'] },
  { row: 26, evening: [[18.0, 22.0, 'all']], morning: [6.3, 7.6, 'one'] },
  // 47
  { row: 11, evening: [[17.85, 24.25, 'all']], morning: [7.3, 8.2, 'back'] },
  { row: 19, evening: [[19.5, 25.0, 'all']], morning: [8.4, 9.1, 'back'] },
  { row: 27, evening: [[17.5, 21.75, 'one']], morning: [5.9, 7.7, 'one'] },
  // 48
  { row: 12, evening: [[18.1, 23.0, 'all']], morning: [7.1, 8.0, 'back'] },
  { row: 20, evening: [[18.5, 24.75, 'all']], morning: [7.8, 8.7, 'back'] },
  { row: 28, evening: [[17.7, 20.7, 'all'], [24.5, 25.5, 'one']], morning: [9.5, 10.2, 'one'] },
  // 49
  { row: 13, evening: [[17.6, 20.5, 'all'], [24.35, 25.65, 'back']], morning: [9.0, 9.8, 'back'] },
  { row: 21, evening: [[18.25, 24.0, 'all']], morning: [7.0, 8.1, 'back'] },
  { row: 29, evening: [[18.75, 26.5, 'all']], morning: [8.8, 9.6, 'front'] },
  // 50
  { row: 14, evening: [[17.6, 23.35, 'all']], morning: [6.0, 7.5, 'one'] },
  { row: 22, evening: [[18.4, 23.85, 'all']], morning: [7.4, 8.3, 'back'] },
  { row: 30, evening: [[19.0, 25.0, 'one']], morning: [9.4, 10.0, 'one'] },
  // 51
  { row: 15, evening: [[16.9, 17.5, 'all']], morning: [7.4, 8.3, 'back'] },
  { row: 23, evening: [[17.4, 18.5, 'all'], [23.65, 24.7, 'back']], morning: [9.1, 9.9, 'back'] },
  { row: 31, evening: [[17.65, 21.0, 'one'], [23.0, 23.5, 'back']], morning: [6.8, 7.5, 'one'] },
];
// ---- The shops' hours -----------------------------------------------------
// Row b of the lamp table, b as above. Open from `open` to `close` (hours,
// past midnight as hours over 24); shut, a shop keeps one night light at
// the back and its window goes dark, with the street in the glass. The
// doors and the switch plates stay as they are: only the light changes.
const shops = [
  { row: 0, open: 11, close: 21 }, // Side B Records
  { row: 1, open: 10, close: 19 }, // Tiny Town
  { row: 2, open: 7, close: 23 }, // Hudson Market
  { row: 3, open: 11, close: 25 }, // Luca's Pizza
  { row: 4, open: 6.5, close: 21 }, // Village Coffee
  { row: 5, open: 16.5, close: 27 }, // the Night Owl: staff from half past four, last set out at three
  { row: 6, open: 10, close: 20 }, // Lenox Books
  { row: 7, open: 9.5, close: 18.5 }, // Brass & Bell
].map((s) => ({ row: s.row, evening: [[s.open, s.close, 'all']], morning: [s.close, s.open + 24, 'back'], open: s.open, close: s.close }));
const isOpen = (shop, h) => ahead(shop.open, h) < shop.close - shop.open;
const depthOf = (lamp) => Math.max(-4 - lamp.at[0], lamp.at[0] - 15.35);
// Which lamps of a household burn at hour h: a list, or null for none.
function wanted(home, h) {
  const spans = [...home.evening, home.morning];
  for (const [on, off, how] of spans) {
    // An evening runs past midnight as hours over 24.
    const inside = ahead(on, h) < off - on;
    if (!inside) continue;
    const all = roomLamps(home.row);
    if (!all.length) return null;
    if (how === 'all') return all;
    const sorted = [...all].sort((a, b) => depthOf(a) - depthOf(b));
    return [how === 'back' ? sorted.at(-1) : how === 'front' ? sorted[0] : all[0]];
  }
  return null;
}
const keyOf = (home, h) => (wanted(home, h) ?? []).map((l) => all(home).indexOf(l)).join(',');
const all = (home) => roomLamps(home.row);
// A household is quiet when its own hours have its lamps out and it is
// not the working day: in bed, or out for the evening. The rest of what
// glows in the flat goes out with the lamps then (illumination.js).
function quiet(home, h) {
  if (home.open != null || wanted(home, h)) return false;
  const start = home.evening[0][0],
    end = home.morning[1];
  return !(ahead(end, h) < ahead(end, start));
}
function apply(home, h) {
  quietHome(home.row, quiet(home, h));
  const on = new Set(wanted(home, h) ?? []);
  const list = all(home);
  light(
    list.filter((l) => on.has(l)),
    true,
  );
  light(
    list.filter((l) => !on.has(l)),
    false,
  );
}

// ---- The street's people -------------------------------------------------
// Out on Hudson [start, end]. Visits are shorter than shop opening
// hours. The last smoke break follows the Market's close. Manny keeps
// his spot and the commuter catches the early and late trains.
const visits = [
  [[7.5, 11.75], [14.5, 20.75]], // writer
  [[7.25, 7.5], [10.75, 11], [13.5, 13.75], [17, 17.5], [20.5, 20.75], [23, 23.25]],
  [[16, 19.25]], // evening edition
  [[10.5, 12.75], [16.75, 18.75]], // shopper
  [[5.5, 9], [12.5, 14.5], [16.5, 19.5], [22, 23.5]], // commuter
  [[6.25, 7.25], [17, 18]], // runner
];
const watching = new T.Vector3();
function streetPeople(h) {
  for (const r of neighbors) {
    const times = visits[r.id];
    if (!times) continue;
    const out = times.some(([start, end]) => h >= start && h < end);
    if (r.target.visible === out) continue;
    // Let the visitor look away before someone close leaves or returns.
    // A fresh world or a deliberate change of hour sets the cast at once.
    if (!Number.isNaN(previous) && ahead(previous, h) < 0.1 && eye.position.distanceToSquared(r.target.position) < 64) {
      watching.copy(r.target.position);
      watching.y += 1;
      watching.project(eye);
      if (Math.abs(watching.x) < 1.15 && Math.abs(watching.y) < 1.45 && watching.z < 1) continue;
    }
    if (r.id < 3) attend(r.id, out, eye.position);
    r.target.visible = r.id < 3 ? here[r.id] : out;
  }
}

// ---- The tick -------------------------------------------------------------
export const day = { hour: startHour, clock: 0, bakes };
let previous = NaN,
  homesReady = false,
  lastBake = startsAsBefore ? 0 : -Infinity,
  wasSun = true,
  lastCube = NaN;
const sunDir = new T.Vector3(),
  moonDir = new T.Vector3();
// Light-class of the hour for the street's reflection cube: day, dusk,
// night. The cube is drawn again when the class changes.
const cubeClass = (h) => (h > 8.2 && h < 17.4 ? 0 : (h >= 18.75 || h < 6.4) ? 2 : 1);
export function setHour(h, t = day.clock) {
  setClockHour(h, t);
  previous = NaN;
  homesReady = false;
  lastBake = -Infinity;
}
export function hourTick(clock, busy) {
  day.clock = clock;
  const h = hourAt(clock);
  day.hour = h;
  const L = lightAt(h);
  const s = sunAt(h),
    m = moonAt(h);
  toward(s, sunDir);
  toward(m, moonDir);
  // The key: the sun while it is up, then the moon, a fiftieth as strong.
  const moonLight = 0.3 * smooth(1 * deg, 12 * deg, m.el) * smooth(0.3, 0.9, L.night);
  const sunUp = s.el > 0.3 * deg;
  for (const k of ['sunGain', 'skyGain', 'shadeCool', 'hazeNear', 'hazeSun', 'roomBase', 'windowGain', 'lampGain', 'beamGain', 'bounceGain', 'dayFill', 'night', 'poolGain', 'sunSpec'])
    U[k].value = L[k];
  for (let j = 0; j < 3; j++) {
    U.sunHue.value[j] = L.sunHue[j];
    U.skyHue.value[j] = L.skyHue[j];
    U.fogHue.value[j] = L.fogHue[j];
  }
  if (!sunUp) {
    U.sunGain.value = moonLight;
    U.sunSpec.value = 2.2 * moonLight;
  }
  // The street lamps: on one after another over a minute from 6:02, off
  // at 7:12 in the morning. Their light on the street follows them.
  const lamps = Math.max(smooth(18 + 2 / 60, 18 + 10 / 60, h) * (h > 12 ? 1 : 0), h < 12 ? 1 - smooth(7.1, 7.25, h) : 0);
  lampHour.value = lamps;
  U.streetGlow.value = lamps * (0.35 + 0.65 * L.night);
  // The far city's windows come on with the dusk and go out with the day.
  U.cityNight.value = h > 12 ? smooth(17.95, 18.7, h) : 1 - smooth(6.3, 7.6, h);
  {
    const H = h < 12 ? h + 24 : h;
    U.windowShare.value = (smooth(17.9, 18.8, H) * (1 - 0.72 * smooth(22.5, 26.5, H)) + 0.25 * smooth(29.8, 30.6, H)) * (1 - smooth(30.9, 31.6, H));
  }
  hourExposure.value = L.exposure;
  hourFilm.shafts.value = L.shafts;
  hourFilm.edges.value[0] = 0.34 * L.edges;
  hourFilm.edges.value[1] = 0.4 * L.edges;
  for (let j = 0; j < 4; j++) hourSky.mix.value[j] = L.sky[j];
  hourSky.sun.value.copy(sunDir);
  hourSky.moon.value.copy(moonDir);
  hourSky.night.value = L.night;

  const key = sunUp ? sunDir : moonDir;
  if (sunUp || m.el > 0) {
    const now = performance.now();
    const reset = lastBake === -Infinity || wasSun !== sunUp;
    if (!busy && (reset || (sunReady(now) && shadowDue(bakedKey, key, sunUp, now - lastBake)))) {
      // A seek, key swap or long interruption mustn't show two suns.
      bakeSun(key, reset || bakedKey.angleTo(key) > (sunUp ? .03 : .09));
      lastBake = now;
      wasSun = sunUp;
    } else followSun(key, now, busy);
  } else {
    // No key between sunset and moonrise. Settle any old transition.
    followSun(bakedKey, Infinity, true);
    lastBake = -Infinity;
  }
  const c = cubeClass(h);
  if (Number.isNaN(lastCube)) lastCube = startsAsBefore ? 0 : -1;
  if (c !== lastCube && !busy) {
    lastCube = c;
    bakeStreetscape();
  }

  // The households.
  if (!homesReady) {
    homesReady = true;
    // The opening moment keeps every flat lit as it was; from any other
    // hour each household starts as its evening or morning has it.
    if (!(startsAsBefore && Math.abs(h - first) < 0.01)) for (const home of homes) apply(home, h);
    if (!(startsAsBefore && Math.abs(h - first) < 0.01)) for (const shop of shops) apply(shop, h);
  } else if (!Number.isNaN(previous)) {
    for (const home of homes) if (keyOf(home, previous) !== keyOf(home, h)) apply(home, h);
    for (const shop of shops) if (keyOf(shop, previous) !== keyOf(shop, h)) apply(shop, h);
  }
  // The shops' signs and window light follow their hours; the street's
  // people thin out late and are gone in the small hours.
  for (const shop of shops) U.shopOpen.value[shop.row] = isOpen(shop, h) ? 1 : 0;
  nightTick(h);
  streetPeople(h);
  U.taxiLit.value = h >= 0.75 && h < 6 ? 0 : 1;

  // Night and dawn, for the achievements.
  if (!Number.isNaN(previous)) {
    const crossed = (at) => ahead(previous, at) <= ahead(previous, h) && ahead(previous, h) < 1;
    if (crossed(18 + 23 / 60)) worked.listen?.('night', {});
    if (crossed(rise)) {
      worked.listen?.('dawn', {});
      morning();
    }
  }
  previous = h;
}

// For the bell panels on the street (src/street-answers/bells.js): whether a
// household's lamps burn at hour h, and whether it is quiet (in bed or out).
export function household(row, h = day.hour) {
  const home = homes.find((m) => m.row === row);
  return home ? { lit: !!wanted(home, h), quiet: quiet(home, h) } : null;
}
