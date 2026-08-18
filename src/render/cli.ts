import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {execFile} from 'node:child_process';
import {existsSync} from 'node:fs';
import {link, mkdir, rm, unlink} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';
import {fetchSheetRows} from '../data/sheet-data';
import {parsePriceSnapshot} from '../domain/price-snapshot';
import {getKoreaDate} from '../time/korea-date';
import {assertProductLabelsFit, assertPricesFit} from '../video/text-fit';
import type {PriceBoardProps} from '../video/PriceBoard';
import {assertMediaContract, parseFfprobe} from './media-info';
import type {MediaInfo} from './media-info';
import {getOutputPaths} from './output-path';

type RenderDependencies = Readonly<{
  now: () => Date;
  fetchRows: () => Promise<string[][]>;
  exists: typeof existsSync;
  makeOutputDirectory: () => Promise<void>;
  render: (props: PriceBoardProps, outputPath: string) => Promise<void>;
  probe: (path: string) => Promise<MediaInfo>;
  publish: (temporaryPath: string, finalPath: string) => Promise<void>;
  remove: (path: string) => Promise<void>;
}>;

export const runRender = async (dependencies: RenderDependencies): Promise<string> => {
  const rows = await dependencies.fetchRows();
  const snapshot = parsePriceSnapshot(rows);
  assertProductLabelsFit(snapshot.items);
  assertPricesFit(snapshot.items);
  const dates = getKoreaDate(dependencies.now());
  const paths = getOutputPaths(dates.fileDate, dependencies.exists);
  await dependencies.makeOutputDirectory();

  try {
    await dependencies.render({items: snapshot.items, displayDate: dates.displayDate}, paths.temporary);
    const media = await dependencies.probe(paths.temporary);
    assertMediaContract(media);
    await dependencies.publish(paths.temporary, paths.final);
    return paths.final;
  } catch (error) {
    await dependencies.remove(paths.temporary).catch(() => undefined);
    throw error;
  }
};

const execFileAsync = promisify(execFile);

export const getRenderMediaOptions = (inputProps: PriceBoardProps, outputPath: string) => ({
  inputProps,
  codec: 'h264' as const,
  muted: true,
  outputLocation: outputPath,
});

const renderPriceBoard = async (inputProps: PriceBoardProps, outputPath: string): Promise<void> => {
  const entryPoint = fileURLToPath(new URL('../index.ts', import.meta.url));
  const serveUrl = await bundle({entryPoint});
  const composition = await selectComposition({serveUrl, id: 'PriceBoard', inputProps});
  await renderMedia({
    composition,
    serveUrl,
    ...getRenderMediaOptions(inputProps, outputPath),
  });
};

const probeMedia = async (temporaryPath: string): Promise<MediaInfo> => {
  const {stdout} = await execFileAsync('ffprobe', [
    '-v', 'error',
    '-show_streams',
    '-show_format',
    '-of', 'json',
    temporaryPath,
  ]);
  return parseFfprobe(String(stdout));
};

const productionDependencies: RenderDependencies = {
  now: () => new Date(),
  fetchRows: fetchSheetRows,
  exists: (path) => existsSync(path),
  makeOutputDirectory: async () => {
    await mkdir('output', {recursive: true});
  },
  render: renderPriceBoard,
  probe: probeMedia,
  publish: async (temporaryPath, finalPath) => {
    await link(temporaryPath, finalPath);
    await unlink(temporaryPath);
  },
  remove: async (path) => rm(path, {force: true}),
};

const isCliEntryPoint = (): boolean => {
  const invokedPath = process.argv[1];
  return invokedPath !== undefined && fileURLToPath(import.meta.url) === invokedPath;
};

if (isCliEntryPoint()) {
  runRender(productionDependencies)
    .then((path) => console.log(path))
    .catch((error: unknown) => {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`생성 실패: ${message}`);
      process.exitCode = 1;
    });
}
