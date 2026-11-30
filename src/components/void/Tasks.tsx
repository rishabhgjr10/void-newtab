import { Check, Flag, ListTodo, Plus, Trash2 } from "lucide-react";
import { useState, type Ref } from "react";

import { cn } from "@/lib/utils";
import type { Task } from "@/lib/void/types";

import { Panel } from "./Panel";

type Props = {
  tasks: Task[];
  inputRef: Ref<HTMLInputElement>;
  onAdd: (text: string, high: boolean) => void;
  onToggle: (id: string) => void;
  onFlag: (id: string) => void;
  onRemove: (id: string) => void;
};

export function Tasks({ tasks, inputRef, onAdd, onToggle, onFlag, onRemove }: Props) {
  const [text, setText] = useState("");
  const [high, setHigh] = useState(false);
  const done = tasks.filter((t) => t.done).length;
  const sorted = [...tasks].sort(
    (a, b) => Number(a.done) - Number(b.done) || Number(b.high) - Number(a.high) || a.createdAt - b.createdAt,
  );

  return (
    <Panel
      icon={<ListTodo />}
      title="Today"
      meta={tasks.length ? `${done}/${tasks.length} done` : "Press T"}
    >
      <form
        className="flex items-center gap-1 rounded-lg border bg-background/50 pl-3 pr-1 focus-within:border-brand/50"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          onAdd(text.trim(), high);
          setText("");
          setHigh(false);
        }}
      >
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a task…"
          aria-label="New task"
          className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-hidden placeholder:text-faint"
        />
        <button
          type="button"
          onClick={() => setHigh((v) => !v)}
          aria-pressed={high}
          aria-label="High priority"
          title="High priority"
          className={cn(
            "flex size-8 items-center justify-center rounded-md transition-colors",
            high ? "text-brand" : "text-faint hover:text-foreground",
          )}
        >
          <Flag className="size-3.5" fill={high ? "currentColor" : "none"} />
        </button>
        <button
          type="submit"
          aria-label="Add task"
          className="flex size-8 items-center justify-center rounded-md bg-brand text-brand-foreground transition-opacity disabled:opacity-40"
          disabled={!text.trim()}
        >
          <Plus className="size-4" />
        </button>
      </form>

      {tasks.length > 0 && (
        <div className="mt-3 h-[3px] overflow-hidden rounded-full bg-secondary">
          <div className="h-full bg-brand transition-[width]" style={{ width: `${(done / tasks.length) * 100}%` }} />
        </div>
      )}

      {sorted.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
          <p className="text-sm text-muted-foreground">Nothing on the list.</p>
          <p className="mt-1 text-xs text-faint">Keep it that way, or add one thing that matters.</p>
        </div>
      ) : (
        <ul className="mt-3 -mx-1 flex max-h-56 flex-col overflow-y-auto">
          {sorted.map((t) => (
            <li key={t.id} className="group flex items-center gap-2.5 rounded-md px-1 py-1.5 hover:bg-accent/60">
              <button
                type="button"
                onClick={() => onToggle(t.id)}
                aria-label={t.done ? `Mark "${t.text}" not done` : `Complete "${t.text}"`}
                className={cn(
                  "flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors",
                  t.done ? "border-brand bg-brand text-brand-foreground" : "border-border-strong hover:border-brand",
                )}
              >
                {t.done && <Check className="size-3" strokeWidth={3} />}
              </button>
              <span className={cn("min-w-0 flex-1 truncate text-sm", t.done && "text-faint line-through")}>
                {t.text}
              </span>
              <button
                type="button"
                onClick={() => onFlag(t.id)}
                aria-label="Toggle priority"
                className={cn("shrink-0 p-1", t.high ? "text-brand" : "text-faint/60 hover:text-foreground")}
              >
                <Flag className="size-3.5" fill={t.high ? "currentColor" : "none"} />
              </button>
              <button
                type="button"
                onClick={() => onRemove(t.id)}
                aria-label={`Delete "${t.text}"`}
                className="shrink-0 p-1 text-faint/60 hover:text-destructive"
              >
                <Trash2 className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
