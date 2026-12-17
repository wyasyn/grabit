import {
  Alert02Icon,
  ArrowRight02Icon,
  Cancel01Icon,
  ClipboardIcon,
  Loading03Icon,
} from "@hugeicons/core-free-icons";
import { clsx } from "clsx";
import { useEffect, useRef, useState, type ClipboardEvent } from "react";
import { readClipboard } from "../lib/ipc";
import { extractUrls, looksLikeUrl, shortUrl } from "../lib/links";
import { siteFor } from "../lib/sites";
import { useApp } from "../stores/useApp";
import { notify } from "../stores/useToast";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { SiteBadge } from "./SiteBadge";

export const LINK_FIELD_ID = "link-field";

const isMac = navigator.userAgent.includes("Mac");
const MOD = isMac ? "⌘" : "Ctrl";

/**
 * The app's main control: one big round field for a link. The leading badge shows which
 * site the link is from; Enter or the yellow button fetches it. Several links at once go
 * straight to the queue in the default quality.
 */
export function LinkField() {
  const preview = useApp((s) => s.preview);
  const fetchUrl = useApp((s) => s.fetchUrl);
  const queueMany = useApp((s) => s.queueMany);
  const dismiss = useApp((s) => s.dismissPreview);
  const value = useApp((s) => s.linkText);
  const setValue = useApp((s) => s.setLinkText);
  const [focused, setFocused] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const busy = preview.state === "loading";
  const error = preview.state === "error" ? preview : null;
  const urls = extractUrls(value);
  const site = urls.length === 1 ? siteFor(urls[0]) : null;
  const ready = urls.length > 0 && !busy;

  const submit = (text = value) => {
    const found = extractUrls(text);
    if (busy || found.length === 0) return;
    if (found.length === 1) void fetchUrl(found[0]);
    else void queueMany(found);
  };

  // Pasting a link into an empty field fetches it at once: no need to press Enter.
  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const text = event.clipboardData.getData("text");
    if (value.trim() !== "" || extractUrls(text).length === 0) return;
    event.preventDefault();
    const found = extractUrls(text);
    setValue(found.join(" "));
    submit(text);
  };

  const paste = async () => {
    const text = await readClipboard();
    if (text && extractUrls(text).length > 0) {
      setValue(extractUrls(text).join(" "));
      submit(text);
    } else {
      notify("There is no link on your clipboard.");
      input.current?.focus();
    }
  };

  return (
    <div>
      <div
        className={clsx(
          "flex h-[62px] items-center gap-3 rounded-full bg-surface pr-2 pl-4 transition-shadow duration-200",
          error
            ? "shadow-[0_0_0_2px_var(--color-error),0_0_0_7px_var(--color-error-soft)]"
            : focused
              ? "shadow-[0_0_0_2px_var(--color-accent),0_0_0_7px_var(--color-accent-soft)]"
              : "shadow-[inset_0_0_0_1px_var(--color-border)]",
        )}
      >
        <SiteBadge site={site} size={32} className="transition-transform duration-200" />
        <input
          id={LINK_FIELD_ID}
          ref={input}
          type="text"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          aria-label="Video link"
          aria-invalid={!!error}
          placeholder="Paste a link from YouTube, X, Instagram, TikTok and 1,800+ more"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onPaste={onPaste}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
            if (e.key === "Escape") {
              setValue("");
              if (preview.state !== "loading") dismiss();
            }
          }}
          className="h-full min-w-0 flex-1 bg-transparent text-[15px] font-medium outline-none placeholder:text-text-tertiary"
        />
        {value ? (
          <button
            type="button"
            aria-label="Clear"
            title="Clear (Esc)"
            onClick={() => {
              if (preview.state !== "loading") dismiss();
              setValue("");
              input.current?.focus();
            }}
            className="grid size-8 shrink-0 place-items-center rounded-full text-text-tertiary hover:bg-surface-light hover:text-text-primary"
          >
            <Icon icon={Cancel01Icon} size={16} />
          </button>
        ) : (
          <Button size="sm" onClick={() => void paste()} title={`Paste (${MOD} + V)`}>
            <Icon icon={ClipboardIcon} size={15} />
            Paste
          </Button>
        )}
        <button
          type="button"
          aria-label={urls.length > 1 ? `Download ${urls.length} links` : "Get video"}
          title={urls.length > 1 ? `Download ${urls.length} links` : "Get video (Enter)"}
          disabled={!ready}
          onClick={() => submit()}
          className={clsx(
            "relative grid size-12 shrink-0 place-items-center rounded-full transition-[background-color,color,transform] active:scale-95",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            ready || busy
              ? "bg-accent text-on-accent hover:bg-accent-strong"
              : "bg-surface-light text-text-tertiary",
          )}
        >
          <Icon
            icon={busy ? Loading03Icon : ArrowRight02Icon}
            size={21}
            strokeWidth={2.4}
            className={clsx(busy && "animate-spin")}
          />
          {urls.length > 1 && (
            <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[11px] font-bold text-accent">
              {urls.length}
            </span>
          )}
        </button>
      </div>

      <div
        className={clsx(
          "flex items-center pl-5",
          error || urls.length > 1 || preview.state === "idle" ? "h-12" : "h-4",
        )}
      >
        {error ? (
          <p role="alert" className="flex items-center gap-2 text-[13px] text-error">
            <Icon icon={Alert02Icon} size={15} />
            <span className="line-clamp-1">{error.message}</span>
            <button
              type="button"
              onClick={() => void fetchUrl(error.url)}
              className="shrink-0 font-semibold underline underline-offset-2"
            >
              Try again
            </button>
          </p>
        ) : urls.length > 1 ? (
          <p className="text-[13px] text-text-secondary">
            {urls.length} links. Each one downloads in your default quality.
          </p>
        ) : preview.state === "idle" ? (
          <ClipboardSuggestion current={value} />
        ) : null}
      </div>
    </div>
  );
}

/** Links the user said no to, so the chip does not come back for them. */
const dismissed = new Set<string>();

/**
 * When the window gains focus with a new link on the clipboard, offer it as a chip
 * instead of filling the field behind the user's back.
 */
function ClipboardSuggestion({ current }: { current: string }) {
  const fetchUrl = useApp((s) => s.fetchUrl);
  const queue = useApp((s) => s.queue);
  const [link, setLink] = useState<string | null>(null);

  useEffect(() => {
    const check = () =>
      void readClipboard().then((text) => {
        const url = text && looksLikeUrl(text) ? text : null;
        setLink(url && !dismissed.has(url) ? url : null);
      });
    check();
    window.addEventListener("focus", check);
    return () => window.removeEventListener("focus", check);
  }, []);

  if (!link || link === current.trim() || queue.some((e) => e.url === link)) {
    return null;
  }

  return (
    <div className="animate-rise-in flex items-center gap-2.5 text-[13px] text-text-secondary">
      <button
        type="button"
        onClick={() => {
          dismissed.add(link);
          setLink(null);
          void fetchUrl(link);
        }}
        className="flex h-8 items-center gap-2 rounded-full bg-accent-soft pr-3.5 pl-1 font-semibold text-accent-text transition-colors hover:bg-accent hover:text-on-accent"
      >
        <SiteBadge site={siteFor(link)} size={24} />
        {shortUrl(link)}
      </button>
      <span>is on your clipboard.</span>
      <button
        type="button"
        onClick={() => {
          dismissed.add(link);
          setLink(null);
        }}
        className="rounded-full px-2 py-1 font-medium hover:bg-surface hover:text-text-primary"
      >
        Not now
      </button>
    </div>
  );
}
