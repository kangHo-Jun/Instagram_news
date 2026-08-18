import {expect, it} from 'vitest';
import {assertProductLabelsFit, assertPricesFit, getProductNameFontSize} from './text-fit';

const liveNames = [
  '(KD) 소송 다루끼 30x30x3600',
  '* (KD) 소송 투바이 30x69x3600',
  '* 9T 일반 MDF',
  '* 12T 일반 MDF',
  '* 8.5T 4*8 동남아산 (고급)',
  '* 8.5T 4*8 동남아산 (콤비)',
  '* 아이소핑크 30T x 900 x 1800',
  '* 아이소핑크 50T x 900 x 1800',
  '* LX PF보드 30T x 1000 x 1800',
] as const;

it('accepts every current live product label within the shared one-line contract', () => {
  expect(() => assertProductLabelsFit(liveNames.map((name, index) => ({name, price: (index + 1) * 10000})))).not.toThrow();
});

it('keeps the capsule fixed while shrinking a fitting product name', () => {
  const name = '방부목구조재긴 30*30*3600';
  expect(() => assertProductLabelsFit([{name, price: 100}])).not.toThrow();
  expect(getProductNameFontSize(name)).toBeGreaterThanOrEqual(34);
});

it('selects the exact reduced font size at the measured Inter O boundary', () => {
  expect(getProductNameFontSize(`${'O'.repeat(11)} 30*30*3600`)).toBe(42);
});

it.each(['W', 'Æ', 'Œ'])('accounts for widest bundled Inter glyph %s above one em', (glyph) => {
  expect(getProductNameFontSize(glyph.repeat(12))).toBe(42);
});

it('rejects an overlong Hangul label with its row number', () => {
  expect(() => assertProductLabelsFit([
    {name: '정상 제품 30*30*3600', price: 100},
    {name: `${'가'.repeat(80)} 30*30*3600`, price: 200},
  ])).toThrow('2행 제품명과 치수가 한 줄 표시 영역에 맞지 않습니다.');
});

it('rejects a wide unbroken Latin label without a dimension', () => {
  expect(() => assertProductLabelsFit([{name: 'W'.repeat(80), price: 100}]))
    .toThrow('1행 제품명과 치수가 한 줄 표시 영역에 맞지 않습니다.');
});

it('treats ordinary Latin glyphs as narrower than wide M glyphs at the fit boundary', () => {
  expect(() => assertProductLabelsFit([{name: `${'a'.repeat(16)} 30*30*3600`, price: 100}])).not.toThrow();
  expect(() => assertProductLabelsFit([{name: `${'M'.repeat(16)} 30*30*3600`, price: 100}]))
    .toThrow('1행 제품명과 치수가 한 줄 표시 영역에 맞지 않습니다.');
});

it.each([' ', '.', '*', '(', ')'])('keeps the live-name narrow glyph %s within a safe fit estimate', (glyph) => {
  expect(() => assertProductLabelsFit([{name: `가${glyph.repeat(11)}끝`, price: 100}])).not.toThrow();
});

it('rejects repeated asterisks at the measured Inter width boundary', () => {
  expect(() => assertProductLabelsFit([{name: `${'가'.repeat(10)}${'*'.repeat(10)}`, price: 100}]))
    .toThrow('1행 제품명과 치수가 한 줄 표시 영역에 맞지 않습니다.');
});

it.each(['%', '@', '#', '&'])('rejects wide symbol %s at the one-line boundary', (glyph) => {
  expect(() => assertProductLabelsFit([{name: glyph.repeat(16), price: 100}]))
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
