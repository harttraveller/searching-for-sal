// The search is one continuous shot, close to sunset after a short shower.
// Minutes on the clock are local to Hudson Street, independent of host time.
export const afternoon = {
  date: '2026-10-29',
  start: 17 * 60 + 5,
  rainStart: 14 * 60 + 40,
  rainEnd: 15 * 60 + 10,
  sunset: 17 * 60 + 52,
};
const arrived = { sal: 16 * 60 + 12 };
export const sheltered = (id) => (arrived[id] ?? 0) < afternoon.rainStart;
export const lampsOn = (found) => found || afternoon.start >= afternoon.sunset - 12;
export const departures = [[8.607, -5.619]];

// The first successful search is the cue for the photocells to switch.
// Successive walks keep the lights on, including the one across the road.
export const lampPower = { value: lampsOn(false) ? 1 : 0 };
// The photocells by the hour (hours.js): 0 by day, 1 by night. A find
// before dusk switches them early, until the next morning.
export const lampHour = { value: 0 };
let dusk = false;
export function firstEvening() {
  dusk = true;
}
export function morning() {
  dusk = false;
}
export function photocells(dt, reduced) {
  const target = dusk ? 1 : lampHour.value;
  if (lampPower.value < target) lampPower.value = reduced ? target : Math.min(target, lampPower.value + dt * 0.33);
  else if (lampPower.value > target) lampPower.value = reduced ? target : Math.max(target, lampPower.value - dt * 0.33);
}
export const switchLight = `
uniform float lampPower;
float lanternPower(float z){
  float trigger=clamp((4.-z)*.028,0.,.714);
  return smoothstep(trigger,trigger+.227,lampPower);
}
`;
