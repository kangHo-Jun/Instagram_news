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

  it('renders a dimension as a single-line mono capsule', () => {
    const html = renderToStaticMarkup(<PriceBoardView
      displayDate="2026.08.18"
      items={[{name: '방부목 구조재 30*30*3600', price: 999999}]}
      frame={269}
    />);

    expect(html).toContain('방부목 구조재');
    expect(html).toContain('30×30×3600');
    expect(html).not.toContain('30*30*3600');
    expect(html).toMatch(/font-family:JetBrains Mono/);
    expect(html).toMatch(/border:[^;]*solid/);
    expect(html).toMatch(/border-radius:9999px/);
    expect(html).toMatch(/white-space:nowrap/);
  });

  it('keeps an accepted formatted price on one line in the fixed price column', () => {
    const html = renderToStaticMarkup(<PriceBoardView
      displayDate="2026.08.18"
      items={[{name: '제품 1', price: 999999}]}
      frame={269}
    />);

    expect(html).toMatch(/style="[^"]*font-size:56px[^"]*white-space:nowrap[^"]*">999,999원<\/div>/);
  });
});
