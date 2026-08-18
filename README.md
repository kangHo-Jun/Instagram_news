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

## Product dimensions

Put an optional three-part dimension at the end of a product name, such as `30*30*3600`, `30x30x3600`, or `30T x 900 x 1800`. Separators may be `*`, `x`, or `×`, with optional spaces; the first part may have an uppercase `T` suffix. The video displays it as a smaller compact `30T×900×1800` capsule on the same line. If the product name and capsule cannot fit safely, rendering stops instead of wrapping or truncating the label.
