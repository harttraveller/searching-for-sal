// Now and then a jet goes over, seven miles up, on its way in or out of the
// three airports. At five on a late October afternoon the street is already
// in the shade of its own buildings but the sky is not: the airliner is a
// bright speck with the low sun on its side, and the trail it draws is lit
// gold and pink from below the horizon of the roofs. Twin trails come off
// the two engines, run a little way apart and merge; the trail is born a
// few lengths behind the aircraft, where the exhaust has cooled enough to
// freeze, and then it spreads, drifts with the wind up there and fades.
// How long it lasts depends on how wet the air is at that height, so some
// passes leave a line across the whole sky for minutes and some leave a
// short tail that is gone at once, and once in a while one leaves none.
//
// Scale: the sky is drawn at 365 m, so the whole flight is shrunk to fit.
// A 38 m airliner at 10 km subtends about the same angle as a 1.3 m model
// at 330 m, and its 230 m/s becomes about 7.5 m/s. Everything here is in
// those shrunk units, measured from the middle of the block.
import * as T from 'three';
import { eye, scene, solarTime, sun } from './render.js';
import { variation } from './street-trees.js';

const { sin, cos, exp, sqrt, min, max, abs, floor, hypot } = Math;
const tau = 2 * Math.PI;
const centre = new T.Vector3(5.6, 0, 0);
// One slot every four minutes of street time; most slots have a flight.
const slot = 240,
  reach = 430;

function flight(k) {
  const r = variation(73019 + k * 7919);
  r();
  const r0 = r();
  if (k < 0 || (k > 0 && r0 < 0.22)) return null;
  const heading = r() * tau,
    across = (r() - 0.5) * 300,
    height = 300 + r() * 50,
    speed = 6.8 + r() * 1.6;
  // How wet the air is up there: the trail's half-life in seconds.
  const wet = r();
  const life = wet < 0.12 ? 0 : wet < 0.45 ? 8 + r() * 18 : 40 + r() * 150;
  const dir = new T.Vector3(cos(heading), 0, sin(heading));
  const side = new T.Vector3(-dir.z, 0, dir.x);
  // Start where the line meets the edge of what the eye can hold.
  const half = sqrt(max(0, reach * reach - height * height - across * across));
  const start = centre.clone().addScaledVector(side, across).addScaledVector(dir, -half);
  start.y = height;
  // The first pass comes over soon after the game opens.
  const at = k === 0 ? 35 : k * slot + r() * (slot - 120);
  return {
    at,
    start,
    dir,
    side,
    speed,
    length: 2 * half,
    life,
    wind: new T.Vector3(1.1 + r() * 1.2, 0, -0.6 + r() * 1.2).multiplyScalar(0.12),
    sag: r() * 0.6,
    strobe: r() * 1.3,
  };
}

// ---- The aircraft: a narrow-body twin, white over grey, built in its own
// frame (x forward, y up, z to starboard) and drawn with one small shader.
function hull() {
  const parts = [];
  const put = (g, x, y, z, rx = 0, ry = 0, rz = 0) => {
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z);
    parts.push(g);
  };
  const pi = Math.PI;
  const lathe = (rows, x = 0, y = 0, z = 0, tone = 0xf0f3f4) => {
    const g = new T.LatheGeometry(
      rows.map(([h, r]) => new T.Vector2(r, h)),
      28,
    );
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) - (rows[i % rows.length][2] || 0));
    g.computeVertexNormals();
    g.userData.tone = tone;
    put(g, x, y, z, 0, 0, -pi / 2);
  };
  lathe([
    [-0.753, 0, 0.038],
    [-0.743, 0.011, 0.037],
    [-0.677, 0.02, 0.032],
    [-0.567, 0.035, 0.017],
    [-0.492, 0.048, 0.004],
    [-0.42, 0.052],
    [0.368, 0.052],
    [0.421, 0.049, -0.002],
    [0.462, 0.039, -0.008],
    [0.502, 0.026, -0.014],
    [0.521, 0.014, -0.018],
    [0.529, 0, -0.02],
  ]);
  const dark = 0x15304b;
  function detail(x, y, z, w, h, d, tone = dark, rx = 0, ry = 0, rz = 0) {
    const g = new T.BoxGeometry(w, h, d);
    g.userData.tone = tone;
    put(g, x, y, z, rx, ry, rz);
  }
  // Closed aerofoils lofted through root, kink, tip and winglet stations.
  const wing = (rows, tone) => {
    for (const s of [-1, 1]) {
      const positions = [],
        index = [];
      const foil = [
        [0, 0],
        [0.028, 0.33],
        [0.12, 0.5],
        [0.41, 0.46],
        [0.78, 0.21],
        [1, 0],
        [0.81, -0.07],
        [0.39, -0.19],
        [0.12, -0.23],
        [0.02, -0.16],
      ];
      for (const [j, [x, y, z, chord, thick, r = 0]] of rows.entries()) {
        for (const [i, [u, v]] of foil.entries()) {
          positions.push(x - u * chord, y + v * thick * cos(r), s * (z - v * thick * sin(r)));
          if (j) {
            const a = j * foil.length + i,
              b = j * foil.length + ((i + 1) % foil.length);
            index.push(a, b, b - foil.length, a, b - foil.length, a - foil.length);
          }
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
      g.setIndex(index);
      g.computeVertexNormals();
      g.userData.tone = tone;
      parts.push(g);
    }
  };
  wing(
    [
      [0.138, -0.024, 0, 0.355, 0.052],
      [0.116, -0.023, 0.064, 0.33, 0.042],
      [0.033, -0.018, 0.215, 0.235, 0.035],
      [-0.166, 0.017, 0.578, 0.075, 0.013],
      [-0.18, 0.022, 0.592, 0.068, 0.01, 0.51],
      [-0.2, 0.039, 0.602, 0.061, 0.009, 1.3],
      [-0.224, 0.088, 0.609, 0.035, 0.002, 1.53],
    ],
    0xb6c6d3,
  );
  wing(
    [
      [-0.551, 0.027, 0, 0.139, 0.024],
      [-0.664, 0.049, 0.207, 0.055, 0.009],
      [-0.675, 0.05, 0.22, 0.041, 0.001],
    ],
    0xc4d2dd,
  );
  const fin = new T.Shape();
  fin.moveTo(-0.477, 0.025);
  fin.lineTo(-0.59, 0.097);
  fin.lineTo(-0.693, 0.266);
  fin.lineTo(-0.759, 0.269);
  fin.lineTo(-0.724, 0.031);
  fin.closePath();
  const tail = new T.ExtrudeGeometry(fin, { depth: 0.008, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 2 });
  tail.userData.tone = 0x21678a;
  put(tail, 0, 0, -0.004);
  for (const s of [-1, 1]) {
    detail(-0.685, 0.182, s * 0.0065, 0.106, 0.021, 0.002, 0xe29f52, 0, 0, -0.3);
    for (let j = 0; j < 38; j++) {
      if ([1, 18, 36].includes(j)) continue;
      const g = new T.CircleGeometry(0.005, 9);
      g.scale(0.84, 1.4, 1);
      g.userData.tone = dark;
      put(g, -0.392 + j * 0.019, 0.012, s * 0.0513, -s * 0.23);
    }
    detail(-0.04, -0.004, s * 0.052, 0.773, 0.004, 0.0018, 0x1f6388);
    for (const x of [-0.373, -0.05, 0.292]) {
      detail(x, 0.006, s * 0.052, 0.014, 0.044, 0.001, 0xa3aeb4);
      detail(x, 0.006, s * 0.0528, 0.012, 0.04, 0.001, 0xe9eff1);
      detail(x, 0.015, s * 0.0534, 0.006, 0.008, 0.001);
    }
    detail(0.431, 0.018, s * 0.041, 0.035, 0.015, 0.004, dark, -s * 0.42, s * 0.32, -0.19);
    detail(0.457, 0.012, s * 0.033, 0.025, 0.016, 0.005, dark, -s * 0.51, s * 0.49, -0.35);
    const z = s * 0.21;
    detail(0.025, -0.042, z, 0.145, 0.042, 0.014, 0x8394a1, 0, 0, -0.18);
    lathe(
      [
        [-0.092, 0.018],
        [-0.057, 0.027],
        [-0.039, 0.034],
        [0.018, 0.038],
        [0.047, 0.036],
        [0.054, 0.033],
        [0.055, 0.03],
        [0.049, 0.028],
        [0.02, 0.028],
      ],
      0.082,
      -0.079,
      z,
      0x357795,
    );
    lathe(
      [
        [0.021, 0],
        [0.021, 0.028],
        [0.048, 0.028],
      ],
      0.082,
      -0.079,
      z,
      0x1e242b,
    );
    lathe(
      [
        [0.022, 0.008],
        [0.033, 0.005],
        [0.035, 0],
      ],
      0.082,
      -0.079,
      z,
      0x9aa1a4,
    );
    for (let j = 0; j < 14; j++) {
      const a = (tau * j) / 14;
      detail(0.105, -0.079 + 0.017 * cos(a), z + 0.017 * sin(a), 0.002, 0.021, 0.002, 0x626872, a);
    }
    detail(-0.094, -0.025, z, 0.19, 0.005, 0.012, 0x879aa7);
  }
  const merged = mergeAll(parts);

  return merged;
}
function mergeAll(list) {
  const pos = [],
    nor = [],
    tones = [];
  for (const g of list) {
    const n = g.index ? g.toNonIndexed() : g;
    if (!n.attributes.normal) n.computeVertexNormals();
    const c = new T.Color(g.userData.tone ?? 0xffffff);
    for (let j = 0; j < n.attributes.position.count; j++) tones.push(c.r, c.g, c.b);
    pos.push(...n.attributes.position.array);
    nor.push(...n.attributes.normal.array);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setAttribute('paint', new T.Float32BufferAttribute(tones, 3));
  return g;
}

const bodyMaterial = new T.ShaderMaterial({
  side: T.DoubleSide,
  uniforms: { sun: { value: sun }, fade: { value: 1 } },
  vertexShader: `attribute vec3 paint; varying vec3 C; varying vec3 N;varying vec3 W;
void main(){C=paint;N=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `uniform vec3 sun;uniform float fade;varying vec3 C; varying vec3 N;varying vec3 W;
void main(){
 vec3 n=normalize(N);vec3 v=normalize(cameraPosition-W);
 if(dot(n,v)<0.)n=-n;
 // The low sun from the side, the blue sky from above, the warm haze below.
 float key=max(0.,dot(n,sun));
 vec3 c=vec3(.6,.6,.64)*(.16+.3*max(0.,n.y))+vec3(1.,.79,.55)*key*1.05+vec3(.52,.38,.3)*.25*max(0.,-n.y);
 c*=C;
 c+=vec3(1.,.9,.75)*pow(max(0.,dot(reflect(-sun,n),v)),40.)*2.4;
 // Seven miles of air between: the speck takes on the colour of the sky.
 vec3 sky=vec3(.46,.58,.76);
 c=mix(sky,c,.62*fade);
 gl_FragColor=vec4(c,1.);
}`,
});

// ---- The trails: two ribbons, one per engine, turned to face the eye.
const N = 96;
function ribbon() {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 2 * 3), 3).setUsage(T.DynamicDrawUsage));
  g.setAttribute('edge', new T.BufferAttribute(new Float32Array(N * 2 * 2), 2).setUsage(T.DynamicDrawUsage));
  const index = [];
  for (let i = 0; i < N - 1; i++) {
    const a = i * 2;
    index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  g.setIndex(index);
  const mesh = new T.Mesh(g, trailMaterial);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  return mesh;
}
const trailMaterial = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: T.DoubleSide,
  uniforms: { sun: { value: sun } },
  vertexShader: `attribute vec2 edge;varying vec2 E;varying vec3 W;
void main(){E=edge;vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `uniform vec3 sun;varying vec2 E;varying vec3 W;
void main(){
 // E.x runs across the trail, E.y is how much of it is left.
 float body=1.-E.x*E.x;
 float a=body*E.y;
 vec3 v=normalize(W-cameraPosition);
 float toward=max(0.,dot(v,sun));
 // Ice lit by a sun that has nearly set for the street but not for it:
 // gold toward the sun, rose and lilac in the other direction.
 vec3 c=mix(vec3(1.,.84,.8),vec3(1.,.88,.66),toward*toward);
 c=mix(vec3(.78,.74,.84),c,.6+.4*E.y);
 gl_FragColor=vec4(c,a*.9);
}`,
});

// The anti-collision lights: a red beacon and the white wingtip strobes,
// one pixel or two, which are what make the speck read as a plane.
const lightMaterial = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: T.AdditiveBlending,
  uniforms: {},
  vertexShader: `attribute vec4 tone;varying vec4 C;
void main(){C=tone;gl_PointSize=2.+tone.a*1.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec4 C;void main(){vec2 d=gl_PointCoord-.5;float f=1.-smoothstep(.15,.5,length(d));gl_FragColor=vec4(C.rgb*C.a*f,1.);}`,
});

export function airliner() {
  const craft = new T.Mesh(hull(), bodyMaterial);
  craft.frustumCulled = false;
  craft.matrixAutoUpdate = false;
  craft.visible = false;
  craft.name = 'duet / airliner';
  const lights = new T.BufferGeometry();
  lights.setAttribute(
    'position',
    new T.BufferAttribute(new Float32Array([0, 0.06, 0, -0.214, 0.042, 0.603, -0.214, 0.042, -0.603]), 3),
  );
  lights.setAttribute('tone', new T.BufferAttribute(new Float32Array(12), 4).setUsage(T.DynamicDrawUsage));
  const lamps = new T.Points(lights, lightMaterial);
  lamps.frustumCulled = false;
  lamps.matrixAutoUpdate = false;
  craft.add(lamps);
  const trails = [ribbon(), ribbon()];
  for (const m of trails) {
    m.visible = false;
    m.name = 'duet / contrail';
    scene.add(m);
  }
  scene.add(craft);

  const p = new T.Vector3(),
    q = new T.Vector3(),
    view = new T.Vector3(),
    across = new T.Vector3(),
    basis = new T.Matrix4(),
    up = new T.Vector3(0, 1, 0);
  let stamp = NaN;
  const where = (f, s, out) => {
    out.copy(f.start).addScaledVector(f.dir, s);
    return out;
  };
  function trail(f, mesh, t, s, offset, eye) {
    const pos = mesh.geometry.attributes.position.array,
      edge = mesh.geometry.attributes.edge.array;
    // Ages are spaced closer near the aircraft, where the line is fine.
    const oldest = min(t - f.at, f.life * 4);
    if (f.life === 0 || oldest <= 0.4) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      const age = 0.35 + (oldest - 0.35) * u * u;
      const at = s - age * f.speed;
      where(f, max(0, min(f.length, at)), p);
      // Up there the wind is fast; the trail drifts with it and sags.
      p.addScaledVector(f.wind, age);
      p.y -= f.sag * 0.004 * age;
      // The two lines merge as they spread.
      const merge = exp(-age / 3);
      p.addScaledVector(f.side, offset * merge);
      const spread = 0.03 + 0.05 * sqrt(age) + 0.012 * age;
      // Faint where it forms, full a few lengths back, then fading.
      const born = min(1, (age - 0.35) / 0.9);
      where(f, max(0, min(f.length, s - (age + 0.5) * f.speed)), q)
        .addScaledVector(f.wind, age + 0.5)
        .sub(p);
      view.copy(p).sub(eye);
      // Never finer than about a pixel, or it breaks up into dashes; a
      // line held wider is drawn fainter to keep the same brightness.
      const least = 0.0027 * view.length();
      const thin = spread < least ? spread / least : 1;
      across.crossVectors(q, view).normalize().multiplyScalar(max(spread, least));
      const left =
        thin *
        born *
        min(1, sqrt(0.2 / spread)) *
        exp(-age / f.life) *
        (at < 0 || at > f.length ? 0 : 1) *
        min(1, (f.length - at) / 30, at / 30 + 0.02);
      const o = i * 6;
      pos[o] = p.x - across.x;
      pos[o + 1] = p.y - across.y;
      pos[o + 2] = p.z - across.z;
      pos[o + 3] = p.x + across.x;
      pos[o + 4] = p.y + across.y;
      pos[o + 5] = p.z + across.z;
      const e = i * 4;
      edge[e] = -1;
      edge[e + 1] = left;
      edge[e + 2] = 1;
      edge[e + 3] = left;
    }
    mesh.geometry.attributes.position.needsUpdate = true;
    mesh.geometry.attributes.edge.needsUpdate = true;
  }
  // Something has to be asked to draw every frame even when the sky is
  // empty, so the flight is placed from an empty mesh that is always on.
  const driver = new T.Mesh(
    new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array(9), 3)),
    new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
  );
  driver.frustumCulled = false;
  driver.renderOrder = -1e9;
  driver.name = 'duet / airliner schedule';
  scene.add(driver);
  const known = new Map();
  const flightIn = (j) => {
    if (!known.has(j)) {
      if (known.size > 6) known.clear();
      known.set(j, flight(j));
    }
    return known.get(j);
  };
  driver.onBeforeRender = function () {
    const t = solarTime.value;
    if (t === stamp) return;
    stamp = t;
    // The flight in the air now, or the last one whose trail is still up.
    const k = floor(t / slot);
    let f = null;
    for (const j of [k, k - 1, k - 2]) {
      const c = flightIn(j);
      if (c && t >= c.at && t < c.at + c.length / c.speed + c.life * 4) {
        f = c;
        break;
      }
    }
    if (!f) {
      craft.visible = trails[0].visible = trails[1].visible = false;
      return;
    }
    const dist = (t - f.at) * f.speed;
    const flying = dist < f.length;
    craft.visible = flying;
    if (flying) {
      where(f, dist, p);
      basis.makeBasis(f.dir, up, f.side).setPosition(p);
      craft.matrix.copy(basis);
      craft.matrixWorld.copy(basis);
      lamps.matrixWorld.copy(basis);
      bodyMaterial.uniforms.fade.value = min(1, dist / 40, (f.length - dist) / 40);
      const tone = lights.attributes.tone.array;
      const beat = (t + f.strobe) % 1.2;
      tone.set([1, 0.15, 0.08, beat > 0.6 && beat < 0.72 ? 1 : 0], 0);
      const flash = beat < 0.06 || (beat > 0.14 && beat < 0.2) ? 1 : 0;
      tone.set([1, 1, 1, flash, 1, 1, 1, flash], 4);
      lights.attributes.tone.needsUpdate = true;
    }
    trail(f, trails[0], t, dist, 0.2, eye.position);
    trail(f, trails[1], t, dist, -0.2, eye.position);
  };
}
