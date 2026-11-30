# VOID — Minimal New Tab

A local-first Chrome New Tab extension with a monochrome foundation and signal-orange accent.

## Features
- Digital clock, date and time-aware greeting
- Google / DuckDuckGo search with `/` keyboard shortcut
- Customizable shortcuts (add/remove; defaults include your portfolio)
- Live weather via Open-Meteo (default coordinates: Pindwara)
- Daily tasks and quick notes saved locally
- Quotes, accent themes, background treatments and settings drawer
- No account, analytics, or tracking

## Requirements
- Node.js 20+ recommended
- Google Chrome / Chromium

## Develop
```bash
npm install
npm run dev
```

## Build the Chrome extension
```bash
npm run build
```
Vite outputs the extension to `dist/`. The manifest is copied from `public/manifest.json`.

## Install in Chrome
1. Run `npm install` and `npm run build`.
2. Open `chrome://extensions`.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the project's `dist` folder.
6. Open a new tab.

When updating the code, run `npm run build` again. On `chrome://extensions`, click the extension's reload icon.

## Publish
This repository is public. To publish on the Chrome Web Store, create a developer account, zip the contents of `dist/` (not the `dist` folder itself), and upload the ZIP in the Chrome Web Store Developer Dashboard. Review Chrome Web Store policies before publishing.

## Privacy
Tasks, notes, shortcuts and preferences are stored in this browser's local storage. Weather requests go to Open-Meteo. Search queries are sent to the selected search provider only when submitted.

## Known v1 limitations
- Weather city label and coordinates are configured separately in Settings.
- Shortcuts use a generic globe icon for custom links.
- Settings are local to the Chrome profile/device; sync is not implemented.
