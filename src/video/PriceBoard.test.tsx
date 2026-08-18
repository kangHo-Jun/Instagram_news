import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {PriceBoardView} from './PriceBoard';
import {fixtureProps} from './fixtures';
import {assertNamesFit} from './text-fit';

describe('PriceBoard', () => {
  it('contains the date and all nine product names', () => {
    const html = renderToStaticMarkup(<PriceBoardView {...fixtureProps} frame={269} />);

    expect(html).toContain('PRICE SNAPSHOT · 2026.08.18');
    for (const item of fixtureProps.items) expect(html).toContain(item.name);
  });

  it('wraps longest accepted unbroken and mixed names without crossing into the price column', () => {
    const names = ['W'.repeat(30), `${'가'.repeat(15)}${'W'.repeat(15)}`];
    const items = names.map((name, index) => ({name, price: (index + 1) * 100}));
    expect(() => assertNamesFit(items)).not.toThrow();

    const html = renderToStaticMarkup(<PriceBoardView displayDate="2026.08.18" items={items} frame={269} />);

    for (const name of names) {
      expect(html).toMatch(new RegExp(`style="[^"]*overflow-wrap:anywhere[^"]*overflow:hidden[^"]*"[^>]*>${name}</div>`));
    }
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
