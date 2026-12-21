import * as T from 'three';
import { hourUniforms } from '../weather.js';

// The curved glass samples a garden cube and the same brickwork and paint
// seen on foot. A second, flat capture of the wall keeps its detail when
// the eye magnifies a small part of the rim.
let glass, ball, bounds;
// Select the renderer before collecting the scene. The sphere uses a
// custom WebGL material even when seen from outside the instrument.
export function updateGazingBall(eye, frustum) {
  if (!ball) return false;
  ball.visible = eye.position.distanceToSquared(bounds.center) <= 81 && frustum.intersectsSphere(bounds);
  return ball.visible;
}

export function silveredBall(scene, center, radius, wall, size, muralY) {
  const normal = center.clone().sub(wall).normalize();
  const right = new T.Vector3(0, 1, 0).cross(normal);
  const w = size.x / 2, h = size.y / 2;
  const midpoint = wall.clone().addScaledVector(right, w);
  midpoint.y = muralY;
  const wallView = new T.OrthographicCamera(-w, w, h, -h, 0.01, 0.2);
  wallView.position.copy(midpoint).addScaledVector(normal, 0.12);
  wallView.lookAt(midpoint);
  const room = new T.WebGLCubeRenderTarget(512, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
  const garden = new T.CubeCamera(radius, 395, room);
  garden.position.copy(center);
  const paint = new T.WebGLRenderTarget(2560, 704, {
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  });
  paint.texture.anisotropy = 4;
  const material = new T.ShaderMaterial({
    uniforms: {
      garden: { value: room.texture },
      brick: { value: paint.texture },
      wall: { value: midpoint },
      extent: { value: size },
      facing: { value: normal },
      across: { value: right },
      origin: { value: center },
    },
    vertexShader: `
      varying vec3 surface;
      void main(){
        surface=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(surface,1.);
      }`,
    fragmentShader: `
      varying vec3 surface;
      uniform samplerCube garden;
      uniform sampler2D brick;
      uniform vec2 extent;
      uniform vec3 wall,facing,across,origin;
      void main(){
        vec3 n=normalize(surface-origin), incident=normalize(surface-cameraPosition);
        vec3 ray=reflect(incident,n);
        vec3 color=textureCube(garden,ray).rgb;
        float toward=-dot(ray,facing);
        if(toward>0.01){
          vec3 hit=surface+ray*dot(surface-wall,facing)/toward-wall;
          vec2 uv=vec2(dot(hit,across),hit.y)/extent+.5;
          float edge=max(abs(uv.x-.5),abs(uv.y-.5));
          color=mix(color,texture2D(brick,uv).rgb,1.-smoothstep(.476,.5,edge));
        }
        float rim=pow(1.-max(0.,-dot(n,incident)),4.);
        color*=1.55-.46*max(color.r,max(color.g,color.b));
        gl_FragColor=vec4(color*vec3(1.05,1.,1.01)+rim*vec3(.23,.28,.36),1.);
      }`,
  });
  ball = new T.Mesh(new T.SphereGeometry(radius, 128, 80), material);
  ball.position.copy(center);
  ball.visible = false;
  ball.name = 'Gazing ball';
  scene.add(ball);
  bounds = new T.Sphere(center, radius);
  let light = -1;
  glass = (renderer) => {
    if (!ball.visible) return;
    const now = hourUniforms.skyGain.value;
    if (Math.abs(now - light) < 0.06) return;
    ball.visible = false;
    try {
      garden.update(renderer, scene);
      renderer.setRenderTarget(paint);
      renderer.render(scene, wallView);
      light = now;
    } finally {
      renderer.setRenderTarget(null);
      ball.visible = true;
    }
  };
}
export function reflectGarden(renderer) {
  glass?.(renderer);
}
