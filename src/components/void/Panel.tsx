import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function Panel({
  icon,
  title,
  meta,
  children,
  className,
}: {
  icon: ReactNode;
  title: string;
  meta?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn("flex min-w-0 flex-col rounded-xl border glass p-5 shadow-card", className)}
      aria-label={title}
    >
      <header className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 label-caps text-muted-foreground">
          <span className="text-brand [&_svg]:size-3.5">{icon}</span>
          {title}
        </h2>
        {meta && <div className="label-caps text-faint">{meta}</div>}
      </header>
      {children}
    </section>
  );
}
