// Late October, and the Canada geese are going south down the Hudson.
// Every so often a skein comes over the block, high enough that the
// street only knows it by looking up: a loose V, one arm longer than the
// other, the birds beating out of step with each other and the shape
// breathing as they shuffle along it. They are low enough to be birds and
// not specks, and they keep their own time, the street clock's.
//
// Built like the airliner: placed from an always-drawn empty mesh once per
// tick of the clock, so nothing in the rest of the world has to know.
import * as T from 'three';
import { scene, solarTime, sun } from './render.js';
import { variation } from './street-trees.js';

const { sin, cos, sqrt, min, max, floor, PI } = Math;
const tau = 2 * PI;
const centre = new T.Vector3(5.6, 0, 0);
const slot = 420,
  reach = 380,
  most = 21;

function skein(k) {
  const r = variation(55313 + k * 6151);
  r();
  if (k < 0 || (k > 0 && r() < 0.45)) return null;
  // South is +z on this block. They hold roughly to it, give or take.
  const heading = PI / 2 + (r() - 0.5) * 1.1,
    across = (r() - 0.5) * 140,
    height = 110 + r() * 80,
    speed = 15 + r() * 5;
  const dir = new T.Vector3(cos(heading), 0, sin(heading));
  const side = new T.Vector3(-dir.z, 0, dir.x);
  const half = sqrt(max(0, reach * reach - height * height - across * across));
  const start = centre.clone().addScaledVector(side, across).addScaledVector(dir, -half);
  start.y = height;
  // The arms of the V, one longer, and how far apart the birds keep.
  const n = 9 + floor(r() * 13);
  const lead = 0.3 + r() * 0.4;
  const left = max(2, floor((n - 1) * lead)),
    right = n - 1 - left;
  const birds = [];
  const spread = 0.5 + r() * 0.25,
    gap = 2.4 + r() * 1;
  birds.push({ back: 0, out: 0 });
  for (let s of [-1, 1])
    for (let i = 1; i <= (s < 0 ? left : right); i++)
      birds.push({ back: i * gap * cos(spread), out: s * i * gap * sin(spread) });
  for (const b of birds) {
    b.phase = r() * tau;
    b.beat = 2.6 + r() * 0.7;
    b.wander = r() * tau;
    b.lift = (r() - 0.5) * 1.2;
  }
  // A straggler, sometimes, catching up off the end of an arm.
  if (r() < 0.4 && birds.length < most) {
    const end = birds.at(-1);
    birds.push({ back: end.back + gap * 2.2, out: end.out * 1.15, phase: r() * tau, beat: 3.3, wander: r() * tau, lift: 0.8, late: true });
  }
  const at = k === 0 ? 95 : k * slot + r() * (slot - 60);
  return { at, start, dir, side, speed, length: 2 * half, birds };
}

// One goose, nose along +x, up +y, right wing along +z. The 'wing' value
// is how far out along the wing a vertex lies, so the shader can flap it.
function goose() {
  const pos = [],
    wing = [],
    tone = [];
  const tri = (a, b, c, w, k) => {
    for (const [p, ww] of [
      [a, w[0]],
      [b, w[1]],
      [c, w[2]],
    ]) {
      pos.push(...p);
      wing.push(ww);
      tone.push(k);
    }
  };
  // A continuous contour from rump to bill. The light lower cheeks
  // turn into a chin strap, visible from the street directly below.
  const pi4 = PI / 4;
  let last;
  for (const [x, y, ry, rz, top, bottom] of [
    [-0.42, 0.022, 0, 0, 0, 0],
    [-0.26, 0.022, 0.059, 0.078, 0.18, 0.73],
    [-0.09, 0.011, 0.092, 0.121, 0.2, 0.62],
    [0.12, 0.003, 0.101, 0.117, 0.21, 0.62],
    [0.23, 0.005, 0.079, 0.089, 0.2, 0.66],
    [0.32, 0.018, 0.043, 0.048, 0.2, 0.7],
    [0.47, 0.024, 0.03, 0.031, 1, 1],
    [0.65, 0.043, 0.026, 0.025, 1, 1],
    [0.711, 0.06, 0.05, 0.046, 1, 1],
    [0.756, 0.064, 0.053, 0.048, 1, 0.88],
    [0.798, 0.058, 0.033, 0.036, 1, 1],
    [0.859, 0.05, 0.015, 0.024, 1, 1],
    [0.893, 0.047, 0, 0, 1, 1],
  ]) {
    const row = Array.from({ length: 8 }, (_, i) => [x, y + ry * sin(i * pi4), rz * cos(i * pi4)]);
    if (last) for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8, shade = i < 4 ? top : bottom;
      if (last[0][2]) tri(last[i], last[j], row[i], [0, 0, 0], shade);
      if (rz) tri(row[i], last[j], row[j], [0, 0, 0], shade);
    }
    last = row;
  }

  for (const s of [-1, 1]) {
    tri([-0.29, 0.033, 0], [-0.49, 0.041, s * 0.102], [-0.51, 0.044, 0], [0, 0, 0], 1);
    tri([-0.29, 0.033, 0], [-0.29, 0.033, s * 0.064], [-0.49, 0.041, s * 0.102], [0, 0, 0], 1);

    // Cambered leading edge and darker trailing band. Weight vanishes
    // inside the shoulder so the wing stays attached through the stroke.
    const panel = (a, b, c, shade) =>
      tri(a, b, c, [a, b, c].map(p => max(0, Math.abs(p[2]) - 0.08)), shade);
    let prev;
    for (const [z, y, front, back] of [
      [0.06, 0.035, 0.174, -0.192],
      [0.32, 0.069, 0.094, -0.231],
      [0.53, 0.054, 0.159, -0.169],
      [0.64, 0.033, 0.13, -0.102],
    ]) {
      const row = [[front, y, s * z], [front * 0.36 + back * 0.64, y + 0.015, s * z], [back, y - 0.016, s * z]];
      if (prev) for (const i of [0, 1]) {
        panel(prev[i], row[i], prev[i + 1], i ? 0.41 : 0.17);
        panel(prev[i + 1], row[i], row[i + 1], i ? 0.41 : 0.17);
      }
      prev = row;
    }
    for (let i = 0; i < 6; i++) {
      const x = 0.13 - 0.038 * i;
      const tip = [x - 0.055 - i * 0.014, 0.005 - 0.005 * i, s * (0.863 - 0.006 * (i - 1) ** 2)];
      const root = [x, 0.031 - i * 0.003, s * 0.607];
      panel(root, tip, [tip[0] - 0.021, tip[1], tip[2]], 1);
      panel(root, [tip[0] - 0.021, tip[1], tip[2]], [x - 0.076, 0.027 - i * 0.003, s * 0.607], 1);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('wing', new T.Float32BufferAttribute(wing, 1));
  g.setAttribute('tone', new T.Float32BufferAttribute(tone, 1));
  return g;
}

const material = new T.ShaderMaterial({
  side: T.DoubleSide,
  uniforms: { time: { value: 0 }, sun: { value: sun } },
  vertexShader: `attribute float wing;attribute float tone;attribute vec2 beat;
uniform float time;varying float K;varying float L;varying vec3 W;
void main(){
 vec3 p=position;
 // Downstroke is the slow, strong half; the hand lags the arm.
 float a=time*beat.x*6.2832+beat.y;
 float s=sin(a)+.25*sin(2.*a);
 float w=abs(wing);
 float hand=max(w-.39,0.);
 p.y+=s*.55*w-.06*w-.30*cos(a)*hand;
 p.z-=sign(p.z)*(.12*s*s*w+.05*cos(a)*hand);
 p.x+=-.06*cos(a)*w*w;
 K=tone;L=.55+.45*cos(a);
 vec4 o=modelMatrix*instanceMatrix*vec4(p,1.);W=o.xyz;
 gl_Position=projectionMatrix*viewMatrix*o;}`,
  fragmentShader: `uniform vec3 sun;varying float K;varying float L;varying vec3 W;
void main(){
 // Brown-grey back, black neck, the pale breast catching the low sun.
 vec3 back=vec3(.27,.23,.2),neck=vec3(.05,.05,.06),breast=vec3(.78,.7,.62);
 vec3 c=K>.9?neck:K>.5?breast:back*(1.22-K);
 c*=.55+.45*L;
 c+=vec3(1.,.75,.5)*.18*max(0.,sun.y+.2)*(K>.5&&K<.9?1.:.3);
 float d=length(W-cameraPosition);
 vec3 sky=vec3(.5,.62,.78);
 c=mix(sky,c,clamp(1.15-d/900.,.45,.92));
 gl_FragColor=vec4(c,1.);
}`,
});

export function geese() {
  const shape = goose();
  const flock = new T.InstancedMesh(shape, material, most);
  const beats = new T.InstancedBufferAttribute(new Float32Array(most * 2), 2);
  shape.setAttribute('beat', beats);
  flock.frustumCulled = false;
  flock.visible = false;
  flock.name = 'duet / geese';
  scene.add(flock);

  const driver = new T.Mesh(
    new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array(9), 3)),
    new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
  );
  driver.frustumCulled = false;
  driver.renderOrder = -1e9;
  driver.name = 'duet / geese schedule';
  scene.add(driver);

  const known = new Map();
  const skeinIn = (j) => {
    if (!known.has(j)) {
      if (known.size > 6) known.clear();
      known.set(j, skein(j));
    }
    return known.get(j);
  };
  const p = new T.Vector3(),
    m = new T.Matrix4(),
    s = new T.Matrix4(),
    up = new T.Vector3(0, 1, 0);
  // Birds are drawn a little larger than life, as the eye remembers them.
  const size = 1.9;
  s.makeScale(size, size, size);
  let stamp = NaN,
    shown = null;
  driver.onBeforeRender = function () {
    const t = solarTime.value;
    if (t === stamp) return;
    stamp = t;
    const k = floor(t / slot);
    let f = null;
    for (const j of [k, k - 1]) {
      const c = skeinIn(j);
      if (c && t >= c.at && t < c.at + (c.length + 40) / c.speed) f = c;
    }
    if (!f) {
      flock.visible = false;
      return;
    }
    flock.visible = true;
    material.uniforms.time.value = t;
    const dist = (t - f.at) * f.speed;
    const n = f.birds.length;
    flock.count = n;
    if (shown !== f) {
      shown = f;
      f.birds.forEach((b, i) => beats.setXY(i, b.beat, b.phase));
      beats.needsUpdate = true;
    }
    f.birds.forEach((b, i) => {
      // The V breathes: each bird drifts a little on its own slow swing,
      // and the straggler closes the gap.
      const w = sin(t * 0.21 + b.wander),
        back = b.back + 0.6 * w - (b.late ? min(4, (t - f.at) * 0.08) : 0),
        out = b.out * (1 + 0.05 * sin(t * 0.13 + b.wander * 2)),
        y = b.lift + 0.35 * sin(t * 0.37 + b.wander);
      p.copy(f.start).addScaledVector(f.dir, dist - back).addScaledVector(f.side, out);
      p.y += y;
      m.makeBasis(f.dir, up, f.side).setPosition(p).multiply(s);
      flock.setMatrixAt(i, m);
    });
    flock.instanceMatrix.needsUpdate = true;
  };
}
