import { Pause, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

const PRESETS = [25, 50, 15];

function startBrownNoise(): () => void {
  const ctx = new AudioContext();
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.5;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 400;
  const gain = ctx.createGain();
  gain.gain.value = 0.35;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start();
  return () => {
    src.stop();
    void ctx.close();
  };
}

export function FocusMode({ task, onClose }: { task: string | null; onClose: () => void }) {
  const [minutes, setMinutes] = useState(25);
  const [left, setLeft] = useState(25 * 60);
  const [running, setRunning] = useState(true);
  const [sound, setSound] = useState(false);
  const stopSound = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (left === 0) setRunning(false);
  }, [left]);

  useEffect(() => {
    if (sound) stopSound.current = startBrownNoise();
    return () => {
      stopSound.current?.();
      stopSound.current = null;
    };
  }, [sound]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === " ") {
        e.preventDefault();
        setRunning((r) => !r);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const total = minutes * 60;
  const pct = 1 - left / total;
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const R = 140;
  const C = 2 * Math.PI * R;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background bg-glow" role="dialog" aria-modal="true" aria-label="Focus session">
      <button type="button" onClick={onClose} className="absolute right-6 top-5 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs text-muted-foreground hover:text-foreground">
        <X className="size-3.5" /> Exit <span className="kbd">Esc</span>
      </button>

      <p className="label-caps text-faint">{left === 0 ? "Session complete" : running ? "Focusing on" : "Paused"}</p>
      <p className="mt-3 max-w-md text-center text-xl text-foreground">{task ?? "One thing at a time."}</p>

      <div className="relative mt-10 flex size-[320px] items-center justify-center">
        <svg viewBox="0 0 320 320" className="absolute inset-0 -rotate-90" aria-hidden>
          <circle cx="160" cy="160" r={R} fill="none" stroke="var(--secondary)" strokeWidth="3" />
          <circle cx="160" cy="160" r={R} fill="none" stroke="var(--brand)" strokeWidth="3" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} className="transition-[stroke-dashoffset] duration-1000 ease-linear" />
        </svg>
        <span className="text-[88px] font-semibold tracking-[-0.04em] tabular-nums">
          {mm}<span className="text-brand">:</span>{ss}
        </span>
      </div>

      <div className="mt-10 flex items-center gap-3">
        <button type="button" onClick={() => { setLeft(total); setRunning(false); }} aria-label="Reset" className="flex size-11 items-center justify-center rounded-full border text-muted-foreground hover:text-foreground">
          <RotateCcw className="size-4" />
        </button>
        <button type="button" onClick={() => setRunning((r) => !r)} aria-label={running ? "Pause" : "Start"} className="flex size-14 items-center justify-center rounded-full bg-brand text-brand-foreground shadow-brand">
          {running ? <Pause className="size-5" /> : <Play className="ml-0.5 size-5" />}
        </button>
        <button type="button" onClick={() => setSound((s) => !s)} aria-label={sound ? "Stop brown noise" : "Play brown noise"} aria-pressed={sound} className={cn("flex size-11 items-center justify-center rounded-full border", sound ? "border-brand/50 text-brand" : "text-muted-foreground hover:text-foreground")}>
          {sound ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
        </button>
      </div>

      <div className="mt-6 flex gap-2">
        {PRESETS.map((m) => (
          <button key={m} type="button" onClick={() => { setMinutes(m); setLeft(m * 60); setRunning(true); }} className={cn("rounded-md border px-3 py-1.5 font-mono text-xs", m === minutes ? "border-brand/50 text-brand" : "text-muted-foreground hover:text-foreground")}>
            {m} min
          </button>
        ))}
      </div>
      <p className="mt-6 text-xs text-faint"><span className="kbd">Space</span> pause · brown noise for deep work</p>
    </div>
  );
}
