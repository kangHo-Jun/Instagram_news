# Price Board Motion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 공개 Google Sheets의 제품 가격 9개를 검증해 하나의 보드에 순차 누적되는 인스타그램용 9초 MP4를 `npm run render`로 생성한다.

**Architecture:** 데이터 수집·도메인 검증·날짜·모션 타이밍·Remotion 표현·원자적 렌더 오케스트레이션을 각각 작은 TypeScript 모듈로 분리한다. 순수 함수는 Vitest로 TDD하고, Remotion은 검증된 `PriceBoardProps`만 입력받으며, 최종 단계에서 checkpoint PNG와 `ffprobe`로 실제 미디어를 검증한다.

**Tech Stack:** Node.js 24+, npm 11+, TypeScript 7.0.2, React 19.2.8, Remotion 4.0.512, Vitest 4.1.10, csv-parse 7.0.2, tsx 4.23.12, FFmpeg/ffprobe 9.0, Fontsource 5.3.0.

**Spec:** `docs/superpowers/specs/2026-08-18-price-board-motion-design.md`

## Global Constraints

- 출력은 `1080×1350`, 30fps, 270프레임, 약 9초, H.264 MP4, 무음이다.
- 데이터는 spreadsheet `1cSF1cyHLVUAxCd3N0ND9PupKW3Kdkb9cvTyBiNzh_0s`, tab `시트1`, range `A1:B10`에서 읽는다.
- 첫 9행은 제품명과 양의 원 단위 정수 가격이어야 하며 10행은 비어 있어야 한다.
- 쉼표가 있는 정수 가격은 허용하지만 `원`, `₩`, 소수, 0, 음수, 기타 문자는 거부한다.
- 영상은 빈 보드에서 시작해 4.60초까지 9개 가격 항목이 누적되고, 9.00초까지 완성 보드를 유지한다.
- 기존 `output/price-card-YYYY-MM-DD.mp4`는 덮어쓰거나 삭제하지 않는다.
- 네트워크·검증·서체·레이아웃·렌더·미디어 검증 실패 시 종료 코드 `1`로 끝내고 이전 데이터로 대체하지 않는다.
- 라틴·숫자는 Inter Variable, 한글 fallback은 Noto Sans KR Variable, 캡션은 JetBrains Mono를 프로젝트 자산으로 고정한다.

---

## Planned File Structure

```text
package.json                         # scripts and pinned dependencies
tsconfig.json                        # strict TypeScript configuration
remotion.config.ts                   # Remotion output defaults
.gitignore                           # generated output and local noise
src/index.ts                         # Remotion entry point
src/Root.tsx                         # composition registration
src/domain/price-snapshot.ts         # parsing, validation, formatting types
src/domain/price-snapshot.test.ts
src/data/sheet-data.ts               # CSV URL and network fetch boundary
src/data/sheet-data.test.ts
src/time/korea-date.ts               # Asia/Seoul display/file dates
src/time/korea-date.test.ts
src/video/constants.ts               # canvas, frames, palette, font stacks
src/video/timing.ts                   # per-row frame timing
src/video/timing.test.ts
src/video/text-fit.ts                 # conservative two-line preflight
src/video/text-fit.test.ts
src/video/PriceRow.tsx                # one animated product/price row
src/video/PriceBoard.tsx              # board composition
src/video/fixtures.ts                 # Studio/test props only
src/render/cli.ts                     # fetch, preflight, atomic render, verify
src/render/output-path.ts             # non-overwrite output reservation
src/render/output-path.test.ts
src/render/media-info.ts              # ffprobe parsing and validation
src/render/media-info.test.ts
scripts/render-checkpoints.ts         # five PNG checkpoints
README.md                             # setup, preview, render, failure behavior
```

### Task 1: Establish the Typed Remotion Project and Fixed Font Assets

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `remotion.config.ts`
- Create: `.gitignore`
- Create: `src/index.ts`
- Create: `src/Root.tsx`
- Create: `src/video/constants.ts`
- Create: `src/video/fixtures.ts`
- Test: `src/video/constants.test.ts`

**Interfaces:**
- Produces: `VIDEO`, `COLORS`, and `FONT_FAMILIES` constants; `PriceBoardProps` fixture shape used by later video tasks.
- Consumes: none.

- [ ] **Step 1: Write the failing constants test**

```ts
// src/video/constants.test.ts
import {describe, expect, it} from 'vitest';
import {COLORS, FONT_FAMILIES, VIDEO} from './constants';

describe('video constants', () => {
  it('locks the approved output contract', () => {
    expect(VIDEO).toEqual({width: 1080, height: 1350, fps: 30, frames: 270});
    expect(COLORS).toEqual({canvas: '#FFFFFF', board: '#D7FF64', ink: '#000000'});
    expect(FONT_FAMILIES.body).toContain('Noto Sans KR Variable');
    expect(FONT_FAMILIES.caption).toBe('JetBrains Mono');
  });
});
```

- [ ] **Step 2: Create package metadata and install pinned dependencies**

```json
{
  "name": "instagram-price-board",
  "private": true,
  "type": "module",
  "scripts": {
    "studio": "remotion studio src/index.ts",
    "test": "vitest run",
    "typecheck": "tsc --noEmit",
    "render": "tsx src/render/cli.ts",
    "render:checkpoints": "tsx scripts/render-checkpoints.ts"
  },
  "dependencies": {
    "@fontsource-variable/inter": "5.3.0",
    "@fontsource-variable/noto-sans-kr": "5.3.0",
    "@fontsource/jetbrains-mono": "5.3.0",
    "@remotion/bundler": "4.0.512",
    "@remotion/cli": "4.0.512",
    "@remotion/renderer": "4.0.512",
    "csv-parse": "7.0.2",
    "react": "19.2.8",
    "react-dom": "19.2.8",
    "remotion": "4.0.512"
  },
  "devDependencies": {
    "@types/node": "^24.0.0",
    "@types/react": "19.2.18",
    "tsx": "4.23.12",
    "typescript": "7.0.2",
    "vitest": "4.1.10"
  }
}
```

Run: `npm install`

- [ ] **Step 3: Run the test to verify the missing module failure**

Run: `npm test -- src/video/constants.test.ts`

Expected: FAIL because `src/video/constants.ts` does not exist.

- [ ] **Step 4: Add strict TypeScript and Remotion configuration**

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "skipLibCheck": true,
    "types": ["node", "vitest/globals"]
  },
  "include": ["src", "scripts", "remotion.config.ts"]
}
```

```ts
// remotion.config.ts
import {Config} from '@remotion/cli/config';
Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(false);
```

```gitignore
# .gitignore
node_modules/
output/
.DS_Store
*.tmp.mp4
```

- [ ] **Step 5: Implement constants, font imports, fixture, and composition shell**

```ts
// src/video/constants.ts
export const VIDEO = {width: 1080, height: 1350, fps: 30, frames: 270} as const;
export const COLORS = {canvas: '#FFFFFF', board: '#D7FF64', ink: '#000000'} as const;
export const FONT_FAMILIES = {
  body: 'Inter Variable, Noto Sans KR Variable',
  caption: 'JetBrains Mono',
} as const;
```

```ts
// src/video/fixtures.ts
export const fixtureProps = {
  displayDate: '2026.08.18',
  items: Array.from({length: 9}, (_, index) => ({
    name: `테스트 제품 ${index + 1}`,
    price: (index + 1) * 10000,
  })),
};
```

```tsx
// src/Root.tsx
import '@fontsource-variable/inter';
import '@fontsource-variable/noto-sans-kr';
import '@fontsource/jetbrains-mono/400.css';
import {Composition} from 'remotion';
import {VIDEO} from './video/constants';
import {fixtureProps} from './video/fixtures';
import {PriceBoard} from './video/PriceBoard';

export const RemotionRoot = () => (
  <Composition
    id="PriceBoard"
    component={PriceBoard}
    width={VIDEO.width}
    height={VIDEO.height}
    fps={VIDEO.fps}
    durationInFrames={VIDEO.frames}
    defaultProps={fixtureProps}
  />
);
```

```ts
// src/index.ts
import {registerRoot} from 'remotion';
import {RemotionRoot} from './Root';
registerRoot(RemotionRoot);
```

```tsx
// src/video/PriceBoard.tsx — Task 5 replaces this shell
export type PriceBoardProps = Readonly<{
  displayDate: string;
  items: readonly Readonly<{name: string; price: number}>[];
}>;
export const PriceBoard = (_props: PriceBoardProps) => null;
```

- [ ] **Step 6: Verify foundation**

Run: `npm test -- src/video/constants.test.ts`

Expected: PASS.

Run: `npm run typecheck`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json tsconfig.json remotion.config.ts .gitignore src/index.ts src/Root.tsx src/video/constants.ts src/video/constants.test.ts src/video/fixtures.ts src/video/PriceBoard.tsx
git commit -m "chore: scaffold Remotion price board"
```

### Task 2: Parse and Validate the Nine-Item Price Snapshot

**Files:**
- Create: `src/domain/price-snapshot.ts`
- Test: `src/domain/price-snapshot.test.ts`

**Interfaces:**
- Produces: `PriceItem`, `PriceSnapshot`, `parsePriceSnapshot(rows: readonly string[][]): PriceSnapshot`, and `formatWon(price: number): string`.
- Consumes: raw rows from Task 3.

- [ ] **Step 1: Write failing domain tests**

```ts
// src/domain/price-snapshot.test.ts
import {describe, expect, it} from 'vitest';
import {formatWon, parsePriceSnapshot} from './price-snapshot';

const validRows = Array.from({length: 9}, (_, index) => [`제품 ${index + 1}`, `${(index + 1) * 100}`]);

describe('parsePriceSnapshot', () => {
  it('preserves nine rows and normalizes comma prices', () => {
    const rows = validRows.map((row) => [...row]);
    rows[0]![1] = '100,000';
    const result = parsePriceSnapshot(rows);
    expect(result.items).toHaveLength(9);
    expect(result.items[0]).toEqual({name: '제품 1', price: 100000});
  });

  it.each([
    ['blank name', [[' ', '100'], ...validRows.slice(1)]],
    ['zero', [['제품 1', '0'], ...validRows.slice(1)]],
    ['negative', [['제품 1', '-1'], ...validRows.slice(1)]],
    ['decimal', [['제품 1', '1.5'], ...validRows.slice(1)]],
    ['currency text', [['제품 1', '100원'], ...validRows.slice(1)]],
    ['too few', validRows.slice(0, 8)],
    ['extra row', [...validRows, ['제품 10', '1000']]],
    ['duplicate', [['제품 2', '100'], ...validRows.slice(1)]],
  ])('rejects %s', (_label, rows) => {
    expect(() => parsePriceSnapshot(rows)).toThrow();
  });
});

it('formats won without changing the value', () => {
  expect(formatWon(100000)).toBe('100,000원');
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test -- src/domain/price-snapshot.test.ts`

Expected: FAIL because the module does not exist.

- [ ] **Step 3: Implement the minimal domain boundary**

```ts
// src/domain/price-snapshot.ts
export type PriceItem = Readonly<{name: string; price: number}>;
export type PriceSnapshot = Readonly<{items: readonly PriceItem[]}>;

const parseWon = (value: string, rowNumber: number): number => {
  const normalized = value.trim().replaceAll(',', '');
  if (!/^[1-9]\d*$/.test(normalized)) {
    throw new Error(`${rowNumber}행 가격은 양의 원 단위 정수여야 합니다: ${value}`);
  }
  const price = Number(normalized);
  if (!Number.isSafeInteger(price)) throw new Error(`${rowNumber}행 가격이 너무 큽니다.`);
  return price;
};

export const parsePriceSnapshot = (rows: readonly string[][]): PriceSnapshot => {
  if (rows.length < 9) throw new Error(`가격 행이 9개보다 적습니다: ${rows.length}개`);
  const tenth = rows[9];
  if (tenth?.some((cell) => cell.trim() !== '')) throw new Error('10행에 초과 데이터가 있습니다.');
  const source = rows.slice(0, 9);
  const items = source.map((row, index) => {
    const name = (row[0] ?? '').trim();
    if (!name) throw new Error(`${index + 1}행 제품명이 비어 있습니다.`);
    return {name, price: parseWon(row[1] ?? '', index + 1)};
  });
  const names = new Set(items.map(({name}) => name));
  if (names.size !== 9) throw new Error('중복 제품명이 있습니다.');
  return {items};
};

export const formatWon = (price: number): string => `${price.toLocaleString('ko-KR')}원`;
```

- [ ] **Step 4: Run tests and typecheck**

Run: `npm test -- src/domain/price-snapshot.test.ts && npm run typecheck`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/domain/price-snapshot.ts src/domain/price-snapshot.test.ts
git commit -m "feat: validate price snapshots"
```

### Task 3: Fetch the Bounded Google Sheets CSV

**Files:**
- Create: `src/data/sheet-data.ts`
- Test: `src/data/sheet-data.test.ts`

**Interfaces:**
- Produces: `buildSheetCsvUrl(): string` and `fetchSheetRows(fetchImpl?: typeof fetch): Promise<string[][]>`.
- Consumes: Google Sheet constants and `csv-parse/sync`.

- [ ] **Step 1: Write failing URL and fetch tests**

```ts
// src/data/sheet-data.test.ts
import {describe, expect, it, vi} from 'vitest';
import {buildSheetCsvUrl, fetchSheetRows} from './sheet-data';

it('builds the exact bounded CSV URL', () => {
  const url = new URL(buildSheetCsvUrl());
  expect(url.pathname).toContain('1cSF1cyHLVUAxCd3N0ND9PupKW3Kdkb9cvTyBiNzh_0s');
  expect(url.searchParams.get('sheet')).toBe('시트1');
  expect(url.searchParams.get('range')).toBe('A1:B10');
});

it('parses quoted CSV rows', async () => {
  const fetchImpl = vi.fn(async () => new Response('"제품, 대형","100,000"\n제품 2,200'));
  await expect(fetchSheetRows(fetchImpl as typeof fetch)).resolves.toEqual([
    ['제품, 대형', '100,000'],
    ['제품 2', '200'],
  ]);
});

it('fails without substituting data when the request fails', async () => {
  const fetchImpl = vi.fn(async () => new Response('forbidden', {status: 403}));
  await expect(fetchSheetRows(fetchImpl as typeof fetch)).rejects.toThrow('403');
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test -- src/data/sheet-data.test.ts`

Expected: FAIL because the module does not exist.

- [ ] **Step 3: Implement URL construction and strict fetch**

```ts
// src/data/sheet-data.ts
import {parse} from 'csv-parse/sync';

const SPREADSHEET_ID = '1cSF1cyHLVUAxCd3N0ND9PupKW3Kdkb9cvTyBiNzh_0s';

export const buildSheetCsvUrl = (): string => {
  const url = new URL(`https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq`);
  url.searchParams.set('tqx', 'out:csv');
  url.searchParams.set('sheet', '시트1');
  url.searchParams.set('range', 'A1:B10');
  return url.toString();
};

export const fetchSheetRows = async (fetchImpl: typeof fetch = fetch): Promise<string[][]> => {
  const response = await fetchImpl(buildSheetCsvUrl(), {redirect: 'follow'});
  if (!response.ok) throw new Error(`Google Sheets CSV 요청 실패: HTTP ${response.status}`);
  const body = await response.text();
  return parse(body, {bom: true, relax_column_count: true, skip_empty_lines: false});
};
```

- [ ] **Step 4: Verify tests and a live bounded read**

Run: `npm test -- src/data/sheet-data.test.ts`

Expected: PASS.

Run: `node --import tsx -e "import('./src/data/sheet-data.ts').then(async m => console.log((await m.fetchSheetRows()).length))"`

Expected: prints `9` or `10`, never silently returns fixture data.

- [ ] **Step 5: Commit**

```bash
git add src/data/sheet-data.ts src/data/sheet-data.test.ts
git commit -m "feat: fetch bounded Google Sheets CSV"
```

### Task 4: Lock Korean Dates, Motion Timing, and Text-Fit Preflight

**Files:**
- Create: `src/time/korea-date.ts`
- Test: `src/time/korea-date.test.ts`
- Create: `src/video/timing.ts`
- Test: `src/video/timing.test.ts`
- Create: `src/video/text-fit.ts`
- Test: `src/video/text-fit.test.ts`

**Interfaces:**
- Produces: `getKoreaDate(now): {displayDate: string; fileDate: string}`, `getRowMotion(index, frame)`, `getNameFontSize(name)`, and `assertNamesFit(items)`.
- Consumes: `PriceItem` from Task 2 and `VIDEO.fps` from Task 1.

- [ ] **Step 1: Write failing date, timing, and overflow tests**

```ts
// src/time/korea-date.test.ts
import {expect, it} from 'vitest';
import {getKoreaDate} from './korea-date';

it('formats the date in Asia/Seoul across UTC midnight', () => {
  expect(getKoreaDate(new Date('2026-08-17T15:30:00Z'))).toEqual({
    displayDate: '2026.08.18', fileDate: '2026-08-18',
  });
});
```

```ts
// src/video/timing.test.ts
import {expect, it} from 'vitest';
import {getRowMotion} from './timing';

it('starts rows every 14 frames after frame 12', () => {
  expect(getRowMotion(0, 11).opacity).toBe(0);
  expect(getRowMotion(0, 26).opacity).toBe(1);
  expect(getRowMotion(8, 138).opacity).toBe(1);
  expect(getRowMotion(8, 269).opacity).toBe(1);
});
```

```ts
// src/video/text-fit.test.ts
import {expect, it} from 'vitest';
import {assertNamesFit, getNameFontSize} from './text-fit';

it('accepts the longest current sheet name', () => {
  expect(() => assertNamesFit([{name: '* 8.5T 4*8 동남아산 (고급)', price: 111}])).not.toThrow();
  expect(getNameFontSize('* 8.5T 4*8 동남아산 (고급)')).toBeGreaterThanOrEqual(34);
});

it('rejects a name that cannot fit two lines at 34px', () => {
  expect(() => assertNamesFit([{name: '가'.repeat(80), price: 100}])).toThrow('제품명이 너무 깁니다');
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test -- src/time/korea-date.test.ts src/video/timing.test.ts src/video/text-fit.test.ts`

Expected: FAIL because all three modules are missing.

- [ ] **Step 3: Implement deterministic date and motion functions**

```ts
// src/time/korea-date.ts
export const getKoreaDate = (now = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const value = Object.fromEntries(parts.map(({type, value}) => [type, value]));
  return {
    displayDate: `${value.year}.${value.month}.${value.day}`,
    fileDate: `${value.year}-${value.month}-${value.day}`,
  };
};
```

```ts
// src/video/timing.ts
import {Easing, interpolate} from 'remotion';
const FIRST_ROW_FRAME = 12;
const ROW_INTERVAL = 14;
const ENTER_FRAMES = 11;

export const getRowMotion = (index: number, frame: number) => {
  const start = FIRST_ROW_FRAME + index * ROW_INTERVAL;
  const progress = interpolate(frame, [start, start + ENTER_FRAMES], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
  });
  return {opacity: progress, translateY: (1 - progress) * 48, reveal: progress};
};
```

- [ ] **Step 4: Implement conservative two-line name fitting**

```ts
// src/video/text-fit.ts
import type {PriceItem} from '../domain/price-snapshot';

const emWidth = (character: string) => {
  if (/\s/u.test(character)) return 0.33;
  if (/[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF\uFF01-\uFF60\uFFE0-\uFFE6]/u.test(character)) return 1;
  return 0.58;
};

const nameWidthInEm = (name: string) => [...name].reduce((sum, char) => sum + emWidth(char), 0);

export const getNameFontSize = (name: string): number => {
  const availableWidth = 520;
  const required = nameWidthInEm(name);
  for (let size = 44; size >= 34; size -= 1) {
    if (required <= (availableWidth / size) * 2) return size;
  }
  throw new Error(`제품명이 너무 깁니다: ${name}`);
};

export const assertNamesFit = (items: readonly PriceItem[]): void => {
  for (const item of items) {
    getNameFontSize(item.name);
  }
};
```

- [ ] **Step 5: Verify and commit**

Run: `npm test -- src/time/korea-date.test.ts src/video/timing.test.ts src/video/text-fit.test.ts && npm run typecheck`

Expected: PASS.

```bash
git add src/time src/video/timing.ts src/video/timing.test.ts src/video/text-fit.ts src/video/text-fit.test.ts
git commit -m "feat: add date timing and layout preflight"
```

### Task 5: Build the Price Row and Accumulating Board Composition

**Files:**
- Create: `src/video/PriceRow.tsx`
- Modify: `src/video/PriceBoard.tsx`
- Modify: `src/video/fixtures.ts`
- Test: `src/video/PriceBoard.test.tsx`

**Interfaces:**
- Produces: `PriceBoard(props: PriceBoardProps)` Remotion composition and `PriceRow` presentational unit.
- Consumes: `PriceItem`, `formatWon`, `getRowMotion`, constants, and fixed fonts from Tasks 1–4.

- [ ] **Step 1: Write a failing static-structure test**

```tsx
// src/video/PriceBoard.test.tsx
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
```

- [ ] **Step 2: Run the test to verify failure**

Run: `npm test -- src/video/PriceBoard.test.tsx`

Expected: FAIL because the placeholder has no board content.

- [ ] **Step 3: Implement `PriceRow` with approved motion**

```tsx
// src/video/PriceRow.tsx
import type {CSSProperties} from 'react';
import {formatWon, type PriceItem} from '../domain/price-snapshot';
import {FONT_FAMILIES} from './constants';
import {getRowMotion} from './timing';
import {getNameFontSize} from './text-fit';

export const PriceRow = ({item, index, frame}: {item: PriceItem; index: number; frame: number}) => {
  const motion = getRowMotion(index, frame);
  const rowStyle: CSSProperties = {
    position: 'relative',
    display: 'grid', gridTemplateColumns: '66% 34%', alignItems: 'center',
    minHeight: 116, opacity: motion.opacity, transform: `translateY(${motion.translateY}px)`,
    fontFamily: FONT_FAMILIES.body,
  };
  return (
    <div style={rowStyle}>
      <div style={{fontSize: getNameFontSize(item.name), lineHeight: 1.08, fontWeight: 500, paddingRight: 24, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical'}}>{item.name}</div>
      <div style={{overflow: 'hidden', textAlign: 'right'}}>
        <div style={{fontSize: 56, fontWeight: 700, transform: `translateY(${(1 - motion.reveal) * 60}px)`}}>
          {formatWon(item.price)}
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 1, background: '#000', transformOrigin: 'left', transform: `scaleX(${motion.reveal})`}} />
    </div>
  );
};
```

- [ ] **Step 4: Implement the board and test-only frame override**

```tsx
// src/video/PriceBoard.tsx
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {PriceItem} from '../domain/price-snapshot';
import {COLORS, FONT_FAMILIES} from './constants';
import {PriceRow} from './PriceRow';

export type PriceBoardProps = Readonly<{
  displayDate: string;
  items: readonly PriceItem[];
}>;

export const PriceBoardView = ({displayDate, items, frame}: PriceBoardProps & {frame: number}) => {
  return (
    <AbsoluteFill style={{background: COLORS.canvas, padding: 48, color: COLORS.ink}}>
      <main style={{height: '100%', borderRadius: 24, background: COLORS.board, padding: 48, overflow: 'hidden'}}>
        <header style={{fontFamily: FONT_FAMILIES.caption, fontSize: 22, letterSpacing: 1.2, height: 94}}>
          PRICE SNAPSHOT · {displayDate}
        </header>
        <section>{items.map((item, index) => <PriceRow key={item.name} item={item} index={index} frame={frame} />)}</section>
      </main>
    </AbsoluteFill>
  );
};

export const PriceBoard = (props: PriceBoardProps) => <PriceBoardView {...props} frame={useCurrentFrame()} />;
```

- [ ] **Step 5: Verify the composition**

Run: `npm test -- src/video/PriceBoard.test.tsx && npm run typecheck`

Expected: PASS.

Run: `npm run studio`

Expected: Studio opens `PriceBoard`, shows 1080×1350, and scrubbing to frame 269 shows all nine rows.

- [ ] **Step 6: Commit**

```bash
git add src/video/PriceRow.tsx src/video/PriceBoard.tsx src/video/PriceBoard.test.tsx src/video/fixtures.ts
git commit -m "feat: animate accumulating price board"
```

### Task 6: Protect Output Paths and Validate ffprobe Metadata

**Files:**
- Create: `src/render/output-path.ts`
- Test: `src/render/output-path.test.ts`
- Create: `src/render/media-info.ts`
- Test: `src/render/media-info.test.ts`

**Interfaces:**
- Produces: `getOutputPaths(fileDate, exists)`, `parseFfprobe(json)`, and `assertMediaContract(info)`.
- Consumes: file date from Task 4 and JSON emitted by `ffprobe`.

- [ ] **Step 1: Write failing output-preservation and media tests**

```ts
// src/render/output-path.test.ts
import {expect, it} from 'vitest';
import {getOutputPaths} from './output-path';

it('refuses to overwrite a same-day final output', () => {
  expect(() => getOutputPaths('2026-08-18', () => true)).toThrow('이미 존재');
});

it('uses a distinct temporary path', () => {
  const paths = getOutputPaths('2026-08-18', () => false);
  expect(paths.final).toBe('output/price-card-2026-08-18.mp4');
  expect(paths.temporary).not.toBe(paths.final);
});
```

```ts
// src/render/media-info.test.ts
import {expect, it} from 'vitest';
import {assertMediaContract, parseFfprobe} from './media-info';

it('accepts the approved silent H.264 contract', () => {
  const info = parseFfprobe(JSON.stringify({
    streams: [{codec_type: 'video', codec_name: 'h264', width: 1080, height: 1350, avg_frame_rate: '30/1'}],
    format: {duration: '9.000000'},
  }));
  expect(() => assertMediaContract(info)).not.toThrow();
});

it('rejects an audio stream', () => {
  const info = parseFfprobe(JSON.stringify({streams: [{codec_type: 'audio'}], format: {duration: '9'}}));
  expect(() => assertMediaContract(info)).toThrow('오디오');
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test -- src/render/output-path.test.ts src/render/media-info.test.ts`

Expected: FAIL because both modules are missing.

- [ ] **Step 3: Implement non-overwrite paths and strict media assertions**

```ts
// src/render/output-path.ts
import {existsSync} from 'node:fs';
export const getOutputPaths = (fileDate: string, exists = existsSync) => {
  const final = `output/price-card-${fileDate}.mp4`;
  if (exists(final)) throw new Error(`오늘의 결과물이 이미 존재합니다: ${final}`);
  return {final, temporary: `output/.price-card-${fileDate}-${process.pid}.tmp.mp4`};
};
```

```ts
// src/render/media-info.ts
export type MediaInfo = Readonly<{video?: {codec: string; width: number; height: number; fps: number}; audioCount: number; duration: number}>;
export const parseFfprobe = (json: string): MediaInfo => {
  const raw = JSON.parse(json) as {streams?: Array<Record<string, unknown>>; format?: {duration?: string}};
  const streams = raw.streams ?? [];
  const video = streams.find((stream) => stream.codec_type === 'video');
  const [numerator, denominator] = String(video?.avg_frame_rate ?? '0/1').split('/').map(Number);
  return {
    video: video ? {codec: String(video.codec_name), width: Number(video.width), height: Number(video.height), fps: numerator! / denominator!} : undefined,
    audioCount: streams.filter((stream) => stream.codec_type === 'audio').length,
    duration: Number(raw.format?.duration),
  };
};
export const assertMediaContract = (info: MediaInfo) => {
  if (!info.video || info.video.codec !== 'h264') throw new Error('H.264 비디오 스트림이 아닙니다.');
  if (info.video.width !== 1080 || info.video.height !== 1350) throw new Error('해상도가 1080×1350이 아닙니다.');
  if (info.video.fps !== 30) throw new Error('프레임률이 30fps가 아닙니다.');
  if (Math.abs(info.duration - 9) > 0.05) throw new Error('영상 길이가 9초가 아닙니다.');
  if (info.audioCount !== 0) throw new Error('오디오 스트림이 포함되어 있습니다.');
};
```

- [ ] **Step 4: Verify and commit**

Run: `npm test -- src/render/output-path.test.ts src/render/media-info.test.ts && npm run typecheck`

Expected: PASS.

```bash
git add src/render/output-path.ts src/render/output-path.test.ts src/render/media-info.ts src/render/media-info.test.ts
git commit -m "feat: protect and validate rendered media"
```

### Task 7: Implement the Atomic Render CLI

**Files:**
- Create: `src/render/cli.ts`
- Test: `src/render/cli.test.ts`

**Interfaces:**
- Produces: `runRender(dependencies): Promise<string>` and the executable `npm run render` path.
- Consumes: all prior tasks plus Remotion `bundle`, `selectComposition`, `renderMedia`, Node `ffprobe`, and atomic `rename`.

- [ ] **Step 1: Write a failing orchestration test with injected boundaries**

```ts
// src/render/cli.test.ts
import {expect, it, vi} from 'vitest';
import {runRender} from './cli';

it('renames the temporary output only after media validation', async () => {
  const events: string[] = [];
  const result = await runRender({
    now: () => new Date('2026-08-17T15:30:00Z'),
    fetchRows: async () => Array.from({length: 9}, (_, i) => [`제품 ${i + 1}`, `${i + 1}00`]),
    exists: () => false,
    render: async (_props, path) => events.push(`render:${path}`),
    probe: async () => ({video: {codec: 'h264', width: 1080, height: 1350, fps: 30}, audioCount: 0, duration: 9}),
    rename: async (from, to) => events.push(`rename:${from}:${to}`),
    remove: vi.fn(async () => undefined),
  });
  expect(result).toBe('output/price-card-2026-08-18.mp4');
  expect(events[0]).toContain('.tmp.mp4');
  expect(events[1]).toContain('price-card-2026-08-18.mp4');
});
```

- [ ] **Step 2: Run the test to verify failure**

Run: `npm test -- src/render/cli.test.ts`

Expected: FAIL because `runRender` does not exist.

- [ ] **Step 3: Implement orchestration with cleanup only for its own temporary file**

Implement `runRender` in this exact order:

```ts
const rows = await dependencies.fetchRows();
const snapshot = parsePriceSnapshot(rows);
assertNamesFit(snapshot.items);
const dates = getKoreaDate(dependencies.now());
const paths = getOutputPaths(dates.fileDate, dependencies.exists);
await mkdir('output', {recursive: true});
try {
  await dependencies.render({items: snapshot.items, displayDate: dates.displayDate}, paths.temporary);
  const media = await dependencies.probe(paths.temporary);
  assertMediaContract(media);
  await dependencies.rename(paths.temporary, paths.final);
  return paths.final;
} catch (error) {
  await dependencies.remove(paths.temporary).catch(() => undefined);
  throw error;
}
```

The production `render` dependency must bundle `src/index.ts`, select composition `PriceBoard` with the validated `inputProps`, and call `renderMedia` with `codec: 'h264'` and the temporary output path. The composition must not contain an `Audio` element; `ffprobe` remains the final guard against an audio stream. The production `probe` dependency must call `execFile('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', temporaryPath])` so the resolved temporary path is passed as an argument without shell interpolation.

The top-level call must catch once, print `생성 실패: <message>` to stderr, and set `process.exitCode = 1`; success prints the final path.

- [ ] **Step 4: Verify orchestration tests**

Run: `npm test -- src/render/cli.test.ts && npm run typecheck`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/render/cli.ts src/render/cli.test.ts
git commit -m "feat: render price board atomically"
```

### Task 8: Add Visual Checkpoints, End-to-End Verification, and Operator Docs

**Files:**
- Create: `scripts/render-checkpoints.ts`
- Create: `README.md`
- Modify: `package.json`

**Interfaces:**
- Produces: PNG checkpoint command, operator workflow, and verified MP4 from the live sheet.
- Consumes: composition, fixture/live props, and render CLI from Tasks 1–7.

- [ ] **Step 1: Implement five deterministic checkpoint renders**

```ts
// scripts/render-checkpoints.ts
import {mkdir} from 'node:fs/promises';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {fixtureProps} from '../src/video/fixtures';

const checkpoints = [0, 54, 96, 138, 269];
const serveUrl = await bundle({entryPoint: new URL('../src/index.ts', import.meta.url).pathname});
const composition = await selectComposition({serveUrl, id: 'PriceBoard', inputProps: fixtureProps});
await mkdir('output/checkpoints', {recursive: true});
for (const frame of checkpoints) {
  await renderStill({composition, serveUrl, frame, inputProps: fixtureProps, output: `output/checkpoints/frame-${String(frame).padStart(3, '0')}.png`});
}
```

- [ ] **Step 2: Document exact setup and operating commands**

`README.md` must contain:

```markdown
# Instagram Price Board

## Requirements

- Node.js 24+
- npm 11+
- FFmpeg and ffprobe 9+
- Read access to the configured public Google Sheet

## Commands

- `npm install` — install pinned dependencies
- `npm test` — run unit tests
- `npm run typecheck` — check TypeScript
- `npm run studio` — preview and scrub the motion
- `npm run render:checkpoints` — render five review PNGs
- `npm run render` — fetch current prices and create the dated MP4

The renderer never overwrites an existing same-day MP4. Fix the input or move the reviewed file before rerunning. It never falls back to cached, fixture, or previous prices.
```

- [ ] **Step 3: Run the complete automated suite**

Run: `npm test`

Expected: all tests PASS with zero failures.

Run: `npm run typecheck`

Expected: PASS with zero diagnostics.

- [ ] **Step 4: Render and inspect checkpoints**

Run: `npm run render:checkpoints`

Expected files:

```text
output/checkpoints/frame-000.png
output/checkpoints/frame-054.png
output/checkpoints/frame-096.png
output/checkpoints/frame-138.png
output/checkpoints/frame-269.png
```

Inspect all five images. Frame 0 has no price rows; frame 54 has exactly 3 completed rows; frame 96 has exactly 6 completed rows; frames 138 and 269 contain all 9. Confirm no clipping, missing Hangul, ellipsis, shadow, gradient, or misaligned price edge.

- [ ] **Step 5: Render from the live Google Sheet**

Run: `npm run render`

Expected: `output/price-card-<Asia-Seoul-date>.mp4` is created and no prior final file is modified.

- [ ] **Step 6: Independently verify the generated MP4**

Run:

```bash
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,avg_frame_rate -show_entries format=duration -of json output/price-card-2026-08-18.mp4
```

Expected: one H.264 video stream, no audio stream, `1080×1350`, `30/1`, duration within `8.95–9.05` seconds.

- [ ] **Step 7: Commit**

```bash
git add scripts/render-checkpoints.ts README.md package.json package-lock.json
git commit -m "docs: add render verification workflow"
```

### Task 9: Final Spec-to-Implementation Audit

**Files:**
- Modify only files required by failures found during the audit.

**Interfaces:**
- Consumes: every deliverable from Tasks 1–8.
- Produces: a verified implementation aligned with the approved spec.

- [ ] **Step 1: Re-read the approved spec and map every requirement**

Run: `sed -n '1,240p' docs/superpowers/specs/2026-08-18-price-board-motion-design.md`

Expected: each scope, data, visual, motion, error, and verification requirement points to an implemented module or test.

- [ ] **Step 2: Run all verification commands from a clean process**

```bash
npm test
npm run typecheck
npm run render:checkpoints
npm run render
```

Expected: all commands succeed when no same-day output exists. If a same-day output exists, move that exact reviewed file outside `output/` and rerun; do not delete or overwrite it.

- [ ] **Step 3: Inspect Git scope**

Run: `git status --short`

Expected: only intentional source, test, documentation, and lockfile changes are present; `output/`, `.DS_Store`, and temporary MP4 files are ignored.

- [ ] **Step 4: Commit any audit-only corrections**

If Step 1–3 required corrections, stage only those exact files and commit:

```bash
git commit -m "fix: align renderer with approved motion spec"
```

If no corrections were required, do not create an empty commit.
