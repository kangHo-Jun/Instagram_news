# Task 2 Report: Parse and Validate the Nine-Item Price Snapshot

## Work completed

- Added immutable `PriceItem` and `PriceSnapshot` domain types.
- Added `parsePriceSnapshot(rows)` for the nine-row boundary:
  - trims product names;
  - accepts comma-separated positive won integers;
  - rejects blank names, invalid/non-positive/decimal/currency-text prices, unsafe integers, fewer than nine rows, non-empty rows beyond the ninth, and duplicate names;
  - returns exactly nine normalized items.
- Added `formatWon(price)` using the Korean locale and the `원` suffix.
- Added hand-derived Vitest coverage for valid parsing, comma normalization, all specified rejection cases, and won formatting.

## TDD evidence

### RED

After writing `src/domain/price-snapshot.test.ts` and before creating the production module:

```text
npm test -- src/domain/price-snapshot.test.ts
Error: Cannot find module './price-snapshot'
Test Files  1 failed
Tests  no tests
```

This was the expected failure because the imported domain module did not yet exist.

### GREEN

After implementing `src/domain/price-snapshot.ts`:

```text
npm test -- src/domain/price-snapshot.test.ts
Test Files  1 passed (1)
Tests  10 passed (10)

npm run typecheck
tsc --noEmit (exit code 0)
```

The complete existing suite also passes:

```text
npm test
Test Files  2 passed (2)
Tests  11 passed (11)
```

## Files

- `src/domain/price-snapshot.ts`
- `src/domain/price-snapshot.test.ts`

## Self-review

- The parser does not mutate input rows and returns normalized values.
- Commas are removed only before strict positive-integer validation.
- `Number.isSafeInteger` prevents precision-unsafe prices.
- Extra trailing rows are tolerated only when blank; any non-empty trailing data is rejected.
- Duplicate detection occurs after name trimming, so whitespace variants cannot bypass validation.

## Concerns

None identified for the Task 2 scope.

## Fix Round 1

### Changed behavior/tests

- Added a focused regression test proving prices above `Number.MAX_SAFE_INTEGER` are rejected with the unsafe-price error.
- Added a focused regression test proving one blank trailing tenth row is accepted while the returned snapshot still contains exactly nine items.
- No production behavior was weakened or changed; both cases exercise the existing domain boundary behavior.

### Verification

Command:

```text
npm test -- src/domain/price-snapshot.test.ts
```

Exact output:

```text
> test
> vitest run src/domain/price-snapshot.test.ts


 RUN  v4.1.10 /Users/zart/Projects/Instagram_news/.worktrees/price-board-motion


 Test Files  1 passed (1)
      Tests  12 passed (12)
   Start at  14:17:44
   Duration  152ms (transform 30ms, setup 0ms, import 40ms, tests 16ms)
```
