// gpu/actors.js shades each articulated figure. The two packed bytes select
// the finish and carry a portrait weight, an iris id or a lock of hair.
import { material, textures } from './render.js';

export const smile = { value: 0 };
export const glance = { value: 0 };
export function cloth(isSal) {
  const m = material('white');
  m.vertexColors = true;
  m.uniforms.portrait = { value: isSal ? textures.salFace : textures.faces };
  m.uniforms.personal = { value: textures.personal };
  m.uniforms.smile = isSal ? smile : { value: 0 };
  m.uniforms.glance = isSal ? glance : { value: 0 };
  if (isSal) m.defines.CABBIE = 1;
  return m;
}
