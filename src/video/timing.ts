import {Easing, interpolate} from 'remotion';

const FIRST_ROW_FRAME = 12;
const ROW_INTERVAL = 14;
const ENTER_FRAMES = 11;

export const getRowMotion = (index: number, frame: number) => {
  const start = FIRST_ROW_FRAME + index * ROW_INTERVAL;
  const progress = interpolate(frame, [start, start + ENTER_FRAMES], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
  });
  return {opacity: progress, translateY: (1 - progress) * 48, reveal: progress};
};
