import type { ReactNode } from "react";

/** The big title of History and Settings, with the page's own actions on the right. */
export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex min-h-10 items-center gap-3">
      <h1 className="display text-[30px]">{title}</h1>
      <div className="flex-1" />
      {children}
    </div>
  );
}
