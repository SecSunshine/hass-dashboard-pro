<p align="center">
  <a href="https://github.com/hacs/integration"><img src="https://img.shields.io/badge/HACS-Dashboard-%234F6EF7?style=flat-square&logo=hacs" alt="HACS Dashboard"></a>
  <a href="https://github.com/SecSunshine/hass-dashboard-pro/releases"><img src="https://img.shields.io/github/v/release/SecSunshine/hass-dashboard-pro?style=flat-square&color=%234F6EF7" alt="Release"></a>
  <a href="https://github.com/SecSunshine/hass-dashboard-pro/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-%234F6EF7?style=flat-square" alt="License"></a>
  <img src="https://img.shields.io/badge/HA-%E2%89%A52026.5-%234F6EF7?style=flat-square" alt="Home Assistant >= 2026.5">
</p>

# Hass Dashboard Pro (v6.0.0)

把 Home Assistant 中的楼层、区域和设备变成可交互的 3D 户型图。点开房间，就能调灯、开合窗帘、设置空调。

Hass Dashboard Pro turns Home Assistant floors, areas and entities into an interactive 3D dashboard. Switch floors, open a room and adjust its lights, blinds or climate without leaving the floor plan.

[安装 Installation](#installation) · [使用 Usage](#usage) · [天气配置 Weather](#v6-home-weather) · [功能列表 Features](#key-features)

## 北京复式住宅演示 · Beijing duplex

**云栖之家**是一套虚拟的北京复式住宅。一层为客厅、餐厨、玄关和阳台，二层为主卧、次卧、卫浴和书房。以下六张图均由 v6 仪表盘在浏览器中渲染，天气、光照、用电和设备状态均为模拟数据。

*These screenshots show the v6 dashboard with a fictional eight-room home in Beijing. Weather, sunlight, power readings and device states are simulated. Select any image to view it at full size.*

### 桌面端 · Both floors at a glance

[![桌面端北京复式总览，显示两层八个区域、天气卡片、设备状态和光影时间轴](docs/images/beijing/desktop-overview.webp)](docs/images/beijing/desktop-overview.webp)

上午 9:30，首页显示北京局部多云，室外 24°C，全屋功率 628 W。选择「全部」可同时查看两层，点「1F」或「2F」可单独查看对应楼层。客厅标签上的 **85%** 是窗帘开度，**23°C** 是室温。拖动下方时间轴，可以预览一天中光影的变化。

Select **全部** to see both floors or **1F** and **2F** to isolate a floor. Drag the timeline to preview how sunlight moves through the rooms.

### 平板端 · Living room controls

在一层点「客厅」，右侧面板列出主灯、沙发灯带和落地灯。可以调节亮度、色温和窗帘开度，也可以切换空调模式。这张图选用了浅色主题和悬浮天气卡，左下角仍能看到室外温度。

Select the living room to dim its lights, adjust the blinds or change the AC mode. The floating weather card keeps the outdoor temperature in view.

[![平板横屏浅色界面，一楼客厅控制面板与悬浮天气卡片](docs/images/beijing/tablet-living.webp)](docs/images/beijing/tablet-living.webp)

### 手机端 · Night view, room controls and weather

<p align="center">
  <a href="docs/images/beijing/mobile-upstairs.webp"><img src="docs/images/beijing/mobile-upstairs.webp" width="32%" alt="手机端二楼夜间沙盘，主卧和书房亮灯"></a>
  <a href="docs/images/beijing/mobile-study.webp"><img src="docs/images/beijing/mobile-study.webp" width="32%" alt="手机端书房区域页，显示灯光、窗帘和空调控制"></a>
  <a href="docs/images/beijing/mobile-weather.webp"><img src="docs/images/beijing/mobile-weather.webp" width="32%" alt="手机端北京模拟天气详情，含逐小时降水概率和五日预报"></a>
</p>

夜间，主卧和书房的灯还亮着。点「书房」再选「进入房间」，即可按设备类型操作。右图展示白天的天气详情。模拟预报提示 13:00 降水概率为 70%，实际可用的预报时段取决于天气实体。

Tap the study on the upper floor to open its controls. The weather strip opens an hourly forecast and a five-day outlook when available.

### 设备页 · Active devices across rooms

出门前，打开「设备」并选择「运行中」。本例从 43 个实体中筛出 16 个，客厅空调和书房台灯都在其中。还可以按区域、类型或名称继续筛选。

Filter by active state, room or device type to check what is still on before leaving home.

[![桌面设备页按运行状态筛选，展示两层房间中可直接操作的设备卡片](docs/images/beijing/desktop-devices.webp)](docs/images/beijing/desktop-devices.webp)

HACS 主文件已包含两种仪表盘。要使用图中的天气卡、3D 户型和设备控制界面，请选择 **Hass Dashboard Pro v6**。

The gallery uses the native Lit strategy `custom:hass-dashboard-pro-v6`. The classic `custom:hass-dashboard-pro` strategy remains available for dashboards built with `custom:html-pro-card`.

## Requirements

- Home Assistant 2026.5.0 or newer
- [HACS](https://hacs.xyz) for automatic installation, or use the manual download below
- Only the classic dashboard and cards using `custom:html-pro-card` require [html-pro-card](https://github.com/ha-china/html-pro-card). The native v6 dashboard works without it.

## Installation

<a href="https://my.home-assistant.io/redirect/hacs_repository/?owner=SecSunshine&amp;repository=hass-dashboard-pro&amp;category=dashboard"><img src="https://my.home-assistant.io/badges/hacs_repository.svg" alt="Open HACS repository" width="300"></a>

To add the repository in HACS, follow these steps.

1. Open **HACS** in Home Assistant.
2. Click **⋮** in the top-right → **Custom repositories**.
3. Enter `https://github.com/SecSunshine/hass-dashboard-pro`, choose category **Dashboard**, and click **Add**.
4. Search for **Hass Dashboard Pro** and click **Download**.
5. Reload the frontend when Home Assistant prompts.

### Manual download

Download [hass-dashboard-pro.js](https://github.com/SecSunshine/hass-dashboard-pro/raw/refs/tags/v6.0.0/dist/hass-dashboard-pro.js) into `/config/www/` and register `/local/hass-dashboard-pro.js` as a JavaScript module in Home Assistant. Use one installation method. The HACS file and the manual download both register the two dashboard strategies.

## Usage

### Option A — Add Dashboard dialog (recommended)

1. Go to **Settings → Dashboards → Add Dashboard**.
2. Select **Hass Dashboard Pro v6** for the native dashboard shown above or **Hass Dashboard Pro** for the classic layout.
3. Give it a name and click **Create**.

### Option B — Classic dashboard YAML

1. Go to **Settings → Dashboards → Add Dashboard**, create a blank dashboard, and open **⋮ → Edit → Raw configuration editor**.
2. Paste:

```yaml
strategy:
  type: custom:hass-dashboard-pro
```

3. Click **Save**.

> The strategy type is `custom:hass-dashboard-pro` (`custom:` prefix is required by HA 2026.5+).

### Option C — Native v6 dashboard YAML

Create a blank dashboard and paste the following YAML. The main module already includes v6. The separate `hass-dashboard-pro-v6.js` bundle remains available for native-only installations.

```yaml
strategy:
  type: custom:hass-dashboard-pro-v6
```

v6 highlights:
- **Native Lit Shell & Paired Bento Home**: Flush-left docked sidebar, theme-matched light/dark/auto hero & cards, fullscreen toggle (double-click brand/hero or press `Esc`), Chinese localization, and 5-tab Settings sheet (mood presets, random theme generator, wallpaper color extraction, 7 card skins, per-card backgrounds, and `HDP1.` share codes).
- **AI Card Studio & Isolated `<hdp-ai-card>` Engine**: Auto-prioritizes live-state sensors into copy-ready prompts, safely strips `<script>` / `on*=` handlers, supports live declarative bindings (`data-entity`, `data-bar-entity`, `data-ratio-pct`, `data-active-entity`, `data-action`), and embeds native HA Lovelace cards via `<hdp-ha-card-slot>`.
- **Upgraded Interactive 3D Smart Home**: Multi-floor stacking (`B1/B2/1F/2F+` & `全部`), virtual-space hiding (e.g., server racks), appliance indicator-LED & LCD backlight filtering, `hdp-open-area` room drawer navigation, community search + blueprint underlay tracing, pure-browser room detection, zero-dependency `.glb` 3D model loading, and AI floorplan prompt + `0.1m`-precision JSON import/export.

### v6 设备卡片模板

打开 **设置 → 设备与卡片 → 设备卡片模板**，选择设备类型和一台预览设备。点击「使用示例」即可开始编辑，也可以复制 AI 提示词，让 AI 生成 HTML 后粘贴预览。点击「保存并应用」后，同一仪表盘的各区域、设备页、常用设备和快捷抽屉会使用这份模板。新加入的同类设备自动沿用。

设备类型来自 Home Assistant 的实体域，支持第三方集成。子类型优先于通用类型，例如 `sensor.temperature` 优先于 `sensor`。选择「恢复默认」并保存即可回到上级模板或原生样式。模板存放在 `hdp_config.devices.card_templates` 中。

下面的示例可直接粘贴到空调模板。每台设备单独读取自身数据，缺少的属性显示为「—」。

```html
<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">
  <strong>{{name}}</strong>
  <b style="color:var(--hdp-primary)">{{state}}</b>
</div>
<small>{{area}} · 室温 {{attr.current_temperature}}°C</small>
```

模板仅定制卡片信息区，保留原生图标、详情、调光、调温和门锁确认。预览不发送控制指令。变量只用于文本，支持名称、区域、状态（含单位）、原始状态 `{{raw_state}}`、单位 `{{unit}}`、实体 ID `{{entity_id}}` 和单值属性 `{{attr.属性名}}`。编辑器的提示词列出可用标签和内联样式。脚本、事件、外部资源及任意服务调用均不支持。

### 原生 v6 的单台设备、布局和离线保存

- 在「设备卡片模板」中选中预览设备，展开「仅设置当前设备」。可以隐藏、指定同类设备中的排序，或用 `custom:html-pro-card` YAML 替换整张卡片。单台 YAML 优先于类型模板，清空后恢复。隐藏的设备可以从同一个选择器找回。
- 进入首页或区域页，点击页面下方的「编辑首页布局」或「编辑区域布局」。左上角手柄移动，右下角手柄缩放，聚焦手柄后也能用方向键调整。支持撤销、重做和恢复网格。桌面、平板分别保存位置，手机按阅读顺序显示。切换屏幕尺寸前请先保存。请自行留出间距，避免卡片重叠。
- 保存失败时，浏览器会按仪表盘和账号暂存设置。恢复连接后自动重试，也可以点击「立即重试」。同步前会重新读取服务器配置并检查权限。同一设置在两端同时修改时，后保存的值生效。同步成功前不要清除浏览器数据。若浏览器禁止本地存储，请保持页面打开。
- 设备卡片新增加湿器、热水器、阀门、计时器、计数器、日期时间和普通文本控件，灯光和风扇按设备能力提供效果或预设选项。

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

### Classic Card Editing & Freeform Layout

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
npm run build      # -> dist/hass-dashboard-pro.js (both strategies)
npm run build:v6   # -> dist/hass-dashboard-pro-v6.js (native only)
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
