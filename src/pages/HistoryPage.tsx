import {
  Cancel01Icon,
  Delete02Icon,
  Download04Icon,
  Folder01Icon,
  PlayIcon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { useMemo, useState } from "react";
import { Button } from "../components/Button";
import { Chip } from "../components/Chip";
import { EmptyState } from "../components/EmptyState";
import { Icon } from "../components/Icon";
import { IconButton } from "../components/IconButton";
import { PageHeader } from "../components/PageHeader";
import { Thumbnail, ThumbTag } from "../components/Thumbnail";
import { formatBytes, formatDay, formatTime } from "../lib/format";
import { clearHistory, openFile, removeHistoryItem, showInFolder } from "../lib/ipc";
import { siteFor } from "../lib/sites";
import { QUALITY_SHORT, isAudioQuality, type HistoryItem } from "../lib/types";
import { useApp } from "../stores/useApp";
import { notify } from "../stores/useToast";

type Filter = "all" | "video" | "audio" | "failed";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "video", label: "Video" },
  { value: "audio", label: "Audio" },
  { value: "failed", label: "Failed" },
];

function matches(item: HistoryItem, filter: Filter, query: string) {
  const audio = isAudioQuality(item.quality);
  if (filter === "failed" && item.status !== "error") return false;
  if (filter === "video" && (audio || item.status === "error")) return false;
  if (filter === "audio" && (!audio || item.status === "error")) return false;
  if (!query) return true;
  const q = query.toLowerCase();
  return item.title.toLowerCase().includes(q) || item.url.toLowerCase().includes(q);
}

export function HistoryPage() {
  const history = useApp((s) => s.history);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const groups = useMemo(() => {
    const shown = history
      .filter((item) => matches(item, filter, query.trim()))
      .sort((a, b) => b.finishedAt - a.finishedAt);
    const byDay = new Map<string, HistoryItem[]>();
    for (const item of shown) {
      const day = formatDay(item.finishedAt);
      byDay.set(day, [...(byDay.get(day) ?? []), item]);
    }
    return [...byDay];
  }, [history, filter, query]);

  if (history.length === 0) {
    return (
      <EmptyState
        first="No history"
        second="Yet."
        text="Everything you download is kept here, so you can open it again or grab it once more."
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="History">
        <ClearHistory />
      </PageHeader>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex h-10 min-w-0 flex-1 basis-60 items-center gap-2.5 rounded-full bg-surface px-4 shadow-[inset_0_0_0_1px_var(--color-border)] focus-within:shadow-[0_0_0_2px_var(--color-accent)]">
          <Icon icon={Search01Icon} size={16} className="text-text-tertiary" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setQuery("")}
            placeholder="Search your downloads"
            className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-text-tertiary [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="text-text-tertiary hover:text-text-primary"
            >
              <Icon icon={Cancel01Icon} size={15} />
            </button>
          )}
        </label>
        <div role="group" aria-label="Show" className="flex gap-2">
          {FILTERS.map((f) => (
            <Chip key={f.value} selected={filter === f.value} onClick={() => setFilter(f.value)}>
              {f.label}
            </Chip>
          ))}
        </div>
      </div>

      {groups.length === 0 ? (
        <p className="py-10 text-center text-sm text-text-secondary">Nothing matches.</p>
      ) : (
        groups.map(([day, items]) => (
          <section key={day} aria-label={day}>
            <h2 className="mb-2 pl-1 text-[11px] font-bold tracking-[0.14em] text-text-tertiary uppercase">
              {day}
            </h2>
            <div className="flex flex-col gap-1">
              {items.map((item) => (
                <HistoryRow key={item.id} item={item} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}

function ClearHistory() {
  const refresh = useApp((s) => s.refreshHistory);
  const [confirming, setConfirming] = useState(false);
  return confirming ? (
    <span className="flex items-center gap-1 text-[13px] text-text-secondary">
      Clear all history?
      <Button
        size="sm"
        variant="danger"
        onClick={async () => {
          await clearHistory();
          refresh();
          setConfirming(false);
        }}
      >
        Clear
      </Button>
      <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
        Keep
      </Button>
    </span>
  ) : (
    <Button size="sm" variant="ghost" onClick={() => setConfirming(true)}>
      Clear history
    </Button>
  );
}

function HistoryRow({ item }: { item: HistoryItem }) {
  const redownload = useApp((s) => s.redownload);
  const refresh = useApp((s) => s.refreshHistory);
  const site = siteFor(item.url);
  const ok = item.status === "done" && item.filePath;
  const failed = (what: string) => (error: unknown) => notify(`${what}: ${String(error)}`, "error");

  return (
    <div className="group flex items-center gap-4 rounded-[22px] p-2 pr-3 transition-colors hover:bg-surface">
      <Thumbnail src={item.thumbnail} audio={isAudioQuality(item.quality)} className="w-[104px]">
        <ThumbTag>{QUALITY_SHORT[item.quality] ?? item.quality}</ThumbTag>
      </Thumbnail>
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[14px] font-semibold" title={item.title}>
          {item.title}
        </h3>
        <p className="mt-1 flex gap-3 text-[12.5px] text-text-secondary">
          {item.status === "error" ? (
            <span className="font-semibold text-error">Failed</span>
          ) : null}
          {site && <span>{site.name}</span>}
          {formatBytes(item.totalBytes) && <span>{formatBytes(item.totalBytes)}</span>}
          <span>{formatTime(item.finishedAt)}</span>
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
        <IconButton
          label="Remove from history"
          onClick={() => void removeHistoryItem(item.id).then(refresh)}
        >
          <Icon icon={Delete02Icon} size={16} />
        </IconButton>
        <IconButton label="Download again" onClick={() => void redownload(item)}>
          <Icon icon={Download04Icon} size={16} />
        </IconButton>
        {ok && (
          <>
            <IconButton
              label="Show in folder"
              variant="soft"
              onClick={() => void showInFolder(item.filePath!).catch(failed("Could not show it"))}
            >
              <Icon icon={Folder01Icon} size={16} />
            </IconButton>
            <IconButton
              label="Open"
              variant="accent"
              onClick={() => void openFile(item.filePath!).catch(failed("Could not open it"))}
            >
              <Icon icon={PlayIcon} size={16} />
            </IconButton>
          </>
        )}
      </div>
    </div>
  );
}
