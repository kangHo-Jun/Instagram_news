import {describe, expect, it} from 'vitest';
import {parseProductLabel} from './product-label';

describe('parseProductLabel', () => {
  it.each([
    ['방부목 구조재 30*30*3600', '방부목 구조재', '30×30×3600'],
    ['(KD) 소송 다루끼 30x30x3600', '(KD) 소송 다루끼', '30×30×3600'],
    ['* (KD) 소송 투바이 30x69x3600', '* (KD) 소송 투바이', '30×69×3600'],
    ['* 아이소핑크 30T x 900 x 1800', '* 아이소핑크', '30T×900×1800'],
    ['제품 30 * 900×1800', '제품', '30×900×1800'],
  ])('normalizes a supported trailing dimension: %s', (name, productName, dimension) => {
    expect(parseProductLabel(name)).toEqual({productName, dimension});
  });

  it('preserves a product without a dimension suffix', () => {
    expect(parseProductLabel('일반 합판')).toEqual({productName: '일반 합판'});
  });

  it.each([
    ['30*900*1800', '30×900×1800'],
    ['30x900x1800', '30×900×1800'],
    ['30×900×1800', '30×900×1800'],
    ['30 * 900 * 1800', '30×900×1800'],
    ['30T x 900 x 1800', '30T×900×1800'],
  ])('recognizes a supported dimension independently of a product prefix: %s', (name, dimension) => {
    expect(parseProductLabel(name)).toEqual({productName: '', dimension});
  });

  it.each([
    '* 8.5T 4*8 동남아산 (고급)',
    '제품 30*30',
    '제품 A*30*3600',
    '제품 30*30*3600 추가',
    '제품 30t x 900 x 1800',
  ])
    ('does not reinterpret a noncanonical suffix: %s', (name) => {
      expect(parseProductLabel(name)).toEqual({productName: name});
    });
});
