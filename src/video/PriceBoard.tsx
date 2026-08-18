export type PriceBoardProps = Readonly<{
  displayDate: string;
  items: readonly Readonly<{name: string; price: number}>[];
}>;

export const PriceBoard = (_props: PriceBoardProps) => null;
