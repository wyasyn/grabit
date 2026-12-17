import {
  Cancel01Icon,
  Download04Icon,
  MusicNote01Icon,
  PlayListIcon,
  Video01Icon,
} from "@hugeicons/core-free-icons";
import { useState } from "react";
import { formatDuration } from "../lib/format";
import { siteFor } from "../lib/sites";
import {
  AUDIO_QUALITIES,
  QUALITY_SHORT,
  VIDEO_QUALITIES,
  isAudioQuality,
  type MediaInfo,
  type Quality,
  type VideoFormat,
} from "../lib/types";
import { useApp } from "../stores/useApp";
import { Button } from "./Button";
import { Chip } from "./Chip";
import { Icon } from "./Icon";
import { IconButton } from "./IconButton";
import { Segmented } from "./Segmented";
import { SiteBadge } from "./SiteBadge";
import { Switch } from "./Switch";
import { Thumbnail, ThumbTag } from "./Thumbnail";

/** Whether the source offers this quality. Unknown sources (no heights) offer everything. */
function offered(quality: Quality, info: MediaInfo) {
  if (isAudioQuality(quality)) return info.hasAudio;
  if (quality === "best" || info.heights.length === 0) return true;
  return info.heights[0] >= Number(quality);
}

export function PreviewCard({ info }: { info: MediaInfo }) {
  const settings = useApp((s) => s.settings);
  const download = useApp((s) => s.download);
  const dismiss = useApp((s) => s.dismissPreview);

  const preferred = settings?.defaultQuality ?? "best";
  const [quality, setQuality] = useState<Quality>(offered(preferred, info) ? preferred : "best");
  // MP4 only where the site has H.264; otherwise the download is the site's own format.
  const [format, setFormat] = useState<VideoFormat>(
    settings?.format === "mp4" && info.hasH264 ? "mp4" : "webm",
  );
  const [whole, setWhole] = useState(info.isPlaylist);
  const [busy, setBusy] = useState(false);
  const kind = isAudioQuality(quality) ? "audio" : "video";
  const site = siteFor(info.url);
  const choices = kind === "audio" ? AUDIO_QUALITIES : VIDEO_QUALITIES;

  const start = async () => {
    setBusy(true);
    await download(quality, format, info.isPlaylist && whole);
    setBusy(false);
  };

  return (
    <section
      aria-label="Video found"
      className="animate-rise-in relative flex gap-6 rounded-card bg-surface p-4 pr-5"
    >
      <Thumbnail src={info.thumbnail} className="w-[300px] self-start rounded-tile">
        {info.duration ? <ThumbTag>{formatDuration(info.duration)}</ThumbTag> : null}
        {info.isPlaylist && (
          <ThumbTag className="bottom-2 left-2 flex items-center gap-1">
            <Icon icon={PlayListIcon} size={12} /> {info.entryCount ?? ""} videos
          </ThumbTag>
        )}
      </Thumbnail>

      <div className="flex min-w-0 flex-1 flex-col py-1">
        <div className="flex items-center gap-2 pr-10 text-[12px] font-bold tracking-[0.08em] text-accent-text uppercase">
          <SiteBadge site={site} size={20} />
          <span className="truncate">
            {[site?.name ?? info.extractor, info.uploader].filter(Boolean).join("  ·  ")}
          </span>
        </div>
        <h2
          className="mt-2 line-clamp-2 pr-8 text-lg leading-snug font-semibold"
          title={info.title}
        >
          {info.title}
        </h2>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Segmented
            label="Download as"
            size="sm"
            inCard
            value={kind}
            onChange={(next) =>
              setQuality(
                next === "audio"
                  ? "audio-mp3"
                  : offered(preferred, info) && !isAudioQuality(preferred)
                    ? preferred
                    : "best",
              )
            }
            options={[
              {
                value: "video",
                label: (
                  <>
                    <Icon icon={Video01Icon} size={15} /> Video
                  </>
                ),
              },
              {
                value: "audio",
                disabled: !info.hasAudio,
                label: (
                  <>
                    <Icon icon={MusicNote01Icon} size={15} /> Audio
                  </>
                ),
              },
            ]}
          />
          {kind === "video" && (
            <Segmented<VideoFormat>
              label="File format"
              size="sm"
              inCard
              value={format}
              onChange={setFormat}
              options={[
                { value: "webm", label: "WebM" },
                { value: "mp4", label: "MP4", disabled: !info.hasH264 },
              ]}
            />
          )}
        </div>

        <div role="group" aria-label="Quality" className="mt-3 flex flex-wrap gap-2">
          {choices.map((q) => (
            <Chip
              key={q}
              selected={quality === q}
              disabled={!offered(q, info)}
              title={offered(q, info) ? undefined : "Not offered by this video"}
              onClick={() => setQuality(q)}
            >
              {QUALITY_SHORT[q]}
            </Chip>
          ))}
        </div>

        {kind === "video" && (
          <p className="mt-2.5 text-[12.5px] text-text-tertiary">
            {!info.hasH264
              ? "This site has no MP4 version of this video, so it downloads in the site's own format."
              : format === "mp4"
                ? quality === "2160"
                  ? "MP4 plays everywhere, WhatsApp included. On YouTube it goes up to 1080p, so 4K comes as 1080p."
                  : "MP4 plays everywhere, WhatsApp included."
                : "WebM is the best quality the site has, up to 4K. Some apps, like WhatsApp, cannot use it."}
          </p>
        )}

        {info.isPlaylist && (
          <label className="mt-4 flex items-center gap-3 text-sm font-medium">
            <Switch checked={whole} onChange={setWhole} label="Download the whole playlist" />
            Download all {info.entryCount ?? ""} videos in this playlist
          </label>
        )}

        <div className="mt-5">
          <Button variant="primary" size="lg" disabled={busy} onClick={() => void start()}>
            <Icon icon={Download04Icon} size={19} strokeWidth={2.3} />
            {info.isPlaylist && whole ? `Download ${info.entryCount ?? "all"}` : "Download"}
          </Button>
        </div>
      </div>

      <IconButton label="Close" size="sm" className="absolute top-3.5 right-3.5" onClick={dismiss}>
        <Icon icon={Cancel01Icon} size={16} />
      </IconButton>
    </section>
  );
}

export function PreviewSkeleton() {
  return (
    <div aria-busy className="flex gap-6 rounded-card bg-surface p-4">
      <div className="skeleton aspect-video w-[300px] rounded-tile" />
      <div className="flex flex-1 flex-col gap-3 py-2">
        <div className="skeleton h-3.5 w-40 rounded-full" />
        <div className="skeleton h-5 w-4/5 rounded-full" />
        <div className="skeleton h-5 w-1/2 rounded-full" />
        <div className="mt-3 flex gap-2">
          <div className="skeleton h-9 w-40 rounded-full" />
        </div>
        <div className="flex gap-2">
          {[60, 46, 64, 58].map((w) => (
            <div key={w} className="skeleton h-9 rounded-full" style={{ width: w }} />
          ))}
        </div>
      </div>
    </div>
  );
}
