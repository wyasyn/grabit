import { invoke, isTauri } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import { openPath, openUrl, revealItemInDir } from "@tauri-apps/plugin-opener";
import { readText } from "@tauri-apps/plugin-clipboard-manager";
import { open as openDialog } from "@tauri-apps/plugin-dialog";
import { mock } from "./mock";
import type {
  DownloadEntry,
  DownloadRequest,
  EnginePaths,
  EngineSetupProgress,
  HistoryItem,
  MediaInfo,
  ProgressEvent,
  Settings,
} from "./types";

/** Outside the app (a plain browser, for design work and screenshots) a mock stands in. */
export const native = isTauri();

const call = <T>(command: string, args?: Record<string, unknown>): Promise<T> =>
  native ? invoke<T>(command, args) : mock.invoke<T>(command, args);

const on = <T>(event: string, cb: (payload: T) => void): Promise<UnlistenFn> =>
  native ? listen<T>(event, (e) => cb(e.payload)) : mock.listen<T>(event, cb);

export const checkEngine = () => call<EnginePaths>("check_engine");
export const setupEngine = () => call<EnginePaths>("setup_engine");
export const updateEngine = () => call<string>("update_engine");

export const fetchMetadata = (url: string) => call<MediaInfo>("fetch_metadata", { url });

export const startDownload = (request: DownloadRequest) =>
  call<number>("start_download", { request });
export const pauseDownload = (id: number) => call("pause_download", { id });
export const resumeDownload = (id: number) => call("resume_download", { id });
export const cancelDownload = (id: number) => call("cancel_download", { id });
export const getQueue = () => call<DownloadEntry[]>("get_queue");
export const clearFinished = () => call("clear_finished");

export const getHistory = () => call<HistoryItem[]>("get_history");
export const removeHistoryItem = (id: number) => call("remove_history_item", { id });
export const clearHistory = () => call("clear_history");

export const getSettings = () => call<Settings>("get_settings");
export const saveSettings = (settings: Settings) => call("set_settings", { settings });
export const getDefaultDownloadDir = () => call<string>("get_default_download_dir");

export const openFile = (path: string) => (native ? openPath(path) : Promise.resolve());
export const showInFolder = (path: string) => (native ? revealItemInDir(path) : Promise.resolve());
export const openWebsite = (url: string) =>
  native ? openUrl(url) : Promise.resolve(void window.open(url, "_blank"));

/** The clipboard's text, or null when it is empty or cannot be read. */
export async function readClipboard(): Promise<string | null> {
  try {
    const text = native ? await readText() : await mock.clipboard();
    return text?.trim() || null;
  } catch {
    return null;
  }
}

export const pickFolder = () =>
  native
    ? (openDialog({ directory: true, multiple: false }) as Promise<string | null>)
    : Promise.resolve(null);

export const onDownloadsChanged = (cb: (entries: DownloadEntry[]) => void) =>
  on<DownloadEntry[]>("downloads-changed", cb);

export const onDownloadProgress = (cb: (p: ProgressEvent) => void) =>
  on<ProgressEvent>("download-progress", cb);

export const onEngineSetupProgress = (cb: (p: EngineSetupProgress) => void) =>
  on<EngineSetupProgress>("engine-setup-progress", cb);
