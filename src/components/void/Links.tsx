import { Pencil, Plus, Settings2, Trash2, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BrandIcon, ICON_OPTIONS } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { hostOf, normalizeUrl } from "@/lib/void/logic";
import { openUrl } from "@/lib/void/open";
import type { LinkItem } from "@/lib/void/types";

export function detectBrandIcon(url: string, title?: string): string {
  const low = (url + " " + (title || "")).toLowerCase();
  if (low.includes("github")) return "github";
  if (low.includes("linkedin")) return "linkedin";
  if (low.includes("youtube") || low.includes("youtu.be")) return "youtube";
  if (low.includes("leetcode")) return "leetcode";
  if (low.includes("twitter") || low.includes("x.com")) return "twitter";
  if (low.includes("reddit")) return "reddit";
  if (low.includes("discord")) return "discord";
  if (low.includes("twitch")) return "twitch";
  if (low.includes("spotify")) return "spotify";
  if (low.includes("notion")) return "notion";
  if (low.includes("figma")) return "figma";
  if (low.includes("dribbble")) return "dribbble";
  if (low.includes("stackoverflow")) return "stackoverflow";
  if (low.includes("mail.google") || low.includes("gmail")) return "gmail";
  if (low.includes("slack")) return "slack";
  if (low.includes("netflix")) return "netflix";
  if (low.includes("amazon")) return "amazon";
  if (low.includes("steam")) return "steam";
  if (low.includes("pinterest")) return "pinterest";
  return "globe";
}

type Props = {
  links: LinkItem[];
  onAdd: (title: string, url: string, icon?: string, key?: string) => void;
  onEdit?: (id: string, title: string, url: string, icon?: string, key?: string) => void;
  onRemove: (id: string) => void;
  onReorder: (from: number, to: number) => void;
};

export function Links({ links, onAdd, onEdit, onRemove, onReorder }: Props) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<LinkItem | null>(null);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [icon, setIcon] = useState("globe");
  const [key, setKey] = useState("");
  const [dragFrom, setDragFrom] = useState<number | null>(null);

  const openAdd = () => {
    setEditingItem(null);
    setTitle("");
    setUrl("");
    setIcon("globe");
    setKey(String(links.length + 1 > 9 ? "" : links.length + 1));
    setModalOpen(true);
  };

  const openEdit = (l: LinkItem) => {
    setEditingItem(l);
    setTitle(l.title);
    setUrl(l.url);
    setIcon(l.icon || detectBrandIcon(l.url, l.title));
    setKey(l.key || "");
    setModalOpen(true);
  };

  const handleUrlChange = (newUrl: string) => {
    setUrl(newUrl);
    if (!editingItem && (!icon || icon === "globe")) {
      const detected = detectBrandIcon(newUrl, title);
      if (detected !== "globe") setIcon(detected);
    }
  };

  const save = () => {
    const u = normalizeUrl(url);
    if (!u) return;
    const finalTitle = title.trim() || hostOf(u);
    const finalIcon = icon || detectBrandIcon(u, finalTitle);
    const finalKey = key.trim().slice(0, 1) || undefined;

    if (editingItem && onEdit) {
      onEdit(editingItem.id, finalTitle, u, finalIcon, finalKey);
    } else {
      onAdd(finalTitle, u, finalIcon, finalKey);
    }
    setModalOpen(false);
  };

  return (
    <section aria-label="Your links" className="links-section">
      <header className="mb-3.5 flex items-center justify-between">
        <h2 className="label-caps text-muted-foreground">
          YOUR LINKS <span className="text-faint">· {links.length}</span>
        </h2>
        <button
          type="button"
          onClick={openAdd}
          className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-mono tracking-wider text-muted-foreground transition-colors hover:text-brand"
        >
          <Plus className="size-3.5 text-brand" />
          <span>ADD SHORTCUT</span>
        </button>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {links.map((l, i) => {
          const activeIcon = l.icon || detectBrandIcon(l.url, l.title);
          const badgeKey = l.key || (i < 9 ? String(i + 1) : undefined);
          return (
            <div
              key={l.id}
              draggable
              onDragStart={() => setDragFrom(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragFrom !== null && dragFrom !== i) onReorder(dragFrom, i);
                setDragFrom(null);
              }}
              className={cn("link-card group", dragFrom === i && "opacity-40")}
            >
              <a
                href={l.url}
                title={l.url}
                onClick={(e) => {
                  e.preventDefault();
                  openUrl(l.url);
                }}
              >
                <span className="link-icon">
                  <BrandIcon name={activeIcon} size={20} />
                </span>
                <span className="w-full min-w-0 pr-6">
                  <span className="link-title block truncate">{l.title}</span>
                </span>
                {badgeKey && <span className="link-key">{badgeKey}</span>}
              </a>

              <span className="link-tools">
                <button
                  type="button"
                  title="Edit shortcut"
                  onClick={(e) => {
                    e.stopPropagation();
                    openEdit(l);
                  }}
                >
                  <Settings2 className="size-3" />
                </button>
                <button
                  type="button"
                  className="delete"
                  title="Remove shortcut"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(l.id);
                  }}
                >
                  <X className="size-3" />
                </button>
              </span>
            </div>
          );
        })}

        <button type="button" onClick={openAdd} className="link-card add-card">
          <span className="link-icon">
            <Plus className="size-5" />
          </span>
          <span className="link-title">Add shortcut</span>
        </button>
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingItem ? "Edit shortcut" : "Add a link"}</DialogTitle>
            <DialogDescription>
              Custom brand icons and 1–9 number keys for instant keyboard launching.
            </DialogDescription>
          </DialogHeader>

          <form
            className="grid gap-4 py-2"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <div className="grid gap-2">
              <Label htmlFor="link-title">Display Name</Label>
              <Input
                id="link-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. GitHub"
                autoFocus
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="link-url">URL / Address</Label>
              <Input
                id="link-url"
                value={url}
                onChange={(e) => handleUrlChange(e.target.value)}
                placeholder="https://github.com"
              />
            </div>

            <div className="grid gap-2">
              <Label>Brand Icon</Label>
              <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto rounded-lg border border-border-strong bg-secondary/50 p-2">
                {ICON_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    title={opt.label}
                    onClick={() => setIcon(opt.id)}
                    className={cn(
                      "flex size-8 items-center justify-center rounded-md border transition-all",
                      icon === opt.id
                        ? "border-brand bg-brand/15 text-brand shadow-sm"
                        : "border-border-strong bg-card text-muted-foreground hover:border-brand/40 hover:text-foreground",
                    )}
                  >
                    <BrandIcon name={opt.id} size={15} />
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="link-key">Keyboard Shortcut (1–9)</Label>
              <Input
                id="link-key"
                maxLength={1}
                value={key}
                onChange={(e) => setKey(e.target.value.replace(/[^1-9]/g, ""))}
                placeholder="e.g. 1"
                className="font-mono"
              />
            </div>

            <DialogFooter className="mt-2">
              <Button type="submit" disabled={!url.trim()}>
                {editingItem ? "Save Changes" : "Add Shortcut"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
