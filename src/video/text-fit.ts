import {formatWon, type PriceItem} from '../domain/price-snapshot';
import {parseProductLabel} from '../domain/product-label';
import {PRICE_ROW_LAYOUT} from './constants';

const emWidth = (character: string) => {
  if (/\s/u.test(character)) return 0.33;
  if (/[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF\uFF01-\uFF60\uFFE0-\uFFE6]/u.test(character)) return 1;
  return 1;
};

const nameWidthInEm = (name: string) => [...name].reduce((sum, char) => sum + emWidth(char), 0);

const textWidth = (text: string, fontSize: number): number => nameWidthInEm(text) * fontSize;

const dimensionWidth = (dimension: string | undefined): number => dimension === undefined ? 0 :
  textWidth(dimension, PRICE_ROW_LAYOUT.dimensionFontSize) +
  PRICE_ROW_LAYOUT.dimensionHorizontalPadding * 2 +
  PRICE_ROW_LAYOUT.dimensionBorderWidth * 2 +
  PRICE_ROW_LAYOUT.labelGap;

export const getProductNameFontSize = (name: string): number => {
  const label = parseProductLabel(name);
  const fixedWidth = dimensionWidth(label.dimension);
  for (let size = PRICE_ROW_LAYOUT.nameMaxFontSize; size >= PRICE_ROW_LAYOUT.nameMinFontSize; size -= 1) {
    if (textWidth(label.productName, size) + fixedWidth <= PRICE_ROW_LAYOUT.nameAvailableWidth) return size;
  }
  throw new Error('제품명과 치수가 한 줄 표시 영역에 맞지 않습니다.');
};

export const assertProductLabelsFit = (items: readonly PriceItem[]): void => {
  items.forEach((item, index) => {
    try {
      getProductNameFontSize(item.name);
    } catch {
      throw new Error(`${index + 1}행 제품명과 치수가 한 줄 표시 영역에 맞지 않습니다.`);
    }
  });
};

const priceWidthInEm = (price: string): number => [...price].reduce((sum, character) => {
  if (/\d/u.test(character)) return sum + 0.65;
  if (character === ',') return sum + 0.35;
  return sum + 1;
}, 0);

export const assertPricesFit = (items: readonly PriceItem[]): void => {
  for (const [index, item] of items.entries()) {
    const formatted = formatWon(item.price);
    const width = priceWidthInEm(formatted) * PRICE_ROW_LAYOUT.priceFontSize;
    if (width > PRICE_ROW_LAYOUT.priceColumnWidth) {
      throw new Error(`${index + 1}행 가격이 표시 영역에 맞지 않습니다: ${formatted}`);
    }
  }
};
