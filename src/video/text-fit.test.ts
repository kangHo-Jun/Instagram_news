import {expect, it} from 'vitest';
import {assertNamesFit, assertPricesFit, getNameFontSize} from './text-fit';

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

it('accepts unbroken and mixed names at the conservative two-line limit', () => {
  expect(() => assertNamesFit([
    {name: 'W'.repeat(30), price: 100},
    {name: `${'가'.repeat(15)}${'W'.repeat(15)}`, price: 200},
  ])).not.toThrow();
});

it('accepts the largest formatted price that fits the fixed price column', () => {
  expect(() => assertPricesFit([{name: '제품 1', price: 999999}])).not.toThrow();
});

it('rejects a row-specific formatted price that exceeds the fixed price column', () => {
  expect(() => assertPricesFit([
    {name: '제품 1', price: 100},
    {name: '제품 2', price: 200},
    {name: '제품 3', price: 1000000},
  ])).toThrow('3행 가격이 표시 영역에 맞지 않습니다: 1,000,000원');
});
