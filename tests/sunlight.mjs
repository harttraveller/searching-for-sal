import assert from 'node:assert/strict';
import test from 'node:test';
import { Group, Matrix4, Vector3, WebGLRenderTarget } from 'three';
import { shadowDue, sunHeight, sunWidth } from '../src/sunlight.js';
import { actorWidth, footfallUniforms as u, paintFootfalls, trackFootfalls } from '../src/footfalls.js';

test('the same small change in elevation moves a long evening shadow sooner', () => {
  const key = (angle) => new Vector3(Math.cos(angle), Math.sin(angle), 0);
  assert.equal(shadowDue(key(.65), key(.648), true, 1200), false);
  assert.equal(shadowDue(key(.2), key(.198), true, 1200), true);
  assert.equal(shadowDue(key(.2), key(.198), true, 100), false);
  assert.equal(shadowDue(key(.65), key(.63), true, 1200), true);
  assert.equal(shadowDue(key(.2), key(.198), false, 9000), false);
  assert.equal(shadowDue(key(.65), key(.54), false, 9000), true);
});

test('one draw for eight poses keeps sun views separate and follows lifted feet', () => {
  const root = new Group(), atlas = new WebGLRenderTarget(sunWidth + actorWidth, 2 * sunHeight);
  const rigs = Array.from({ length: 8 }, (_, i) => {
    const body = new Group();
    root.add(body);
    body.scale.setScalar(i === 7 ? .008 / 1750 : .001);
    body.position.set(i - 4, 0, -i);
    const joint = (y) => {
      const child = new Group();
      body.add(child);
      child.position.y = y;
      return child;
    };
    const rig = {
      target: body, body, head: joint(1610), torso: body,
      arms: [1, -1].map(() => ({ shoulder: joint(1420), elbow: joint(1100) })),
      leg: [1, -1].map(() => ({ thigh: joint(920), knee: joint(501), foot: joint(86) })),
    };
    trackFootfalls(rig);
    return rig;
  });
  atlas.viewport.set(0, sunHeight, sunWidth, sunHeight);
  atlas.scissor.copy(atlas.viewport);
  const viewport = atlas.viewport.clone();
  let draws = 0, current = null;
  const renderer = {
    autoClear: true, autoClearDepth: true,
    getRenderTarget: () => current,
    setRenderTarget: (target) => { current = target; },
    render(mesh) {
      draws++;
      assert.equal(current, atlas);
      assert.deepEqual(atlas.scissor.toArray(), [sunWidth, 0, actorWidth, 2 * sunHeight]);
      assert.equal(mesh.count, 13 * u.movingCount.value);
      for (let i = 0; i < u.movingCount.value; i++) {
        const m = new Matrix4();
        mesh.getMatrixAt(13 * i, m);
        const p = new Vector3().setFromMatrixPosition(m);
        assert.equal(Math.floor((p.y + 1) * 4), i);
        assert.ok(Math.abs(p.x) < 1 && Math.abs(p.z) < 1);
      }
    },
  };
  const sun = new Vector3(.31, .32, -.89).normalize();
  paintFootfalls(renderer, atlas, sun, 1);
  assert.equal(draws, 1);
  assert.equal(u.movingCount.value, 8);
  assert.ok(atlas.viewport.equals(viewport) && atlas.scissor.equals(viewport));
  assert.equal(current, null);
  assert.ok(Math.abs(u.soleHeel.value[0].y) < .001);
  rigs[0].leg[0].foot.position.y += 120;
  rigs[1].target.visible = false;
  paintFootfalls(renderer, atlas, sun, 0);
  assert.equal(draws, 1);
  assert.equal(u.movingCount.value, 0);
  assert.equal(u.soleCount.value, 7);
  assert.ok(Math.abs(u.soleHeel.value[0].y - .12) < .001);
});
