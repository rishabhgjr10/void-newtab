import { Calculator, Eye, Globe, ListPlus, NotebookPen, Search, Settings2, Timer } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import { evaluateMath, hostOf, resolveSearch } from "@/lib/void/logic";
import { openUrl } from "@/lib/void/open";
import type { LinkItem } from "@/lib/void/types";

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  links: LinkItem[];
  onZen: () => void;
  onFocus: () => void;
  onSettings: () => void;
  onAddTask: (text: string) => void;
  onCapture: (text: string) => void;
};

export function CommandPalette({ open, onOpenChange, links, onZen, onFocus, onSettings, onAddTask, onCapture }: Props) {
  const [q, setQ] = useState("");
  const math = evaluateMath(q);
  const run = (fn: () => void) => {
    fn();
    setQ("");
    onOpenChange(false);
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput value={q} onValueChange={setQ} placeholder="Type a command, link, or 24 * 7…" />
      <CommandList>
        <CommandEmpty>No matches.</CommandEmpty>
        {math !== null && (
          <CommandGroup heading="Calculator">
            <CommandItem
              value={`calc ${q}`}
              onSelect={() =>
                run(() => {
                  void navigator.clipboard?.writeText(String(math));
                  toast.success(`Copied ${math}`);
                })
              }
            >
              <Calculator className="text-brand" />
              <span className="font-mono">= {math}</span>
              <CommandShortcut>Copy</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        )}
        {q.trim() && math === null && (
          <CommandGroup heading="Quick">
            <CommandItem value={`search ${q}`} onSelect={() => run(() => openUrl(resolveSearch(q)))}>
              <Search /> Search “{q}”
            </CommandItem>
            <CommandItem value={`task ${q}`} onSelect={() => run(() => onAddTask(q.trim()))}>
              <ListPlus /> Add task “{q}”
            </CommandItem>
            <CommandItem value={`capture ${q}`} onSelect={() => run(() => onCapture(q))}>
              <NotebookPen /> Capture “{q}”
            </CommandItem>
          </CommandGroup>
        )}
        <CommandGroup heading="Actions">
          <CommandItem onSelect={() => run(onFocus)}>
            <Timer /> Start focus session <CommandShortcut>F</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(onZen)}>
            <Eye /> Toggle zen mode <CommandShortcut>Z</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(onSettings)}>
            <Settings2 /> Open settings <CommandShortcut>,</CommandShortcut>
          </CommandItem>
        </CommandGroup>
        {links.length > 0 && (
          <CommandGroup heading="Links">
            {links.map((l, i) => (
              <CommandItem key={l.id} value={`${l.title} ${l.url}`} onSelect={() => run(() => openUrl(l.url))}>
                <Globe /> {l.title}
                <span className="text-xs text-muted-foreground">{hostOf(l.url)}</span>
                {i < 9 && <CommandShortcut>{i + 1}</CommandShortcut>}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}
