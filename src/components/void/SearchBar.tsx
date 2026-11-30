import { CornerDownLeft, Search } from "lucide-react";
import { useState, type Ref } from "react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { evaluateMath, resolveSearch } from "@/lib/void/logic";
import { openUrl } from "@/lib/void/open";

export function SearchBar({ inputRef, zen }: { inputRef: Ref<HTMLInputElement>; zen: boolean }) {
  const [q, setQ] = useState("");
  const result = evaluateMath(q);

  const submit = () => {
    if (!q.trim()) return;
    if (result !== null) {
      void navigator.clipboard?.writeText(String(result));
      toast.success(`Copied ${result}`);
      return;
    }
    openUrl(resolveSearch(q));
  };

  return (
    <form
      className={cn("w-full", zen ? "max-w-2xl" : "max-w-xl")}
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      role="search"
    >
      <label
        className={cn(
          "group flex h-14 items-center gap-3 rounded-xl border border-border-strong glass px-4 shadow-card transition-colors",
          "focus-within:border-brand/60 focus-within:shadow-brand",
        )}
      >
        <Search className="size-[18px] shrink-0 text-muted-foreground" aria-hidden />
        <span className="sr-only">Search the web or calculate</span>
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setQ("");
              e.currentTarget.blur();
            }
          }}
          placeholder="Search the web, open a site, or calculate…"
          className="min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-hidden placeholder:text-faint"
          autoComplete="off"
          spellCheck={false}
        />
        {result !== null ? (
          <span className="shrink-0 font-mono text-[15px] text-brand">= {result}</span>
        ) : (
          <span className="kbd shrink-0" aria-hidden>
            /
          </span>
        )}
        <button
          type="submit"
          className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          aria-label={result !== null ? "Copy result" : "Search"}
        >
          <CornerDownLeft className="size-4" />
        </button>
      </label>
    </form>
  );
}

export function KeyHints() {
  const hints: [string[], string][] = [
    [["Ctrl", "K"], "Commands"],
    [["/"], "Search"],
    [["Z"], "Zen"],
    [["F"], "Focus"],
  ];
  return (
    <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-muted-foreground">
      {hints.map(([keys, label]) => (
        <li key={label} className="flex items-center gap-1.5">
          {keys.map((k) => (
            <kbd key={k} className="kbd">
              {k}
            </kbd>
          ))}
          <span className="ml-1 text-xs">{label}</span>
        </li>
      ))}
    </ul>
  );
}
