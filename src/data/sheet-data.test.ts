import {describe, expect, it, vi} from 'vitest';
import {buildSheetCsvUrl, fetchSheetRows} from './sheet-data';

describe('Google Sheets CSV boundary', () => {
  it('builds the exact bounded CSV URL', () => {
    const url = new URL(buildSheetCsvUrl());
    expect(url.pathname).toContain('1cSF1cyHLVUAxCd3N0ND9PupKW3Kdkb9cvTyBiNzh_0s');
    expect(url.searchParams.get('sheet')).toBe('시트1');
    expect(url.searchParams.get('range')).toBe('A1:B10');
  });

  it('requests the bounded CSV URL and follows redirects', async () => {
    const fetchImpl = vi.fn(async (..._args: Parameters<typeof fetch>) => new Response('제품 1,100'));

    await fetchSheetRows(fetchImpl as typeof fetch);

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [request, requestInit] = fetchImpl.mock.calls[0] ?? [];
    const requestUrl = new URL(String(request));
    expect(requestUrl.origin).toBe('https://docs.google.com');
    expect(requestUrl.pathname).toBe(
      '/spreadsheets/d/1cSF1cyHLVUAxCd3N0ND9PupKW3Kdkb9cvTyBiNzh_0s/gviz/tq',
    );
    expect(requestUrl.searchParams.get('tqx')).toBe('out:csv');
    expect(requestUrl.searchParams.get('sheet')).toBe('시트1');
    expect(requestUrl.searchParams.get('range')).toBe('A1:B10');
    expect(requestInit).toEqual({redirect: 'follow'});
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
