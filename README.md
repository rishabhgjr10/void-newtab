# VOID — Minimal New Tab

> A brutalist, keyboard-first, distraction-free Chrome & Brave new-tab productivity engine. Built with React 19, TypeScript, Tailwind CSS v4, and Manifest V3.

<p align="center">
  <img src="assets/screenshots/dashboard.jpg" alt="VOID Dashboard Preview" width="100%" />
</p>

---

## ✦ The Philosophy

Most browser new-tab extensions fall into two traps: they are either empty bookmark bars or bloated with sponsored tiles, cryptotickers, and intrusive widgets.

**VOID** is built on a simple premise:  
**Open a new tab → Know what matters today → Get things done → Get out.**

It turns every new tab into an aesthetic, high-speed workspace designed for power users, developers, and designers.

---

## 📸 Screenshots

| Minimal Dark Mode | Focus Session (`F`) |
| :---: | :---: |
| ![Minimal Dark Mode](assets/screenshots/minimal-dark.png) | ![Focus Mode](assets/screenshots/focus-mode.png) |

| Zen Mode (`Z`) | Full Dashboard with Wallpaper |
| :---: | :---: |
| ![Zen Mode](assets/screenshots/zen-mode.jpg) | ![Full Dashboard](assets/screenshots/dashboard.jpg) |

---

## ✨ Features

### 1. Command Center & Quick Links
- **Brutalist Brand Icons**: Clean SVG brand icons for GitHub, LinkedIn, YouTube, LeetCode, Portfolio, Twitter/X, Discord, Spotify, Notion, and more.
- **Auto Brand Detection**: Typing a URL automatically assigns the appropriate brand icon.
- **Interactive Icon Picker**: 15 built-in brand and utility icons.
- **Drag & Drop**: Native drag-and-drop reordering.
- **Keyboard Hotkeys**: Direct keys `1` through `9` instantly open the corresponding shortcut.
- **Zero Clutter**: Clean titles without distracting URL strings.

### 2. Quick Capture & Inline Calculator
- **Multi-Type Capture**: One input for `TODO:`, `IDEA:`, `LINK:`, and `NOTE:`.
- **Built-in Calculator**: Need quick math? Type `450 * 12` or `(120 + 35) / 2` and press Enter — instant evaluation with zero CSP vulnerabilities (no `eval()` or `new Function()`).
- **Shortcuts**: Press `N` anywhere to jump into Quick Capture.

### 3. Command Palette (`Ctrl + K` / `Cmd + K`)
- Instant keyboard search across your shortcuts, tools, settings, search engines, and modes.

### 4. Focus Mode (`F`)
- Fullscreen distraction-free timer (25 min, 50 min, 15 min presets).
- Optional ambient brown noise sound generator for deep work.
- Quick exit via `Esc`.

### 5. Zen Mode (`Z`)
- Collapse all dashboard widgets with one keypress to reveal a clean clock, search bar, and your background wallpaper.

### 6. Dynamic Wallpapers & IndexedDB Engine
- **Local Photo Storage**: Upload your own wallpapers or select entire folders stored directly in browser IndexedDB (`void-photos`).
- **Rotation Modes**: Automatically cycle wallpapers per **New Tab**, **Hour**, **Day**, or lock to a **Fixed** image.
- **Readability Scrim**: Real-time blur (0–24px) and dim controls (35–90%) ensuring clock and widget text are always razor-sharp.

### 7. Weather & Progress Tracking
- Live weather powered by Open-Meteo (current temp, high/low, wind, humidity, sunrise, and 5-day forecast).
- Day progress bar showing elapsed percentage of the day and time remaining.

### 8. 100% Offline & Private
- Zero analytics, zero cookies, zero external API tracking.
- All tasks, notes, links, and photos remain on your machine.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + K` / `Cmd + K` | Open Command Palette |
| `/` | Focus search bar |
| `1` – `9` | Launch quick link 1 through 9 |
| `T` | Add a new task in Today list |
| `N` | Jump to Quick Capture |
| `F` | Toggle Focus Mode |
| `Z` | Toggle Zen Mode |
| `,` | Open Settings Drawer |
| `Esc` | Close any open modal / Exit focus mode |

---

## 🛠️ Tech Stack

- **Framework**: React 19, TypeScript
- **Styling**: Tailwind CSS v4, Lucide Icons, Custom Brand SVGs
- **UI Primitives**: Radix UI (Dialog, Tooltip, Slider, Switch, Label)
- **Local Storage**: IndexedDB (Photos) + Chrome Extension Local Storage
- **Build Tool**: Vite 7 (`@tailwindcss/vite`)
- **Extension Format**: Chrome Extensions Manifest V3

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- Google Chrome, Brave, Chromium, or Edge

### 1. Clone & Install
```bash
git clone https://github.com/rishabhgjr10/void-newtab.git
cd void-newtab
npm install
```

### 2. Development Mode
```bash
npm run dev
```

### 3. Build Extension
```bash
npm run build
```
This compiles the production extension into the `dist/` folder.

### 4. Load in Chrome or Brave
1. Open your browser and navigate to `chrome://extensions` (or `brave://extensions`).
2. Toggle on **Developer mode** in the top-right corner.
3. Click **Load unpacked**.
4. Select the `dist/` directory inside this repository.
5. Open a new tab (`Ctrl + T`) to launch **VOID**!

---

## 🧪 Testing

Run the Vitest test suite:
```bash
npm test
# or
npx vitest run
```

---

## 👤 Author

Created & developed by **[Rishabh](https://github.com/rishabhgjr10)**.

---

## 📄 License

This project is licensed under the MIT License.
