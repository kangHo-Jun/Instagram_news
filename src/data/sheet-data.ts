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
