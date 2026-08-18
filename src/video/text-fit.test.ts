import {expect, it} from 'vitest';
import {assertProductLabelsFit, assertPricesFit, getProductNameFontSize} from './text-fit';

it('keeps the capsule fixed while shrinking a fitting product name', () => {
  const name = '방부목구조재긴 30*30*3600';
  expect(() => assertProductLabelsFit([{name, price: 100}])).not.toThrow();
  expect(getProductNameFontSize(name)).toBeGreaterThanOrEqual(34);
});

it('rejects an overlong label with its row number', () => {
  expect(() => assertProductLabelsFit([
    {name: '정상 제품 30*30*3600', price: 100},
    {name: `${'가'.repeat(80)} 30*30*3600`, price: 200},
  ])).toThrow('2행 제품명과 치수가 한 줄 표시 영역에 맞지 않습니다.');
});

it('applies the same one-line rule without a dimension', () => {
  expect(() => assertProductLabelsFit([{name: 'W'.repeat(80), price: 100}]))
    .toThrow('1행 제품명과 치수가 한 줄 표시 영역에 맞지 않습니다.');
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
