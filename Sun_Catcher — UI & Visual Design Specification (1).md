# Sun_Catcher — UI & Visual Design Specification

> **Purpose:** Authoritative frontend design system, color palette, typography, synchronized split-screen architecture, and interactive UX specification for `Sun_Catcher` (GIW 2026 Geospatial Innovation Hackathon).

---

## 1. Visual Direction & Design Principles

- **Aesthetic Direction:** **Mature Daylight Clean-Tech** — bright, airy, editorial, and architectural. Built on warm earth neutrals (stone, oatmeal, travertine) rather than heavy dark-slate HUDs.
- **Color Discipline:**
  - **Zero Dark Mode HUDs:** All panels, toolbars, and cards use light, warm daylight surfaces with high-contrast deep espresso ink.
  - **Zero Coral / Harsh Reds:** Lower-viability or heavily shaded roofs recede into muted warm taupe/sand-brown rather than aggressive red.
  - **Desaturated & Mature Accents:** Secondary accents use dusty slate-mauve and muted warm blush-clay—never candy-pink or bright neon lilac.
- **Clarity at a Glance (Video & Live Demo Ready):** Every state shift (**After vs. Before**, **Tariff Cliff Avoided**, **ROI Tiers**, **Sun Exposure**) is designed to read immediately both in interactive use and in a 1080p screen recording.

---

## 2. Color System & Design Tokens

### Surface & Border Tokens
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#F6F3EE` | Primary warm stone/cream background, base card fill, and vector map background |
| `--bg-surface` | `#ECE6DC` | Soft oatmeal/travertine surface for docked panels, comparison cards, and secondary containers |
| `--bg-elevated` | `#FAF8F5` | Crisp warm ivory for floating toolbars, active tabs, and carousel bar (`backdrop-blur-md` at 92% opacity) |
| `--border-hairline` | `#DDD4C7` | Subtle 1px structural dividers, card borders, and input outlines |
| `--border-strong` | `#C7BBAE` | Hover states, active input borders, and draggable split handle border |

### Typography & Ink Tokens
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--ink-primary` | `#1F1B18` | Deep espresso/charcoal for headings, primary KPIs, and active labels (AAA contrast on `#F6F3EE`) |
| `--ink-secondary` | `#5C5248` | Warm umber for field labels, subtitles, and metadata |
| `--ink-muted` | `#8A7F73` | Warm stone-gray for placeholders, disabled states, and axis ticks |

### Primary Brand & Solar Accents
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--accent-emerald` | `#1F6E52` | Deep botanical emerald — primary CTA buttons, active solar generation metrics, `AFTER` badge |
| `--accent-emerald-soft` | `#DFECE6` | Soft sage-emerald fill for positive savings callouts and active status pills |
| `--accent-gold` | `#C58B2A` | Brushed solar ochre/gold — solar irradiance highlights, active sun slider thumb, secondary CTAs |
| `--accent-gold-soft` | `#F3E8D2` | Warm sunlit cream fill for solar capacity highlights and hover states |

### Secondary Mature Accents (Tariff Cliff & Metadata)
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--accent-mauve` | `#675B6E` | Dusty slate-mauve / heather-taupe — Tariff Cliff highlight text/iconography and secondary tags |
| `--accent-mauve-soft` | `#E4DFE7` | Muted lavender-gray fill for the **"Tariff Cliff Avoided"** badge and baseline cliff warnings |
| `--accent-clay-soft` | `#EAE0DC` | Muted warm blush-clay tint for subtle secondary chips and roof-slope badges |

### District ROI / Payback Color Ramp (Warm-to-Green)
| Viability Tier | Payback Range | Map / 3D Fill Hex | Badge Fill Hex | Description |
| :--- | :--- | :--- | :--- | :--- |
| **High ROI** | `< 4.5 yrs` | `#267A5B` (Botanical Emerald) | `#DFECE6` | Fast payback, optimal unshaded roof geometry |
| **Moderate ROI** | `4.5 – 7.0 yrs` | `#C99232` (Warm Solar Gold) | `#F3E8D2` | Solid economic return, moderate area or partial shading |
| **Lower ROI / Shaded** | `> 7.0 yrs` | `#9C8B7A` (Muted Warm Taupe) | `#EAE4DC` | Slower payback or heavy neighbor shading (recedes calmly without red) |

---

## 3. Typography & Numeric Formatting

- **Primary Font Stack:** `'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif`
- **Numeric Discipline (`tabular-nums`):**
  - Apply `font-variant-numeric: tabular-nums;` globally to all KPI cards, EGP currency amounts, kW capacities, kWh yields, payback years, CO₂ figures, carousel counters (`Building X of N`), and the `08:00–17:00` sun slider readout.
  - Prevents horizontal layout jitter when scrubbing the time-of-day slider or stepping rapidly through buildings.
- **Type Scale:**
  - **App Title / Brand:** `16px` (`1rem`), SemiBold (`600`), tight tracking (`-0.01em`)
  - **Panel Section Headings:** `14px` (`0.875rem`), SemiBold (`600`), `--ink-primary`
  - **Hero KPI Numbers:** `22px–26px` (`1.375rem–1.625rem`), Bold (`700`), `tabular-nums`
  - **Comparison Card Numbers:** `16px–18px` (`1rem–1.125rem`), SemiBold (`600`), `tabular-nums`
  - **Body / AI Briefs:** `13px–14px` (`0.8125rem–0.875rem`), Regular (`400`), relaxed line-height (`1.55`)
  - **Micro Labels & Pill Badges:** `11px` (`0.6875rem`), Medium/SemiBold (`500–600`), uppercase tracking (`+0.04em`)

---

## 4. Spatial Layout & Viewport Architecture

```text
┌─────────────────────────────────────────────────────────────┬──────────────────────────┐
│ [Selection & View Toolbar (Floating Top-Left)]              │                          │
│  (Circle) (Lasso) (Clear) | (Satellite / Street) | (Split)  │   DOCKED RIGHT PANEL     │
│                                                             │   (380px – 420px)        │
│                    TOP PANE (Default: 50%)                  │                          │
│                  [AFTER · Solar Active]                     │  ┌────────────────────┐  │
│         MapLibre 2D/3D + Tilted 3D Solar Panels             │  │ BEFORE  vs  AFTER  │  │
│                                                             │  │ Comparison Card    │  │
├═══════════════[ ⠿ Drag Divider | Swap ⇅ | Expand ]══════════┤  └────────────────────┘  │
│                                                             │  [Tariff Cliff Badge]    │
│                  BOTTOM PANE (Default: 50%)                 │                          │
│                 [BEFORE · Baseline Grid]                    │  • District KPIs & Ranked  │
│         MapLibre 2D/3D + Bare Roofs & Baseline Load         │    Buildings List        │
│                                                             │         — OR —           │
│              ┌───────────────────────────────┐              │  • 3D Sun Slider (8–17h) │
│              │  ◀  Building 3 of 18 (3D)  ▶  │              │  • Roof Type & Bill Edit │
│              └───────────────────────────────┘              │  • AI Advisor / Brief    │
└─────────────────────────────────────────────────────────────┴──────────────────────────┘
```

### 4.1 Synchronized Top / Bottom Split Viewport (`SplitViewport.tsx`)
- **Simultaneous Before & After:** Both states appear on the same screen by default so the user and judges can compare transformed vs. baseline states without toggling back and forth.
- **Default Orientation:**
  - **Top Pane (Hero):** **`AFTER · Solar Active`** — positioned at eye level as the primary focal point.
  - **Bottom Pane (Baseline):** **`BEFORE · Baseline Grid`** — anchored directly beneath for immediate comparison.
- **Full Camera & State Synchronization:**
  - Panning, zooming, pitching (`0°` 2D → `60°` 3D), rotating, drawing selections, scrubbing the sun slider, or stepping through the building carousel in either pane updates **both** panes in lockstep (`60fps` synchronized MapLibre instances).
- **Interactive Divider Bar:**
  - `4px` warm stone/travertine divider with a centered tactile drag grip (`#C7BBAE` / `#1F6E52` on hover/drag) allowing smooth vertical resizing (`15%` to `85%`).
  - **Pane Identification Pills:** Floating corner badges anchored cleanly near the divider:
    - `AFTER · Solar Active` — `#DFECE6` background, `#1F6E52` text & dot indicator.
    - `BEFORE · Baseline Grid` — `#EAE4DC` background, `#5C5248` text & dot indicator.
  - **Quick Layout Controls (on Divider & Top Toolbar):**
    - **Swap Top ↔ Bottom (`⇅`):** Instantly flips `After` and `Before` positions.
    - **Expand Single View:** One-click collapse to `After Only (100%)`, `Before Only (100%)`, or restore `Split View (50/50)`.

---

## 5. Map, Basemap & 3D Scene Styling

### 5.1 Basemap Switcher
1. **Warm Architectural Street Map (Default Vector):**
   - Custom MapLibre style harmonizing with the daylight UI:
     - Land / background: `#F4F0E8` (warm cream)
     - Roads & highways: `#FFFFFF` and `#E6DEC8` (warm sand) with `#7A7065` labels
     - Parks & green spaces: `#DCE6DC` (muted sage)
     - Non-selected context buildings: `#E5DED3` subtle low-contrast footprints
2. **Esri World Imagery (Satellite):**
   - Crisp aerial photography for inspecting actual rooftop clutter, AC units, and neighborhood context.

### 5.2 Visual Differentiation: `AFTER` vs. `BEFORE`
- **In `AFTER · Solar Active` Pane:**
  - **2D Map Mode:** Selected buildings are color-coded by the **Emerald → Solar Gold → Warm Taupe** payback ramp with crisp `#1F6E52` / `#C58B2A` borders and subtle panel-array hatching on high-ROI roofs.
  - **3D Inspector Mode:** Extruded buildings render in warm limestone/travertine (`#EFECE6`) topped with **tilted 3D photovoltaic panel meshes** (deep photovoltaic slate-blue `#243447` with brushed silver-aluminum frames `#D8DDE3` and subtle specular reflection).
- **In `BEFORE · Baseline Grid` Pane:**
  - **2D Map Mode:** Buildings render in muted warm sand/taupe (`#DFD6C9`), while buildings currently suffering from the **`> 1,000 kWh/month` Egypt Tariff Cliff** receive a subtle dusty slate-mauve outline/tint (`#675B6E` / `#E4DFE7`) to visualize baseline tariff burden.
  - **3D Inspector Mode:** Extruded buildings render with **bare roofs** (zero solar panels) and warm shadow casting so the physical and economic before-and-after difference is unmistakable.

### 5.3 Three.js 3D Lighting & Shadows (`ThreeSolarLayer.ts`)
- **Directional Sun Light:** Warm golden-white (`#FFF4DC`) whose azimuth and altitude update smoothly as the user scrubs the **Time-of-Day Sun Slider (`08:00` – `17:00`)**.
- **Ambient / Hemisphere Sky Fill:** Soft warm sky (`#FAF6EE`) + warm earth bounce (`#D8CFC2`) so shaded building facades remain readable rather than pitch black.
- **Cast Shadows:** Soft warm-brown shadows (`#4A3F35` opacity) cast across roofs from taller neighboring buildings, matching the deterministic hourly shadow engine.

---

## 6. Component-by-Component UI Specification

### 6.1 Floating Selection & View Toolbar (`SelectionToolbar.tsx`)
- **Position:** Floating top-left inside the map viewport (`top: 16px`, `left: 16px`), styled in `--bg-elevated` with `--border-hairline` and subtle shadow (`0 4px 16px rgba(31, 27, 24, 0.08)`).
- **Controls:**
  1. **Circle Select:** Click-and-drag radius with live radius readout (`m` / `km`, `tabular-nums`) and dashed emerald perimeter (`#1F6E52`).
  2. **Lasso Select:** Freehand polygon draw with live vertex smoothing for tracing single streets or irregular compounds.
  3. **Clear Selection:** Resets selection and returns to initial New Cairo overview.
  4. **Basemap Toggle:** Segmented pill (`Street` | `Satellite`).
  5. **Viewport Mode Segmented Pill:** `Split` | `After` | `Before` + `Swap ⇅` icon button.

### 6.2 Docked Right-Hand Inspector (`DistrictPanel.tsx` & `BuildingInspector.tsx`)
- **Position & Dimensions:** Docked right (`width: 400px`, full height `100vh`), `--bg-canvas` background with `--border-hairline` left border and scrollable body.
- **Pinned Top Header & Before/After Comparison Card (Shared in Both Modes):**
  - Displays context header (e.g., *"New Cairo Selection · 24 Buildings"* or *"Building #NC-1042 · 4 Floors"* + `"← Back to District"` link when in 3D mode).
  - **Side-by-Side Before vs. After Card (`--bg-surface`):**
    - **Left Column (`BEFORE`):** Baseline Monthly Bill (`EGP`), Annual Bill (`EGP`), Annual Emissions (`tons CO₂`).
    - **Right Column (`AFTER`):** Post-Solar Monthly Bill (`EGP` in `--accent-emerald`), Annual Savings (`EGP/yr`), Payback Period (`yrs` in `--accent-gold` / `--accent-emerald`).
  - **Tariff Cliff Callout Pill:** Appears whenever solar drops net monthly consumption from `> 1,000 kWh` down below `1,000 kWh`. Styled in `--accent-mauve-soft` (`#E4DFE7`) with `--accent-mauve` (`#675B6E`) text and a brushed gold icon: *"Tariff Cliff Avoided — Dropped below 1,000 kWh/mo flat-rate tier"*.

#### Mode A: District Dashboard (`DistrictPanel.tsx`)
1. **Aggregated KPI Grid (2×2 Cards):**
   - Total Solar Capacity (`kW`)
   - Total Installation CAPEX (`EGP`)
   - Average Payback Period (`Years`)
   - Annual CO₂ Offset (`Tons/yr` + Equivalent Trees)
2. **Primary CTA Button:** Full-width botanical emerald button (`#1F6E52`, white text): **"Inspect Buildings in 3D →"**.
3. **AI District Brief Card:**
   - Trigger button: **"Generate AI District Brief"** (outlined `--accent-gold` / `--ink-primary`).
   - Renders 3–4 crisp executive bullet points inside a warm travertine card (`--bg-surface`).
4. **Ranked Top Buildings List:**
   - Sorted by shortest payback / highest ROI.
   - Each row displays Building ID, Roof Area (`m²`), Panel Count, Annual Savings (`EGP`), and a color-coded Payback Pill (Emerald / Gold / Warm Taupe). Clicking any row flies both split panes into 3D Inspector mode on that building.

#### Mode B: 3D Building Inspector (`BuildingInspector.tsx`)
1. **Sun & Shading Controls Card:**
   - **Time-of-Day Sun Slider (`08:00` – `17:00`):** Custom brushed-gold slider track with live `tabular-nums` timestamp (`e.g., 13:00`) and **Hourly Sun Exposure %** badge.
   - **Cairo Dust / Soiling Toggle:** Switch between *Cleaned Schedule (12% loss)* and *Uncleaned / Dusty (20% loss)*.
2. **Roof & Bill Overrides Card:**
   - **Roof Type Segmented Toggle:** `Flat Roof (Default)` vs. `Sloped / Pitched`. When `Sloped` is active, reveals smooth sliders for **Roof Tilt (`10°–45°`)** and **Azimuth (`0°–360°`)**.
   - **Manual Monthly Bill Override:** Numeric EGP input (`tabular-nums`) with `"Recalculate"` / `"Reset"` action to override the floor-area estimate with a real household bill.
3. **AI Insights Section:**
   - **"Ask AI Advisor"** button → streams/displays a plain-language suitability & payback explanation for the active building.
   - **"AI Vision Roof Check"** button → triggers optional satellite roof crop verification to refine usable roof ratio and obstacle detection.

### 6.3 Floating Bottom-Center Building Carousel Bar (`BuildingCarouselBar.tsx`)
- **Visibility:** Appears smoothly at the bottom-center of the map/3D viewport (`bottom: 20px`) whenever 3D Building Inspector mode is active.
- **Styling:** Floating pill container (`--bg-elevated`, `--border-strong`, `backdrop-blur-md`, subtle elevation shadow).
- **Controls:**
  - **`← Prev`** button (also bound to keyboard `ArrowLeft`).
  - **Center Readout:** `Building 3 of 18` (`tabular-nums`) + active building ROI pill & quick payback readout.
  - **`Next →`** button (also bound to keyboard `ArrowRight`).
  - Synchronized bidirectionally with the right-hand Ranked Buildings List.

---

## 7. Interaction States & Motion Guidelines

- **Camera Transitions:** Smooth `1.1s` ease-in-out `flyTo` transitions when entering 3D mode (`pitch: 60°`, `zoom: 19`) or stepping between buildings in the carousel.
- **Loading States:** Warm oatmeal/stone shimmer skeletons (`#ECE6DC` → `#F6F3EE`) during area analysis and AI calls—never stark white or dark spinners.
- **Graceful AI Fallback:** If `OPENROUTER_API_KEY` is unconfigured or times out, AI cards display a calm, muted umber status note while keeping all deterministic map, 3D, and financial controls 100% responsive.