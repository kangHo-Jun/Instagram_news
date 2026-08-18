import type {PriceItem} from '../domain/price-snapshot';

const emWidth = (character: string) => {
  if (/\s/u.test(character)) return 0.33;
  if (/[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF\uFF01-\uFF60\uFFE0-\uFFE6]/u.test(character)) return 1;
  return 0.58;
};

const nameWidthInEm = (name: string) => [...name].reduce((sum, char) => sum + emWidth(char), 0);

export const getNameFontSize = (name: string): number => {
  const availableWidth = 520;
  const required = nameWidthInEm(name);
  for (let size = 44; size >= 34; size -= 1) {
    if (required <= (availableWidth / size) * 2) return size;
  }
  throw new Error(`제품명이 너무 깁니다: ${name}`);
};

export const assertNamesFit = (items: readonly PriceItem[]): void => {
  for (const item of items) {
    getNameFontSize(item.name);
  }
};
