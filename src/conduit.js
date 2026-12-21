import { mailTime } from './time.js';
// Distances are metres. d increases into either shop. Both inspection
// chutes feed one street-wide network at the T below the night club.
export const stops = [8.16, 14.66, 0.52, -1.64, -10.13, -4.92, -17.61, -15.71];
export const slot = 7.235,
  end = 7.466,
  track = 7.547,
  invert = -0.155;
export const crossing = -3.46,
  westJunction = -4 - track,
  eastJunction = 15.35 + track;
export const feederY = -0.327,
  bridgeLength = 0.83;
export const hatchX = 3.324;
// The low iron skirting starts 17.5 mm off centre. Leave room for the
// traveller and the outer corners of the near plane, even at wide aspect.
const runRadius = 0.014;
export function station(x, z) {
  const west = x < 0;
  let id = west ? 0 : 1;
  for (let k = id + 2; k < 8; k += 2) if (Math.abs(stops[k] - z) < Math.abs(stops[id] - z)) id = k;
  return { id, d: west ? -4 - x : x - 15.35, offset: Math.abs(z - stops[id]) };
}
export function below(x, y) {
  return y < -0.000001 && y > -0.404 && ((x < -4 && x > -13) || (x > 15.35 && x < 24.35) || y < -0.137);
}
export const branchDistance = (x) => Math.min(x - westJunction, eastJunction - x);
export const branchLevel = (d) =>
  invert + (feederY - invert) * Math.min(1, Math.max(0, (d - 0.025) / bridgeLength));
// The flared upper mouth and lower threshold are wider than the run.
export function lip(d) {
  return 0.024 + Math.max(0, slot + 0.058 - d) * 0.18 + Math.max(0, d - end + 0.049) * 0.187;
}
export function underfoot(x, z, from, h) {
  if (from > 0 || x < -13 || x > 24.35 || (from === 0 && h > 0.012)) return;
  if (from < -0.137 && Math.abs(z - crossing) < runRadius && branchDistance(x) >= 0)
    return h > 0.012 ? NaN : branchLevel(branchDistance(x));
  if (x >= -4 && x <= 15.35) return from < -0.137 ? NaN : undefined;
  if (from < -0.167) return NaN;
  const { d, offset, id } = station(x, z);
  if (from === 0) {
    if (d < slot || d >= slot + 0.047 || offset >= lip(d) + 0.003) return;
    if (d > slot + 0.006 || offset >= lip(d)) return NaN;
  }
  if (h > 0.012) return NaN;
  if (d <= slot && from > -0.006) return 0;
  if (d < end && d >= slot && offset < lip(d)) return (invert * (d - slot)) / (end - slot);
  const room = offset < 0.114 && d >= end && d < track + 0.053;
  const tube = Math.abs(d - track) < runRadius && z <= stops[id % 2] + 0.114 && z >= stops[6 + (id % 2)] - 0.114;
  if (room || tube) return invert;
  return NaN;
}
// The air carries you along the pipe, not across it. Dampen stray sideways
// input, then centre gradually per metre travelled (independent of frame
// rate and the boost). Keep full steering for turns at a T or a station.
function drift(offset, along, across) {
  const stride = Math.abs(along);
  return 0.09 * across - offset * Math.min(1, stride / 0.046);
}
export function guideTube(x, z, dx, dz) {
  const run = branchDistance(x);
  if (run > 0.018 && Math.abs(z - crossing) <= 0.018)
    return [dx, drift(z - crossing, dx, dz)];
  if (Math.abs(z - crossing) > 0.021 && Math.abs(run) <= 0.018 && station(x, z).offset > 0.114)
    return [drift(x - (x < 0 ? westJunction : eastJunction), dz, dx), dz];
  return [dx, dz];
}
// Walking into either funnel: spend part of the forward stride following
// the brass rail. Deliberate lateral motion still lets you walk away.
export function steerPost(x, z, y, dx) {
  if (!dx || y > 0 || y < invert - 0.0001) return 0;
  const { d, id, offset } = station(x, z);
  const entering = (x < 0 ? -dx : dx) > 0;
  if (d < slot - 0.031 || d > end + 0.061 || offset > 0.049) return 0;
  if ((entering && d >= end) || (!entering && d <= slot)) return 0;
  if (y === 0 && d > slot + 0.008) return 0;
  const room = Math.max(0.003, 0.52 * lip(Math.max(slot, Math.min(end, d))));
  const nudge = Math.min(Math.abs(dx) * 0.87, Math.max(0, offset - room));
  return Math.sign(stops[id] - z) * nudge;
}
export function tunnelGuide(x, z) {
  if (branchDistance(x) > 0.014) {
    if (Math.abs(z - crossing) < 0.021)
      return [x < 5.65 ? westJunction : eastJunction, crossing, 'Post junction'];
  }
  const { d, offset, id } = station(x, z);
  const to = (depth) => [id % 2 ? 15.35 + depth : -4 - depth, stops[id], 'Up to the shop'];
  if (offset > 0.112) return to(track);
  if (d <= end) return to(slot - 0.02);
  if (offset > 0.014) return to(Math.max(d, end + 0.021));
  return to(slot - 0.02);
}

export function capsuleZ(side, t) {
  const u = mailTime(t) / 25;
  const a = stops[side] + 0.143,
    b = stops[side + 6] - 0.143;
  return side ? b + u * (a - b) : a + u * (b - a);
}
