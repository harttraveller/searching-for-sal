import { Object3D, OrthographicCamera, Sphere, Vector3 } from 'three';

// The yard owns the optical geometry. Its renderer captures the garden
// around the ball and the flat mural separately, so the painting remains
// detailed even when the visitor magnifies a small patch near the rim.
export let glass;

export function updateGazingBall(eye, frustum) {
  if (!glass) return false;
  const { ball, bounds } = glass;
  ball.visible = eye.position.distanceToSquared(bounds.center) <= 81 && frustum.intersectsSphere(bounds);
  return ball.visible;
}

export function silveredBall(scene, center, radius, wall, size, muralY) {
  const normal = center.clone().sub(wall).normalize();
  const right = new Vector3(0, 1, 0).cross(normal);
  const w = size.x / 2, h = size.y / 2;
  const midpoint = wall.clone().addScaledVector(right, w);
  midpoint.y = muralY;
  const wallView = new OrthographicCamera(-w, w, h, -h, 0.01, 0.2);
  wallView.position.copy(midpoint).addScaledVector(normal, 0.12);
  wallView.lookAt(midpoint);
  wallView.updateMatrixWorld();

  // An anchor rather than an ordinary painted mesh. Only the dedicated
  // silver pass draws it, so the garden cannot reflect the ball itself.
  const ball = new Object3D();
  ball.position.copy(center);
  ball.visible = false;
  ball.name = 'Gazing ball';
  scene.add(ball);
  glass = { ball, bounds: new Sphere(center, radius), normal, right, midpoint, size, wallView };
}
