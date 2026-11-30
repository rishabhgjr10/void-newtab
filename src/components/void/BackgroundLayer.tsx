import { useState } from "react";

import { cn } from "@/lib/utils";
import { effectiveDim } from "@/lib/void/rotation";

type Props = { url: string; blur: number; dim: number; zen: boolean };

/** Fixed photo behind the page: blurred, darkened and faded in so text stays readable. */
export function BackgroundLayer({ url, blur, dim, zen }: Props) {
  const [loaded, setLoaded] = useState<string | null>(null);
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
      <img
        key={url}
        src={url}
        alt=""
        data-testid="background-photo"
        onLoad={() => setLoaded(url)}
        decoding="async"
        className={cn(
          "absolute inset-0 size-full object-cover transition-[opacity,filter] duration-700 ease-out",
          loaded === url ? "opacity-100" : "opacity-0",
        )}
        style={{
          filter: blur > 0 ? `blur(${blur}px)` : undefined,
          transform: blur > 0 ? "scale(1.08)" : undefined,
        }}
      />
      <div
        className="absolute inset-0 bg-background transition-opacity duration-500"
        style={{ opacity: effectiveDim(dim, zen) / 100 }}
      />
      <div className="absolute inset-0 bg-scrim" />
    </div>
  );
}
