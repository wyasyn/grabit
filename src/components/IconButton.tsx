import { clsx } from "clsx";
import type { ButtonHTMLAttributes } from "react";

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Accessible name and tooltip. */
  label: string;
  variant?: "ghost" | "soft" | "accent";
  size?: "sm" | "md" | "lg";
};

const VARIANTS = {
  ghost: "text-text-secondary hover:bg-surface-light hover:text-text-primary",
  soft: "bg-surface-light text-text-primary hover:brightness-95 dark:hover:brightness-125",
  accent: "bg-accent text-on-accent hover:bg-accent-strong",
};

const SIZES = { sm: "size-8", md: "size-[38px]", lg: "size-12" };

/** Round icon buttons: pause, resume, cancel, open folder. */
export function IconButton({
  label,
  variant = "ghost",
  size = "md",
  className,
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={clsx(
        "inline-flex shrink-0 items-center justify-center rounded-full transition-[background-color,color,filter,transform] active:scale-95",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        "disabled:pointer-events-none disabled:opacity-35",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    />
  );
}
