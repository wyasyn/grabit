export type Status =
  "queued" | "downloading" | "paused" | "merging" | "done" | "error" | "cancelled";

export type Quality = "best" | "2160" | "1080" | "720" | "480" | "audio-mp3" | "audio-m4a";

export interface Settings {
  downloadDir: string | null;
  defaultQuality: Quality;
  maxConcurrent: number;
  notifications: boolean;
  theme: ThemeChoice;
  format: VideoFormat;
}

/**
 * "webm": the best streams the site has. "mp4": H.264 and AAC where the site has them
 * (plays everywhere), else the site's own format.
 */
export type VideoFormat = "webm" | "mp4";

export const FORMAT_LABELS: Record<VideoFormat, string> = { webm: "WebM", mp4: "MP4" };

export type ThemeChoice = "system" | "light" | "dark";

export interface EnginePaths {
  ytdlp: string | null;
  ffmpegDir: string | null;
  ready: boolean;
}

export interface EngineSetupProgress {
  component: "yt-dlp" | "ffmpeg";
  phase: "downloading" | "extracting" | "done" | "error";
  percent: number;
  message: string | null;
}

export interface MediaInfo {
  url: string;
  title: string;
  thumbnail: string | null;
  uploader: string | null;
  duration: number | null;
  isPlaylist: boolean;
  entryCount: number | null;
  extractor: string | null;
  /** Video heights the source offers, highest first; empty when unknown. */
  heights: number[];
  hasAudio: boolean;
  /** The source has H.264 video, so MP4 is possible. */
  hasH264: boolean;
}

export interface DownloadEntry {
  id: number;
  url: string;
  title: string;
  thumbnail: string | null;
  quality: Quality;
  format: VideoFormat;
  playlist: boolean;
  status: Status;
  percent: number;
  speed: number | null;
  eta: number | null;
  downloadedBytes: number | null;
  totalBytes: number | null;
  playlistProgress: string | null;
  filePath: string | null;
  error: string | null;
  createdAt: number;
}

export interface ProgressEvent {
  id: number;
  status: Status;
  percent: number;
  speed: number | null;
  eta: number | null;
  downloadedBytes: number | null;
  totalBytes: number | null;
  playlistProgress: string | null;
}

export interface HistoryItem {
  id: number;
  url: string;
  title: string;
  thumbnail: string | null;
  quality: Quality;
  filePath: string | null;
  totalBytes: number | null;
  status: Status;
  finishedAt: number;
}

export interface DownloadRequest {
  url: string;
  quality: Quality;
  /** Left out: the default from Settings. */
  format?: VideoFormat;
  playlist: boolean;
  title?: string;
  thumbnail?: string;
}

export const VIDEO_QUALITIES = ["best", "2160", "1080", "720", "480"] as const;
export const AUDIO_QUALITIES = ["audio-mp3", "audio-m4a"] as const;

/** Short names for chips. */
export const QUALITY_SHORT: Record<Quality, string> = {
  best: "Best",
  "2160": "4K",
  "1080": "1080p",
  "720": "720p",
  "480": "480p",
  "audio-mp3": "MP3",
  "audio-m4a": "M4A",
};

/** Longer names for settings and history. */
export const QUALITY_LABELS: Record<Quality, string> = {
  best: "Best quality",
  "2160": "4K (2160p)",
  "1080": "Full HD (1080p)",
  "720": "HD (720p)",
  "480": "SD (480p)",
  "audio-mp3": "Audio only (MP3)",
  "audio-m4a": "Audio only (M4A)",
};

export const isAudioQuality = (q: Quality) => q.startsWith("audio-");

/** Finished, failed or cancelled: nothing more will happen to it. */
export const isSettled = (status: Status) =>
  status === "done" || status === "error" || status === "cancelled";
