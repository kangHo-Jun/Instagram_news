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
