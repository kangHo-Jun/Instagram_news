import {expect, it} from 'vitest';
import {getKoreaDate} from './korea-date';

it('formats the date in Asia/Seoul across UTC midnight', () => {
  expect(getKoreaDate(new Date('2026-08-17T15:30:00Z'))).toEqual({
    displayDate: '2026.08.18', fileDate: '2026-08-18',
  });
});
