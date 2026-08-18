import {expect, it} from 'vitest';
import {getOutputPaths} from './output-path';

it('refuses to overwrite a same-day final output', () => {
  expect(() => getOutputPaths('2026-08-18', () => true)).toThrow('이미 존재');
});

it('uses a distinct temporary path', () => {
  const paths = getOutputPaths('2026-08-18', () => false);
  expect(paths.final).toBe('output/price-card-2026-08-18.mp4');
  expect(paths.temporary).not.toBe(paths.final);
});
