import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import type { Accent, Settings } from "@/lib/void/types";

import { BackgroundSettings } from "./BackgroundSettings";

const ACCENTS: { id: Accent; label: string; swatch: string }[] = [
  { id: "orange", label: "Orange", swatch: "bg-swatch-orange" },
  { id: "emerald", label: "Emerald", swatch: "bg-swatch-emerald" },
  { id: "ice", label: "Ice", swatch: "bg-swatch-ice" },
  { id: "mono", label: "Mono", swatch: "bg-swatch-mono" },
];

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onReset: () => void;
  onPhotosChanged: () => void;
};

export function SettingsSheet({ open, onOpenChange, settings, onChange, onReset, onPhotosChanged }: Props) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex flex-col gap-6 overflow-y-auto border-l bg-popover">
        <SheetHeader>
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>Saved on this device only.</SheetDescription>
        </SheetHeader>

        <div className="grid gap-2">
          <Label htmlFor="set-name">Your name</Label>
          <Input id="set-name" value={settings.name} onChange={(e) => onChange({ name: e.target.value })} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="set-city">Weather city</Label>
          <Input id="set-city" value={settings.city} onChange={(e) => onChange({ city: e.target.value })} />
        </div>

        <fieldset className="grid gap-2">
          <legend className="mb-2 text-sm font-medium">Accent</legend>
          <div className="grid grid-cols-4 gap-2">
            {ACCENTS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => onChange({ accent: a.id })}
                aria-pressed={settings.accent === a.id}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-lg border p-3 text-xs transition-colors",
                  settings.accent === a.id ? "border-brand text-foreground" : "text-muted-foreground hover:border-border-strong",
                )}
              >
                <span className={cn("size-5 rounded-full", a.swatch)} />
                {a.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="flex items-center justify-between">
          <Label htmlFor="set-24h">24-hour clock</Label>
          <Switch id="set-24h" checked={settings.use24h} onCheckedChange={(v) => onChange({ use24h: v })} />
        </div>
        <div className="flex items-center justify-between">
          <Label htmlFor="set-sec">Show seconds</Label>
          <Switch id="set-sec" checked={settings.showSeconds} onCheckedChange={(v) => onChange({ showSeconds: v })} />
        </div>

        <BackgroundSettings
          bg={settings.background}
          onChange={(patch) => onChange({ background: { ...settings.background, ...patch } })}
          onPhotosChanged={onPhotosChanged}
        />

        <div className="mt-auto border-t pt-4">
          <Button
            variant="outline"
            className="w-full text-destructive hover:text-destructive"
            onClick={() => {
              if (window.confirm("Clear all links, tasks and notes on this device?")) onReset();
            }}
          >
            Reset everything
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
