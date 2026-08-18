import {describe, expect, it} from 'vitest';
import {COLORS, FONT_FAMILIES, VIDEO} from './constants';

describe('video constants', () => {
  it('locks the approved output contract', () => {
    expect(VIDEO).toEqual({width: 1080, height: 1350, fps: 30, frames: 270});
    expect(COLORS).toEqual({canvas: '#FFFFFF', board: '#D7FF64', ink: '#000000'});
    expect(FONT_FAMILIES.body).toContain('Noto Sans KR Variable');
    expect(FONT_FAMILIES.caption).toBe('JetBrains Mono');
  });
});
