import {expect, it, vi} from 'vitest';
import {runRender} from './cli';

const rows = () => Array.from({length: 9}, (_, index) => [`제품 ${index + 1}`, `${index + 1}00`]);

it('renames the temporary output only after media validation', async () => {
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
    rename: async (from, to) => {
      events.push(`rename:${from}:${to}`);
    },
    remove: vi.fn(async () => undefined),
  });

  expect(result).toBe('output/price-card-2026-08-18.mp4');
  expect(events).toEqual([
    'mkdir:output',
    expect.stringContaining('render:output/.price-card-2026-08-18-'),
    expect.stringContaining('rename:output/.price-card-2026-08-18-'),
  ]);
  expect(events[1]).toContain('.tmp.mp4');
  expect(events[2]).toContain(':output/price-card-2026-08-18.mp4');
});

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
    rename: async () => undefined,
    remove,
  })).rejects.toBe(renderFailure);

  expect(remove).toHaveBeenCalledWith(expect.stringMatching(/^output\/\.price-card-2026-08-18-\d+\.tmp\.mp4$/));
  expect(remove).not.toHaveBeenCalledWith('output/price-card-2026-08-18.mp4');
});
