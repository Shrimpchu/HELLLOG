# HELLLOG — Standalone Project Handoff Documentation

## 1. Project Identity & Repositories

- **Local Repository**: `C:\Users\mczyc\.gemini\antigravity\scratch\HELLLOG`
- **GitHub Repository**: `https://github.com/Shrimpchu/HELLLOG` (`main` branch, latest release: **`v0.1.1`**)
- **Upstream Telemetry Producer Mod**:
  - Local Path: `C:\Users\mczyc\.gemini\antigravity\scratch\hd2-bf4-killfeed`
  - GitHub Repository: `https://github.com/Shrimpchu/hd2-bf4-killfeed` (latest release: **`v0.10.1`**)
  - Note: Both projects are independent repositories. `hd2-bf4-killfeed` exports mission telemetry to `%USERPROFILE%\Documents\HELLLOG\`, which `HELLLOG` watches and aggregates.

---

## 2. Architecture & File Map

### Electron Main & Preload (`electron/`)
- `electron/main.cjs`: Creates `BrowserWindow` (`1380x880`, `#0b0f14`, `autoHideMenuBar: true`), loads Vite dev URL or `dist/index.html`, and exposes IPC handlers: `helllog:getState`, `helllog:saveProfile`, `helllog:editReportXp`, `helllog:deleteReport`, `helllog:refresh`, `helllog:openDataFolder`, `helllog:pickDataDir`, `helllog:pickImage`.
- `electron/preload.cjs`: Exposes typed `window.helllog` API via `contextBridge.exposeInMainWorld`.
- `electron/store.cjs`: `TelemetryStore` class.
  - Default data dir: `path.join(os.homedir(), 'Documents', 'HELLLOG')` (auto-creates `sessions/`, `reports/`, `media/`, and `profile.json`).
  - Watches `sessions/` and `reports/` via `fs.watch` (250ms debounce) and pushes `helllog:update` IPC events.
  - Parses `reports/*.json` and tails active `sessions/*.jsonl` (modified within 20 min without `session_end`) to surface live `IN MISSION` telemetry.
  - Includes `generateDemoReports()` (5 sample missions across Terminids, Automatons, and Illuminate) when `profile.demoMode === true`.

### React + Vite + TypeScript Renderer (`src/`)
- `vite.config.ts`: Uses `base: './'` (required for `loadFile('dist/index.html')` in packaged Electron).
- `src/types.ts`: Shared TypeScript interfaces (`Profile`, `MissionReport`, `LiveSession`, `CareerStats`, `RankEntry`, `CatalogData`, `AwardStatus`).
- `src/lib/i18n.ts`: Trilingual (`zh_cn`, `zh_tw`, `en`) UI strings, 16 BF4 ribbon/medal metadata (`RIBBON_META`), and terminology (`勤务之星` / `勤務之星` / `SERVICE STARS`).
- `src/lib/stats.ts`:
  - `computeCareerStats(profile, reports)`: Computes Lv 1–300 rank progress, dynamic `0–500` `SKILL` from recent 10 missions, `K/D`, `SPM`, `KPM`, 3-faction `勤务之星` (`100 missions = 1 ★`), Weapon `勤务之星` (`100 kills = 1 ★`), Top Weapons / Top Vehicles, and 16 Ribbons / 16 Medals (`50 ribbons = 1 medal`).
  - `matchCatalogWeapon(rawKey, lang)`: Matches localized/English weapon, stratagem, or vehicle names against `catalog.json`.
  - `localizeEnemyName(rawName, lang)`: Translates enemy names against `enemies.json` (108 entries).
- `src/styles/battlelog.css`: BF4 Battlelog dark translucent glass theme (`#090d12` base, `#e88c24` / `#f6a623` accents, city-night bokeh default backdrop).
- `src/components/Header.tsx`: Top bar (`HELLLOG`, `IN MISSION` live pill, Demo badge, refresh, `简中`/`繁中`/`EN` switcher), soldier banner, and 5-tab bar.
- `src/components/OnboardingModal.tsx`: First-launch setup for Soldier Name, Clan Tag, current HD2 Level (`1–300`), and Demo Data toggle.
- `src/views/`:
  - `OverviewView.tsx`: `RANK`, `SKILL`, `SOLDIER SHOWCASE` (Rank Icon or Armor Set + custom avatar), `SERVICE STARS` (`勤务之星`), `TEAM PLAY` donut, dual `DOG TAGS`, `TOP WEAPONS`, `TOP VEHICLES`, and `BATTLE REPORTS` (`TOP GAME MODES` intentionally omitted).
  - `StatsView.tsx`: Searchable/sortable Weapons & Vehicles table (`96×52` icons) + localized Enemies table.
  - `AwardsView.tsx`: 16 BF4 Medals + 16 BF4 Ribbons with progress bars.
  - `ReportsView.tsx`: Mission history list + detail view with inline Mission XP editor and Report delete.
  - `CustomizeView.tsx`: Profile editor, Lv 1–300 & XP offset calibration, 117 Armor Set picker, local avatar/background image pickers, Dog Tag style selector, data directory override, and Demo Data toggle.

### Offline Data & Assets (`src/data/`, `public/assets/`)
- `src/data/ranks.json`: All 300 HD2 levels (`Lv 1 = 1 XP`, `Lv 150 = 1,168,000 XP`, `Lv 300 = 11,080,000 XP`) with `title`, `zh_cn`, `zh_tw`, and `icon` (`.svg`).
- `src/data/catalog.json`: 217 weapons/stratagems (`public/assets/weapons/`, `.png` + `.svg`), 9 vehicles (`public/assets/vehicles/`, `.svg`), 117 armor sets (`public/assets/armors/`, `.png`).
- `src/data/enemies.json`: 108 official enemy unit localizations (`pat`, `en`, `zh_cn`, `zh_tw`).
- `public/assets/ribbons/` & `public/assets/medals/`: 16 BF4 ribbons (`.png`) + 16 BF4 medals (`.png`, 13 official BF4 + 3 custom RGBA medals: `orbital`, `exosuit`, `sentry`).
- Total bundled assets in `dist/assets/`: **294 PNG + 118 SVG** (`412` files). Note: vector icons were renamed from `.png` to `.svg` in `v0.1.1` so Chromium/Electron renders them cleanly.

---

## 3. Telemetry Protocol (`hd2-bf4-killfeed v0.10.0+` -> `HELLLOG`)

### Data Directory (`%USERPROFILE%\Documents\HELLLOG\`)
- `sessions/<session_id>.jsonl`: Real-time append-only mission stream:
  - `{"t":0,"type":"session_start","session_id":"...","started_at":"...","mod_version":"0.10.1"}`
  - `{"t":12.34,"type":"kill","enemy":"...","weapon":"...","tier":"normal|elite|heavy","hs":true,"streak":3,"score":125,"faction":"terminids|automatons|illuminate|unknown"}`
  - `{"t":45.10,"type":"structure","kind":"nest|fabricator|bulk_fabricator|warpship","score":150}`
  - `{"t":60.00,"type":"ribbon","id":"anti_tank","count":1}`
  - `{"t":90.20,"type":"death"}`
  - `{"t":1200,"type":"session_end","reason":"mission_end|mod_disabled","kills":120,"deaths":1,"score_total":18500}`
- `reports/<session_id>.json`: Aggregated mission summary written on mission end:
  - Fields: `session_id`, `mod_version`, `started_at`, `ended_at`, `duration_sec`, `faction`, `kills`, `deaths`, `headshots`, `hits`, `damage_dealt`, `max_streak`, `score_total`, `xp_estimated`, `weapons` (`{ kills, headshots, heavy, elite }`), `enemies` (`{ name: count }`), `factions`, `structures` (`{ nest, fabricator, bulk_fabricator, warpship }`), `ribbons` (`{ id: count }`).

### Known Telemetry Gaps (Upstream HD2 Data Hub Limitations)
- Official post-mission XP, difficulty level (1–10), planet name, mission objective type, shots fired / true accuracy %, samples collected, stims/grenades used, and squadmate stats are not exposed by HD2 Data Hub and therefore are estimated (`xp_estimated`, `completionRate`) or absent.
- `stratagem_called` count and per-weapon `damage_dealt` are not yet exported into `reports/*.json` by `hd2-bf4-killfeed` (could be added in a future mod update if desired).

---

## 4. Windows Build, Proxy & Release Workflow

1. **PowerShell 5.1 Caveat**: `npm.ps1` / `npx.ps1` are blocked by Windows ExecutionPolicy; always use `npm.cmd` and `npx.cmd`.
2. **Proxy Settings** (local proxy `http://127.0.0.1:7897` is required for GitHub/npm/Electron downloads on this machine):
   ```powershell
   $env:HTTP_PROXY='http://127.0.0.1:7897'
   $env:HTTPS_PROXY='http://127.0.0.1:7897'
   $env:ELECTRON_GET_USE_PROXY='true'
   $env:GLOBAL_AGENT_HTTPS_PROXY='http://127.0.0.1:7897'
   ```
3. **Build & Verify**:
   ```powershell
   Set-Location C:\Users\mczyc\.gemini\antigravity\scratch\HELLLOG
   npx.cmd tsc --noEmit
   npm.cmd run build:vite
   npx.cmd electron-builder --win portable
   ```
   Output: `release/HELLLOG-v<version>-win-x64.exe` (`signAndEditExecutable: false`).
4. **Git Push & GitHub Release**:
   - Maintain auto-push and auto-release workflow after verified updates:
     ```powershell
     git -c http.proxy=http://127.0.0.1:7897 push origin main
     gh release create v<version> release/HELLLOG-v<version>-win-x64.exe --target main --title "HELLLOG v<version>" --notes "..."
     ```
5. **Engineering Hygiene**: Keep all code, comments, JSON, README, CHANGELOG, commit messages, and release notes strictly objective and technical.
