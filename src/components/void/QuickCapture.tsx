import { NotebookPen, X } from "lucide-react";
import { useState, type Ref } from "react";

import { cn } from "@/lib/utils";
import type { Capture, CaptureKind } from "@/lib/void/types";

import { Panel } from "./Panel";

const KINDS: CaptureKind[] = ["todo", "idea", "link", "note"];

const kindStyle: Record<CaptureKind, string> = {
  todo: "text-brand border-brand/40",
  idea: "text-chart-4 border-chart-4/40",
  link: "text-chart-3 border-chart-3/40",
  note: "text-muted-foreground border-border-strong",
};

type Props = {
  captures: Capture[];
  inputRef: Ref<HTMLTextAreaElement>;
  onSave: (raw: string) => void;
  onRemove: (id: string) => void;
};

export function QuickCapture({ captures, inputRef, onSave, onRemove }: Props) {
  const [text, setText] = useState("");
  const save = () => {
    if (!text.trim()) return;
    onSave(text);
    setText("");
  };

  return (
    <Panel icon={<NotebookPen />} title="Quick capture" meta="Enter to save">
      <textarea
        ref={inputRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            save();
          }
        }}
        rows={2}
        placeholder="Something you don't want to forget…"
        aria-label="Quick capture"
        className="w-full resize-none rounded-lg border bg-background/50 px-3 py-2.5 text-sm outline-hidden placeholder:text-faint focus:border-brand/50"
      />
      <div className="mt-2 flex flex-wrap gap-1.5">
        {KINDS.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setText((t) => `${k.toUpperCase()}: ${t.replace(/^(todo|idea|link|note)\s*:\s*/i, "")}`)}
            className={cn("rounded border px-1.5 py-0.5 label-caps text-[10px] transition-colors hover:bg-accent", kindStyle[k])}
          >
            {k}:
          </button>
        ))}
        <span className="ml-auto self-center text-[11px] text-faint">TODO also adds a task</span>
      </div>

      {captures.length === 0 ? (
        <p className="flex flex-1 items-center justify-center py-6 text-center text-xs text-faint">
          Press N to jump here from anywhere.
        </p>
      ) : (
        <ul className="mt-3 -mx-1 flex max-h-40 flex-col overflow-y-auto">
          {captures.slice(0, 20).map((c) => (
            <li key={c.id} className="group flex items-start gap-2 rounded-md px-1 py-1.5 hover:bg-accent/60">
              <span className={cn("mt-0.5 shrink-0 rounded border px-1 py-0.5 label-caps text-[9px]", kindStyle[c.kind])}>
                {c.kind}
              </span>
              <span className="min-w-0 flex-1 break-words text-sm text-foreground/90">{c.text}</span>
              <button
                type="button"
                onClick={() => onRemove(c.id)}
                aria-label="Delete capture"
                className="shrink-0 p-0.5 text-faint/60 hover:text-destructive"
              >
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
