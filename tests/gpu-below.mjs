import test from 'node:test';
import assert from 'node:assert/strict';
import { ShaderMaterial } from 'three';
import { belowFlags, belowModes } from '../src/gpu/below.js';
import { modeOf, modes } from '../src/gpu/scene.js';
import { passageFragment } from '../src/transit-light.js';

test('passage, train and street can share a finish without changing the print or culling flags', () => {
  for (const finish of ['SIGN', 'EDITION', 'METAL', 'GLASS', 'GLOW', 'LIT']) {
    const street = new ShaderMaterial({ defines: { [finish]: 1, TRAIN: false, INK: true } });
    const platform = street.clone();
    platform.fragmentShader = passageFragment;
    const train = platform.clone();
    train.defines.TRAIN = true;
    assert.equal(modeOf(platform), modeOf(street));
    assert.equal(modeOf(train), modeOf(street));
    const other = (17 << 8) | 3;
    assert.equal(belowFlags(street) | other, other);
    assert.equal(belowFlags(platform) | other, other | 4);
    assert.equal(belowFlags(train) | other, other | 12);
  }
});

test('vault, mail chute, cellar and transit finishes keep separate shader branches', () => {
  const finishes = ['VAULT', 'GLAZED', 'SILK', 'TILE', 'STREAM', 'HAZE', 'FLAME', 'COAL', 'SLAB', 'STRIPING'];
  for (const [index, finish] of finishes.entries()) {
    const mode = modeOf({ defines: { [finish]: 1, TRAIN: false } });
    assert.equal(mode, 15 + index);
    assert.equal(mode, belowModes[finish]);
    assert.deepEqual(
      Object.keys(modes).filter((k) => modes[k] === mode),
      [finish],
    );
  }
});
