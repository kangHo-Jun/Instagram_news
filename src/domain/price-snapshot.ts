import {parseProductLabel} from './product-label';

export type PriceItem = Readonly<{name: string; price: number}>;
export type PriceSnapshot = Readonly<{items: readonly PriceItem[]}>;

const parseWon = (value: string, rowNumber: number): number => {
  const input = value.trim();
  if (!/^(?:[1-9]\d*|[1-9]\d{0,2}(?:,\d{3})+)$/.test(input)) {
    throw new Error(`${rowNumber}행 가격은 양의 원 단위 정수여야 합니다: ${value}`);
  }
  const normalized = input.replaceAll(',', '');
  const price = Number(normalized);
  if (!Number.isSafeInteger(price)) throw new Error(`${rowNumber}행 가격이 너무 큽니다.`);
  return price;
};

export const parsePriceSnapshot = (rows: readonly string[][]): PriceSnapshot => {
  if (rows.length < 9) throw new Error(`가격 행이 9개보다 적습니다: ${rows.length}개`);
  if (rows.slice(9).some((row) => row.some((cell) => cell.trim() !== ''))) {
    throw new Error('10행에 초과 데이터가 있습니다.');
  }
  const source = rows.slice(0, 9);
  const items = source.map((row, index) => {
    const name = (row[0] ?? '').trim();
    if (!name) throw new Error(`${index + 1}행 제품명이 비어 있습니다.`);
    if (!parseProductLabel(name).productName) {
      throw new Error(`${index + 1}행 제품명이 비어 있습니다.`);
    }
    return {name, price: parseWon(row[1] ?? '', index + 1)};
  });
  const names = new Set(items.map(({name}) => name));
  if (names.size !== 9) throw new Error('중복 제품명이 있습니다.');
  return {items};
};

export const formatWon = (price: number): string => `${price.toLocaleString('ko-KR')}원`;
