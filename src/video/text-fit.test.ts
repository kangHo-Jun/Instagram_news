import {expect, it} from 'vitest';
import {assertNamesFit, getNameFontSize} from './text-fit';

it('accepts the longest current sheet name', () => {
  expect(() => assertNamesFit([{name: '* 8.5T 4*8 동남아산 (고급)', price: 111}])).not.toThrow();
  expect(getNameFontSize('* 8.5T 4*8 동남아산 (고급)')).toBeGreaterThanOrEqual(34);
});

it('rejects a name that cannot fit two lines at 34px', () => {
  expect(() => assertNamesFit([{name: '가'.repeat(80), price: 100}])).toThrow('제품명이 너무 깁니다');
});

it('rejects a wide Latin name that exceeds two lines at 34px', () => {
  expect(() => assertNamesFit([{name: 'W'.repeat(40), price: 100}])).toThrow('제품명이 너무 깁니다');
});

it('rejects mixed Hangul and wide Latin text that exceeds two lines at 34px', () => {
  expect(() => assertNamesFit([{name: `${'가'.repeat(15)}${'W'.repeat(20)}`, price: 100}])).toThrow('제품명이 너무 깁니다');
});
