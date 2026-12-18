// The plan of the city round the block, past what city/near.js builds: the
// streets as lines with widths, and the blocks between them. The same
// rules are written once more in GLSL (farStreetGLSL) so that the ground
// shader paints the asphalt, and lights the street grid after dark, where
// the blocks built here leave it showing.
//
// x runs east, z south, Hudson Street along z at x = C. North-south streets
// stand at C ± (60.4 + 86 k): k = 0 is the street behind the rows of
// city/near.js, k = 3 on the west is West Street (wide, then the park and
// the river), every third on the east an avenue. East-west streets: Perry
// at z = -27.6 and Charles at 21.7, then every 76.8 m north and 77.7 m
// south (the gaps between the houses of skyline.js fall on them), every
// seventh a wide crosstown street.

export const C = 5.65;
export const bulkhead = C - 356;
// The Jersey shore, about 1.3 km across the river.
export const jersey = (z) => -1690 + 70 * Math.sin(z * 0.0017) + 40 * Math.sin(z * 0.0051 + 1.3);

export function nsHalf(k, west) {
  if (k === 0) return 3.4;
  if (west && k === 3) return 18;
  return k % 3 === 0 ? 14 : 7;
}
export function ewHalf(k) {
  if (k === 0) return 7;
  return k % 7 === 0 ? 12 : 6.5;
}
// Street centre lines out to `reach` metres.
export function streets(reach = 2100) {
  const ns = [],
    ew = [];
  for (let k = 0; 60.4 + 86 * k < reach; k++) {
    ns.push([C + 60.4 + 86 * k, nsHalf(k, false)]);
    if (k <= 3) ns.push([C - 60.4 - 86 * k, nsHalf(k, true)]);
  }
  ns.push([C, 10.5]);
  for (let k = 0; 27.6 + 76.8 * k < reach; k++) ew.push([-27.6 - 76.8 * k, ewHalf(k)]);
  for (let k = 0; 21.7 + 77.7 * k < reach; k++) ew.push([21.7 + 77.7 * k, ewHalf(k)]);
  ns.sort((a, b) => a[0] - b[0]);
  ew.sort((a, b) => a[0] - b[0]);
  return { ns, ew };
}

// What other files build: the block, the rows behind it (city/near.js),
// and the houses along Hudson past the crossings (skyline.js).
const taken = [
  [C - 63.8, C + 63.8, -48, 42],
  [C - 28.5, C + 28.5, -181, 176],
];
// Shrink a rectangle off whatever it shares with those, keeping the
// larger remainder; null when nothing useful is left.
function clear([x0, x1, z0, z1]) {
  for (const [a, b, c, d] of taken) {
    if (x1 <= a || x0 >= b || z1 <= c || z0 >= d) continue;
    const options = [
      [x0, Math.min(x1, a), z0, z1],
      [Math.max(x0, b), x1, z0, z1],
      [x0, x1, z0, Math.min(z1, c)],
      [x0, x1, Math.max(z0, d), z1],
    ].filter(([p, q, r, s]) => q - p > 9 && s - r > 9);
    if (!options.length) return null;
    options.sort((u, v) => (v[1] - v[0]) * (v[3] - v[2]) - (u[1] - u[0]) * (u[3] - u[2]));
    [x0, x1, z0, z1] = options[0];
  }
  return [x0, x1, z0, z1];
}
// Every block of land between the streets, out to `reach` from the block,
// as [x0, x1, z0, z1, distance].
export function blocks(reach = 2000) {
  const { ns, ew } = streets(reach + 200),
    out = [];
  for (let i = 0; i + 1 < ns.length; i++)
    for (let j = 0; j + 1 < ew.length; j++) {
      let x0 = ns[i][0] + ns[i][1],
        x1 = ns[i + 1][0] - ns[i + 1][1];
      const z0 = ew[j][0] + ew[j][1],
        z1 = ew[j + 1][0] - ew[j + 1][1];
      // West Street is the last street: past it the park and the river.
      if (x1 <= C - 300 + 1) {
        if (x0 < C - 300 - 1) continue;
      }
      if (x0 < C - 300) x0 = C - 300;
      if (x1 - x0 < 9 || z1 - z0 < 9) continue;
      const r = clear([x0, x1, z0, z1]);
      if (!r) continue;
      const d = Math.hypot((r[0] + r[1]) / 2 - C, (r[2] + r[3]) / 2 + 3);
      if (d > reach) continue;
      out.push([...r, d]);
    }
  return out;
}

// The same street rule for the ground shader: the signed distance from a
// point to the nearest street edge (negative inside a street), and which
// way the nearest street runs.
export const farStreetGLSL = `
float farStreet(vec2 p){
 float ax=abs(p.x-${C.toFixed(2)});
 float ux=ax-60.4,kx=max(0.,floor(ux/86.+.5));
 float hx=kx<.5?3.4:(p.x<0.&&kx>2.5&&kx<3.5?18.:(mod(kx,3.)<.5?14.:7.));
 float dx=abs(ux-86.*kx)-hx;
 dx=min(dx,ax-10.5);
 float uz=p.y<-3.?(-p.y-27.6)/76.8:(p.y-21.7)/77.7;
 float kz=max(0.,floor(uz+.5));
 float hz=kz<.5?7.:(mod(kz,7.)<.5?12.:6.5);
 float dz=abs(uz-kz)*(p.y<-3.?76.8:77.7)-hz;
 return min(dx,dz);
}
`;
