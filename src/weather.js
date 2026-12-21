import * as T from 'three';
// The street's sun. It rakes up the block from beyond Perry Street, low
// and a little to the east, so the market side is lit, the far side is in
// shade and the opening view looks into the light. No October sun over
// Manhattan stands there. It is placed the way a painter places one, for
// the picture. The sky, the street's shadow map, the glass and the figure
// rig all use this direction.
export const sunBearing = [0.317, 0.3197, -0.8929];
// The street's sun is nearly parallel to the glass, and a faithful beam
// would enter each window as a sliver behind its own jamb and curtain. The
// rooms take theirs from a sun swung towards the glass at the same height,
// the way a film crew sets a lamp outside a window.
export const roomSun = [0.806, 0.309, -0.504];
// The light of this hour in one place. The key is the sun and the fill is
// the sky. A fill near the strength of the key reads as an overcast day, so
// the fill is kept low and blue. A day and night cycle would vary these.
// Indoors: roomBase is the light no switch can put out (kept very low, so
// a room with its lamps off falls dark away from its windows); windowGain
// the sky through the glass; beamGain the sun through it; bounceGain the
// sunlit floor's return; dayFill the daylight returned round the whole
// flat; lampGain the lamps. A night would set dayFill, windowGain,
// beamGain and bounceGain near zero and let the lamps carry the rooms.
// They are uniforms now, set every frame from the hour by hours.js; the
// values here are those of 5:05 pm, the first moment of the search, which
// must look exactly as it did. sunHue, skyHue and fogHue tint the key, the
// fill and the haze (white at 5:05); night runs 0 by day to 1 after dusk;
// streetGlow is the street lamps' light on what is round them; poolGain
// the painted pools of lamplight; cityNight the far city's lit windows;
// sunSpec the glint of the key on wet and polished things.
const u = (value) => ({ value });
export const hourUniforms = {
  sunGain: u(1.75),
  skyGain: u(0.72),
  shadeCool: u(1),
  hazeNear: u(0.003),
  hazeSun: u(0.013),
  roomBase: u(0.1),
  windowGain: u(1.1),
  lampGain: u(1.3),
  beamGain: u(2.1),
  bounceGain: u(1.3),
  dayFill: u(0.5),
  sunHue: u([1, 1, 1]),
  skyHue: u([1, 1, 1]),
  fogHue: u([1, 1, 1]),
  night: u(0),
  streetGlow: u(0),
  poolGain: u(1),
  cityNight: u(0),
  sunSpec: u(1),
  // Each shop's hours (hours.js, night.js): 1 open, 0 shut.
  shopOpen: u([1, 1, 1, 1, 1, 1, 1, 1]),
  // The share of the city's windows lit: rising through the dusk, falling
  // late as people go to bed, a few again before the day.
  windowShare: u(0),
  // The cab's roof light: off in the small hours.
  taxiLit: u(1),
  // Each yard's string of bulbs: 0 while it is unplugged (yards/, night.js).
  yardLit: u([1, 1, 1, 1, 1, 1, 1, 1]),
};
// The sky dome's own uniforms: the weights of the four skies it paints
// (the golden one of 5:05, the blue hour, the night, the plain day), the
// sun's true direction (the key's baked one lags it), the moon's.
export const hourSky = {
  mix: u([1, 0, 0, 0]),
  sun: u(new T.Vector3(0.317, 0.3197, -0.8929).normalize()),
  moon: u(new T.Vector3(0.7, 0.2, 0.3).normalize()),
  night: u(0),
};
// The eye's adaptation to the hour, and the camera's developing.
export const hourExposure = u(1);
export const hourFilm = { shafts: u(1), edges: u([0.34, 0.4]) };
