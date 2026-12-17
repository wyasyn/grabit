import { getCurrentWindow } from "@tauri-apps/api/window";

/**
 * The main window draws its own frame: rounded corners while it floats, square when it is
 * maximised or fullscreen and fills the screen. Marks <html data-window="main"> and
 * keeps `data-window-state` up to date for the stylesheet. On Linux it also marks
 * `data-platform="linux"`, where the stylesheet draws the window's shadow.
 */
export function watchWindowFrame() {
  const root = document.documentElement;
  root.dataset.window = "main";
  // Linux draws no shadow for a frameless, transparent window, so the app draws its own.
  // Windows and macOS keep their system shadow.
  if (navigator.userAgent.includes("Linux")) root.dataset.platform = "linux";
  const win = getCurrentWindow();
  const sync = () =>
    void Promise.all([win.isMaximized(), win.isFullscreen()])
      .then(([maximized, fullscreen]) => {
        root.dataset.windowState = maximized || fullscreen ? "filled" : "floating";
      })
      .catch(() => {});
  sync();
  void win.onResized(sync);
}
