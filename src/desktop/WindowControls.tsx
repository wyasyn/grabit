import { getCurrentWindow } from "@tauri-apps/api/window";
import { clsx } from "clsx";
import { useEffect, useState, type ReactNode } from "react";
import { native } from "../lib/ipc";

/** Minimise, maximise (or restore) and close, drawn by the app: the window has no system frame. */
export function WindowControls() {
  const [maximized, setMaximized] = useState(false);

  useEffect(() => {
    if (!native) return;
    const win = getCurrentWindow();
    const sync = () =>
      void win
        .isMaximized()
        .then(setMaximized)
        .catch(() => {});
    sync();
    const unlisten = win.onResized(sync);
    return () => void unlisten.then((stop) => stop());
  }, []);

  if (!native) return <MockControls />;
  const win = getCurrentWindow();

  return (
    <div className="flex items-center gap-1">
      <WindowButton label="Minimize" onClick={() => void win.minimize()}>
        <path d="M3 8h10" />
      </WindowButton>
      <WindowButton
        label={maximized ? "Restore" : "Maximize"}
        onClick={() => void win.toggleMaximize()}
      >
        {maximized ? (
          <>
            <rect x="3" y="5" width="8" height="8" rx="1.5" />
            <path d="M5.5 5V4.5A1.5 1.5 0 0 1 7 3h4.5A1.5 1.5 0 0 1 13 4.5V9a1.5 1.5 0 0 1-1.5 1.5H11" />
          </>
        ) : (
          <rect x="3.5" y="3.5" width="9" height="9" rx="1.5" />
        )}
      </WindowButton>
      <WindowButton label="Close" onClick={() => void win.close()} danger>
        <path d="M4 4l8 8M12 4l-8 8" />
      </WindowButton>
    </div>
  );
}

/** The same buttons, inert, so browser screenshots look like the app. */
function MockControls() {
  return (
    <div className="flex items-center gap-1">
      <WindowButton label="Minimize" onClick={() => {}}>
        <path d="M3 8h10" />
      </WindowButton>
      <WindowButton label="Maximize" onClick={() => {}}>
        <rect x="3.5" y="3.5" width="9" height="9" rx="1.5" />
      </WindowButton>
      <WindowButton label="Close" onClick={() => {}} danger>
        <path d="M4 4l8 8M12 4l-8 8" />
      </WindowButton>
    </div>
  );
}

function WindowButton({
  label,
  onClick,
  danger = false,
  children,
}: {
  label: string;
  onClick: () => void;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={clsx(
        "flex size-8 items-center justify-center rounded-full text-text-secondary transition-colors",
        "hover:bg-surface-light hover:text-text-primary focus-visible:outline-2 focus-visible:outline-accent",
        danger && "hover:bg-[#e5484d]! hover:text-white!",
      )}
    >
      <svg
        viewBox="0 0 16 16"
        width="15"
        height="15"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {children}
      </svg>
    </button>
  );
}
