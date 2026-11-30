import { Quote, Shuffle } from "lucide-react";

import { QUOTES } from "@/lib/void/defaults";

export function QuoteFooter({ index, onNext }: { index: number; onNext: () => void }) {
  const q = QUOTES[index % QUOTES.length] ?? QUOTES[0]!;
  return (
    <footer className="flex flex-col items-start justify-between gap-3 border-t py-6 sm:flex-row sm:items-center">
      <figure className="flex min-w-0 items-center gap-3">
        <Quote className="size-4 shrink-0 text-brand" aria-hidden />
        <blockquote className="min-w-0 text-sm text-muted-foreground">
          “{q.text}” <figcaption className="inline text-faint">— {q.author}</figcaption>
        </blockquote>
        <button
          type="button"
          onClick={onNext}
          aria-label="Another quote"
          className="shrink-0 rounded-md p-1.5 text-faint transition-colors hover:bg-accent hover:text-foreground"
        >
          <Shuffle className="size-3.5" />
        </button>
      </figure>
      <p className="shrink-0 label-caps text-faint">
        Created &amp; developed by <span className="text-foreground">Rishabh</span>{" "}
        <span className="text-brand">•</span> v1.1 Pro
      </p>
    </footer>
  );
}
