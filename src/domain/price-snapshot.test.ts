import {describe, expect, it} from 'vitest';
import {formatWon, parsePriceSnapshot} from './price-snapshot';

const validRows = Array.from({length: 9}, (_, index) => [`제품 ${index + 1}`, `${(index + 1) * 100}`]);

describe('parsePriceSnapshot', () => {
  it('preserves nine rows and normalizes comma prices', () => {
    const rows = validRows.map((row) => [...row]);
    rows[0]![1] = '100,000';
    const result = parsePriceSnapshot(rows);
    expect(result.items).toHaveLength(9);
    expect(result.items[0]).toEqual({name: '제품 1', price: 100000});
  });

  it('accepts a blank tenth row as trailing input', () => {
    const rows = [...validRows, ['', '']];
    const result = parsePriceSnapshot(rows);
    expect(result.items).toHaveLength(9);
  });

  it('rejects prices beyond the safe integer range', () => {
    const rows = validRows.map((row) => [...row]);
    rows[0]![1] = '9,007,199,254,740,992';
    expect(() => parsePriceSnapshot(rows)).toThrow('가격이 너무 큽니다.');
  });

  it.each([',1000', '1000,', '1,,000', '10,00', '1,00,000', '12,34,567', '123,4567'])(
    'rejects malformed thousands grouping in row 1: %s',
    (price) => {
      const rows = validRows.map((row) => [...row]);
      rows[0]![1] = price;
      expect(() => parsePriceSnapshot(rows)).toThrow(`1행 가격은 양의 원 단위 정수여야 합니다: ${price}`);
    },
  );

  it.each([
    ['blank name', [[' ', '100'], ...validRows.slice(1)]],
    ['zero', [['제품 1', '0'], ...validRows.slice(1)]],
    ['negative', [['제품 1', '-1'], ...validRows.slice(1)]],
    ['decimal', [['제품 1', '1.5'], ...validRows.slice(1)]],
    ['currency text', [['제품 1', '100원'], ...validRows.slice(1)]],
    ['too few', validRows.slice(0, 8)],
    ['extra row', [...validRows, ['제품 10', '1000']]],
    ['duplicate', [['제품 2', '100'], ...validRows.slice(1)]],
  ])('rejects %s', (_label, rows) => {
    expect(() => parsePriceSnapshot(rows)).toThrow();
  });

  it.each(['30*900*1800', '30x900x1800', '30×900×1800', '30 * 900 * 1800', '30T x 900 x 1800'])(
    'rejects a dimension-only row as an empty product name: %s',
    (name) => {
      const rows = validRows.map((row) => [...row]);
      rows[1]![0] = name;
      expect(() => parsePriceSnapshot(rows)).toThrow('2행 제품명이 비어 있습니다.');
    },
  );
});

it('formats won without changing the value', () => {
  expect(formatWon(100000)).toBe('100,000원');
});
