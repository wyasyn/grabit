import { MusicNote01Icon, Video01Icon } from "@hugeicons/core-free-icons";
import { clsx } from "clsx";
import { useState, type ReactNode } from "react";
import { Icon } from "./Icon";

/** A video's thumbnail at 16:9, with a fallback when there is none or it fails to load. */
export function Thumbnail({
  src,
  audio = false,
  className,
  children,
}: {
  src: string | null;
  audio?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className={clsx(
        "relative aspect-video shrink-0 overflow-hidden rounded-thumb bg-surface-light",
        className,
      )}
    >
      {src && !failed ? (
        <img
          src={src}
          alt=""
          draggable={false}
          loading="lazy"
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        <div className="grid size-full place-items-center text-text-tertiary">
          <Icon icon={audio ? MusicNote01Icon : Video01Icon} size={22} />
        </div>
      )}
      {children}
    </div>
  );
}

/** A small dark pill over a thumbnail's corner (duration, format). */
export function ThumbTag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={clsx(
        "absolute rounded-full bg-black/70 px-2 py-0.5 text-[10.5px] font-bold text-white tabular-nums backdrop-blur-sm",
        className ?? "right-1.5 bottom-1.5",
      )}
    >
      {children}
    </span>
  );
}
