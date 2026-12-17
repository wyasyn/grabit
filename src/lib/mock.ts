// A stand-in backend for running the UI in a plain browser (`pnpm dev`, then open
// http://localhost:1420): design work, screenshots for the website. Downloads tick
// along on a timer. Scenes for screenshots, in the address: `?setup` (first run),
// `?theme=dark|light`, `?format=mp4`, `?tab=history|settings`, `?link=<url>` (fetch it at start; a link
// containing "fail" shows the error), `?empty` (no downloads or history).
import type {
  DownloadEntry,
  DownloadRequest,
  HistoryItem,
  MediaInfo,
  Quality,
  Settings,
} from "./types";

type Handler = (payload: unknown) => void;

const MB = 1024 * 1024;
const HOUR = 60 * 60 * 1000;
const listeners = new Map<string, Set<Handler>>();
const emit = (event: string, payload: unknown) =>
  listeners.get(event)?.forEach((cb) => cb(payload));

const thumb = (a: string, b: string) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="320" height="180" fill="url(#g)"/><circle cx="250" cy="50" r="26" fill="#fff" opacity=".25"/><path d="M0 150 L90 95 L160 135 L230 80 L320 140 L320 180 L0 180Z" fill="#000" opacity=".25"/></svg>`,
  );

const params = new URLSearchParams(location.search);

let settings: Settings = {
  downloadDir: null,
  defaultQuality: "1080",
  maxConcurrent: 3,
  notifications: true,
  theme: (params.get("theme") as Settings["theme"] | null) ?? "system",
  format: (params.get("format") as Settings["format"] | null) ?? "webm",
};

let nextId = 10;
const now = Date.now();

const entry = (e: Partial<DownloadEntry> & Pick<DownloadEntry, "title">): DownloadEntry => ({
  id: nextId++,
  url: "https://www.youtube.com/watch?v=demo",
  thumbnail: null,
  quality: "1080",
  format: "webm",
  playlist: false,
  status: "queued",
  percent: 0,
  speed: null,
  eta: null,
  downloadedBytes: null,
  totalBytes: null,
  playlistProgress: null,
  filePath: null,
  error: null,
  createdAt: now,
  ...e,
});

let queue: DownloadEntry[] = [
  entry({
    title: "Lake Victoria at sunrise, drone flight in 4K",
    thumbnail: thumb("#f4a340", "#3b1d0c"),
    status: "downloading",
    percent: 64,
    totalBytes: 412 * MB,
    downloadedBytes: 264 * MB,
    speed: 2.4 * MB,
    eta: 62,
  }),
  entry({
    title: "Street food tour, Kampala night market",
    url: "https://www.tiktok.com/@kampalaeats/video/7310",
    thumbnail: thumb("#3b82f6", "#1e1b4b"),
    quality: "audio-mp3",
    status: "paused",
    percent: 31,
    totalBytes: 9 * MB,
    downloadedBytes: 2.8 * MB,
  }),
  entry({
    title: "How to fold a fitted sheet in under a minute",
    url: "https://www.instagram.com/reel/C1",
    thumbnail: thumb("#10b981", "#064e3b"),
    quality: "720",
    status: "done",
    percent: 100,
    totalBytes: 38 * MB,
    filePath: "/home/me/Downloads/fitted-sheet.mp4",
  }),
];

const history: HistoryItem[] = [
  ["How to fold a fitted sheet in under a minute", "#10b981", "#064e3b", "720", 38, 0.2],
  ["Afrobeats mix, live from Kololo", "#e11d48", "#4c0519", "audio-mp3", 84, 3],
  ["Rwenzori trek, day three above the clouds", "#0ea5e9", "#082f49", "1080", 920, 26],
  ["Learn Luganda: greetings and replies", "#a855f7", "#2e1065", "720", 120, 30],
  ["Cranes vs Pharaohs, extended highlights", "#f59e0b", "#422006", "1080", 640, 75],
  ["Lo-fi beats to download videos to", "#64748b", "#0f172a", "audio-m4a", 56, 80],
].map(([title, a, b, quality, size, hoursAgo], i) => ({
  id: 100 + i,
  url: "https://www.youtube.com/watch?v=" + i,
  title: title as string,
  thumbnail: thumb(a as string, b as string),
  quality: quality as Quality,
  filePath: `/home/me/Downloads/${i}.mp4`,
  totalBytes: (size as number) * MB,
  status: "done" as const,
  finishedAt: now - (hoursAgo as number) * HOUR,
}));

const changed = () =>
  emit(
    "downloads-changed",
    queue.map((e) => ({ ...e })),
  );

// Active downloads move along so the UI can be seen in motion. Starts with the first call,
// so importing this module inside the app costs nothing.
let ticking = false;
const tick = () => {
  let any = false;
  queue = queue.map((e) => {
    if (e.status !== "downloading") return e;
    any = true;
    const percent = Math.min(e.percent + 0.6, 100);
    if (percent >= 100) {
      return { ...e, status: "done", percent: 100, filePath: "/home/me/Downloads/x.mp4" };
    }
    const total = e.totalBytes ?? 100 * MB;
    return {
      ...e,
      percent,
      downloadedBytes: (total * percent) / 100,
      speed: (2 + Math.random()) * MB,
      eta: ((100 - percent) / 0.6) * 0.5,
    };
  });
  if (any) changed();
};

const info = (url: string): MediaInfo => {
  const playlist = /list=|playlist/.test(url);
  return {
    url,
    title: playlist
      ? "Uganda Cranes: every goal of the 2026 qualifiers"
      : "Murchison Falls from the air: the Nile squeezed through a seven metre gap",
    thumbnail: thumb("#0f766e", "#022c22"),
    uploader: "Pearl of Africa Films",
    duration: playlist ? null : 724,
    isPlaylist: playlist,
    entryCount: playlist ? 14 : null,
    extractor: "Youtube",
    heights: playlist ? [] : [1440, 1080, 720, 480, 360],
    hasAudio: true,
    hasH264: !url.includes("nomp4"),
  };
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const setup = params.has("setup");
if (params.has("empty")) {
  queue = [];
  history.length = 0;
}

async function invoke<T>(command: string, args: Record<string, unknown> = {}): Promise<T> {
  const result = await run(command, args);
  return structuredClone(result) as T;
}

async function run(command: string, args: Record<string, unknown>): Promise<unknown> {
  if (!ticking) {
    ticking = true;
    setInterval(tick, 500);
  }
  switch (command) {
    case "check_engine":
      return { ytdlp: setup ? null : "/usr/bin/yt-dlp", ffmpegDir: null, ready: !setup };
    case "setup_engine":
      for (const component of ["yt-dlp", "ffmpeg"]) {
        for (let p = 0; p <= 100; p += 5) {
          emit("engine-setup-progress", {
            component,
            phase: "downloading",
            percent: p,
            message: null,
          });
          await delay(60);
        }
        emit("engine-setup-progress", { component, phase: "done", percent: 100, message: null });
      }
      return { ytdlp: "/usr/bin/yt-dlp", ffmpegDir: null, ready: true };
    case "update_engine":
      await delay(900);
      return "yt-dlp is up to date (2026.12.10)";
    case "fetch_metadata": {
      await delay(900);
      const url = args.url as string;
      if (url.includes("fail")) throw "Unsupported URL: this page has no video";
      return info(url);
    }
    case "start_download": {
      const request = args.request as DownloadRequest;
      const e = entry({
        title: request.title ?? request.url,
        url: request.url,
        thumbnail: request.thumbnail ?? null,
        quality: request.quality,
        format: request.format ?? settings.format,
        playlist: request.playlist,
        status: "downloading",
        totalBytes: 180 * MB,
        createdAt: Date.now(),
      });
      queue = [e, ...queue];
      changed();
      return e.id;
    }
    case "pause_download":
    case "resume_download":
    case "cancel_download": {
      const id = args.id as number;
      const target = queue.find((e) => e.id === id);
      if (
        command === "cancel_download" &&
        target &&
        ["done", "error", "cancelled"].includes(target.status)
      ) {
        queue = queue.filter((e) => e.id !== id);
      } else {
        const status =
          command === "pause_download"
            ? "paused"
            : command === "resume_download"
              ? "downloading"
              : "cancelled";
        queue = queue.map((e) => (e.id === id ? { ...e, status } : e));
      }
      changed();
      return null;
    }
    case "get_queue":
      return queue;
    case "clear_finished":
      queue = queue.filter((e) => !["done", "error", "cancelled"].includes(e.status));
      changed();
      return null;
    case "get_history":
      return history;
    case "remove_history_item": {
      const i = history.findIndex((h) => h.id === args.id);
      if (i >= 0) history.splice(i, 1);
      return null;
    }
    case "clear_history":
      history.length = 0;
      return null;
    case "get_settings":
      return settings;
    case "set_settings":
      settings = args.settings as Settings;
      return null;
    case "get_default_download_dir":
      return settings.downloadDir ?? "/home/me/Downloads";
    default:
      throw new Error(`mock: unknown command ${command}`);
  }
}

export const mockScene = {
  tab: params.get("tab"),
  link: params.get("link"),
};

export const mock = {
  invoke,
  async listen<T>(event: string, cb: (payload: T) => void) {
    const set = listeners.get(event) ?? new Set();
    set.add(cb as Handler);
    listeners.set(event, set);
    return () => void set.delete(cb as Handler);
  },
  async clipboard() {
    return "https://www.tiktok.com/@kampalaeats/video/7310925511";
  },
};
