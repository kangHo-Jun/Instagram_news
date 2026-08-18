import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {PriceBoardView} from './PriceBoard';
import {parseProductLabel} from '../domain/product-label';
import {fixtureProps} from './fixtures';

describe('PriceBoard', () => {
  it('contains the date and all nine product names', () => {
    const html = renderToStaticMarkup(<PriceBoardView {...fixtureProps} frame={269} />);

    expect(html).toContain('PRICE SNAPSHOT · 2026.08.18');
    for (const item of fixtureProps.items) {
      const label = parseProductLabel(item.name);
      expect(html).toContain(label.productName);
      if (label.dimension) expect(html).toContain(label.dimension);
    }
  });

  it('renders a dimension as a scoped, fixed-size, nonshrinking capsule beside a nonshrinking product', () => {
    const html = renderToStaticMarkup(<PriceBoardView
      displayDate="2026.08.18"
      items={[{name: '방부목 구조재 30*30*3600', price: 999999}]}
      frame={269}
    />);

    expect(html).toContain('방부목 구조재');
    expect(html).toContain('30×30×3600');
    expect(html).not.toContain('30*30*3600');
    expect(html).toMatch(
      /<span style="[^"]*font-weight:500;white-space:nowrap;flex:0 0 auto[^"]*">방부목 구조재<\/span>/,
    );
    expect(html).toMatch(
      /<span style="flex:0 0 auto;[^"]*border:1px solid #000000;border-radius:9999px;font-family:JetBrains Mono;font-size:22px;font-weight:500;line-height:1;white-space:nowrap">30×30×3600<\/span>/,
    );
    expect(html).not.toMatch(
      /<div style="display:flex;align-items:center;min-width:0;padding-right:24px;white-space:nowrap;overflow:hidden">/,
    );
  });

  it('keeps the price right-aligned and translates it behind the reveal mask', () => {
    const hiddenHtml = renderToStaticMarkup(<PriceBoardView
      displayDate="2026.08.18"
      items={[{name: '제품 1', price: 999999}]}
      frame={0}
    />);
    const revealedHtml = renderToStaticMarkup(<PriceBoardView
      displayDate="2026.08.18"
      items={[{name: '제품 1', price: 999999}]}
      frame={269}
    />);

    expect(hiddenHtml).toContain(
      '<div style="overflow:hidden;text-align:right"><div style="font-size:56px;font-weight:700;white-space:nowrap;transform:translateY(60px)">999,999원</div></div>',
    );
    expect(revealedHtml).toContain(
      '<div style="overflow:hidden;text-align:right"><div style="font-size:56px;font-weight:700;white-space:nowrap;transform:translateY(0px)">999,999원</div></div>',
    );
  });
});
