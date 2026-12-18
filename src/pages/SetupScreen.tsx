import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { useEffect, useState } from "react";
import { Button } from "../components/Button";
import { Icon } from "../components/Icon";
import { ProgressBar, ProgressRing } from "../components/Progress";
import { onEngineSetupProgress, setupEngine } from "../lib/ipc";
import type { EngineSetupProgress } from "../lib/types";
import { useApp } from "../stores/useApp";

type Part = { percent: number; phase: EngineSetupProgress["phase"] | "waiting" };

const PARTS = {
  "yt-dlp": "yt-dlp, the downloader",
  ffmpeg: "ffmpeg, which joins video and sound",
} as const;

/** First run: fetch yt-dlp and ffmpeg, with a ring for the whole job. */
export function SetupScreen() {
  const setEngineReady = useApp((s) => s.setEngineReady);
  const [parts, setParts] = useState<Record<keyof typeof PARTS, Part>>({
    "yt-dlp": { percent: 0, phase: "waiting" },
    ffmpeg: { percent: 0, phase: "waiting" },
  });
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unlisten = onEngineSetupProgress((p) =>
      setParts((prev) => ({ ...prev, [p.component]: { percent: p.percent, phase: p.phase } })),
    );
    return () => void unlisten.then((stop) => stop());
  }, []);

  const start = async () => {
    setError(null);
    setRunning(true);
    try {
      await setupEngine();
      setEngineReady(true);
    } catch (e) {
      setError(String(e));
      setRunning(false);
    }
  };

  const values = Object.values(parts);
  const overall =
    values.reduce((sum, p) => sum + (p.phase === "done" ? 100 : p.percent), 0) / values.length;

  return (
    <div className="mx-auto flex w-full max-w-[860px] flex-1 items-center gap-14 px-10 pb-16">
      <div className="flex-1">
        <p className="mb-4 text-[12px] font-bold tracking-[0.14em] text-accent-text uppercase">
          One-time setup
        </p>
        <h1 className="display text-[58px]">
          Welcome to
          <br />
          <span className="lead-indent">GrabIt.</span>
        </h1>
        <p className="mt-6 max-w-md text-[15px] leading-relaxed text-text-secondary">
          GrabIt uses two free, open-source tools to fetch videos. It downloads its own copies now
          (about 80 MB), or uses the ones already on your computer.
        </p>

        {running ? (
          <div className="mt-8 flex max-w-md flex-col gap-4">
            {(Object.keys(PARTS) as (keyof typeof PARTS)[]).map((name) => {
              const part = parts[name];
              return (
                <div key={name}>
                  <div className="mb-2 flex justify-between text-[13px]">
                    <span className="font-semibold">{PARTS[name]}</span>
                    <span className="flex items-center gap-1 text-text-secondary tabular-nums">
                      {part.phase === "done" ? (
                        <>
                          <Icon icon={CheckmarkCircle02Icon} size={15} className="text-success" />
                          Ready
                        </>
                      ) : part.phase === "extracting" ? (
                        "Unpacking"
                      ) : part.phase === "downloading" ? (
                        `${Math.round(part.percent)}%`
                      ) : (
                        "Waiting"
                      )}
                    </span>
                  </div>
                  <ProgressBar
                    percent={part.phase === "done" ? 100 : part.percent}
                    tone={part.phase === "done" ? "success" : "accent"}
                    indeterminate={part.phase === "extracting"}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-8 flex flex-col items-start gap-4">
            {error && (
              <p
                role="alert"
                className="max-w-md rounded-tile bg-error-soft px-4 py-3 text-[13px] text-error"
              >
                {error}
              </p>
            )}
            <Button variant="primary" size="lg" onClick={() => void start()}>
              {error ? "Try again" : "Set up GrabIt"}
            </Button>
          </div>
        )}
      </div>
      <ProgressRing percent={overall} size={168} stroke={12} label={running ? undefined : "0%"} />
    </div>
  );
}
