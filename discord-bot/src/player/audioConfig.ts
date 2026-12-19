import fs from 'fs';
import ffmpegStatic from 'ffmpeg-static';

export function clampOpusBitrate(channelBitrate?: number | null): number {
  if (!channelBitrate || !Number.isFinite(channelBitrate)) return 96_000;
  return Math.max(64_000, Math.min(384_000, Math.round(channelBitrate)));
}

export function resolveFfmpegBinary(
  staticPath: string | null = ffmpegStatic as unknown as string | null,
  existsFn: (p: string) => boolean = fs.existsSync
): string {
  const trimmed = (staticPath || '').trim();
  if (trimmed && existsFn(trimmed)) return trimmed;
  return 'ffmpeg';
}
