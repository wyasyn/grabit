import { clsx } from "clsx";
import { useEffect, useRef, useState } from "react";
import { LINK_FIELD_ID, LinkField } from "./components/LinkField";
import { PreviewCard, PreviewSkeleton } from "./components/PreviewCard";
import { SectionTabs } from "./components/SectionTabs";
import { Toasts } from "./components/Toasts";
import { setThemeChoice } from "./desktop/theme";
import { TitleBar } from "./desktop/TitleBar";
import { readClipboard } from "./lib/ipc";
import { extractUrls } from "./lib/links";
import { DownloadsPage } from "./pages/DownloadsPage";
import { HistoryPage } from "./pages/HistoryPage";
import { SettingsPage } from "./pages/SettingsPage";
import { SetupScreen } from "./pages/SetupScreen";
import { useApp, type Tab } from "./stores/useApp";

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

export default function App() {
  const init = useApp((s) => s.init);
  const engineReady = useApp((s) => s.engineReady);
  const theme = useApp((s) => s.settings?.theme ?? "system");

  useEffect(() => init(), [init]);
  useEffect(() => setThemeChoice(theme), [theme]);

  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      <HeroGlow />
      <TitleBar>{engineReady ? <SectionTabs /> : null}</TitleBar>
      {engineReady === null ? null : engineReady ? <Main /> : <SetupScreen />}
      <Toasts />
    </div>
  );
}

/** A soft yellow light behind the top of the window, as on the style tile's hero. */
function HeroGlow() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 h-[340px]"
      style={{
        background:
          "radial-gradient(60% 100% at 85% 0%, var(--hero-glow) 0%, transparent 70%), radial-gradient(40% 80% at 0% 0%, var(--hero-glow) 0%, transparent 60%)",
        opacity: 0.9,
      }}
    />
  );
}

function Main() {
  const tab = useApp((s) => s.tab);
  const setTab = useApp((s) => s.setTab);
  const preview = useApp((s) => s.preview);
  const fetchUrl = useApp((s) => s.fetchUrl);
  const queueMany = useApp((s) => s.queueMany);
  const dragging = useDropLinks((urls) =>
    urls.length === 1 ? void fetchUrl(urls[0]) : void queueMany(urls),
  );

  // Ctrl/Cmd + L focuses the field, Ctrl/Cmd + V outside a text field pastes and fetches,
  // Ctrl/Cmd + 1/2/3 switch tabs and Ctrl/Cmd + , opens Settings.
  useEffect(() => {
    const tabs: Tab[] = ["downloads", "history", "settings"];
    const onKey = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key === "l") {
        event.preventDefault();
        (document.getElementById(LINK_FIELD_ID) as HTMLInputElement | null)?.select();
      } else if (key === "v" && !isTyping(event.target)) {
        event.preventDefault();
        void readClipboard().then((text) => {
          const urls = extractUrls(text ?? "");
          if (urls.length === 1) void fetchUrl(urls[0]);
          else if (urls.length > 1) void queueMany(urls);
        });
      } else if (key === ",") {
        event.preventDefault();
        setTab("settings");
      } else if (["1", "2", "3"].includes(key)) {
        event.preventDefault();
        setTab(tabs[Number(key) - 1]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fetchUrl, queueMany, setTab]);

  return (
    <>
      {/* Home: the link field and what it found stay put while the downloads scroll. */}
      {tab === "downloads" && (
        <div className="relative z-10 mx-auto w-full max-w-[880px] shrink-0 px-10 pt-3">
          <LinkField />
          {preview.state === "loading" && <PreviewSkeleton />}
          {preview.state === "ready" && <PreviewCard key={preview.url} info={preview.info} />}
          <div className="h-5" />
        </div>
      )}
      <main className="relative min-h-0 flex-1 overflow-y-auto">
        <div
          className={clsx(
            "mx-auto flex min-h-full w-full max-w-[880px] flex-col px-10 pb-10",
            tab !== "downloads" && "animate-rise-in pt-5",
          )}
          key={tab}
        >
          {tab === "downloads" && <DownloadsPage />}
          {tab === "history" && <HistoryPage />}
          {tab === "settings" && <SettingsPage />}
        </div>
      </main>
      {dragging && (
        <div className="pointer-events-none absolute inset-3 z-40 grid place-items-center rounded-card border-[3px] border-dashed border-accent bg-background/85 backdrop-blur-sm">
          <p className="display text-4xl">
            <span className="lead-indent">Drop to grab</span>
          </p>
        </div>
      )}
    </>
  );
}

/** Links dragged onto the window: a tab from the browser, a link, selected text. */
function useDropLinks(onLinks: (urls: string[]) => void) {
  const [dragging, setDragging] = useState(false);
  const handler = useRef(onLinks);
  useEffect(() => {
    handler.current = onLinks;
  });

  useEffect(() => {
    let depth = 0;
    const carriesText = (e: DragEvent) =>
      !!e.dataTransfer &&
      [...e.dataTransfer.types].some((t) => t === "text/uri-list" || t === "text/plain");
    const enter = (e: DragEvent) => {
      if (!carriesText(e)) return;
      depth++;
      setDragging(true);
    };
    const leave = () => {
      depth = Math.max(0, depth - 1);
      if (depth === 0) setDragging(false);
    };
    const over = (e: DragEvent) => {
      if (carriesText(e)) e.preventDefault();
    };
    const drop = (e: DragEvent) => {
      depth = 0;
      setDragging(false);
      if (!e.dataTransfer) return;
      e.preventDefault();
      const text = e.dataTransfer.getData("text/uri-list") || e.dataTransfer.getData("text/plain");
      const urls = extractUrls(text);
      if (urls.length) handler.current(urls);
    };
    window.addEventListener("dragenter", enter);
    window.addEventListener("dragleave", leave);
    window.addEventListener("dragover", over);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("dragover", over);
      window.removeEventListener("drop", drop);
    };
  }, []);

  return dragging;
}
