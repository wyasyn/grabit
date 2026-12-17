import { HugeiconsIcon } from "@hugeicons/react";
import type { ComponentProps } from "react";

type IconProps = Omit<ComponentProps<typeof HugeiconsIcon>, "strokeWidth"> & {
  strokeWidth?: number;
};

/** Hugeicons with GrabIt's defaults: 18px, a firm 2px stroke. */
export function Icon({ size = 18, strokeWidth = 2, ...props }: IconProps) {
  return <HugeiconsIcon size={size} strokeWidth={strokeWidth} aria-hidden {...props} />;
}
