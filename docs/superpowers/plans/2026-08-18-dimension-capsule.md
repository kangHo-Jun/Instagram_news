# Dimension Capsule Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 제품명 끝의 `30*30*3600` 치수를 작은 캡슐로 분리하고, 상품명·캡슐·가격을 모든 행에서 한 줄로 안전하게 표시한다.

**Architecture:** 치수 suffix 해석은 순수 도메인 함수 `parseProductLabel()`로 분리한다. 렌더와 사전 적합성 검사는 동일한 파싱 결과와 레이아웃 상수를 사용해 한 줄 계약을 공유하며, 기존 가격·타이밍·출력 파이프라인은 변경하지 않는다.

**Tech Stack:** TypeScript 7, React 19, Remotion 4, Vitest 4, React DOM static rendering.

**Spec:** `docs/superpowers/specs/2026-08-18-dimension-capsule-design.md`

## Global Constraints

- 제품명 끝의 3개 숫자 치수를 인식한다. 구분자는 `*`, `x`, `×`를 섞어 쓸 수 있고 앞뒤 공백은 선택이며, 첫 번째 숫자에만 대문자 `T` suffix를 허용한다.
- 모든 지원 구분자를 표시할 때 `×`로 정규화한다.
- 치수 문법은 상품명 prefix와 독립적으로 해석하며, 치수만 있는 행은 기존 상품명 검증이 한국어 행 번호 오류로 거부한다.
- 상품명과 치수 캡슐은 한 줄이며 생략, 줄바꿈, 가격 열 침범을 허용하지 않는다.
- 캡슐 크기는 고정하고 상품명만 승인된 최소 크기까지 축소한다.
- 최소 크기에서도 맞지 않으면 렌더 전에 한국어 행 번호 오류로 중단한다.
- 가격 크기·정렬·마스크 모션, 9초 타임라인, 출력 미디어 계약은 유지한다.
- 치수 형식이 없는 상품명도 한 줄 적합성 검사를 적용한다.

## Live-sheet compatibility ruling

- 실제 시트에서 `30x30x3600`, `30×30×3600`, `30 * 900 * 1800`, `30T x 900 x 1800`을 사용하므로 위 호환 문법을 정식 입력 계약으로 받아들인다.
- 이 판정은 일반 상품명 끝의 특이한 3부 숫자 코드를 치수로 분류할 수 있다는 비용을 수용한다. 표시 결과는 항상 `×`로 정규화한다.

---

## Planned File Structure

```text
src/domain/product-label.ts            # 치수 suffix 파싱과 표시용 × 변환
src/domain/product-label.test.ts       # 치수/비치수/경계 파싱 테스트
src/video/constants.ts                 # 한 줄 이름 열과 캡슐 레이아웃 토큰
src/video/text-fit.ts                  # 상품명+캡슐 공유 한 줄 폭 사전검사
src/video/text-fit.test.ts             # 허용/거부 폭과 행 번호 오류
src/video/PriceRow.tsx                 # 상품명과 치수 캡슐 렌더
src/video/PriceBoard.test.tsx          # 정적 마크업 스타일 계약
src/render/cli.ts                      # 기존 이름 적합성 호출을 행 번호 검사로 연결
src/render/cli.test.ts                 # 출력 생성 전 실패 보장
README.md                              # 치수 suffix 표기 규칙 운영 설명
```

### Task 1: Parse the Dimension Suffix

**Files:**
- Create: `src/domain/product-label.ts`
- Create: `src/domain/product-label.test.ts`

**Interfaces:**
- Consumes: raw `PriceItem.name` string.
- Produces: `ProductLabel`, `parseProductLabel(name: string): ProductLabel`.

- [ ] **Step 1: Write failing parser tests**

```ts
import {describe, expect, it} from 'vitest';
import {parseProductLabel} from './product-label';

describe('parseProductLabel', () => {
  it('extracts a trailing dimension and replaces stars for display', () => {
    expect(parseProductLabel('방부목 구조재 30*30*3600')).toEqual({
      productName: '방부목 구조재',
      dimension: '30×30×3600',
    });
  });

  it('preserves a product without a dimension suffix', () => {
    expect(parseProductLabel('일반 합판')).toEqual({productName: '일반 합판'});
  });

  it.each(['제품 30 * 30 * 3600', '제품 30*30', '제품 A*30*3600', '제품 30*30*3600 추가'])
    ('does not reinterpret a noncanonical suffix: %s', (name) => {
      expect(parseProductLabel(name)).toEqual({productName: name});
    });
});
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `npm test -- src/domain/product-label.test.ts`

Expected: FAIL because `src/domain/product-label.ts` does not exist.

- [ ] **Step 3: Implement the pure parser**

```ts
export type ProductLabel = Readonly<{productName: string; dimension?: string}>;

const DIMENSION_SUFFIX = /^(.*?)\s+(\d+)\*(\d+)\*(\d+)$/u;

export const parseProductLabel = (name: string): ProductLabel => {
  const match = DIMENSION_SUFFIX.exec(name);
  if (!match) return {productName: name};
  const productName = match[1]?.trim() ?? '';
  if (!productName) return {productName: name};
  return {productName, dimension: `${match[2]}×${match[3]}×${match[4]}`};
};
```

- [ ] **Step 4: Verify parser and full suite**

Run: `npm test -- src/domain/product-label.test.ts`

Expected: PASS.

Run: `npm test`

Expected: all existing and new tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/domain/product-label.ts src/domain/product-label.test.ts
git commit -m "feat: parse product dimension suffixes"
```

### Task 2: Share a One-Line Fit Contract Between Preflight and Rendering

**Files:**
- Modify: `src/video/constants.ts`
- Modify: `src/video/text-fit.ts`
- Modify: `src/video/text-fit.test.ts`
- Modify: `src/video/PriceRow.tsx`
- Modify: `src/video/PriceBoard.test.tsx`
- Modify: `src/render/cli.ts`
- Modify: `src/render/cli.test.ts`

**Interfaces:**
- Consumes: `parseProductLabel(name)`, `PriceItem[]`, existing `PRICE_ROW_LAYOUT`.
- Produces: `getProductNameFontSize(name: string): number`, `assertProductLabelsFit(items: readonly PriceItem[]): void`, and a one-line `PriceRow` label group.

- [ ] **Step 1: Write failing one-line fit tests**

Replace the two-line name expectations in `src/video/text-fit.test.ts` with explicit label boundaries:

```ts
import {assertProductLabelsFit, getProductNameFontSize} from './text-fit';

it('keeps the capsule fixed while shrinking a fitting product name', () => {
  const name = '방부목구조재긴 30*30*3600';
  expect(() => assertProductLabelsFit([{name, price: 100}])).not.toThrow();
  expect(getProductNameFontSize(name)).toBeGreaterThanOrEqual(34);
});

it('rejects an overlong label with its row number', () => {
  expect(() => assertProductLabelsFit([
    {name: '정상 제품 30*30*3600', price: 100},
    {name: `${'가'.repeat(80)} 30*30*3600`, price: 200},
  ])).toThrow('2행 제품명과 치수가 한 줄 표시 영역에 맞지 않습니다.');
});

it('applies the same one-line rule without a dimension', () => {
  expect(() => assertProductLabelsFit([{name: 'W'.repeat(80), price: 100}]))
    .toThrow('1행 제품명과 치수가 한 줄 표시 영역에 맞지 않습니다.');
});
```

Add a static markup test in `src/video/PriceBoard.test.tsx`:

```tsx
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
```

Update the existing “contains all names” assertion to compare the parsed display pieces rather than the raw `*` suffix so the later dimension fixture remains valid:

```tsx
for (const item of fixtureProps.items) {
  const label = parseProductLabel(item.name);
  expect(html).toContain(label.productName);
  if (label.dimension) expect(html).toContain(label.dimension);
}
```

- [ ] **Step 2: Write a failing orchestration test**

Add to `src/render/cli.test.ts`:

```ts
const validDependencies = () => ({
  now: () => new Date('2026-08-17T15:30:00Z'),
  fetchRows: async () => rows(),
  exists: () => false,
  makeOutputDirectory: async () => undefined,
  render: async () => undefined,
  probe: async () => ({video: {codec: 'h264', width: 1080, height: 1350, fps: 30}, audioCount: 0, duration: 9}),
  publish: async () => undefined,
  remove: async () => undefined,
});

it('rejects an overflowing one-line label before creating output', async () => {
  const makeOutputDirectory = vi.fn(async () => undefined);
  const render = vi.fn(async () => undefined);
  await expect(runRender({
    ...validDependencies(),
    fetchRows: async () => [[`${'가'.repeat(80)} 30*30*3600`, '100'], ...rows().slice(1)],
    makeOutputDirectory,
    render,
  })).rejects.toThrow('1행 제품명과 치수가 한 줄 표시 영역에 맞지 않습니다.');
  expect(makeOutputDirectory).not.toHaveBeenCalled();
  expect(render).not.toHaveBeenCalled();
});
```

Use this local helper only in tests; do not export production dependencies.

- [ ] **Step 3: Run focused tests and verify RED**

Run: `npm test -- src/video/text-fit.test.ts src/video/PriceBoard.test.tsx src/render/cli.test.ts`

Expected: FAIL because the new one-line API and capsule markup do not exist.

- [ ] **Step 4: Add shared layout constants**

Extend `PRICE_ROW_LAYOUT` in `src/video/constants.ts`:

```ts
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
```

- [ ] **Step 5: Implement conservative one-line preflight**

In `src/video/text-fit.ts`, parse the label once, estimate the product and fixed capsule widths, and select only the product font size:

```ts
import {parseProductLabel} from '../domain/product-label';

const textWidth = (text: string, fontSize: number) => nameWidthInEm(text) * fontSize;

const dimensionWidth = (dimension: string | undefined) => dimension === undefined ? 0 :
  textWidth(dimension, PRICE_ROW_LAYOUT.dimensionFontSize) +
  PRICE_ROW_LAYOUT.dimensionHorizontalPadding * 2 +
  PRICE_ROW_LAYOUT.dimensionBorderWidth * 2 +
  PRICE_ROW_LAYOUT.labelGap;

export const getProductNameFontSize = (name: string): number => {
  const label = parseProductLabel(name);
  const fixedWidth = dimensionWidth(label.dimension);
  for (let size = PRICE_ROW_LAYOUT.nameMaxFontSize; size >= PRICE_ROW_LAYOUT.nameMinFontSize; size -= 1) {
    if (textWidth(label.productName, size) + fixedWidth <= PRICE_ROW_LAYOUT.nameAvailableWidth) return size;
  }
  throw new Error('제품명과 치수가 한 줄 표시 영역에 맞지 않습니다.');
};

export const assertProductLabelsFit = (items: readonly PriceItem[]): void => {
  items.forEach((item, index) => {
    try {
      getProductNameFontSize(item.name);
    } catch {
      throw new Error(`${index + 1}행 제품명과 치수가 한 줄 표시 영역에 맞지 않습니다: ${item.name}`);
    }
  });
};
```

Remove the old two-line `getNameFontSize`/`assertNamesFit` exports and update `runRender()` to call `assertProductLabelsFit(snapshot.items)` before output path creation.

- [ ] **Step 6: Render the label and capsule with the same contract**

In `src/video/PriceRow.tsx`, parse once and replace the clamped name block:

```tsx
const label = parseProductLabel(item.name);

<div style={{display: 'flex', alignItems: 'center', minWidth: 0, paddingRight: 24, whiteSpace: 'nowrap', overflow: 'hidden'}}>
  <span style={{fontSize: getProductNameFontSize(item.name), lineHeight: 1, fontWeight: 500, whiteSpace: 'nowrap'}}>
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
```

Keep the existing price and divider markup unchanged.

- [ ] **Step 7: Verify focused tests, full suite, and type safety**

Run: `npm test -- src/video/text-fit.test.ts src/video/PriceBoard.test.tsx src/render/cli.test.ts`

Expected: PASS.

Run: `npm test`

Expected: all tests PASS.

Run: `npm run typecheck`

Expected: PASS with zero diagnostics.

- [ ] **Step 8: Commit**

```bash
git add src/video/constants.ts src/video/text-fit.ts src/video/text-fit.test.ts src/video/PriceRow.tsx src/video/PriceBoard.test.tsx src/render/cli.ts src/render/cli.test.ts
git commit -m "feat: render dimensions as one-line capsules"
```

### Task 3: Verify Real Data and Document the Sheet Convention

**Files:**
- Modify: `README.md`
- Modify: `src/video/fixtures.ts`

**Interfaces:**
- Consumes: completed parser, one-line preflight, Remotion composition, public Google Sheet.
- Produces: operator documentation, five checkpoint PNGs, and a newly verified live MP4.

- [ ] **Step 1: Add representative dimensions to the checkpoint fixture**

Replace the fixture item name with deterministic dimension data:

```ts
export const fixtureProps = {
  displayDate: '2026.08.18',
  items: Array.from({length: 9}, (_, index) => ({
    name: `테스트 제품 ${index + 1} ${20 + index}*${30 + index}*3600`,
    price: (index + 1) * 10000,
  })),
};
```

- [ ] **Step 2: Document the dimension convention**

Add under the README operating instructions:

```markdown
## Product dimensions

Put an optional dimension at the end of a product name as `30*30*3600` with no spaces around `*`. The video displays it as a smaller `30×30×3600` capsule on the same line. If the product name and capsule cannot fit safely, rendering stops instead of wrapping or truncating the label.
```

- [ ] **Step 3: Run complete automated verification**

Run: `npm test`

Expected: all tests PASS with zero failures.

Run: `npm run typecheck`

Expected: PASS with zero diagnostics.

- [ ] **Step 4: Render and inspect all checkpoints**

Run: `npm run render:checkpoints`

Inspect frames `000`, `054`, `096`, `138`, and `269`. Confirm row counts `0/3/6/9/9`; each fixture dimension is an outlined capsule, every label remains one line, and prices retain one right edge.

- [ ] **Step 5: Render the live sheet without overwriting the reviewed file**

Move the exact existing reviewed `output/price-card-2026-08-18.mp4` to a unique preserved path outside `output/`, then run:

Run: `npm run render`

Expected: a new `output/price-card-2026-08-18.mp4` is created from the live sheet. If any source name violates the one-line rule, report its Korean row error and adjust only the approved fit tokens—not the sheet data and not by truncating.

- [ ] **Step 6: Verify the media contract**

Run:

```bash
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,avg_frame_rate -show_entries format=duration -of json output/price-card-2026-08-18.mp4
```

Expected: one H.264 video stream, no audio, `1080×1350`, `30/1`, duration `8.95–9.05` seconds.

- [ ] **Step 7: Commit documentation and fixture changes**

```bash
git add README.md src/video/fixtures.ts
git commit -m "docs: explain dimension capsule input"
```
