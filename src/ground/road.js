// The asphalt between the kerbs, as the city's crews and its traffic have
// left it: the two tracks polished by tyres in the travel lane, a trench
// patched across the road where the water service to 45 was renewed, black
// crack sealer poured in lines along the old cracks, a concrete collar
// round each iron cover, and a drip of oil under the engine of every car
// that has stood here long enough. Painted in the street's 'ground' mode,
// after the lane paint, before damp and wet darken the colour.
import { parking, vents } from '../curb.js';

const v = (x, z) => 'vec2(' + x.toFixed(3) + ',' + z.toFixed(3) + ')';
// The engine end of each parked car: cars on the west side face north
// (engine toward -z), on the east side south. Two stains to a car, an old
// wide one and this week's drip.
const drips = Object.values(parking)
  .map(([x, z]) => {
    const s = x < 6 ? -1 : 1;
    return [
      [x + 0.05, z + s * 1.38, 0.34, 0.24],
      [x - 0.12, z + s * 1.02, 0.15, 0.11],
    ];
  })
  .flat();
const dripField = drips
  .map(([x, z, a, b]) => `length((basin-${v(x, z)})/vec2(${a.toFixed(3)},${b.toFixed(3)}))`)
  .reduce((p, q) => 'min(' + p + ',' + q + ')');
const collarField = vents.map(([x, z]) => `length(basin-${v(x, z)})`).reduce((p, q) => 'min(' + p + ',' + q + ')');

export const roadWear = `
 if(a.y>.8 && abs(tiling-.21)<.002 && P.x>1.69 && P.x<9.59 && abs(P.y+.12)<.003){
  float x=basin.x,z=basin.y;
  // Tyre tracks in the travel lane, darker and closer-textured.
  float tq=(abs(x-6.46)-.79)/.2;
  float track=exp(-tq*tq)*(1.-.35*film.b);
  col*=1.-.13*track;
  rain+=.05*track-.04*(1.-track)*step(5.3,x)*step(x,7.6);
  // The trench across the road in front of 45, newer and blacker.
  float trench=max(abs(z-11.05+.03*sin(x*2.3))-.46,abs(x-6.)-3.62);
  float seam=1.-smoothstep(.0,.02+.01*g.r,abs(trench));
  if(trench<0.)col*=.78+.08*pore.r;
  // Sealer poured along the old cracks, in lines that wander.
  float nn=texture2D(grain,basin*vec2(.061,.047)).g;
  float wide=texture2D(grain,basin*.019+.37).b;
  float slope=length(vec2(dFdx(nn),dFdy(nn)))/max(length(fwidth(basin)),1e-5);
  float crack=abs(nn-.5)/max(slope,.5);
  float sealer=(1.-smoothstep(.007,.016,crack))*smoothstep(.55,.66,wide)*step(0.,trench);
  sealer=max(sealer,seam);
  col*=1.-.62*sealer;
  rain+=.12*sealer;
  // A collar of concrete round each cover.
  float ring=${collarField};
  float collar=smoothstep(.43,.45,ring)*(1.-smoothstep(.71+.03*g.r,.74+.03*g.r,ring));
  col=mix(col,col*vec3(1.55,1.5,1.42)*(.86+.25*pore.r),collar);
  float joint=1.-smoothstep(.0,.012,abs(ring-.725-.03*g.r));
  col*=1.-.45*joint;
  rain-=.15*collar;
  // Oil under the engines.
  float oil=1.-smoothstep(.55,1.,${dripField}+.25*(film.r-.5));
  col*=1.-.42*oil;
  rain+=.07*oil;
 }`;
