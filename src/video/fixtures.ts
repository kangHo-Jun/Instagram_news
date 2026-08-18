export const fixtureProps = {
  displayDate: '2026.08.18',
  items: Array.from({length: 9}, (_, index) => ({
    name: `테스트 제품 ${index + 1} ${20 + index}*${30 + index}*3600`,
    price: (index + 1) * 10000,
  })),
};
