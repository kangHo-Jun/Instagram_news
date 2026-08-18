export const VIDEO = {width: 1080, height: 1350, fps: 30, frames: 270} as const;
export const COLORS = {canvas: '#FFFFFF', board: '#D7FF64', ink: '#000000'} as const;
export const FONT_FAMILIES = {
  body: 'Inter Variable, Noto Sans KR Variable',
  caption: 'JetBrains Mono',
} as const;

export const BOARD_LAYOUT = {
  outerPadding: 48,
  innerPadding: 48,
  cornerRadius: 24,
} as const;

const BOARD_CONTENT_WIDTH = VIDEO.width - 2 * (BOARD_LAYOUT.outerPadding + BOARD_LAYOUT.innerPadding);

export const PRICE_ROW_LAYOUT = {
  gridTemplateColumns: '66% 34%',
  nameAvailableWidth: 520,
  nameMaxFontSize: 44,
  nameMinFontSize: 34,
  labelGap: 10,
  dimensionFontSize: 22,
  dimensionHorizontalPadding: 8,
  dimensionBorderWidth: 1,
  priceColumnWidth: BOARD_CONTENT_WIDTH * 0.34,
  priceFontSize: 56,
} as const;
