import {expect, it} from 'vitest';
import {getRowMotion} from './timing';

it('starts rows every 14 frames after frame 12', () => {
  expect(getRowMotion(0, 11).opacity).toBe(0);
  expect(getRowMotion(0, 26).opacity).toBe(1);
  expect(getRowMotion(8, 138).opacity).toBe(1);
  expect(getRowMotion(8, 269).opacity).toBe(1);
});
