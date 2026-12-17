import type { ReactNode } from "react";

/**
 * Big GrabIt heading (the second line led by the yellow bar), a line of text and extras
 * below, centred in the space the page has left.
 */
export function EmptyState({
  first,
  second,
  text,
  children,
}: {
  first: string;
  second: string;
  text: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="animate-rise-in flex flex-1 flex-col items-center justify-center py-10 text-center">
      <h2 className="display text-[44px]">
        {first}
        <br />
        <span className="lead-bar">{second}</span>
      </h2>
      <p className="mt-5 max-w-md text-[15px] text-balance leading-relaxed text-text-secondary">
        {text}
      </p>
      {children}
    </div>
  );
}
