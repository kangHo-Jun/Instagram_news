import type {CSSProperties} from 'react';
import {formatWon, type PriceItem} from '../domain/price-snapshot';
import {FONT_FAMILIES, PRICE_ROW_LAYOUT} from './constants';
import {getRowMotion} from './timing';
import {getNameFontSize} from './text-fit';

export type PriceRowProps = Readonly<{
  item: PriceItem;
  index: number;
  frame: number;
}>;

export const PriceRow = ({item, index, frame}: PriceRowProps) => {
  const motion = getRowMotion(index, frame);
  const rowStyle: CSSProperties = {
    position: 'relative',
    display: 'grid',
    gridTemplateColumns: PRICE_ROW_LAYOUT.gridTemplateColumns,
    alignItems: 'center',
    minHeight: 116,
    opacity: motion.opacity,
    transform: `translateY(${motion.translateY}px)`,
    fontFamily: FONT_FAMILIES.body,
  };

  return (
    <div style={rowStyle}>
      <div
        style={{
          fontSize: getNameFontSize(item.name),
          lineHeight: 1.08,
          fontWeight: 500,
          paddingRight: 24,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflowWrap: 'anywhere',
          overflow: 'hidden',
        }}
      >
        {item.name}
      </div>
      <div style={{overflow: 'hidden', textAlign: 'right'}}>
        <div style={{
          fontSize: PRICE_ROW_LAYOUT.priceFontSize,
          fontWeight: 700,
          whiteSpace: 'nowrap',
          transform: `translateY(${(1 - motion.reveal) * 60}px)`,
        }}>
          {formatWon(item.price)}
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 1,
          background: '#000',
          transformOrigin: 'left',
          transform: `scaleX(${motion.reveal})`,
        }}
      />
    </div>
  );
};
