# Sun_Catcher — Project Manifest (Single Source of Truth)

> **Purpose:** This document is the authoritative specification for `Sun_Catcher`, built for the **GIW 2026 Geospatial Innovation Hackathon** (GUC / GIU). It is written so both the primary developer and AI coding agents can execute tasks autonomously without ambiguity.

---

## 1. Competition Context & Reference Docs

- **Event:** GIW 2026 Geospatial Innovation Hackathon (Finals: **Wednesday, December 16, 2026**).
- **Selected Track:** **Track 2 — Making Greater Cairo Greener Through Smart Energy**, focusing on **Area A: Rooftop Solar Energy**.
- **Final Submission:** A **max 6-minute** creative video (no static slideshows—must feature live app demos, 2D/3D visualizations, simulations, and team members explaining the problem, geospatial methodology, and feasibility).
- **Judging Rubric:**
  - **Technical & Spatial Precision — 30%:** Quality of geospatial data, 3D shading/solar analysis, AI integration, and simulation accuracy.
  - **Design & Experience — 25%:** Creativity, UI/UX polish, 2D→3D transitions, visualizations, and interactive user experience.
  - **Business & Operational Feasibility — 25%:** Realistic Egyptian cost estimates, tariff modeling, sustainability metrics, and business model *(note: business/monetization pitch is deferred to Milestone 5 after the working demo is complete)*.
  - **Interdisciplinary Integration — 20%:** Effective synthesis of geospatial engineering, software/3D design, financial modeling, and storytelling.
- **Reference Documents in Repo (`docs/`):**
  - `docs/FINAL_GIW26_Geospatial_Innovation_Hackathon_Guidelines.pdf` — Official challenge guidelines, tracks, and rubric.
  - `docs/Use_Ready_Made_3D_Shapefiles__GREAT_CAIRO__in_QGIS.pdf` — Guide for the prepared ~3.1 GB Greater Cairo 3D GlobalBuildingAtlas shapefiles (`1.shp`, `2.shp`, `Borders.shp`).
  - `docs/Steps_to_Download_Files_on_your_own__For_Any_Other_Country_.pdf` — Workflow for clipping and joining raw GlobalBuildingAtlas LoD1 building heights.

---

## 2. Product Vision & Scope

### What `Sun_Catcher` Does
`Sun_Catcher` is an interactive 2D/3D geospatial web platform for rooftop solar assessment in Greater Cairo. A user selects any area on the map—from a single villa, to a street via freehand lasso, up to a whole neighborhood via circle—and the platform:
1. Extracts every building inside the selected area.
2. Computes optimal rooftop solar panel placement per building (accounting for roof geometry, setbacks, row spacing, obstacles, and neighbor-building shading across the day).
3. Estimates pre-solar vs. post-solar electricity bills using Egypt's tiered tariff structure, installation cost (EGP), annual savings, payback period ("time till turnover"), and environmental impact (CO₂ offset, peak grid relief).
4. Lets the user seamlessly transition into an interactive **3D Building Inspector & Carousel** to fly from building to building, inspect 3D extruded buildings with 3D solar panels rendered directly on their roofs, scrub through sunlight/shadows across the day, and toggle **Before / After** globally.

### Scope Boundaries
- **Pilot Geography:** Anchored on **New Cairo (5th Settlement)**—centered around GUC and surrounding New Cairo residential/commercial districts—for high accuracy and instant performance. Architecture remains modular so any Greater Cairo district can be preprocessed and dropped in.
- **Demo Fidelity:** Real, working interactive web application backed by pre-processed real geospatial data (`GlobalBuildingAtlas` LoD1 + optional supplementary datasets). No faked numbers.
- **Target Demographics:** Designed to serve homeowners (single building), solar installers/real estate developers (compounds/high-ROI clusters), and government/urban planners (district audits).
- **Business Model / Monetization:** Explicitly **deferred** until Milestone 5 so engineering focus stays 100% on shipping a rock-solid working demo first.

---

## 3. Architecture & Tech Stack

### High-Level Architecture
```
┌─────────────────────────────────────────────────────────────────────────┐
│  ONE-TIME OFFLINE PREPROCESSING (scripts/preprocess_new_cairo.py)       │
│  Raw GlobalBuildingAtlas 1.shp / 2.shp (EPSG:3857, ~3.1 GB)             │
│   → Clip to New Cairo bbox → Reproject (EPSG:32636 for meter math,      │
│     EPSG:4326 for web) → Precompute area, height, neighbor-shading      │
│   → Output: data/processed/new_cairo_buildings.geojson (+ spatial idx)  │
└────────────────────────────────────┬────────────────────────────────────┘
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  BACKEND: Python 3.12 + FastAPI (backend/)                              │
│  • Loads preprocessed New Cairo GeoJSON + STRtree spatial index at boot │
│  • Deterministic Solar, Shadow & Packing Engine (Shapely / NumPy)       │
│  • Egypt 2026 Tariff & Financial Calculator (configurable constants)    │
│  • OpenRouter AI Client (OpenAI-compatible SDK, key in .env)            │
│    - District Executive Brief                                           │
│    - Building Viability Advisor                                         │
│    - Optional Vision-Check Escalation (satellite roof crop → VLM)       │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ REST / JSON
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  FRONTEND: React + Vite + TypeScript + Tailwind CSS (frontend/)         │
│  • MapLibre GL JS (2D/3D map, Esri World Imagery + OSM basemaps)        │
│  • Three.js Custom WebGL Layer (3D building extrusions + tilted 3D      │
│    solar panel meshes on roofs + dynamic sun lighting/shadows)          │
│  • Area Selection: Circle Draw + Freehand Lasso Draw                    │
│  • District Dashboard + 3D Building Inspector + Carousel + Before/After │
└─────────────────────────────────────────────────────────────────────────┘
```

### Tech Stack
- **Frontend (`frontend/`):** React 18+, Vite, TypeScript, Tailwind CSS, MapLibre GL JS, Three.js, Lucide React (icons).
- **Backend (`backend/`):** Python 3.11/3.12 (`venv` + `pip`), FastAPI, Uvicorn, Pydantic v2, GeoPandas, Shapely 2.x, PyProj, NumPy, OpenAI Python SDK (configured for **OpenRouter**).
- **Data Processing (`scripts/`):** Python (`GeoPandas`, `Shapely`, `PyProj`).
- **Environment & Secrets:** `.env` in `backend/` (gitignored) holding `OPENROUTER_API_KEY` and model slugs. Never expose API keys to the frontend.

---

## 4. Planned Repository Layout

```text
Sun_Catcher/
├── README.md                          # Keep as-is unless explicitly updated
├── MANIFEST.md                        # This file (single source of truth)
├── .gitignore                         # Ignores .env, data/raw/, node_modules/, .venv/
├── docs/                              # Official GIW26 PDFs (hackathon guidelines & GIS guides)
├── data/
│   ├── raw/                           # (gitignored) Raw 3.1 GB GlobalBuildingAtlas shapefiles
│   └── processed/                     # Lightweight clipped New Cairo GeoJSON + metadata
├── scripts/
│   └── preprocess_new_cairo.py        # One-time clip, reproject, and neighbor-shading precompute
├── backend/
│   ├── .env.example                   # Template for OPENROUTER_API_KEY & model config
│   ├── requirements.txt
│   └── app/
│       ├── main.py                    # FastAPI app, CORS, startup data loader
│       ├── config.py                  # All tunable Cairo solar, tariff, CAPEX & AI constants
│       ├── models.py                  # Pydantic request/response schemas
│       ├── spatial.py                 # Spatial index, circle/lasso polygon queries
│       ├── solar_engine.py            # Setback, panel packing, hourly shadow math, roof slope
│       ├── financial_engine.py        # Baseline kWh estimation, Egypt 7-tier tariff, payback, CO₂
│       └── ai_service.py              # OpenRouter client: District Brief, Building Advisor, Vision Check
└── frontend/
    ├── package.json
    └── src/
        ├── App.tsx
        ├── api/client.ts              # Typed backend API calls
        ├── types/solar.ts             # Shared TypeScript interfaces matching backend schemas
        ├── components/
        │   ├── MapCanvas.tsx          # MapLibre GL JS + Circle/Lasso draw + Three.js 3D layer
        │   ├── ThreeSolarLayer.ts     # Custom Three.js layer for 3D buildings & tilted solar panels
        │   ├── SelectionToolbar.tsx   # Circle, Lasso, Clear, Basemap toggle, Global Before/After toggle
        │   ├── DistrictPanel.tsx      # Aggregated stats, ranked Top Buildings list, AI District Brief
        │   ├── BuildingInspector.tsx  # 3D Building stats, Sun Slider, Flat/Sloped toggle, Bill Override, AI Advisor
        │   └── BuildingCarouselBar.tsx# Floating Prev/Next arrows, keyboard ←/→ handler, index counter
        └── utils/format.ts            # EGP, kWh, kW, CO₂, payback formatting helpers
```

---

## 5. Geospatial Data Pipeline

### Primary & Extensible Data Sources
1. **Primary (Provided):** Greater Cairo 3D `GlobalBuildingAtlas` shapefiles (`1.shp`, `2.shp` + sidecars `.shx`, `.dbf`, `.prj`, `.cpg`).
   - Source CRS: `EPSG:3857` (Web Mercator).
   - Attributes: Building footprint polygon + numeric LoD1 `height` field (meters).
2. **Solar Irradiance:** PVGIS / NASA POWER baseline for New Cairo (`30.0074°N, 31.4913°E`), ~**5.7 kWh/m²/day** GHI average (configurable monthly/annual profile in `backend/app/config.py`).
3. **Dataset Extensibility:** We are **not constrained** to the provided shapefiles. The preprocessing pipeline must output a clean, standardized GeoJSON schema (`id`, `geometry`, `height_m`, `roof_area_m2`, `centroid`, `base_shading_factor`, `source`) so OSM buildings, Microsoft Building Footprints, or custom datasets can be swapped in or merged seamlessly.

### Coordinate Reference System (CRS) Rules
- **Metric Geometry Math:** Always project to **`EPSG:32636` (WGS 84 / UTM zone 36N)** when computing areas (m²), setbacks (m), panel dimensions (m), and shadow lengths (m). Never compute areas or distances in `EPSG:4326` or `EPSG:3857`.
- **Web Storage & Rendering:** Reproject final footprints and panel polygons to **`EPSG:4326` (WGS 84 lon/lat)** for GeoJSON output and MapLibre GL JS rendering.

### Pilot Bounding Box (New Cairo / 5th Settlement)
- Default pilot clip: **5th Settlement / GUC & surrounding New Cairo neighborhoods** (approx. `lon: 31.415 to 31.495`, `lat: 29.980 to 30.045` — adjustable via CLI flags in `preprocess_new_cairo.py`).
- Filter out degenerate geometries (invalid polygons, area `< 25 m²`, or null/zero heights—default missing height to `9.0 m` / 3 floors and flag `height_estimated: true`).

---

## 6. Deterministic Solar, Shading & Placement Engine

All constants live in `backend/app/config.py` so they can be verified and tuned in one place.

### Step 1: Hourly Neighbor-Shading Model (Cairo ~30.0°N)
- Using Cairo latitude (`φ = 30.01°N`), compute solar altitude (`α`) and solar azimuth (`γ`) for representative hours (**08:00 to 17:00**, hourly) across seasonal reference days (Equinox / Summer / Winter average).
- For a target building of height `H_target` and each nearby neighbor within search radius (e.g., `60 m`) with `H_neighbor > H_target`:
  - Effective height difference `ΔH = H_neighbor - H_target`.
  - Shadow length `L = ΔH / tan(α)` projected along opposite solar azimuth `(γ + 180°)`.
  - Construct the neighbor's projected shadow polygon and intersect it with the target roof polygon to determine shaded roof fraction per hour.
- Precompute an annual average `shading_loss_factor` (0.0–1.0) and hourly shadow polygons/fractions so:
  - District queries run in milliseconds.
  - Heavily shaded roof zones are excluded from panel placement.
  - The 3D **Time-of-Day Sun Slider (08:00–17:00)** updates sun position and shading feedback live.

### Step 2: 4-Step Geometric Panel Packing
For each building (in `EPSG:32636` meters):
1. **Roof Setback:** Inset roof polygon by `1.0 m` (parapet walls & maintenance clearance). If inset collapses on small roofs, fall back to `0.5 m`.
2. **Oriented Panel Grid:** Generate a south-facing grid (`azimuth = 180°` by default) of standard commercial panels:
   - Default panel: **550 W**, dimensions **`2.28 m × 1.13 m`**, tilt **`28°`** (optimal for Cairo).
   - Inter-row spacing calculated to prevent self-shading at winter solstice solar noon (`~1.5 m–1.8 m` pitch gap).
3. **Clip & Cairo Usable-Area Factor:**
   - Clip grid rectangles strictly inside the inset roof polygon (and outside heavily shaded zones).
   - Apply a configurable **Cairo obstacle factor** (default `0.70` usable ratio, accounting for rooftop AC units, water tanks, and elevator shafts) by ranking/selecting the least-shaded panels up to the usable cap.
4. **Output Actual Panel Polygons:** Reproject each placed panel's 4 corners back to `EPSG:4326` so Three.js renders actual tilted 3D panels directly on the building's roof at `z = height_m`.

### Step 3: Roof Slope Override (3D Inspector)
- Default assumption: **Flat roof** (accurate for ~95% of New Cairo and matching LoD1 data).
- Interactive override in 3D Inspector: user can switch a building to **Sloped / Pitched** and adjust `roof_tilt_deg` (e.g., `10°–45°`) and `roof_azimuth_deg` (`0°–360°`).
- Backend dynamically recalculates irradiance incidence factor, panel tilt/orientation, annual kWh yield, and payback.

### Step 4: Cairo Climate Derating & Yield Formula
- `System Capacity (kW) = panel_count × 0.55`
- `Effective Performance Ratio (PR)` incorporates:
  - Inverter & wiring losses (~`0.86`)
  - **Cairo Dust / Soiling Factor** (default `12%` loss with periodic cleaning; configurable/toggleable up to `20%` uncleaned)
  - **Cairo High-Temperature Derating** (~`6%` thermal loss)
  - Combined default `PR ≈ 0.72` (minus building-specific `shading_loss_factor`).
- `Annual Generation (kWh/yr) = Capacity (kW) × Peak Sun Hours/day (5.7) × 365 × PR × (1 - shading_loss_factor)`

---

## 7. Financial & Environmental Model (Egypt-Localized)

> **Important:** All tariff brackets, CAPEX per kW, and CO₂ factors MUST live in `backend/app/config.py` so they can be easily verified against latest EgyptERA rates and local Cairo solar installer quotes.

### Baseline ("Before") Electricity Consumption
- **Automatic District Estimate:**
  - `Estimated Floors = max(1, round(height_m / 3.2))`
  - `Estimated Monthly kWh = roof_area_m2 × estimated_floors × kwh_per_m2_month` (default calibrated for New Cairo residential usage, e.g., `1.8–2.5 kWh/m²/month`, capped/tuned per building size).
- **Single-Building Manual Override:** In 3D Inspector, the user can enter their actual **Monthly Electricity Bill (EGP)** or **Monthly kWh**, immediately recalculating post-solar savings and payback.

### Egypt 2026 7-Tier Residential Tariff & "Tariff Cliff"
- Model Egypt's tiered residential billing structure (Tiers 1–7, ranging from `0.68 EGP/kWh` up to `2.74 EGP/kWh`):
  - **Key Cairo Insight (Tariff Cliff):** Crossing **1,000 kWh/month** triggers the top flat rate (`2.74 EGP/kWh`) across the **entire** bill (zero subsidy).
  - When solar generation drops net monthly grid consumption from `> 1,000 kWh` down below `1,000 kWh`, savings jump dramatically and payback drops sharply.
  - Explicitly flag `tariff_cliff_avoided: bool` in the API response so the UI can highlight this badge to judges.

### Financial & Environmental Outputs
- **Installation Cost (CAPEX, EGP):** `Capacity (kW) × CAPEX_PER_KW_EGP` (configurable in `config.py`, e.g., ~`35,000–45,000 EGP/kW` turnkey in Egypt).
- **Pre-Solar Monthly / Annual Bill (EGP)** vs. **Post-Solar Monthly / Annual Bill (EGP)** (accounting for net metering / self-consumption).
- **Annual Savings (EGP/yr)** = `Pre-Solar Annual Bill - Post-Solar Annual Bill`.
- **Payback Period ("Time Till Turnover", years)** = `CAPEX / Annual Savings` (handle zero savings safely).
- **25-Year Net Savings (EGP)** & **ROI (%)**.
- **Environmental Stats:**
  - `Annual CO₂ Offset (tons/yr)` = `Annual kWh × 0.00045` (Egypt grid emission factor, configurable).
  - `Equivalent Trees Planted` = `CO₂ tons × 45`.
  - `Peak Grid Relief (kW)` = `Capacity (kW) × 0.75`.

---

## 8. Hybrid AI Layer (OpenRouter)

- **Client Setup:** Standard OpenAI Python SDK configured with `base_url="https://openrouter.ai/api/v1"` and `api_key=os.environ["OPENROUTER_API_KEY"]`.
- **Model Config (`.env`):**
  - `OPENROUTER_TEXT_MODEL` — fast, cheap reasoning/chat model (e.g., DeepSeek).
  - `OPENROUTER_VISION_MODEL` — vision-capable model for optional roof verification.
- **Default AI Hooks (On-Demand, Non-Blocking):**
  1. **District Executive Brief (`POST /api/ai/district-brief`):** Receives aggregated district metrics + Top 5 buildings and returns a concise 3–4 bullet executive recommendation ("Best ROI clusters, total grid relief, tariff-cliff opportunities").
  2. **Building Viability Advisor (`POST /api/ai/building-advisor`):** Receives a single building's geometry, shading score, panel count, and before/after financials, and returns a plain-language suitability & payback explanation inside the 3D Inspector.
- **Optional Visual-Check Escalation Hook (`POST /api/ai/verify-roof`):**
  - If deterministic placement looks visually unrealistic on a roof (e.g., dense rooftop clutter, courtyard hole, or sloped tile roof not captured in LoD1), the backend can fetch/accept a satellite image crop of the building's bounding box and ask `OPENROUTER_VISION_MODEL` to estimate `usable_roof_ratio`, `detected_obstacles`, and `roof_type` (`flat` | `sloped`), then re-run the deterministic packing with the AI-adjusted ratio.
- **Graceful Degradation:** If `OPENROUTER_API_KEY` is missing or the API times out, all deterministic map, 3D, and financial features continue working with zero errors.

---

## 9. Core UI & Interactive UX Specification

### Global Controls (Always Accessible)
- **Area Selection Toolbar:**
  - **Circle Select** (click-and-drag radius on map).
  - **Lasso / Freehand Select** (click-and-drag arbitrary polygon—ideal for tracing a single street or irregular compound).
  - **Clear Selection**.
- **Global `Before / After` Toggle:** Works seamlessly in **both 2D Map Mode and 3D Building Mode**:
  - **Before:** Hides solar panels on the map/3D roof; displays current baseline monthly/annual electricity costs & emissions.
  - **After:** Shows solar panels on the map/3D roof; displays post-solar costs, savings, payback period, and CO₂ offset.
- **Basemap Switcher:** Satellite (`Esri World Imagery`) vs. Clean Vector/Streets (`OSM`).

### Mode 1: District Mode (2D / Tilted Map)
- Buildings inside the drawn circle or lasso are **color-coded by ROI / Payback Period** (e.g., Emerald Green = `< 4.5 yrs`, Amber = `4.5–7 yrs`, Coral Red = `> 7 yrs` or heavily shaded).
- **Side Panel (`DistrictPanel`):**
  - Aggregated KPIs: Buildings Analyzed, Total Capacity (kW), Total Install Cost (EGP), Annual Savings (EGP), Avg Payback (yrs), Annual CO₂ Offset (tons) & Equivalent Trees.
  - **Clickable Ranked List** of buildings (sorted by shortest payback / highest ROI).
  - **"Generate AI District Brief"** button.
  - Prominent **"Inspect Buildings in 3D"** CTA button.

### Mode 2: 3D Building Inspector & Carousel
- Clicking any building (on the map or in the ranked list) or clicking **"Inspect Buildings in 3D"** smoothly animates (`flyTo` with pitch `~60°`, zoom `~19`) to a close-up 3D view of that building.
- **Three.js 3D Rendering:**
  - Extrudes the building (and surrounding neighbors for visual shading context) to real `height_m`.
  - Renders actual **tilted 3D solar panel meshes** on the roof (toggled by the global Before/After switch).
- **Floating Building Carousel Bar (`BuildingCarouselBar`):**
  - **On-screen `Prev` / `Next` arrow buttons** + **Keyboard `←` / `→` shortcuts**.
  - Shows `Building X of N` + syncs with the **clickable ranked list** so users can either step sequentially or jump directly to any building.
- **Inspector Panel (`BuildingInspector`):**
  - Before/After financial breakdown (highlighting the **Tariff Cliff Avoided** badge when triggered).
  - **Interactive Time-of-Day Sun Slider (`08:00` – `17:00`)** updating 3D directional lighting/shadows and displaying live hourly sun exposure %.
  - **Roof Type Toggle:** `Flat` (default) vs. `Sloped` (with tilt & azimuth sliders).
  - **Manual Monthly Bill Override** input (EGP/month) that dynamically recalculates via the backend.
  - **"Ask AI Advisor"** button + optional **"AI Vision Roof Check"** button.

---

## 10. Backend API Contracts

| Endpoint | Method | Purpose |
| :--- | :--- | :--- |
| `/api/health` | `GET` | Health check + loaded building count + New Cairo bounds. |
| `/api/buildings/bounds` | `GET` | Returns pilot area bounding box & summary metadata for initial map centering. |
| `/api/analyze/area` | `POST` | Accepts GeoJSON Polygon (from Circle or Lasso) + optional config (`dust_factor`). Returns aggregated district stats + ranked array of analyzed buildings (including lightweight panel summaries). |
| `/api/analyze/building/{id}` | `POST` | Accepts optional overrides (`monthly_bill_egp`, `roof_type`, `roof_tilt_deg`, `roof_azimuth_deg`, `usable_ratio_override`, `dust_factor`). Returns full building analysis + exact 3D panel polygons (`EPSG:4326`) + hourly sun exposure (`08:00–17:00`). |
| `/api/ai/district-brief` | `POST` | Calls OpenRouter to generate an executive summary for a district analysis payload. |
| `/api/ai/building-advisor` | `POST` | Calls OpenRouter to explain a single building's suitability, shading, and payback. |
| `/api/ai/verify-roof` | `POST` | Optional vision-model escalation: accepts building ID + satellite crop (or URL), returns adjusted `usable_roof_ratio`, `roof_type`, and `obstacles`. |

---

## 11. Sequential Milestones & Atomic Task Checklist

> Work through these 5 milestones sequentially. Every task has an explicit **Done Criterion** so progress is verifiable.

### Milestone 1: Data Preprocessing & Project Scaffolding
- [ ] **1.1 Repo Scaffolding:** Initialize `backend/` (Python venv, `requirements.txt`, FastAPI skeleton, `.env.example`), `frontend/` (Vite + React + TypeScript + Tailwind), and `.gitignore` (ignoring `data/raw/`, `.env`, `.venv/`, `node_modules/`).
  - *Done when:* `uvicorn app.main:app` and `npm run dev` both start cleanly with zero errors.
- [ ] **1.2 Preprocessing Script (`scripts/preprocess_new_cairo.py`):** Clip GlobalBuildingAtlas `1.shp` & `2.shp` to New Cairo (5th Settlement) bbox, clean invalid polygons, project to `EPSG:32636` to compute `roof_area_m2` and precompute neighbor-shading scores, and export `data/processed/new_cairo_buildings.geojson` in `EPSG:4326`. Also include a `--sample` fallback generator (or small OSM pull) so dev can proceed even before the 3.1 GB download finishes.
  - *Done when:* `data/processed/new_cairo_buildings.geojson` exists, is `< 25 MB`, loads in `< 1s`, and contains valid `id`, `height_m`, `roof_area_m2`, and `base_shading_factor` on every feature.

### Milestone 2: Deterministic Solar, Shading & Financial Engine (Backend)
- [ ] **2.1 Config & Data Loader (`config.py`, `spatial.py`):** Centralize all Cairo irradiance, panel specs, dust/heat derating, CAPEX, CO₂, and Egypt 2026 7-tier tariff constants; build Shapely `STRtree` spatial index over `new_cairo_buildings.geojson`.
  - *Done when:* Querying a circle or polygon over New Cairo returns matching buildings in `< 50 ms`.
- [ ] **2.2 Solar Placement & Shadow Engine (`solar_engine.py`):** Implement 4-step panel packing (setback → tilted south-facing grid with row spacing → clip & usable-area filter → panel polygons in `EPSG:4326`), hourly neighbor shadow calculation (08:00–17:00), and Flat vs. Sloped roof math.
  - *Done when:* Unit tests verify non-overlapping panels strictly inside roof polygons, higher shading when taller neighbors are placed south of a building, and valid kWh output.
- [ ] **2.3 Egypt Tariff & Financial Engine (`financial_engine.py`):** Implement baseline kWh estimation, Egypt 7-tier residential tariff calculator (including the `> 1,000 kWh` flat-rate cliff + `tariff_cliff_avoided` flag), manual bill override, CAPEX, payback period, and CO₂/tree/peak-relief metrics.
  - *Done when:* Unit tests confirm the tariff cliff behavior (e.g., 1,200 kWh → 850 kWh shows sharper savings than linear scaling) and payback calculations match hand-checked examples.
- [ ] **2.4 Core FastAPI Endpoints (`main.py`, `models.py`):** Expose `/api/health`, `/api/buildings/bounds`, `/api/analyze/area`, and `/api/analyze/building/{id}` with strict Pydantic models and CORS for Vite.
  - *Done when:* Swagger UI (`/docs`) successfully executes both an area query and a single-building query with overrides.

### Milestone 3: 2D/3D Map, Selection Tools & Building Carousel UI (Frontend)
- [ ] **3.1 MapLibre Base & Selection Tools (`MapCanvas.tsx`, `SelectionToolbar.tsx`):** Render MapLibre GL JS centered on New Cairo with Esri Satellite / OSM toggle, plus **Circle Draw** and **Freehand Lasso Draw** tools that send GeoJSON polygons to `/api/analyze/area`.
  - *Done when:* User can draw either a circle or a street-shaped lasso and see matching buildings highlight and color-code by ROI/payback.
- [ ] **3.2 District Dashboard & Global Before/After (`DistrictPanel.tsx`):** Display aggregated district KPIs, clickable ranked Top Buildings list, and the **Global Before/After toggle** working in 2D Map Mode.
  - *Done when:* Toggling Before/After updates both map visuals and KPIs cleanly; clicking any building in the list selects it.
- [ ] **3.3 Three.js 3D Extrusion & Solar Panel Layer (`ThreeSolarLayer.ts`):** Add a custom MapLibre Three.js WebGL layer that extrudes buildings by `height_m` and renders tilted 3D solar panel meshes on top of the active building's roof, responding to the Global Before/After toggle.
  - *Done when:* Entering 3D view smoothly flies/tilts the camera down and clearly renders the 3D building with tilted solar panels on its roof (and hides them in "Before" mode).
- [ ] **3.4 3D Building Inspector, Carousel & Sun Slider (`BuildingInspector.tsx`, `BuildingCarouselBar.tsx`):** Build the floating Prev/Next carousel bar (on-screen arrows + keyboard `←`/`→` + ranked list sync), Time-of-Day Sun Slider (`08:00–17:00`) driving 3D sun lighting/shadows, Flat vs. Sloped roof toggle, and manual monthly bill override.
  - *Done when:* User can draw a lasso over a street, enter 3D mode, arrow smoothly from house to house, scrub the sun slider, flip Before/After, and override a monthly bill with instant recalculation.

### Milestone 4: Hybrid AI Layer (OpenRouter) & Demo Polish
- [ ] **4.1 OpenRouter AI Service (`ai_service.py`):** Implement `/api/ai/district-brief` and `/api/ai/building-advisor` using OpenAI SDK → OpenRouter with concise structured prompts and graceful error handling.
  - *Done when:* Clicking "AI Brief" or "AI Advisor" returns crisp, Cairo-grounded recommendations in `< 4s`, and app still works cleanly if key is absent.
- [ ] **4.2 Optional Vision-Check Escalation (`/api/ai/verify-roof`):** Wire the optional satellite roof crop → vision model endpoint and UI trigger in `BuildingInspector` so unrealistic deterministic placements can be corrected on demand.
  - *Done when:* Triggering "AI Roof Check" adjusts usable roof area/type and refreshes the 3D panels and financials.
- [ ] **4.3 Visual & UX Polish:** Smooth camera easing, loading skeletons, Cairo dust-factor toggle, Tariff Cliff highlight badge, and clean visual hierarchy for screen recording.
  - *Done when:* End-to-end walkthrough runs smoothly with zero console errors or UI jitter.

### Milestone 5: Business Model, Pitch & Max 6-Minute Video
- [ ] **5.1 Business & Operational Feasibility (25% of Rubric):** Finalize the monetization & deployment narrative (e.g., Freemium B2B2C: free homeowner estimates + installer lead-gen + B2B SaaS for solar companies/developers/municipalities), unit economics, and Greater Cairo rollout roadmap.
  - *Done when:* 1-page pitch notes & concrete numbers are ready for the video script.
- [ ] **5.2 Creative 6-Minute Video Production:** Script and record a tight, high-energy **≤ 6:00** video combining live screen capture of the 2D Circle/Lasso → 3D Building Carousel → Before/After → Sun Slider demo with team members explaining the Cairo energy problem, geospatial precision, and business case.
  - *Done when:* Final exported video is strictly `≤ 6:00`, visually sharp, and hits all 4 rubric criteria.

---

## 12. Agent Working Rules & Conventions

1. **Stay Deterministic First:** Never let an LLM invent kWh, EGP, or payback math. All calculations come from `solar_engine.py` and `financial_engine.py`; LLMs only narrate insights or optionally adjust roof usability parameters.
2. **Keep Constants Centralized:** All tunable numbers (Egypt tariff tiers, CAPEX/kW, panel wattage/dimensions, dust/heat derating, CO₂ factor) belong exclusively in `backend/app/config.py`.
3. **Never Commit Secrets or Raw Data:** Keep `.env` and `data/raw/` (3.1 GB shapefiles) out of git.
4. **Preserve `README.md`:** Do not overwrite `README.md` unless explicitly requested.
5. **Fast, Crash-Free Demo First:** Every UI interaction should feel snappy and gracefully handle edge cases (empty selection, tiny roof, missing AI key).
