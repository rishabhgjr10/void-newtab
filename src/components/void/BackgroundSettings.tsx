import { FolderOpen, ImagePlus, Pin, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { addPhotos, clearPhotos, listPhotos, MAX_PHOTOS, removePhoto } from "@/lib/void/photos";
import { MIN_DIM } from "@/lib/void/rotation";
import type { BackgroundSettings as Bg, RotateMode } from "@/lib/void/types";

const MODES: { id: RotateMode; label: string }[] = [
  { id: "tab", label: "Every tab" },
  { id: "hour", label: "Every hour" },
  { id: "day", label: "Every day" },
  { id: "fixed", label: "Keep one" },
];

type Thumb = { id: string; url: string; name: string };

type Props = { bg: Bg; onChange: (patch: Partial<Bg>) => void; onPhotosChanged: () => void };

export function BackgroundSettings({ bg, onChange, onPhotosChanged }: Props) {
  const [thumbs, setThumbs] = useState<Thumb[]>([]);
  const [progress, setProgress] = useState<string | null>(null);
  const filesRef = useRef<HTMLInputElement>(null);
  const folderRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(async () => {
    const photos = await listPhotos();
    setThumbs(photos.map((p) => ({ id: p.id, name: p.name, url: URL.createObjectURL(p.thumb) })));
  }, []);

  useEffect(() => {
    folderRef.current?.setAttribute("webkitdirectory", "");
    void refresh();
  }, [refresh]);

  useEffect(() => () => thumbs.forEach((t) => URL.revokeObjectURL(t.url)), [thumbs]);

  const importFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    setProgress("Preparing…");
    const { added, skipped } = await addPhotos(Array.from(list), (d, t) =>
      setProgress(`Importing ${d}/${t}…`),
    );
    setProgress(null);
    if (added) {
      toast.success(`Added ${added} photo${added === 1 ? "" : "s"}`);
      if (!bg.enabled) onChange({ enabled: true });
    }
    if (skipped && !added) toast.error("No usable images found");
    await refresh();
    onPhotosChanged();
  };

  const remove = async (id: string) => {
    await removePhoto(id);
    if (bg.pinnedId === id) onChange({ pinnedId: null });
    await refresh();
    onPhotosChanged();
  };

  return (
    <section className="grid gap-4 border-t pt-5" aria-label="Background">
      <div className="flex items-center justify-between">
        <div>
          <Label htmlFor="set-photos">Background photos</Label>
          <p className="mt-1 text-xs text-muted-foreground">Stored on this device only.</p>
        </div>
        <Switch
          id="set-photos"
          checked={bg.enabled}
          onCheckedChange={(v) => onChange({ enabled: v })}
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => filesRef.current?.click()}
          disabled={!!progress}
        >
          <ImagePlus /> Add photos
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => folderRef.current?.click()}
          disabled={!!progress}
        >
          <FolderOpen /> Add folder
        </Button>
        <input
          ref={filesRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          aria-label="Choose photos"
          onChange={(e) => {
            void importFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <input
          ref={folderRef}
          type="file"
          multiple
          hidden
          aria-label="Choose a photo folder"
          onChange={(e) => {
            void importFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {progress && <p className="text-xs text-brand">{progress}</p>}

      {thumbs.length > 0 ? (
        <>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {thumbs.length} / {MAX_PHOTOS} photos
              {bg.rotate === "fixed" && " · tap one to pin it"}
            </span>
            <button
              type="button"
              className="flex items-center gap-1 hover:text-destructive"
              onClick={async () => {
                if (!window.confirm("Remove all background photos from this device?")) return;
                await clearPhotos();
                onChange({ pinnedId: null });
                await refresh();
                onPhotosChanged();
              }}
            >
              <Trash2 className="size-3" /> Clear all
            </button>
          </div>
          <ul className="grid max-h-48 grid-cols-4 gap-2 overflow-y-auto pr-1">
            {thumbs.map((t) => {
              const pinned = bg.rotate === "fixed" && bg.pinnedId === t.id;
              return (
                <li key={t.id} className="relative">
                  <button
                    type="button"
                    onClick={() => onChange({ rotate: "fixed", pinnedId: t.id })}
                    aria-label={`Pin ${t.name}`}
                    aria-pressed={pinned}
                    className={cn(
                      "block aspect-square w-full overflow-hidden rounded-md border-2",
                      pinned ? "border-brand" : "border-transparent",
                    )}
                  >
                    <img src={t.url} alt="" className="size-full object-cover" loading="lazy" />
                  </button>
                  {pinned && (
                    <Pin className="absolute bottom-1 left-1 size-3.5 text-brand" aria-hidden />
                  )}
                  <button
                    type="button"
                    onClick={() => void remove(t.id)}
                    aria-label={`Remove ${t.name}`}
                    className="absolute right-1 top-1 flex size-5 items-center justify-center rounded-full bg-background/80 text-muted-foreground hover:text-destructive"
                  >
                    <X className="size-3" />
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <p className="rounded-lg border border-dashed px-3 py-4 text-center text-xs text-muted-foreground">
          No photos yet. Add a few, or a whole folder.
        </p>
      )}

      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">Change photo</legend>
        <div className="grid grid-cols-4 gap-1.5">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onChange({ rotate: m.id })}
              aria-pressed={bg.rotate === m.id}
              className={cn(
                "rounded-md border px-1 py-2 text-xs transition-colors",
                bg.rotate === m.id
                  ? "border-brand text-foreground"
                  : "text-muted-foreground hover:border-border-strong",
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-3">
        <div className="flex justify-between text-sm">
          <Label id="lbl-blur">Blur</Label>
          <span className="font-mono text-xs text-muted-foreground">{bg.blur}px</span>
        </div>
        <Slider
          aria-labelledby="lbl-blur"
          min={0}
          max={24}
          step={1}
          value={[bg.blur]}
          onValueChange={([v]) => onChange({ blur: v ?? 0 })}
        />
      </div>
      <div className="grid gap-3">
        <div className="flex justify-between text-sm">
          <Label id="lbl-dim">Darkness</Label>
          <span className="font-mono text-xs text-muted-foreground">{bg.dim}%</span>
        </div>
        <Slider
          aria-labelledby="lbl-dim"
          min={MIN_DIM}
          max={90}
          step={1}
          value={[bg.dim]}
          onValueChange={([v]) => onChange({ dim: v ?? MIN_DIM })}
        />
      </div>
    </section>
  );
}
