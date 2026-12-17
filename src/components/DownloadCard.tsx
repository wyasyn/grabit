import {
  Cancel01Icon,
  Folder01Icon,
  PauseIcon,
  PlayIcon,
  RefreshIcon,
} from "@hugeicons/core-free-icons";
import { clsx } from "clsx";
import type { ReactNode } from "react";
import { formatBytes, formatEta, formatSpeed } from "../lib/format";
import { cancelDownload, openFile, pauseDownload, resumeDownload, showInFolder } from "../lib/ipc";
import { QUALITY_SHORT, isAudioQuality, type DownloadEntry } from "../lib/types";
import { notify } from "../stores/useToast";
import { Icon } from "./Icon";
import { IconButton } from "./IconButton";
import { ProgressBar } from "./Progress";
import { Thumbnail, ThumbTag } from "./Thumbnail";

const failed = (what: string) => (error: unknown) => notify(`${what}: ${String(error)}`, "error");

export function DownloadCard({ entry }: { entry: DownloadEntry }) {
  const { status } = entry;
  const audio = isAudioQuality(entry.quality);
  const settled = status === "done" || status === "error" || status === "cancelled";

  return (
    <article
      className={clsx(
        "group flex items-center gap-4 rounded-[22px] bg-surface p-3 pr-4 transition-colors",
        status === "cancelled" && "opacity-60",
      )}
    >
      <Thumbnail src={entry.thumbnail} audio={audio} className="w-[132px]">
        <ThumbTag>
          {QUALITY_SHORT[entry.quality] ?? entry.quality}
          {!audio && entry.format === "mp4" ? " · MP4" : ""}
        </ThumbTag>
      </Thumbnail>

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[14.5px] font-semibold" title={entry.title}>
          {entry.title}
        </h3>
        <StatusLine entry={entry} />
        {!settled && (
          <ProgressBar
            className="mt-2.5"
            percent={entry.percent}
            tone={status === "downloading" || status === "merging" ? "accent" : "muted"}
            indeterminate={status === "merging"}
          />
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {status === "downloading" && (
          <IconButton label="Pause" variant="accent" onClick={() => void pauseDownload(entry.id)}>
            <Icon icon={PauseIcon} size={16} />
          </IconButton>
        )}
        {status === "paused" && (
          <IconButton label="Resume" variant="accent" onClick={() => void resumeDownload(entry.id)}>
            <Icon icon={PlayIcon} size={16} />
          </IconButton>
        )}
        {(status === "error" || status === "cancelled") && (
          <IconButton
            label="Try again"
            variant="accent"
            onClick={() => void resumeDownload(entry.id)}
          >
            <Icon icon={RefreshIcon} size={16} />
          </IconButton>
        )}
        {status === "done" && entry.filePath && (
          <>
            <IconButton
              label="Show in folder"
              variant="soft"
              onClick={() => void showInFolder(entry.filePath!).catch(failed("Could not show it"))}
            >
              <Icon icon={Folder01Icon} size={16} />
            </IconButton>
            <IconButton
              label="Open"
              variant="accent"
              onClick={() => void openFile(entry.filePath!).catch(failed("Could not open it"))}
            >
              <Icon icon={PlayIcon} size={16} />
            </IconButton>
          </>
        )}
        <IconButton
          label={settled ? "Remove from list" : "Cancel"}
          variant={settled ? "ghost" : "soft"}
          onClick={() => void cancelDownload(entry.id)}
        >
          <Icon icon={Cancel01Icon} size={16} />
        </IconButton>
      </div>
    </article>
  );
}

function StatusLine({ entry }: { entry: DownloadEntry }) {
  const parts: ReactNode[] = [];
  const size = formatBytes(entry.totalBytes);
  const percent = `${Math.floor(entry.percent)}%`;

  switch (entry.status) {
    case "downloading":
      parts.push(
        <span key="p" className="font-semibold text-text-primary tabular-nums">
          {size ? `${percent} of ${size}` : percent}
        </span>,
        formatSpeed(entry.speed),
        formatEta(entry.eta),
      );
      break;
    case "queued":
      parts.push("Waiting for a free slot");
      break;
    case "paused":
      parts.push(`Paused at ${percent}`);
      break;
    case "merging":
      parts.push("Finishing up");
      break;
    case "done":
      parts.push(
        <span key="d" className="font-semibold text-success">
          Done
        </span>,
        size,
      );
      break;
    case "error":
      parts.push(
        <span key="e" className="truncate text-error" title={entry.error ?? undefined}>
          {entry.error ?? "Download failed"}
        </span>,
      );
      break;
    case "cancelled":
      parts.push("Cancelled");
      break;
  }
  if (entry.playlistProgress && entry.status !== "done") {
    parts.push(entry.playlistProgress.replace(/^(\d+)\/(\d+)$/, "Video $1 of $2"));
  }

  return (
    <p className="mt-1 flex min-w-0 items-center gap-3 text-[12.5px] whitespace-nowrap text-text-secondary">
      {parts.filter(Boolean).map((part, i) => (
        <span key={i} className="min-w-0 truncate">
          {part}
        </span>
      ))}
    </p>
  );
}
