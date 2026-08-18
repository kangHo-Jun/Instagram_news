import {existsSync} from 'node:fs';

export const getOutputPaths = (fileDate: string, exists = existsSync) => {
  const final = `output/price-card-${fileDate}.mp4`;
  if (exists(final)) throw new Error(`오늘의 결과물이 이미 존재합니다: ${final}`);
  return {final, temporary: `output/.price-card-${fileDate}-${process.pid}.tmp.mp4`};
};
