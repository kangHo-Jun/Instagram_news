import {expect, it, vi} from 'vitest';
import {getRenderMediaOptions, runRender} from './cli';

const rows = () => Array.from({length: 9}, (_, index) => [`제품 ${index + 1}`, `${index + 1}00`]);

const validDependencies = () => ({
  now: () => new Date('2026-08-17T15:30:00Z'),
  fetchRows: async () => rows(),
  exists: () => false,
  makeOutputDirectory: async () => undefined,
  render: async () => undefined,
  probe: async () => ({video: {codec: 'h264' as const, width: 1080, height: 1350, fps: 30}, audioCount: 0, duration: 9}),
  publish: async () => undefined,
  remove: async () => undefined,
});

it('mutes the production Remotion render to prevent an audio stream', () => {
  expect(getRenderMediaOptions({
    displayDate: '2026.08.18',
    items: [{name: '제품 1', price: 100}],
  }, 'output/.temporary.mp4')).toMatchObject({
    codec: 'h264',
    muted: true,
    outputLocation: 'output/.temporary.mp4',
  });
});

it('publishes the temporary output only after media validation', async () => {
  const events: string[] = [];

  const result = await runRender({
    now: () => new Date('2026-08-17T15:30:00Z'),
    fetchRows: async () => rows(),
    exists: () => false,
    makeOutputDirectory: async () => {
      events.push('mkdir:output');
    },
    render: async (_props, path) => {
      events.push(`render:${path}`);
    },
    probe: async () => ({video: {codec: 'h264', width: 1080, height: 1350, fps: 30}, audioCount: 0, duration: 9}),
    publish: async (from, to) => {
      events.push(`publish:${from}:${to}`);
    },
    remove: vi.fn(async () => undefined),
  });

  expect(result).toBe('output/price-card-2026-08-18.mp4');
  expect(events).toEqual([
    'mkdir:output',
    expect.stringContaining('render:output/.price-card-2026-08-18-'),
    expect.stringContaining('publish:output/.price-card-2026-08-18-'),
  ]);
  expect(events[1]).toContain('.tmp.mp4');
  expect(events[2]).toContain(':output/price-card-2026-08-18.mp4');
});

it('rejects an overflowing formatted price before creating output or rendering', async () => {
  const makeOutputDirectory = vi.fn(async () => undefined);
  const render = vi.fn(async () => undefined);

  await expect(runRender({
    now: () => new Date('2026-08-17T15:30:00Z'),
    fetchRows: async () => [
      ['제품 1', '100'],
      ['제품 2', '200'],
      ['제품 3', '1,000,000'],
      ...rows().slice(3),
    ],
    exists: () => false,
    makeOutputDirectory,
    render,
    probe: async () => ({video: {codec: 'h264', width: 1080, height: 1350, fps: 30}, audioCount: 0, duration: 9}),
    publish: async () => undefined,
    remove: async () => undefined,
  })).rejects.toThrow('3행 가격이 표시 영역에 맞지 않습니다: 1,000,000원');

  expect(makeOutputDirectory).not.toHaveBeenCalled();
  expect(render).not.toHaveBeenCalled();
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

it.each(['30*900*1800', '30x900x1800', '30×900×1800', '30 * 900 * 1800', '30T x 900 x 1800'])(
  'rejects a dimension-only row before creating output: %s',
  async (name) => {
    const makeOutputDirectory = vi.fn(async () => undefined);
    const render = vi.fn(async () => undefined);
    const sourceRows = rows();
    sourceRows[1] = [name, '200'];

    await expect(runRender({
      ...validDependencies(),
      fetchRows: async () => sourceRows,
      makeOutputDirectory,
      render,
    })).rejects.toThrow('2행 제품명이 비어 있습니다.');

    expect(makeOutputDirectory).not.toHaveBeenCalled();
    expect(render).not.toHaveBeenCalled();
  },
);

it('preserves the rendering error while best-effort removing only its temporary output', async () => {
  const renderFailure = new Error('renderer unavailable');
  const remove = vi.fn(async () => {
    throw new Error('cleanup failed');
  });

  await expect(runRender({
    now: () => new Date('2026-08-17T15:30:00Z'),
    fetchRows: async () => rows(),
    exists: () => false,
    makeOutputDirectory: async () => undefined,
    render: async () => {
      throw renderFailure;
    },
    probe: async () => ({video: {codec: 'h264', width: 1080, height: 1350, fps: 30}, audioCount: 0, duration: 9}),
    publish: async () => undefined,
    remove,
  })).rejects.toBe(renderFailure);

  expect(remove).toHaveBeenCalledWith(expect.stringMatching(/^output\/\.price-card-2026-08-18-\d+\.tmp\.mp4$/));
  expect(remove).not.toHaveBeenCalledWith('output/price-card-2026-08-18.mp4');
});

it('keeps a concurrently created final output when publishing the temporary render fails', async () => {
  const finalPath = 'output/price-card-2026-08-18.mp4';
  const files = new Map<string, string>();
  const destinationExists = new Error('destination already exists');
  const publish = vi.fn(async (temporaryPath: string, targetPath: string) => {
    if (files.has(targetPath)) throw destinationExists;
    files.set(targetPath, files.get(temporaryPath) ?? '');
    files.delete(temporaryPath);
  });
  const remove = vi.fn(async (path: string) => {
    files.delete(path);
  });

  await expect(runRender({
    now: () => new Date('2026-08-17T15:30:00Z'),
    fetchRows: async () => rows(),
    exists: () => false,
    makeOutputDirectory: async () => undefined,
    render: async (_props, temporaryPath) => {
      files.set(temporaryPath, 'our render');
      files.set(finalPath, 'concurrent render');
    },
    probe: async () => ({video: {codec: 'h264', width: 1080, height: 1350, fps: 30}, audioCount: 0, duration: 9}),
    publish,
    remove,
  })).rejects.toBe(destinationExists);

  expect(publish).toHaveBeenCalledWith(
    expect.stringMatching(/^output\/\.price-card-2026-08-18-\d+\.tmp\.mp4$/),
    finalPath,
  );
  expect(remove).toHaveBeenCalledWith(expect.stringMatching(/^output\/\.price-card-2026-08-18-\d+\.tmp\.mp4$/));
  expect(files).toEqual(new Map([[finalPath, 'concurrent render']]));
});
