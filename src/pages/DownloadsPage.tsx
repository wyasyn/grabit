import type { ReactNode } from "react";
import { Button } from "../components/Button";
import { DownloadCard } from "../components/DownloadCard";
import { EmptyState } from "../components/EmptyState";
import { SiteBadge } from "../components/SiteBadge";
import { formatSpeed } from "../lib/format";
import { clearFinished } from "../lib/ipc";
import { KNOWN_SITES } from "../lib/sites";
import { isSettled, type DownloadEntry } from "../lib/types";
import { useApp } from "../stores/useApp";

export function DownloadsPage() {
  const queue = useApp((s) => s.queue);
  const previewing = useApp((s) => s.preview.state === "loading" || s.preview.state === "ready");

  if (queue.length === 0) {
    if (previewing) return null;
    return (
      <EmptyState
        first="Nothing yet."
        second="Paste a link."
        text="Copy a video's link in your browser, then come back here. GrabIt offers it as soon as the window opens."
      >
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
          {KNOWN_SITES.map((site) => (
            <SiteBadge key={site.id} site={site} size={34} />
          ))}
          <span className="ml-2 text-[13px] font-semibold text-text-secondary">
            and 1,800+ more sites
          </span>
        </div>
      </EmptyState>
    );
  }

  const active = queue.filter((e) => !isSettled(e.status));
  const finished = queue.filter((e) => isSettled(e.status));
  const speed = active.reduce(
    (sum, e) => sum + (e.status === "downloading" ? (e.speed ?? 0) : 0),
    0,
  );

  return (
    <div className="flex flex-col gap-6">
      {active.length > 0 && (
        <Section title="In progress" entries={active}>
          {speed > 0 && (
            <span className="text-[11.5px] font-bold tracking-[0.1em] text-accent-text uppercase tabular-nums">
              {formatSpeed(speed)}
            </span>
          )}
        </Section>
      )}
      {finished.length > 0 && (
        <Section title="Finished" entries={finished}>
          <Button size="sm" variant="ghost" onClick={() => void clearFinished()}>
            Clear finished
          </Button>
        </Section>
      )}
    </div>
  );
}

function Section({
  title,
  entries,
  children,
}: {
  title: string;
  entries: DownloadEntry[];
  children?: ReactNode;
}) {
  return (
    <section aria-label={title}>
      <div className="mb-3 flex h-8 items-center justify-between pl-1">
        <h2 className="text-[11px] font-bold tracking-[0.14em] text-text-tertiary uppercase">
          {title}
        </h2>
        {children}
      </div>
      <div className="flex flex-col gap-2.5">
        {entries.map((entry) => (
          <DownloadCard key={entry.id} entry={entry} />
        ))}
      </div>
    </section>
  );
}
