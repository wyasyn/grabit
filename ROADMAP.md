# GrabIt roadmap

The goal: bring GrabIt up to the Laba desktop app's level (frameless window, large
rounded UI, a real design system, CI releases with auto-update), give it its own theme,
and ship a landing page. The theme is drawn in `design/style-tile.html`
(screenshot: `design/style-tile.png`).

## Where it stands (v0.1.0)

- Tauri 2 + React 19 + Vite 7, npm, plain CSS (`src/styles/app.css`, 642 lines) with
  system fonts and a blue accent. No lint, format, tests or CI.
- The Rust side is solid and stays: queue, pause/resume, progress parsing, history,
  settings, first-run yt-dlp/ffmpeg download (`src-tauri/src/*`).
- UI: a system title bar, then an app header bar (logo, Downloads/History tabs, gear),
  a URL bar with a small Paste button and a Fetch button, a preview card with a
  `<select>` for quality, download rows, and Settings as a modal.
- One release (v0.1.0), built by hand. The repo is public.

## Theme: "Grab yellow on charcoal"

Taken from the reference style tile, made rounder to match Laba:

| Token                | Dark                  | Light                                      |
| -------------------- | --------------------- | ------------------------------------------ |
| Accent (Grab yellow) | `#FFC21A`             | `#FFC21A` fill, `#B07C00` for text/outline |
| Background           | `#1D2024`             | `#FFFFFF`                                  |
| Surface              | `#272B30`             | `#F4F4F1`                                  |
| Surface raised       | `#343941`             | `#ECECE8`                                  |
| Text                 | `#FFFFFF` / `#8B9099` | `#121417` / `#5D626A`                      |
| Success              | `#5FD38D`             | `#16A34A`                                  |

- Type: Inter ExtraBold (800), uppercase and set tight, for big headings only (hero, empty states,
  landing page). Inter for everything else, as in Laba. Both bundled with fontsource.
- Signature detail: the yellow bar before a heading line ("PASTE IT. / [bar] GRAB IT."),
  drawn in CSS.
- Radius: the Laba rule. Fields, buttons, chips, tabs and icon buttons fully round;
  cards 28; small tiles (thumbnails) 14 to 18. A `RADIUS` scale in the CSS theme.
- Buttons: filled yellow (primary), outlined yellow, outlined ink, filled ink. Round
  icon buttons for pause, resume, cancel, open folder.
- Progress: thick (8px) round yellow track; a progress ring for the playlist and engine
  setup screens.
- Dark by default, with Light / Dark / System in Settings (Laba's `data-theme` approach).

## Phase 1: foundation (no visual change yet)

1. Switch to pnpm and add the Laba toolchain: Tailwind 4 (`@tailwindcss/vite`), clsx,
   zustand, `@hugeicons/react`, `@fontsource/inter`.
2. ESLint, Prettier, Vitest, `tsc --noEmit`, and a `pnpm check` script; `cargo fmt`,
   `clippy`, `cargo test` scripts.
3. Move the app state in `App.tsx` into zustand stores (`useDownloadsStore`,
   `useSettingsStore`, `useHistoryStore`) so pages stop passing props around.
4. Theme tokens in `src/styles/index.css` (`@theme inline`), replacing `tokens.css` and
   `app.css` as components move over.

## Phase 2: frameless window and shell (like Laba)

1. `tauri.conf.json`: `decorations: false`, `transparent: true`; bump the window to
   about 1080 x 720, min 820 x 560.
2. Capabilities: `core:window:allow-start-dragging`, `allow-minimize`,
   `allow-toggle-maximize`, `allow-close`, `allow-is-maximized`.
3. Port from laba-desktop: `WindowControls.tsx`, `windowFrame.ts` (rounded window
   corners while floating, square when maximised, app-drawn shadow on Linux).
4. Remove the header bar. A transparent top strip (`data-tauri-drag-region`) holds only
   the logo mark on the left and the window controls on the right. The tabs live in the
   page, under the link field, as a pill segmented control (Downloads with a live count,
   History, Settings).
5. Settings becomes a page (third tab), not a modal.

## Phase 3: the link field (the app's main control)

The first thing on screen, centred and large:

- 64px tall pill, leading site badge that changes with the link (YouTube, X, Instagram,
  TikTok, Facebook, generic link icon), the URL, a Paste chip, and a round yellow Go
  button. Yellow focus ring with a soft halo.
- States: empty (placeholder + keyboard hint), valid (Go lights up), checking (Go
  becomes a spinner, field locks), error (red ring and the reason under the field, with
  Retry).
- Clipboard suggestion: when the window gains focus and the clipboard holds a new link,
  show a chip under the field ("tiktok.com/@... Link on your clipboard. Use it?")
  instead of silently filling the field. Remember dismissed links.
- Drop a link (or a dragged browser tab) anywhere on the window to fetch it.
- Shortcuts: Ctrl/Cmd + L focuses the field, Ctrl/Cmd + V outside a field pastes and
  fetches, Enter fetches, Esc clears.
- Several links at once (one per line or space separated) queue them all with the
  default quality.

## Phase 4: screens

1. **Preview card**: big thumbnail (radius 18) with duration pill, title, uploader and
   site; a Video / Audio toggle, then quality as chips (Best, 4K, 1080p, 720p, 480p, or
   MP3, M4A) instead of the `<select>`, greyed when the source does not offer them
   (needs `formats` from yt-dlp's JSON in `MediaInfo`); estimated size per chip where
   yt-dlp reports it; a switch for "whole playlist (N videos)"; a big yellow Download
   button.
2. **Download cards**: thumbnail, title, quality, "64% of 412 MB", speed, time left,
   the 8px round progress track, round Pause/Resume and Cancel buttons; Done shows
   Open and Show in folder; Error shows the reason and Retry. Playlist rows show
   "video 3 of 12" with a ring.
3. **Downloads header**: total speed and an overall progress line, Pause all /
   Resume all, Clear finished.
4. **History**: search field (pill), filter chips (All, Video, Audio, Failed), grouped
   by day, right-click menu (Open, Show in folder, Copy link, Download again, Remove).
5. **Empty states**: the heavy uppercase heading with the yellow bar ("NOTHING YET. / [bar]
   PASTE A LINK."), the supported sites as small round logos.
6. **Engine setup** (first run): a full-window welcome with the progress ring while
   yt-dlp and ffmpeg download, then a short "copy a link, come back" tip.
7. **Settings page**: cards (radius 28) for Downloads (folder, default quality,
   simultaneous downloads, file name pattern), Appearance (Light / Dark / System),
   Notifications, Engine (versions of yt-dlp and ffmpeg, Update button, last updated),
   About (version, check for updates, website).

## Phase 5: desktop polish

- System tray with active download count; closing the window keeps downloads running
  in the tray (setting).
- Taskbar / dock progress (`window.setProgressBar`) for the overall percentage.
- Auto-update with `tauri-plugin-updater`, the `UpdatePill` from laba-desktop.
- Auto-update yt-dlp in the background once a week (sites break often).
- Single instance; a `grabit://` deep link so a browser bookmarklet can send a link.

## Phase 6: releases

- GitHub Actions: `ci.yml` (check on push) and a release workflow with `tauri-action`
  for Windows (NSIS), macOS (universal dmg) and Linux (deb, rpm, AppImage with
  `NO_STRIP=true`), signed updater artifacts, `latest.json` for the updater.
- Version script like laba-desktop's `version:set`.
- Ship as v0.2.0.

## Phase 7: landing page

Built in the GrabIt theme from the style tile, with the Laba desktop page's structure
(`laba/docs/desktop.html`) and its large rounded cards and pill tabs:

1. **Hero**: dark charcoal with a photo or app shot behind a dark wash from the left,
   "PASTE IT. / [bar] GRAB IT.", the 1,800+ sites stat with the progress ring, a yellow
   "Download for Linux" button that names the visitor's system, and a live-looking link
   field that types a URL and "fetches" (CSS/JS animation, no network).
2. **Works with**: a strip of site logos (YouTube, X, Instagram, TikTok, Facebook,
   Vimeo, Reddit, SoundCloud and "1,800+ more").
3. **How it works**: three steps on yellow numbered circles: copy a link, pick a
   quality, find it in Downloads.
4. **Tour**: pill tabs (Downloads, Preview, History, Settings) switching real
   screenshots in a radius 28 frame.
5. **Features**: a grid of cards (pause and resume, queue, playlists, audio only,
   history, notifications, light and dark, small download size).
6. **Download**: OS pill tabs (Windows, macOS, Linux) with the installer buttons and
   first-launch notes (SmartScreen, Gatekeeper, AppImage chmod), linking to the latest
   GitHub release.
7. **Fair use note** (from the README's Legal section), footer.

Static HTML/CSS/JS in `docs/`, served by GitHub Pages from this repo, the same way as
Laba's site. Screenshots come from the finished Phase 4 UI, so the page is built last.

## Decisions (2026-12-18)

- Website at **grabit.yasinwalum.com** (GitHub Pages from `docs/`).
- The app **follows the system theme** by default; Light or Dark can be picked in Settings.
- Releases are published **from this repository** (draft release per `v*` tag).

## Progress

Done on 2026-12-18 (not yet committed):

- Phase 1: pnpm, Tailwind 4, Inter, Hugeicons, zustand store, ESLint, Prettier,
  Vitest, `pnpm check`, Rust fmt/clippy/test scripts. Clippy fixes in `downloader.rs`.
- Phase 2: frameless transparent window, app-drawn title strip and window controls,
  rounded window frame with the Linux shadow, no header bar, pill tabs with a live count,
  Settings as a tab.
- Phase 3: the link field (site badge, paste-to-fetch, clipboard chip, several links at
  once, drop a link on the window, Ctrl/Cmd + L, Ctrl/Cmd + V, Ctrl/Cmd + 1/2/3, Esc).
- Phase 4: preview card with Video / Audio and quality chips greyed by what the video
  offers (`heights` and `has_audio` added to `MediaInfo` in Rust), download cards,
  history with search, filters and day groups, Settings cards with the theme choice
  (`theme` added to Rust `Settings`), empty states, first-run setup with the ring.
- Phase 6 (part): `ci.yml` with checks on every push and draft releases on tags.
- Phase 7: the website in `docs/`.
- A browser mock (`src/lib/mock.ts`) so the UI runs in a normal browser.

Still to do:

- Try it in the real window (`pnpm tauri dev`) on Linux, Windows and macOS.
- Phase 5: tray, taskbar progress, auto-update (needs a signing key and two repo
  secrets), weekly yt-dlp update, single instance, deep link.
- Turn on GitHub Pages and add the DNS record (CNAME `grabit` to `wyasyn.github.io`).
- Release v0.2.0.

Update 2026-12-18: titles switched from Archivo Expanded to Inter ExtraBold at the user's request.

Update 2026-12-18: video format choice (WebM default, MP4 where the site has H.264, else the site's own format) in Settings and the preview. Rust: `format` on Settings, requests and downloads; `has_h264` on MediaInfo; `format_args` in downloader.rs.
