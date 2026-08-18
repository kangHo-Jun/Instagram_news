import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {PriceBoardView} from './PriceBoard';
import {fixtureProps} from './fixtures';

describe('PriceBoard', () => {
  it('contains the date and all nine product names', () => {
    const html = renderToStaticMarkup(<PriceBoardView {...fixtureProps} frame={269} />);

    expect(html).toContain('PRICE SNAPSHOT · 2026.08.18');
    for (const item of fixtureProps.items) expect(html).toContain(item.name);
  });
});
