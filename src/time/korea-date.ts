export const getKoreaDate = (now = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const value = Object.fromEntries(parts.map(({type, value: part}) => [type, part]));
  return {
    displayDate: `${value.year}.${value.month}.${value.day}`,
    fileDate: `${value.year}-${value.month}-${value.day}`,
  };
};
