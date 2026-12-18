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
export const hourLight = `
uniform float sunGain,skyGain,shadeCool,hazeNear,hazeSun,roomBase,windowGain,lampGain,beamGain,bounceGain,dayFill;
uniform vec3 sunHue,skyHue,fogHue;
uniform float night,streetGlow,poolGain,cityNight,sunSpec,windowShare,taxiLit;
const float toe=.1,hazeSpread=2.5,knee=.6;
`;
export const skyPaint = `
varying vec3 D;
uniform sampler2D noiseTex;
uniform vec3 sun;
uniform float time;
uniform vec3 moon;
uniform vec4 skyMix;
float noise(vec2 uv){return texture2D(noiseTex,uv).r;}
vec3 golden(vec3 d){
 float h=max(d.y,.0),a=length(sun-d);
 float west=clamp(.45+.62*dot(d,sun),0.,1.);
 vec3 peach=mix(vec3(.91,.722,.696),vec3(1.,.639,.334),west);
 vec3 pale=mix(vec3(.493,.657,.816),vec3(.918,.794,.586),west);
 vec3 blue=mix(vec3(.132,.322,.552),vec3(.311,.49,.719),west);
 vec3 sky=mix(peach,pale,smoothstep(.0,.214,h));
 sky=mix(sky,blue,smoothstep(.091,.726,h));
 vec2 wind=vec2(.000084,-.000051)*time;
 // The last broken bank of the shower recedes over the east side. A
 // second, higher layer catches the light above the dry western horizon.
 vec2 p=1.974*d.xz/(.419+h);
 p=mat2(.838,.545,-.545,.838)*p;
 p.y*=1.132;
 vec2 drift=p*.096-wind;
 float rough=noise(drift*.64);
 float lay=noise(drift*.321+.243)*.6+.4*rough;
 vec2 uv=drift+.068*vec2(rough,lay)-wind*.364;
 float cloud=.39*noise(uv)+.26*noise(uv*2.62)+.13*noise(uv*6.4)+.22*lay;
 float c=smoothstep(.471,.612,cloud+.092*(.54-west))*
         smoothstep(.027,.197,h)*(1.-.313*west);
 float edge=smoothstep(.448,.6,cloud)-smoothstep(.54,.693,cloud);
 vec3 veil=mix(vec3(.538,.536,.653),vec3(1.,.722,.618),edge);
 sky=mix(sky,veil,c*.842);
 vec2 high=drift*vec2(.863,1.413)+wind*.5;
 float fine=noise(high)*.64+noise(high*2.285)*.36;
 sky=mix(sky,vec3(1.,.895,.823),.39*smoothstep(.56,.738,fine)*smoothstep(.043,.245,h));
 sky+=vec3(1.,.721,.363)*(.011/(.034+a*a*6.)+.089*exp(-a*4.));
 // The air itself is lit around a low sun: a broad bloom, and a band of
 // glare lying along the horizon beneath it.
 sky+=vec3(1.,.8,.5)*.3*exp(-a*2.3);
 sky+=vec3(1.,.74,.42)*.26*west*west*exp(-h*7.);
 sky+=vec3(1.,.927,.679)*(.013/(.021+a*a*43.));
 sky+=vec3(1.,.948,.71)*(1.-smoothstep(.012,.015,a));
 // Below the optical horizon an unbroken stratum of roof and trees.
 vec2 q=d.xz/(max(.003,-d.y)+.017);
 float city=noise(q*.315)*.066+.044*noise(q*.036);
 vec3 land=mix(vec3(.291,.276,.32),vec3(.611,.512,.433),west)+city;
 return mix(land,sky,smoothstep(-.012,.027,d.y));
}
// The other skies of the day, plainer: the blue hour, the night over
// Manhattan (orange-grey at the horizon from the city's own light, a dozen
// stars, the moon three days past full) and the clear day.
const vec3 stars[12]=vec3[12](vec3(.31,.82,-.48),vec3(-.42,.71,-.56),vec3(.12,.93,.35),vec3(-.63,.55,.55),
 vec3(.71,.6,.36),vec3(-.2,.62,-.76),vec3(.52,.78,-.35),vec3(-.78,.42,-.46),vec3(.05,.74,-.67),vec3(.37,.55,.75),
 vec3(-.33,.9,.28),vec3(.83,.41,-.38));
vec3 plain(vec3 d){
 float h=max(d.y,0.);
 float west=clamp(.45+.62*dot(d,sun),0.,1.);
 float a=length(sun-d);
 // Blue hour: deep blue overhead, a warm band where the sun went down.
 vec3 blue=mix(vec3(.46,.4,.46),vec3(.075,.13,.29),smoothstep(0.,.5,h));
 blue+=vec3(.6,.3,.14)*west*west*exp(-h*6.)*.9;
 // Night: the city's glow at the horizon, black-blue above.
 vec3 night=mix(vec3(.2,.135,.095),vec3(.012,.016,.032),smoothstep(0.,.42,h));
 night+=vec3(.05,.03,.02)*exp(-h*14.);
 float twinkle=.75+.25*noise(vec2(time*.013,d.x*3.));
 for(int i=0;i<12;i++){
  float c=dot(d,normalize(stars[i]));
  night+=vec3(.9,.92,1.)*smoothstep(.9999986,.9999996,c)*(.5+.5*fract(float(i)*.618))*twinkle;
 }
 float m=dot(d,moon);
 float disc=smoothstep(.999987,.999991,m);
 // A gibbous moon: the disc with its waning limb in shadow.
 vec3 side=normalize(cross(moon,vec3(0.,1.,0.))+vec3(0.,.001,0.));
 float lit=smoothstep(-.0012,.0016,dot(d-moon,side)+.0011);
 night+=vec3(1.,.96,.86)*1.35*disc*(.08+.92*lit);
 night+=vec3(.16,.16,.19)*exp(-acos(clamp(m,-1.,1.))*14.)*smoothstep(-.05,.1,moon.y);
 // Day: a plain clear sky, paler at the horizon, with the sun.
 vec3 noon=mix(vec3(.74,.8,.87),vec3(.3,.5,.8),smoothstep(0.,.62,h));
 noon+=vec3(1.,.93,.8)*(.012/(.03+a*a*8.)+.2*exp(-a*3.))+vec3(1.,.98,.9)*(1.-smoothstep(.012,.015,a));
 vec3 sky=(blue*skyMix.y+night*skyMix.z+noon*skyMix.w)/max(.0001,skyMix.y+skyMix.z+skyMix.w);
 vec3 land=mix(vec3(.13,.12,.15),vec3(.035,.03,.035),skyMix.z/max(.0001,skyMix.y+skyMix.z+skyMix.w));
 land=mix(land,vec3(.4,.4,.43),skyMix.w/max(.0001,skyMix.y+skyMix.z+skyMix.w));
 return mix(land,sky,smoothstep(-.012,.027,d.y));
}
void main(){
 vec3 d=normalize(D);
 vec3 c=vec3(0.);
 if(skyMix.x>0.)c+=golden(d)*skyMix.x;
 if(skyMix.x<1.)c+=plain(d)*(1.-skyMix.x);
 gl_FragColor=vec4(c,1.);
}
`;
