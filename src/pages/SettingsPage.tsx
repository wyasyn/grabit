import { getVersion } from "@tauri-apps/api/app";
import {
  ComputerIcon,
  Folder01Icon,
  Globe02Icon,
  MinusSignIcon,
  Moon02Icon,
  PlusSignIcon,
  Sun03Icon,
} from "@hugeicons/core-free-icons";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "../components/Button";
import { Chip } from "../components/Chip";
import { Icon } from "../components/Icon";
import { IconButton } from "../components/IconButton";
import { PageHeader } from "../components/PageHeader";
import { Segmented } from "../components/Segmented";
import { Switch } from "../components/Switch";
import { getDefaultDownloadDir, native, openWebsite, pickFolder, updateEngine } from "../lib/ipc";
import {
  AUDIO_QUALITIES,
  QUALITY_SHORT,
  VIDEO_QUALITIES,
  type ThemeChoice,
  type VideoFormat,
} from "../lib/types";
import { useApp } from "../stores/useApp";

export const WEBSITE = "https://grabit.yasinwalum.com";

export function SettingsPage() {
  const settings = useApp((s) => s.settings);
  const update = useApp((s) => s.updateSettings);
  const [folder, setFolder] = useState("");
  const [engine, setEngine] = useState<{ busy: boolean; message: string | null }>({
    busy: false,
    message: null,
  });
  const [version, setVersion] = useState("");

  const downloadDir = settings?.downloadDir;
  useEffect(() => {
    getDefaultDownloadDir()
      .then(setFolder)
      .catch(() => {});
  }, [downloadDir]);

  useEffect(() => {
    (native ? getVersion() : Promise.resolve("dev")).then(setVersion).catch(() => {});
  }, []);

  if (!settings) return null;

  const runUpdate = async () => {
    setEngine({ busy: true, message: null });
    try {
      setEngine({ busy: false, message: await updateEngine() });
    } catch (error) {
      setEngine({ busy: false, message: String(error) });
    }
  };

  return (
    <div className="flex flex-col gap-5 pb-4">
      <PageHeader title="Settings" />
      <Card title="Downloads">
        <Row label="Save to" hint="New downloads go here.">
          <div className="flex min-w-0 items-center gap-2">
            <span
              title={folder}
              className="flex h-10 min-w-0 items-center gap-2 truncate rounded-full bg-background px-4 text-[13px] font-medium"
            >
              <Icon icon={Folder01Icon} size={15} className="shrink-0 text-text-tertiary" />
              {/* Cut from the start, so the end of a long path (the folder's name) stays. */}
              <span className="truncate [direction:rtl]">
                <span dir="ltr">{folder}</span>
              </span>
            </span>
            <Button
              size="sm"
              onClick={async () => {
                const dir = await pickFolder();
                if (dir) update({ downloadDir: dir });
              }}
            >
              Change
            </Button>
            {settings.downloadDir && (
              <Button size="sm" variant="ghost" onClick={() => update({ downloadDir: null })}>
                Use Downloads
              </Button>
            )}
          </div>
        </Row>
        <Row
          label="Default quality"
          hint="Chosen first for new links. Pasting several links uses it too."
        >
          <div className="flex flex-wrap justify-end gap-1.5">
            {[...VIDEO_QUALITIES, ...AUDIO_QUALITIES].map((q) => (
              <Chip
                key={q}
                selected={settings.defaultQuality === q}
                onClick={() => update({ defaultQuality: q })}
                className="h-8! px-3!"
              >
                {QUALITY_SHORT[q]}
              </Chip>
            ))}
          </div>
        </Row>
        <Row
          label="Video format"
          hint="WebM is the best quality the site has, up to 4K. MP4 plays everywhere, WhatsApp Status included, up to 1080p on YouTube. Sites with no MP4 version give their own format."
        >
          <Segmented<VideoFormat>
            label="Video format"
            size="sm"
            inCard
            value={settings.format}
            onChange={(format) => update({ format })}
            options={[
              { value: "webm", label: "WebM" },
              { value: "mp4", label: "MP4" },
            ]}
          />
        </Row>
        <Row label="At the same time" hint="How many downloads run at once.">
          <div className="flex items-center gap-1 rounded-full bg-background p-1">
            <IconButton
              label="Fewer"
              size="sm"
              disabled={settings.maxConcurrent <= 1}
              onClick={() => update({ maxConcurrent: settings.maxConcurrent - 1 })}
            >
              <Icon icon={MinusSignIcon} size={15} />
            </IconButton>
            <span className="w-7 text-center text-[15px] font-bold tabular-nums">
              {settings.maxConcurrent}
            </span>
            <IconButton
              label="More"
              size="sm"
              disabled={settings.maxConcurrent >= 8}
              onClick={() => update({ maxConcurrent: settings.maxConcurrent + 1 })}
            >
              <Icon icon={PlusSignIcon} size={15} />
            </IconButton>
          </div>
        </Row>
        <Row label="Notify me" hint="A system notification when a download finishes.">
          <Switch
            label="Notify me when a download finishes"
            checked={settings.notifications}
            onChange={(notifications) => update({ notifications })}
          />
        </Row>
      </Card>

      <Card title="Appearance">
        <Row label="Theme" hint="System follows your computer's light or dark setting.">
          <Segmented<ThemeChoice>
            label="Theme"
            size="sm"
            inCard
            value={settings.theme}
            onChange={(theme) => update({ theme })}
            options={[
              {
                value: "system",
                label: (
                  <>
                    <Icon icon={ComputerIcon} size={15} /> System
                  </>
                ),
              },
              {
                value: "light",
                label: (
                  <>
                    <Icon icon={Sun03Icon} size={15} /> Light
                  </>
                ),
              },
              {
                value: "dark",
                label: (
                  <>
                    <Icon icon={Moon02Icon} size={15} /> Dark
                  </>
                ),
              },
            ]}
          />
        </Row>
      </Card>

      <Card title="Downloader">
        <Row
          label="yt-dlp and ffmpeg"
          hint={
            engine.message ??
            "Sites change often. If a link stops working, updating the downloader usually fixes it."
          }
        >
          <Button size="sm" disabled={engine.busy} onClick={() => void runUpdate()}>
            {engine.busy ? "Updating…" : "Update"}
          </Button>
        </Row>
      </Card>

      <Card title="About">
        <Row
          label={`GrabIt ${version}`}
          hint="Only download what you have the right to: your own uploads, openly licensed media, or where the site allows it."
        >
          <Button size="sm" onClick={() => void openWebsite(WEBSITE)}>
            <Icon icon={Globe02Icon} size={15} />
            Website
          </Button>
        </Row>
      </Card>
    </div>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="rounded-card bg-surface px-6 py-2">
      <h2 className="pt-4 pb-1 text-[11px] font-bold tracking-[0.14em] text-accent-text uppercase">
        {title}
      </h2>
      <div className="divide-y divide-border">{children}</div>
    </section>
  );
}

function Row({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6 py-4">
      <div className="min-w-0 max-w-[24rem] shrink">
        <div className="text-[14.5px] font-semibold">{label}</div>
        {hint && <p className="mt-0.5 text-[12.5px] leading-relaxed text-text-secondary">{hint}</p>}
      </div>
      <div className="flex min-w-0 shrink-0 justify-end">{children}</div>
    </div>
  );
}
