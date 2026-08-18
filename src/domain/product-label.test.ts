import {describe, expect, it} from 'vitest';
import {parseProductLabel} from './product-label';

describe('parseProductLabel', () => {
  it('extracts a trailing dimension and replaces stars for display', () => {
    expect(parseProductLabel('방부목 구조재 30*30*3600')).toEqual({
      productName: '방부목 구조재',
      dimension: '30×30×3600',
    });
  });

  it('preserves a product without a dimension suffix', () => {
    expect(parseProductLabel('일반 합판')).toEqual({productName: '일반 합판'});
  });

  it.each(['제품 30 * 30 * 3600', '제품 30*30', '제품 A*30*3600', '제품 30*30*3600 추가'])
    ('does not reinterpret a noncanonical suffix: %s', (name) => {
      expect(parseProductLabel(name)).toEqual({productName: name});
    });
});
