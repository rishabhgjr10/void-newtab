import { cn } from "@/lib/utils";
import { dayProgress, greetingFor } from "@/lib/void/logic";

type Props = {
  now: Date | null;
  name: string;
  use24h: boolean;
  showSeconds: boolean;
  zen: boolean;
};

const pad = (n: number) => String(n).padStart(2, "0");

export function Clock({ now, name, use24h, showSeconds, zen }: Props) {
  const h = now ? now.getHours() : 0;
  const hours = now ? (use24h ? pad(h) : pad(h % 12 || 12)) : "--";
  const minutes = now ? pad(now.getMinutes()) : "--";
  const seconds = now ? pad(now.getSeconds()) : "--";
  const meridiem = h >= 12 ? "PM" : "AM";

  const date = now
    ? now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    : "\u00a0";
  const utc = now ? `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())} UTC` : "--:-- UTC";
  const progress = now ? dayProgress(now) : { percent: 0, minutesLeft: 0 };
  const left = `${Math.floor(progress.minutesLeft / 60)}h ${progress.minutesLeft % 60}m left`;

  return (
    <section className="flex flex-col items-center text-center clock-shadow" aria-label="Clock">
      <div className="flex items-center gap-3 text-muted-foreground">
        <span className="size-1.5 rounded-full bg-brand" aria-hidden />
        <span className="label-caps">{date}</span>
        <span className="label-caps rounded border border-border-strong px-1.5 py-1 text-foreground/80">
          {utc}
        </span>
      </div>

      <h1
        className={cn(
          "mt-5 flex items-end font-semibold leading-none tracking-[-0.05em] text-foreground",
          zen ? "text-[clamp(96px,13vw,176px)]" : "text-[clamp(72px,9vw,128px)]",
        )}
      >
        <span>{hours}</span>
        <span className="mx-[0.02em] -translate-y-[0.07em] text-brand">:</span>
        <span>{minutes}</span>
        <span className="mb-[0.09em] ml-[0.14em] flex flex-col items-start gap-[0.1em] tracking-normal">
          {!use24h && (
            <span className="font-mono text-[0.15em] font-medium text-muted-foreground">{meridiem}</span>
          )}
          {showSeconds && <span className="text-[0.3em] font-medium tracking-[-0.03em] tabular-nums text-faint">{seconds}</span>}
        </span>
      </h1>

      <div className="mt-6 w-full max-w-sm">
        <div
          className="h-[3px] w-full overflow-hidden rounded-full bg-secondary"
          role="progressbar"
          aria-label="Day progress"
          aria-valuenow={Math.round(progress.percent)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-brand transition-[width] duration-1000"
            style={{ width: `${progress.percent}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between label-caps text-faint">
          <span>{Math.round(progress.percent)}% of day</span>
          <span>{now ? left : "\u00a0"}</span>
        </div>
      </div>

      <p className="mt-6 text-lg text-muted-foreground">
        {now ? greetingFor(h) : "Hello"}, <span className="text-foreground">{name || "friend"}</span>.
      </p>
    </section>
  );
}
