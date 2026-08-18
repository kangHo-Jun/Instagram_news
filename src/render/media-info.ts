export type MediaInfo = Readonly<{
  video?: Readonly<{codec: string; width: number; height: number; fps: number}>;
  audioCount: number;
  duration: number;
}>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const parseFrameRate = (value: unknown): number => {
  const match = /^(\d+)\/(\d+)$/.exec(String(value));
  if (!match) return Number.NaN;
  const numerator = Number(match[1]);
  const denominator = Number(match[2]);
  return numerator / denominator;
};

export const parseFfprobe = (json: string): MediaInfo => {
  const parsed: unknown = JSON.parse(json);
  const raw = isRecord(parsed) ? parsed : {};
  const streams = Array.isArray(raw.streams) ? raw.streams.filter(isRecord) : [];
  const video = streams.find((stream) => stream.codec_type === 'video');
  const format = isRecord(raw.format) ? raw.format : {};

  return {
    video: video ? {
      codec: String(video.codec_name),
      width: Number(video.width),
      height: Number(video.height),
      fps: parseFrameRate(video.avg_frame_rate),
    } : undefined,
    audioCount: streams.filter((stream) => stream.codec_type === 'audio').length,
    duration: Number(format.duration),
  };
};

export const assertMediaContract = (info: MediaInfo) => {
  if (info.audioCount !== 0) throw new Error('오디오 스트림이 포함되어 있습니다.');
  if (!info.video || info.video.codec !== 'h264') throw new Error('H.264 비디오 스트림이 아닙니다.');
  if (!Number.isFinite(info.video.width) || !Number.isFinite(info.video.height) ||
    info.video.width !== 1080 || info.video.height !== 1350) {
    throw new Error('해상도가 1080×1350이 아닙니다.');
  }
  if (!Number.isFinite(info.video.fps) || info.video.fps !== 30) {
    throw new Error('프레임률이 30fps가 아닙니다.');
  }
  if (!Number.isFinite(info.duration) || Math.abs(info.duration - 9) > 0.05) {
    throw new Error('영상 길이가 9초가 아닙니다.');
  }
};
