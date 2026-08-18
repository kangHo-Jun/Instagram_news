import {expect, it} from 'vitest';
import {assertMediaContract, parseFfprobe} from './media-info';

it('accepts the approved silent H.264 contract', () => {
  const info = parseFfprobe(JSON.stringify({
    streams: [{codec_type: 'video', codec_name: 'h264', width: 1080, height: 1350, avg_frame_rate: '30/1'}],
    format: {duration: '9.000000'},
  }));
  expect(() => assertMediaContract(info)).not.toThrow();
});

it('rejects an audio stream', () => {
  const info = parseFfprobe(JSON.stringify({streams: [{codec_type: 'audio'}], format: {duration: '9'}}));
  expect(() => assertMediaContract(info)).toThrow('오디오');
});

it('rejects a missing duration instead of accepting NaN metadata', () => {
  const info = parseFfprobe(JSON.stringify({
    streams: [{codec_type: 'video', codec_name: 'h264', width: 1080, height: 1350, avg_frame_rate: '30/1'}],
    format: {},
  }));
  expect(() => assertMediaContract(info)).toThrow('영상 길이');
});

it('rejects an infinite frame rate from malformed ffprobe metadata', () => {
  const info = parseFfprobe(JSON.stringify({
    streams: [{codec_type: 'video', codec_name: 'h264', width: 1080, height: 1350, avg_frame_rate: '30/0'}],
    format: {duration: '9'},
  }));
  expect(() => assertMediaContract(info)).toThrow('프레임률');
});
