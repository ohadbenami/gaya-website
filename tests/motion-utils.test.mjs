import test from 'node:test';
import assert from 'node:assert/strict';
import { clamp, progressBetween, lerp, shouldCloseMenuOnResize } from '../dist/motion-utils.js';

test('clamp prevents scroll progress escaping its visual scene', () => {
  assert.equal(clamp(-0.4, 0, 1), 0);
  assert.equal(clamp(0.58, 0, 1), 0.58);
  assert.equal(clamp(1.4, 0, 1), 1);
});

test('progressBetween maps a scroll range to stable zero-to-one progress', () => {
  assert.equal(progressBetween(50, 100, 300), 0);
  assert.equal(progressBetween(150, 100, 300), 0.25);
  assert.equal(progressBetween(300, 100, 300), 1);
  assert.equal(progressBetween(500, 100, 300), 1);
});

test('progressBetween stays deterministic when the range has no length', () => {
  assert.equal(progressBetween(99, 100, 100), 0);
  assert.equal(progressBetween(100, 100, 100), 1);
  assert.equal(progressBetween(101, 100, 100), 1);
});

test('lerp creates smooth values for kinetic typography and parallax', () => {
  assert.equal(lerp(10, 20, 0), 10);
  assert.equal(lerp(10, 20, 0.25), 12.5);
  assert.equal(lerp(10, 20, 1), 20);
});

test('desktop resize closes the mobile modal menu at the exact breakpoint', () => {
  assert.equal(shouldCloseMenuOnResize(1039), false);
  assert.equal(shouldCloseMenuOnResize(1040), false);
  assert.equal(shouldCloseMenuOnResize(1041), true);
  assert.equal(shouldCloseMenuOnResize(1440), true);
});
