// Two views of the 64 x 36 m block, stacked in one depth texture. With
// square world texels, and room on the right for live pedestrian shadows.
// This keeps mirrors, shafts and the main view within the same sampler limit.
export const sunWidth = 2560, sunHeight = 1440;
export const tileSampling = `
 uniform float sunBlend;
 const vec2 sunSize=vec2(${sunWidth}.,${sunHeight}.);
 float shareOfSun(int tile){return tile==0?1.-sunBlend:sunBlend;}
 vec2 sunUV(vec2 uv,int tile){
   vec2 px=clamp(uv*sunSize,vec2(.5),sunSize-.5);
   px.y+=float(tile)*sunSize.y;
   return px/vec2(textureSize(shadowMapTex,0));
 }
`;
// Compare at each map's own depth before interpolating visibility. When
// settled, all consumers skip the unused tile (which may be uninitialised).
export const sunSampling = `
 ${tileSampling}
 uniform mat4 sunMatrix[2];
 vec3 sunPoint(vec3 p,int tile){return (sunMatrix[tile]*vec4(p,1.)).xyz*.5+.5;}
 float sunVisibility(vec3 p,float bias){
   float light=0.;
   for(int i=0;i<2;i++){
     float w=shareOfSun(i);
     if(w==0.)continue;
     vec3 q=sunPoint(p,i);
     light+=w*(max(abs(q.x-.5),abs(q.y-.5))>.5?1.:step(q.z-bias,texture2D(shadowMapTex,sunUV(q.xy,i)).r));
   }
   return light;
 }
`;

// A two-metre post near sunset moves its shadow tip much faster than at
// noon. Ignore the part beyond the block. Use angle as a second limit for
// taller buildings and vertical receivers. The weak moon can wait longer.
export function shadowDue(from, to, daylight, elapsedMs) {
  if (elapsedMs < (daylight ? 1100 : 8000)) return false;
  const radians = from.angleTo(to);
  if (!daylight) return radians > .05;
  const a = 2 / Math.max(.08, from.y), b = 2 / Math.max(.08, to.y);
  return radians > .006 || Math.hypot(from.x * a - to.x * b, from.z * a - to.z * b) > .078;
}
