import type {CSSProperties} from 'react';
import {formatWon, type PriceItem} from '../domain/price-snapshot';
import {parseProductLabel} from '../domain/product-label';
import {COLORS, FONT_FAMILIES, PRICE_ROW_LAYOUT} from './constants';
import {getRowMotion} from './timing';
import {getProductNameFontSize} from './text-fit';

export type PriceRowProps = Readonly<{
  item: PriceItem;
  index: number;
  frame: number;
}>;

export const PriceRow = ({item, index, frame}: PriceRowProps) => {
  const motion = getRowMotion(index, frame);
  const label = parseProductLabel(item.name);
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
      <div style={{
        display: 'flex',
        alignItems: 'center',
        minWidth: 0,
        paddingRight: 24,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
      }}>
        <span style={{
          fontSize: getProductNameFontSize(item.name),
          lineHeight: 1,
          fontWeight: 500,
          whiteSpace: 'nowrap',
        }}>
          {label.productName}
        </span>
        {label.dimension ? (
          <span style={{
            flex: '0 0 auto',
            marginLeft: PRICE_ROW_LAYOUT.labelGap,
            padding: `4px ${PRICE_ROW_LAYOUT.dimensionHorizontalPadding}px`,
            border: `${PRICE_ROW_LAYOUT.dimensionBorderWidth}px solid ${COLORS.ink}`,
            borderRadius: 9999,
            fontFamily: FONT_FAMILIES.caption,
            fontSize: PRICE_ROW_LAYOUT.dimensionFontSize,
            fontWeight: 500,
            lineHeight: 1,
            whiteSpace: 'nowrap',
          }}>{label.dimension}</span>
        ) : null}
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
