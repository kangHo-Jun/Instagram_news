import {mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {fixtureProps} from '../src/video/fixtures';

const checkpoints = [0, 54, 96, 138, 269];
const entryPoint = fileURLToPath(new URL('../src/index.ts', import.meta.url));
const serveUrl = await bundle({entryPoint});
const composition = await selectComposition({
  serveUrl,
  id: 'PriceBoard',
  inputProps: fixtureProps,
});

await mkdir('output/checkpoints', {recursive: true});

for (const frame of checkpoints) {
  await renderStill({
    composition,
    serveUrl,
    frame,
    inputProps: fixtureProps,
    output: `output/checkpoints/frame-${String(frame).padStart(3, '0')}.png`,
  });
}
