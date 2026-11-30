import { Command, Eye, EyeOff, Settings2, Timer } from "lucide-react";
import type { ReactNode } from "react";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { WeatherData } from "@/lib/void/weather";

import { LogoMark } from "./Logo";
import { WeatherIcon } from "./Weather";

type Props = {
  zen: boolean;
  weather: WeatherData | null;
  onZen: () => void;
  onFocus: () => void;
  onCommands: () => void;
  onSettings: () => void;
};

function IconButton({ label, keys, active, onClick, children }: { label: string; keys: string; active?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={onClick}
          aria-label={label}
          aria-pressed={active}
          className={cn(
            "flex size-9 items-center justify-center rounded-lg border transition-colors [&_svg]:size-4",
            active
              ? "border-brand/50 bg-brand/12 text-brand"
              : "border-border bg-card/60 text-muted-foreground hover:border-border-strong hover:text-foreground",
          )}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="flex items-center gap-2">
        {label} <span className="kbd">{keys}</span>
      </TooltipContent>
    </Tooltip>
  );
}

export function Header({ zen, weather, onZen, onFocus, onCommands, onSettings }: Props) {
  return (
    <header className="flex h-16 items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <LogoMark className="size-6 text-brand" />
        <span className="font-mono text-[15px] font-bold tracking-[0.18em]">VOID</span>
      </div>
      <div className="flex items-center gap-2">
        {weather && !zen && (
          <span className="mr-2 hidden items-center gap-1.5 text-sm text-muted-foreground md:flex">
            <WeatherIcon code={weather.code} className="size-4 text-brand" />
            <span className="font-medium tabular-nums text-foreground">{weather.temp}°</span>
            <span className="label-caps text-faint">{weather.place}</span>
          </span>
        )}
        <IconButton label={zen ? "Exit zen" : "Zen mode"} keys="Z" active={zen} onClick={onZen}>
          {zen ? <EyeOff /> : <Eye />}
        </IconButton>
        <IconButton label="Focus session" keys="F" onClick={onFocus}>
          <Timer />
        </IconButton>
        <IconButton label="Commands" keys="Ctrl K" onClick={onCommands}>
          <Command />
        </IconButton>
        <IconButton label="Settings" keys="," onClick={onSettings}>
          <Settings2 />
        </IconButton>
      </div>
    </header>
  );
}
