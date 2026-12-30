<p align="center">
  <a href="https://github.com/hacs/integration"><img src="https://img.shields.io/badge/HACS-Dashboard-%234F6EF7?style=flat-square&logo=hacs" alt="HACS Dashboard"></a>
  <a href="https://github.com/SecSunshine/hass-dashboard-pro/releases"><img src="https://img.shields.io/github/v/release/SecSunshine/hass-dashboard-pro?style=flat-square&color=%234F6EF7" alt="Release"></a>
  <a href="https://github.com/SecSunshine/hass-dashboard-pro/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-%234F6EF7?style=flat-square" alt="License"></a>
  <img src="https://img.shields.io/badge/HA-%E2%89%A52026.5-%234F6EF7?style=flat-square" alt="Home Assistant >= 2026.5">
</p>

# Hass Dashboard Pro (v6.1)

A zero-config Lovelace dashboard strategy for Home Assistant with a **Dual-Engine v6 architecture**: native Lit Web Components shell & default cards (`custom:hass-dashboard-pro-v6`) alongside full compatibility with the classic `custom:html-pro-card` monolithic engine (`custom:hass-dashboard-pro`). It builds a Shadow-DOM-safe smart-home interface directly from your Home Assistant areas, floors, devices, and entities — with real-time WebSocket state sync, an interactive 3D smart-home floorplan card, an AI Card Studio, Theme Studio, and shareable Blueprints.

## Requirements

- Home Assistant 2026.5.0 or newer
- [HACS](https://hacs.xyz) installed
- [html-pro-card](https://github.com/ha-china/html-pro-card) installed via HACS (rendering engine)

## Installation

<a href="https://my.home-assistant.io/redirect/hacs_repository/?owner=SecSunshine&amp;repository=hass-dashboard-pro&amp;category=dashboard"><img src="https://my.home-assistant.io/badges/hacs_repository.svg" alt="Open HACS repository" width="300"></a>

Or manually:

1. Open **HACS** in Home Assistant.
2. Click **⋮** in the top-right → **Custom repositories**.
3. Enter `https://github.com/SecSunshine/hass-dashboard-pro`, choose category **Dashboard**, and click **Add**.
4. Search for **Hass Dashboard Pro** and click **Download**.
5. Reload the frontend when Home Assistant prompts.

## Usage

### Option A — Add Dashboard dialog (recommended)

1. Go to **Settings → Dashboards → Add Dashboard**.
2. Select **Hass Dashboard Pro** from Community dashboards.
3. Give it a name and click **Create**.

### Option B — Raw YAML

1. Go to **Settings → Dashboards → Add Dashboard**, create a blank dashboard, and open **⋮ → Edit → Raw configuration editor**.
2. Paste:

```yaml
strategy:
  type: custom:hass-dashboard-pro
```

3. Click **Save**.

> The strategy type is `custom:hass-dashboard-pro` (`custom:` prefix is required by HA 2026.5+).

### Option C — Dual-Engine v6 (`custom:hass-dashboard-pro-v6`)

Add `/local/community/hass-dashboard-pro/hass-dashboard-pro-v6.js` as a Lovelace module resource, then create a blank dashboard and paste:

```yaml
strategy:
  type: custom:hass-dashboard-pro-v6
```

v6 highlights:
- **Native Lit Shell & Paired Bento Home**: Flush-left docked sidebar, theme-matched light/dark/auto hero & cards, fullscreen toggle (double-click brand/hero or press `Esc`), Chinese localization, and 5-tab Settings sheet (mood presets, random theme generator, wallpaper color extraction, 7 card skins, per-card backgrounds, and `HDP1.` share codes).
- **AI Card Studio & Isolated `<hdp-ai-card>` Engine**: Auto-prioritizes live-state sensors into copy-ready prompts, safely strips `<script>` / `on*=` handlers, supports live declarative bindings (`data-entity`, `data-bar-entity`, `data-ratio-pct`, `data-active-entity`, `data-action`), and embeds native HA Lovelace cards via `<hdp-ha-card-slot>`.
- **Upgraded Interactive 3D Smart Home**: Multi-floor stacking (`B1/B2/1F/2F+` & `全部`), virtual-space hiding (e.g., server racks), appliance indicator-LED & LCD backlight filtering, `hdp-open-area` room drawer navigation, community search + blueprint underlay tracing, pure-browser room detection, zero-dependency `.glb` 3D model loading, and AI floorplan prompt + `0.1m`-precision JSON import/export.

### v6 home weather

Open **设置 → 首页与收藏 → 首页天气与安防** to pick a visible `weather.*` entity or leave automatic discovery enabled. The default card sits beside the welcome panel and moves below it when the content width is 920 px or less. The `compact` layout uses a full-width strip. The `floating` layout places weather inside the 3D panel on wide screens, above it on narrow screens, and in a compact strip if the scene is hidden.

The card displays Celsius readings. Tap it to see up to 12 upcoming hourly and five daily forecasts, depending on which forecast streams Home Assistant provides. Missing streams leave the current observations available. The card and the 3D lighting switch work independently.

```yaml
strategy:
  type: custom:hass-dashboard-pro-v6
  hdp_config:
    header:
      show_weather: true
      weather_entity: ""  # automatic, or e.g. weather.home
      weather_layout: card  # card, compact, floating
      weather_animation: true
      weather_scene: true
```

## Key Features

- **Monolithic Shadow-DOM Shell & Deduplicated CSS**: Home, Floor-grouped Areas, All Devices, Blueprint Pages, and Settings switch instantaneously inside one layout card with shared styles lifted and deduplicated once at the shell root.
- **Real-Time WebSocket Sync & Offline Recovery**: Subscribes to Home Assistant `state_changed` events to patch entity cards, headers, and status summaries live without reloading; Lovelace config saves fall back to local cache with automatic retry banners when offline.
- **Rich Domain Controls**: Built-in interactive cards for `light` (brightness, color temperature, RGB presets, effects), `climate`, `cover`, `fan`, `lock`, `media_player`, `vacuum`, `camera` (live snapshot preview), `alarm_control_panel` (PIN pad + arm modes), `humidifier`, `water_heater`, `valve`, `timer`, `number`, `select`, `text`, `input_datetime`, and `counter`.
- **Search & Quick Filters**: Real-time search and status filters (`全部` / `运行中` / `不可用`) plus expand/collapse controls on the Devices view, along with per-area search and one-click area lights-off.
- **Home & Area Customization**: Manage Home section order, Favorites entity picker, Area ordering, hidden domains/device subtypes, and keyword filters directly from the Settings panel.
- **Theme Studio & Auto Mood**: Seed-color HSL palette generator with WCAG-friendly light/dark contrast, 6 mood presets, time-of-day automatic mood switching, 7 card skins (`classic`, `glass`, `gradient`, `aurora`, `soft`, `neon`, `soft-data`), and per-area skin overrides.
- **Blueprints & Share Codes**: Import/edit YAML blueprint pages (supporting block/inline YAML lists, folded scalars, and typed entity/area/boolean/number/icon pickers) and replicate entire dashboard setups across homes via `HDP1.` share codes with automatic entity remapping.

## Configuration

All options live under the top-level `strategy` key and are optional (most settings can also be managed interactively in the in-dashboard **Settings** view):

```yaml
strategy:
  type: custom:hass-dashboard-pro
  title: My Home
  hidden_areas:
    - utility_room
  hidden_domains:
    - automation
    - script
  favorite_entities:
    - light.living_room_main
  visual:
    theme: light              # light | dark | warm | forest | auto
    card_style: classic       # classic | glass | gradient | aurora | soft | neon | soft-data
    colors:
      primary: "#4F6EF7"
      page_bg: "#F4F6FA"
    border_radius: 14
    card_padding: 18
    font_family: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    shadows: true
```

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `title` | string | `"智能家居"` | Title shown in the sidebar and home view |
| `hidden_areas` | string[] | `[]` | Area IDs to exclude |
| `hidden_domains` | string[] | `[]` | Entity domains to hide everywhere |
| `favorite_entities` | string[] | `[]` | Entity IDs pinned to the Home favorites card |
| `visual.theme` | string | `"light"` | `light` \| `dark` \| `warm` \| `forest` \| `auto` |
| `visual.card_style` | string | `"classic"` | `classic` \| `glass` \| `gradient` \| `aurora` \| `soft` \| `neon` \| `soft-data` |
| `visual.colors.*` | string | — | Override `primary`, `page_bg`, `card_bg`, `sidebar_bg`, `text_primary`, `text_secondary`, `text_muted`, `border` |
| `visual.border_radius` | number | `14` | Card corner radius (px) |
| `visual.card_padding` | number | `18` | Card inner padding (px) |
| `visual.font_family` | string | Inter stack | CSS `font-family` |
| `visual.shadows` | boolean | `true` | Card drop shadows |

### Theme Presets

| Preset | Primary | Page Background | Card Background | Style |
|--------|:-------:|:---------------:|:---------------:|-------|
| `light` | `#4F6EF7` | `#F4F6FA` | `#FFFFFF` | Clean & modern |
| `dark` | `#6B85F9` | `#0C0E14` | `#161922` | Low-light comfort |
| `warm` | `#C2702E` | `#FBF8F3` | `#FFFFFF` | Warm serif aesthetic |
| `forest` | `#2D7A4F` | `#F0F7F2` | `#FFFFFF` | Calm & natural |
| `auto` | Dynamic | Dynamic | Dynamic | Switches light/dark automatically |

### Card Editing & Freeform Layout

Administrators can choose **编辑首页** or **编辑此页** to customize generated cards without touching YAML. All edits are staged until **保存并应用** (**取消** discards pending changes) and use themed inline modals rather than native browser popups.

- Supports safe `custom:html-pro-card` YAML overrides, background images with local palette extraction, Bento sizing/grid spans, card hiding/restoration, custom added cards, and reset to defaults.
- **Freeform Home Layout**: Drag cards or 8-way resize handles with magnetic snapping (`0–40px`), alignment guides, collision pushing, `12px` grid alignment, auto-arrange, and proportional canvas scaling (`canvas_width` / `tablet_canvas_width`).
- **Viewport Preview & Mobile Sync**: Preview `桌面` / `平板` / `手机` layouts directly in the editor toolbar; desktop (`>=1024px`) and tablet (`640–1023px`) rectangles persist independently while mobile (`<640px`) follows the desktop reading order in a single-column flow. Touch devices keep selected card controls and resize handles accessible.
- **Full Undo / Redo**: `Ctrl`/`Cmd` + `Z` and `Ctrl`/`Cmd` + `Shift` + `Z` (or toolbar buttons) undo/redo every layout, size, order, visibility, add/delete, background, and YAML edit.

## Development

```bash
git clone https://github.com/SecSunshine/hass-dashboard-pro.git
cd hass-dashboard-pro
npm install
npm run lint       # TypeScript checks
npm test           # Vitest unit tests
npm run test:e2e   # Playwright Chromium interaction & Shadow DOM tests
npm run build      # -> dist/hass-dashboard-pro.js
```

```
hass-dashboard-pro/
├── src/
│   ├── index.ts                    # Strategy & runtime registration
│   ├── types.ts                    # Core interfaces, theme presets, domain groups
│   ├── runtime/                    # Typed shared runtime & Shadow DOM root helpers
│   ├── styles/design-tokens.ts     # --hdp-* CSS custom properties
│   ├── strategies/                 # Dashboard & monolithic view strategies
│   ├── layout/                     # Monolithic layout card, sidebar, bottom nav, client nav
│   ├── services/                   # HA WebSocket live sync, storage, service calls
│   ├── templates/                  # Home, Area, Devices, Settings, Entity Cards, Theme Studio
│   ├── themes/                     # Seed color HSL palette generator & auto-mood
│   ├── blueprints/                 # YAML parser, storage, gallery & typed input editor
│   └── utils/                      # Bento/freeform slots, CSS dedupe, icons, i18n, share codes
├── e2e/
│   ├── freeform-layout.e2e.ts      # Freeform drag/snap/collision/viewport/undo E2E
│   └── dashboard-shell.e2e.ts      # Full monolithic shell inside Shadow DOM E2E
├── dist/hass-dashboard-pro.js      # Build output (HACS target)
├── hacs.json
└── LICENSE
```

## HACS

This repository is structured as a HACS Dashboard plugin. The build artifact served by HACS is:

```
dist/hass-dashboard-pro.js
```

## License

[MIT](LICENSE)
