import { Alert02Icon, Cancel01Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { clsx } from "clsx";
import { useToast } from "../stores/useToast";
import { Icon } from "./Icon";

export function Toasts() {
  const toasts = useToast((s) => s.toasts);
  const dismiss = useToast((s) => s.dismiss);
  return (
    <div
      aria-live="polite"
      className="pointer-events-none absolute inset-x-0 bottom-5 z-50 flex flex-col items-center gap-2"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="animate-rise-in pointer-events-auto flex items-center gap-2.5 rounded-full bg-ink py-2 pr-2 pl-4 text-sm font-medium text-white shadow-lg"
        >
          {t.tone !== "info" && (
            <Icon
              icon={t.tone === "error" ? Alert02Icon : CheckmarkCircle02Icon}
              size={17}
              className={clsx(t.tone === "error" ? "text-[#ff6b6b]" : "text-accent")}
            />
          )}
          <span className="max-w-[60ch] truncate">{t.message}</span>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => dismiss(t.id)}
            className="grid size-7 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
          >
            <Icon icon={Cancel01Icon} size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
