import { clsx } from "clsx";
import { useRef, type KeyboardEvent, type ReactNode } from "react";

export interface SegmentOption<T extends string> {
  value: T;
  label: ReactNode;
  /** A count in a small badge after the label. */
  count?: number;
  disabled?: boolean;
}

/**
 * Pill tabs on a soft track; the chosen one fills with yellow. Arrow keys move between
 * options, as in a tab list.
 */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  size = "md",
  inCard = false,
}: {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  size?: "sm" | "md";
  /** Inside a card the usual track would match the card, so it takes a contrasting one. */
  inCard?: boolean;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    for (let i = 1; i <= options.length; i++) {
      const next = (index + step * i + options.length) % options.length;
      if (!options[next].disabled) {
        onChange(options[next].value);
        refs.current[next]?.focus();
        return;
      }
    }
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      className={clsx(
        "inline-flex gap-1 rounded-full p-1",
        inCard ? "bg-surface-light dark:bg-background" : "bg-surface",
      )}
    >
      {options.map((option, i) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            disabled={option.disabled}
            onClick={() => onChange(option.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={clsx(
              "flex items-center gap-2 rounded-full font-semibold whitespace-nowrap transition-colors duration-200",
              "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-strong",
              "disabled:pointer-events-none disabled:opacity-40",
              size === "sm" ? "h-8 px-3.5 text-[13px]" : "h-9 px-4.5 text-sm",
              active
                ? "bg-accent text-on-accent"
                : "text-text-secondary hover:bg-surface-light hover:text-text-primary",
            )}
          >
            {option.label}
            {option.count ? (
              <span
                className={clsx(
                  "grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] font-bold tabular-nums",
                  active ? "bg-ink text-accent" : "bg-accent text-on-accent",
                )}
              >
                {option.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
