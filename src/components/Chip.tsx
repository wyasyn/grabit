import { clsx } from "clsx";
import type { ButtonHTMLAttributes } from "react";

/** A choice pill (quality, filters). Selected chips fill with yellow. */
export function Chip({
  selected = false,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={clsx(
        "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border-[1.5px] px-4 text-[13px] font-semibold transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        "disabled:pointer-events-none disabled:opacity-35",
        selected
          ? "border-accent bg-accent text-on-accent"
          : "border-border text-text-primary hover:border-text-tertiary",
        className,
      )}
      {...props}
    />
  );
}
