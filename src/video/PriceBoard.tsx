import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {PriceItem} from '../domain/price-snapshot';
import {BOARD_LAYOUT, COLORS, FONT_FAMILIES} from './constants';
import {PriceRow} from './PriceRow';

export type PriceBoardProps = Readonly<{
  displayDate: string;
  items: readonly PriceItem[];
}>;

export const PriceBoardView = ({displayDate, items, frame}: PriceBoardProps & {frame: number}) => (
  <AbsoluteFill style={{background: COLORS.canvas, padding: BOARD_LAYOUT.outerPadding, color: COLORS.ink}}>
    <main style={{
      height: '100%',
      borderRadius: BOARD_LAYOUT.cornerRadius,
      background: COLORS.board,
      padding: BOARD_LAYOUT.innerPadding,
      overflow: 'hidden',
    }}>
      <header style={{fontFamily: FONT_FAMILIES.caption, fontSize: 22, letterSpacing: 1.2, height: 94}}>
        PRICE SNAPSHOT · {displayDate}
      </header>
      <section>
        {items.map((item, index) => <PriceRow key={item.name} item={item} index={index} frame={frame} />)}
      </section>
    </main>
  </AbsoluteFill>
);

export const PriceBoard = (props: PriceBoardProps) => <PriceBoardView {...props} frame={useCurrentFrame()} />;
