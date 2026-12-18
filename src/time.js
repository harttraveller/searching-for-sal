import { afternoon } from './moment.js';
// The whole city shares this transport, including the clock repair shop,
// news cut-ins, the elevated crossings, and the service beneath the road.
export const timeOfDay = afternoon.start * 60;

// The hour of the day runs faster than the street's own seconds. The first
// hour of the search, 5:05 to 6:25 (the sun going and the blue hour), runs
// eight times fast, so that a visitor sees it in ten minutes of play; the
// rest of the day and the night run 45 times fast, so the whole round
// takes about forty minutes. The street clock t (seconds, slower for a
// smaller visitor) is the only input, so every clock face agrees with the
// sky. ?hour=21.5 on the page starts the day at that hour.
const slowFrom = 17 + 5 / 60,
  slowTo = 18 + 25 / 60,
  slow = 8,
  fast = 45;
const asked = typeof location === 'undefined' ? NaN : parseFloat(new URLSearchParams(location.search).get('hour'));
export const startHour = Number.isFinite(asked) ? ((asked % 24) + 24) % 24 : afternoon.start / 60;
export const startsAsBefore = !Number.isFinite(asked);
let from = startHour,
  base = 0;
const wrap = (h) => ((h % 24) + 24) % 24;
// The hour reached after s street seconds from hour h (not wrapped).
export function advance(h, s) {
  for (let k = 0; k < 64 && s > 0; k++) {
    const w = wrap(h),
      inSlow = w >= slowFrom && w < slowTo,
      rate = inSlow ? slow : fast,
      next = inSlow ? slowTo : slowFrom,
      dh = wrap(next - w) || 24,
      need = (dh * 3600) / rate;
    if (s < need) return h + (s * rate) / 3600;
    h += dh;
    s -= need;
  }
  return h;
}
let lastT = NaN,
  lastH = startHour;
// The hour of the day at street time t, 0 to 24.
export function hourAt(t) {
  if (t !== lastT) {
    lastT = t;
    lastH = wrap(advance(from, t - base));
  }
  return lastH;
}
// Seconds since midnight shown by the block's clocks at street time t.
export const clockAt = (t) => hourAt(t) * 3600;
// Set the hour now (review: claude.peek('setHour(21)')).
export function setHour(h, t) {
  from = wrap(h);
  base = t;
  lastT = NaN;
}
export function cityRate(h) {
  // Smooth through each of the player scales instead of abruptly pitching
  // an ongoing musical phrase or cutting the decay of a bell.
  const anchors = [
    [0.008, 0.28],
    [0.07, 0.45],
    [0.34, 0.72],
    [1.75, 1],
  ];
  for (let i = 1; i < anchors.length; i++) {
    const [at, to] = anchors[i];
    if (h > at) continue;
    const [from, v] = anchors[i - 1];
    return v + (to - v) * Math.max(0, (h - from) / (at - from));
  }
  return 1;
}
// A second hand keeps ticking once a real second, as the escapement does;
// the minute and hour hands show the hour of the sky.
export function hands(m, t, period) {
  const s = period === 60 ? timeOfDay + Math.floor(t) : clockAt(t);
  return m.makeRotationZ((-Math.PI * 2 * s) / period);
}
export const trainTime = (t) => (t % 60) - 45;
export const mailTime = (t) => (t + 12) % 25;
