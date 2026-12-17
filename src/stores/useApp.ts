import { create } from "zustand";
import {
  checkEngine,
  fetchMetadata,
  getHistory,
  getQueue,
  getSettings,
  native,
  onDownloadProgress,
  onDownloadsChanged,
  saveSettings,
  startDownload,
} from "../lib/ipc";
import { mockScene } from "../lib/mock";
import type {
  DownloadEntry,
  HistoryItem,
  MediaInfo,
  Quality,
  Settings,
  VideoFormat,
} from "../lib/types";
import { notify } from "./useToast";

export type Tab = "downloads" | "history" | "settings";

export type Preview =
  | { state: "idle" }
  | { state: "loading"; url: string }
  | { state: "ready"; url: string; info: MediaInfo }
  | { state: "error"; url: string; message: string };

interface AppState {
  /** null until the first check answers. */
  engineReady: boolean | null;
  settings: Settings | null;
  queue: DownloadEntry[];
  history: HistoryItem[];
  tab: Tab;
  preview: Preview;
  /** What the link field shows. */
  linkText: string;

  init: () => () => void;
  setEngineReady: (ready: boolean) => void;
  setTab: (tab: Tab) => void;
  setLinkText: (text: string) => void;
  fetchUrl: (url: string) => Promise<void>;
  dismissPreview: () => void;
  download: (quality: Quality, format: VideoFormat, playlist: boolean) => Promise<void>;
  queueMany: (urls: string[]) => Promise<void>;
  redownload: (item: HistoryItem) => Promise<void>;
  updateSettings: (patch: Partial<Settings>) => void;
  refreshHistory: () => void;
}

/** yt-dlp's errors carry noise ("ERROR: [youtube] abc:"); keep the readable part. */
function readableError(error: unknown): string {
  const text = String(error)
    .replace(/^Error:\s*/i, "")
    .replace(/^ERROR:\s*/i, "")
    .replace(/^\[[^\]]+\]\s*[\w-]+:\s*/, "")
    .trim();
  return text || "Could not read this link.";
}

export const useApp = create<AppState>((set, get) => ({
  engineReady: null,
  settings: null,
  queue: [],
  history: [],
  tab: "downloads",
  preview: { state: "idle" },
  linkText: "",

  init() {
    checkEngine()
      .then((e) => set({ engineReady: e.ready }))
      .catch(() => set({ engineReady: false }));
    getSettings()
      .then((settings) => set({ settings }))
      .catch(() => {});
    getQueue()
      .then((queue) => set({ queue }))
      .catch(() => {});
    get().refreshHistory();
    if (!native) {
      if (mockScene.tab) set({ tab: mockScene.tab as Tab });
      if (mockScene.link) void get().fetchUrl(mockScene.link);
    }

    const subs = [
      onDownloadsChanged((queue) => {
        set({ queue });
        get().refreshHistory();
      }),
      onDownloadProgress((p) =>
        set((s) => ({ queue: s.queue.map((e) => (e.id === p.id ? { ...e, ...p } : e)) })),
      ),
    ];
    return () => subs.forEach((s) => void s.then((stop) => stop()));
  },

  setEngineReady: (ready) => set({ engineReady: ready }),
  setLinkText: (linkText) => set({ linkText }),

  setTab(tab) {
    if (tab === "history") get().refreshHistory();
    set({ tab });
  },

  async fetchUrl(url) {
    // A link pasted or dropped on History or Settings opens Home to show it.
    set({ preview: { state: "loading", url }, linkText: url, tab: "downloads" });
    try {
      const info = await fetchMetadata(url);
      // A newer request may have replaced this one while it ran.
      const current = get().preview;
      if (current.state === "loading" && current.url === url) {
        set({ preview: { state: "ready", url, info } });
      }
    } catch (error) {
      const current = get().preview;
      if (current.state === "loading" && current.url === url) {
        set({ preview: { state: "error", url, message: readableError(error) } });
      }
    }
  },

  dismissPreview: () => set({ preview: { state: "idle" }, linkText: "" }),

  async download(quality, format, playlist) {
    const preview = get().preview;
    if (preview.state !== "ready") return;
    const { info } = preview;
    try {
      await startDownload({
        url: info.url,
        quality,
        format,
        playlist,
        title: info.title,
        thumbnail: info.thumbnail ?? undefined,
      });
      set({ preview: { state: "idle" }, linkText: "", tab: "downloads" });
    } catch (error) {
      notify(readableError(error), "error");
    }
  },

  async queueMany(urls) {
    const quality = get().settings?.defaultQuality ?? "best";
    const results = await Promise.allSettled(
      urls.map((url) => startDownload({ url, quality, playlist: false })),
    );
    const added = results.filter((r) => r.status === "fulfilled").length;
    set({ tab: "downloads", preview: { state: "idle" }, linkText: "" });
    notify(
      added === urls.length
        ? `${added} links added to your downloads`
        : `${added} of ${urls.length} links added`,
      added === urls.length ? "success" : "error",
    );
  },

  async redownload(item) {
    try {
      await startDownload({
        url: item.url,
        quality: item.quality,
        playlist: false,
        title: item.title,
        thumbnail: item.thumbnail ?? undefined,
      });
      set({ tab: "downloads" });
    } catch (error) {
      notify(readableError(error), "error");
    }
  },

  updateSettings(patch) {
    const current = get().settings;
    if (!current) return;
    const settings = { ...current, ...patch };
    set({ settings });
    saveSettings(settings).catch((error) => notify(readableError(error), "error"));
  },

  refreshHistory() {
    getHistory()
      .then((history) => set({ history }))
      .catch(() => {});
  },
}));
