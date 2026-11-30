export type Accent = "orange" | "emerald" | "ice" | "mono";

export type RotateMode = "tab" | "hour" | "day" | "fixed";

export type BackgroundSettings = {
  enabled: boolean;
  rotate: RotateMode;
  pinnedId: string | null;
  /** Blur in px, 0–24 */
  blur: number;
  /** Darkness overlay in %, 35–90 */
  dim: number;
};

export type Settings = {
  name: string;
  city: string;
  accent: Accent;
  use24h: boolean;
  showSeconds: boolean;
  background: BackgroundSettings;
};

export type LinkItem = {
  id: string;
  title: string;
  url: string;
  icon?: string;
  key?: string;
};

export type Task = { id: string; text: string; done: boolean; high: boolean; createdAt: number };

export type CaptureKind = "todo" | "idea" | "link" | "note";

export type Capture = { id: string; kind: CaptureKind; text: string; createdAt: number };

export type VoidStore = {
  version: 2;
  settings: Settings;
  links: LinkItem[];
  tasks: Task[];
  captures: Capture[];
};
