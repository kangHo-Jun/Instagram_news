export type ProductLabel = Readonly<{productName: string; dimension?: string}>;

const DIMENSION_SUFFIX = /^(.*?)\s+(\d+T?)\s*[*x×]\s*(\d+)\s*[*x×]\s*(\d+)$/u;

export const parseProductLabel = (name: string): ProductLabel => {
  const match = DIMENSION_SUFFIX.exec(name);
  if (!match) return {productName: name};
  const productName = match[1]?.trim() ?? '';
  if (!productName) return {productName: name};
  return {productName, dimension: `${match[2]}×${match[3]}×${match[4]}`};
};
