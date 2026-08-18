import {describe, expect, it, vi} from 'vitest';
import {buildSheetCsvUrl, fetchSheetRows} from './sheet-data';

describe('Google Sheets CSV boundary', () => {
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
});
