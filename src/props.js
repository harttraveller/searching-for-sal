// Shared finishes, lettering and light sources for props. No street construction.
import { hand, typed } from './handwriting.js';
import { textures, lettering, point } from './render.js';

export const iron = 0x302e2a,
  brass = 0xe3b068,
  green = 0x17514a,
  cream = 0xffedc4,
  red = 0xb92f22;
export const lights = [],
  steam = [];
export function glow(x, y, z, w, h = w, streetLamp = false) {
  lights.push([point(x, y, z), w, h, streetLamp]);
}
export function label(id, text, bg, fg = cream, font = 'Georgia', ratio = 5) {
  if (textures[id]) return id;
  const pixels = ratio >= 10 ? 2048 : 512;
  lettering(id, pixels, Math.round(pixels / ratio), bg, fg === cream ? '#fff1c9' : fg, (c, w, h) => {
    const lines = text.split('|');
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const size = (h * 0.72) / lines.length;
    // 'hand:june', 'hand:luca:chalk' or 'typed': a person's hand or a
    // typewriter (src/handwriting.js) in place of a printing type.
    const [kind, who, tool = ''] = font.split(':'),
      face = (px) => (kind === 'hand' ? hand(who, px, tool) : kind === 'typed' ? typed(px) : 'bold ' + px + 'px ' + font);
    c.font = face(size);
    // A long line is set smaller in place of being squeezed thin.
    const widest = Math.max(...lines.map((s) => c.measureText(s).width));
    if (widest > w * 0.92) c.font = face(size * Math.max(0.55, (w * 0.92) / widest));
    lines.forEach((s, i) => c.fillText(s, w / 2, ((i + 0.525) * h) / lines.length, w * 0.92));
  });
  return id;
}
