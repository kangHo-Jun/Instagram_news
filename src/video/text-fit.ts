import {formatWon, type PriceItem} from '../domain/price-snapshot';
import {PRICE_ROW_LAYOUT} from './constants';

const emWidth = (character: string) => {
  if (/\s/u.test(character)) return 0.33;
  if (/[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF\uFF01-\uFF60\uFFE0-\uFFE6]/u.test(character)) return 1;
  return 1;
};

const nameWidthInEm = (name: string) => [...name].reduce((sum, char) => sum + emWidth(char), 0);

export const getNameFontSize = (name: string): number => {
  const required = nameWidthInEm(name);
  for (let size = 44; size >= 34; size -= 1) {
    if (required <= (PRICE_ROW_LAYOUT.nameAvailableWidth / size) * 2) return size;
  }
  throw new Error(`제품명이 너무 깁니다: ${name}`);
};

export const assertNamesFit = (items: readonly PriceItem[]): void => {
  for (const item of items) {
    getNameFontSize(item.name);
  }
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
