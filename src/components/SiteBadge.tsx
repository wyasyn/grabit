import { clsx } from "clsx";
import { GENERIC_SITE, type Site } from "../lib/sites";
import { Icon } from "./Icon";

/** A site's logo, white on its colour, in a circle. */
export function SiteBadge({
  site,
  size = 28,
  className,
}: {
  site: Site | null;
  size?: number;
  className?: string;
}) {
  const s = site ?? GENERIC_SITE;
  return (
    <span
      title={site?.name}
      className={clsx(
        "grid shrink-0 place-items-center rounded-full text-white",
        !site && "bg-surface-light! text-text-secondary!",
        className,
      )}
      style={{ width: size, height: size, background: s.color }}
    >
      <Icon icon={s.icon} size={Math.round(size * 0.55)} strokeWidth={1.8} />
    </span>
  );
}
