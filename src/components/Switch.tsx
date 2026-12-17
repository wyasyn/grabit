import { clsx } from "clsx";

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={clsx(
        "relative h-7 w-12 shrink-0 rounded-full transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        checked ? "bg-accent" : "bg-surface-light",
      )}
    >
      <span
        className={clsx(
          "absolute top-1 left-1 size-5 rounded-full shadow-sm transition-transform duration-200",
          checked ? "translate-x-5 bg-ink" : "bg-white",
        )}
      />
    </button>
  );
}
