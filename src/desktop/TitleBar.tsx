import type { ReactNode } from "react";
import { Logo } from "../components/Logo";
import { WindowControls } from "./WindowControls";

/**
 * The app's own title bar: a clear strip that drags the window (double-click maximises),
 * with the logo on the left, the section tabs in the middle and the window buttons on
 * the right.
 */
export function TitleBar({ children }: { children?: ReactNode }) {
  return (
    <div
      data-tauri-drag-region
      className="relative z-30 grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center pr-2.5 pl-5"
    >
      <div data-tauri-drag-region className="pointer-events-none flex items-center gap-2">
        <Logo size={26} />
        <span className="display text-[15px] tracking-wide">GrabIt</span>
      </div>
      <div>{children}</div>
      <div data-tauri-drag-region className="flex justify-end">
        <WindowControls />
      </div>
    </div>
  );
}
