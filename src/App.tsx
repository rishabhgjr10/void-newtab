import { useCallback, useEffect, useRef, useState } from "react";

import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { BackgroundLayer } from "@/components/void/BackgroundLayer";
import { Clock } from "@/components/void/Clock";
import { CommandPalette } from "@/components/void/CommandPalette";
import { FocusMode } from "@/components/void/FocusMode";
import { Header } from "@/components/void/Header";
import { Links } from "@/components/void/Links";
import { QuickCapture } from "@/components/void/QuickCapture";
import { QuoteFooter } from "@/components/void/QuoteFooter";
import { KeyHints, SearchBar } from "@/components/void/SearchBar";
import { SettingsSheet } from "@/components/void/SettingsSheet";
import { Tasks } from "@/components/void/Tasks";
import { Weather, useWeather } from "@/components/void/Weather";
import { useBackgroundPhoto } from "@/hooks/use-background-photo";
import { useNow } from "@/hooks/use-now";
import { useVoidStore } from "@/hooks/use-void-store";
import { cn } from "@/lib/utils";
import { emptyStore, QUOTES } from "@/lib/void/defaults";
import { parseCapture } from "@/lib/void/logic";
import { openUrl } from "@/lib/void/open";
import { uid } from "@/lib/void/storage";

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName));

export default function App() {
  const { store, update, ready } = useVoidStore();
  const [photosVersion, setPhotosVersion] = useState(0);
  const photoUrl = useBackgroundPhoto(store.settings.background, ready, photosVersion);
  const now = useNow();
  const weather = useWeather(store.settings.city);
  const [zen, setZen] = useState(false);
  const [focus, setFocus] = useState(false);
  const [palette, setPalette] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [quote, setQuote] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);
  const taskRef = useRef<HTMLInputElement>(null);
  const captureRef = useRef<HTMLTextAreaElement>(null);

  // Sync chrome.storage.local if running in an extension environment
  useEffect(() => {
    if (!ready) return;
    const chromeApi = (globalThis as unknown as { chrome?: { storage?: { local?: { set: (v: object) => void } } } }).chrome;
    if (chromeApi?.storage?.local) {
      try {
        chromeApi.storage.local.set({ "void:v2": store });
      } catch {
        /* ignore */
      }
    }
  }, [store, ready]);

  useEffect(() => {
    if (photoUrl) document.documentElement.dataset["photo"] = "on";
    else delete document.documentElement.dataset["photo"];
  }, [photoUrl]);

  useEffect(() => {
    setQuote(Math.floor(Date.now() / 86_400_000) % QUOTES.length);
  }, []);

  const addTask = useCallback(
    (text: string, high = false) =>
      update((s) => ({ ...s, tasks: [...s.tasks, { id: uid(), text, done: false, high, createdAt: Date.now() }] })),
    [update],
  );

  const capture = useCallback(
    (raw: string) => {
      const { kind, text } = parseCapture(raw);
      if (!text) return;
      update((s) => ({
        ...s,
        captures: [{ id: uid(), kind, text, createdAt: Date.now() }, ...s.captures],
        tasks: kind === "todo" ? [...s.tasks, { id: uid(), text, done: false, high: false, createdAt: Date.now() }] : s.tasks,
      }));
    },
    [update],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "/") {
        e.preventDefault();
        searchRef.current?.focus();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target) || focus || palette || settingsOpen) return;
      if (document.querySelector("[role=dialog]")) return;
      const k = e.key.toLowerCase();
      if (k === "/") {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (k === "z") setZen((z) => !z);
      else if (k === "f") setFocus(true);
      else if (k === ",") setSettingsOpen(true);
      else if (k === "t" && !zen) {
        e.preventDefault();
        taskRef.current?.focus();
      } else if (k === "n" && !zen) {
        e.preventDefault();
        captureRef.current?.focus();
      } else if (/^[1-9]$/.test(k)) {
        const link = store.links[Number(k) - 1];
        if (link) openUrl(link.url);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focus, palette, settingsOpen, zen, store.links]);

  const focusTask =
    store.tasks.find((t) => !t.done && t.high)?.text ?? store.tasks.find((t) => !t.done)?.text ?? null;

  return (
    <TooltipProvider delayDuration={300}>
      <div className="relative min-h-screen overflow-x-hidden bg-background">
        {photoUrl && (
          <BackgroundLayer
            url={photoUrl}
            blur={store.settings.background.blur}
            dim={store.settings.background.dim}
            zen={zen}
          />
        )}
        <div className="pointer-events-none fixed inset-0 bg-glow" aria-hidden />
        <div className="relative mx-auto flex min-h-screen w-full max-w-[1120px] flex-col px-6">
          <Header
            zen={zen}
            weather={weather.data}
            onZen={() => setZen((z) => !z)}
            onFocus={() => setFocus(true)}
            onCommands={() => setPalette(true)}
            onSettings={() => setSettingsOpen(true)}
          />

          <main className={cn("flex flex-1 flex-col", zen && "justify-center pb-24")}>
            <div className={cn("flex flex-col items-center animate-hero", zen ? "" : "pt-[5vh]")}>
              <Clock
                now={now}
                name={store.settings.name}
                use24h={store.settings.use24h}
                showSeconds={store.settings.showSeconds}
                zen={zen}
              />
              <div className="mt-8 flex w-full flex-col items-center">
                <SearchBar inputRef={searchRef} zen={zen} />
                <KeyHints />
              </div>
            </div>

            {!zen && (
              <div className="mt-12 flex flex-col gap-8 pb-10">
                <div className="animate-stagger-1">
                  <Links
                    links={store.links}
                    onAdd={(title, url, icon, key) =>
                      update((s) => ({
                        ...s,
                        links: [...s.links, { id: uid(), title, url, icon, key }],
                      }))
                    }
                    onEdit={(id, title, url, icon, key) =>
                      update((s) => ({
                        ...s,
                        links: s.links.map((l) => (l.id === id ? { ...l, title, url, icon, key } : l)),
                      }))
                    }
                    onRemove={(id) => update((s) => ({ ...s, links: s.links.filter((l) => l.id !== id) }))}
                    onReorder={(from, to) =>
                      update((s) => {
                        const links = [...s.links];
                        const [moved] = links.splice(from, 1);
                        if (moved) links.splice(to, 0, moved);
                        return { ...s, links };
                      })
                    }
                  />
                </div>

                <div className="grid items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3 animate-stagger-2">
                  <Tasks
                    tasks={store.tasks}
                    inputRef={taskRef}
                    onAdd={addTask}
                    onToggle={(id) =>
                      update((s) => ({ ...s, tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) }))
                    }
                    onFlag={(id) =>
                      update((s) => ({ ...s, tasks: s.tasks.map((t) => (t.id === id ? { ...t, high: !t.high } : t)) }))
                    }
                    onRemove={(id) => update((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) }))}
                  />
                  <Weather weather={weather} />
                  <QuickCapture
                    captures={store.captures}
                    inputRef={captureRef}
                    onSave={capture}
                    onRemove={(id) => update((s) => ({ ...s, captures: s.captures.filter((c) => c.id !== id) }))}
                  />
                </div>
              </div>
            )}
          </main>

          {!zen && <QuoteFooter index={quote} onNext={() => setQuote((q) => q + 1)} />}
        </div>
      </div>

      <CommandPalette
        open={palette}
        onOpenChange={setPalette}
        links={store.links}
        onZen={() => setZen((z) => !z)}
        onFocus={() => setFocus(true)}
        onSettings={() => setSettingsOpen(true)}
        onAddTask={(t) => addTask(t)}
        onCapture={capture}
      />
      <SettingsSheet
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        settings={store.settings}
        onChange={(patch) => update((s) => ({ ...s, settings: { ...s.settings, ...patch } }))}
        onReset={() => update(() => emptyStore())}
        onPhotosChanged={() => setPhotosVersion((v) => v + 1)}
      />
      {focus && <FocusMode task={focusTask} onClose={() => setFocus(false)} />}
      <Toaster position="bottom-center" theme="dark" />
    </TooltipProvider>
  );
}
