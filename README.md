# Sun_Catcher

**Interactive 2D/3D geospatial rooftop solar assessment platform for Greater Cairo** — built for the **GIW 2026 Geospatial Innovation Hackathon** (Track 2: *Making Greater Cairo Greener Through Smart Energy*, Area A: *Rooftop Solar Energy*).

Select any area in New Cairo (5th Settlement / GUC) with a **Circle** or **Freehand Lasso**, and `Sun_Catcher` extracts every building inside your selection, computes optimal 550 W rooftop solar panel layouts with metric neighbor shading, models Egypt's 2026 7-tier residential electricity tariff (including the `> 1,000 kWh/month` **Tariff Cliff**), and lets you fly into a **3D Building Inspector & Carousel** with live `Before` / `After · Solar` toggling.

---

## Features Built So Far

- **Real Greater Cairo 3D Building Data (`GlobalBuildingAtlas` LoD1):**
  - Preprocessed **6,694 real buildings** across GUC & 5th Settlement (`data/processed/new_cairo_buildings.geojson`, `2.61 MB`), clipped from the ~3.1 GB Greater Cairo `1.shp` / `2.shp` shapefiles, deduplicated along the `30°N` boundary, and projected to `EPSG:32636` for metric area & shading math.
- **Deterministic Solar, Shading & Packing Engine (`backend/app/solar_engine.py`):**
  - 4-step geometric panel packing in meters (`1.0 m` setback → south-facing `550 W` `2.28 m × 1.13 m` grid with `28°` tilt & `1.65 m` row pitch → strict roof containment + shading filter + Cairo `0.70` obstacle factor → `EPSG:4326` panel polygons).
  - Hourly neighbor-building shadow simulation (`08:00–17:00` at Cairo latitude `30.01°N`).
  - Cairo climate derating (inverter efficiency, toggleable `12%` cleaned vs. `20%` dusty soiling, and high-temperature loss) + interactive **Flat vs. Sloped** roof tilt/azimuth overrides.
- **Egypt-Localized Financial & Environmental Engine (`backend/app/financial_engine.py`):**
  - Models Egypt's 7-tier residential electricity tariff (`0.68` → `2.74 EGP/kWh`) and flags **`Tariff Cliff Avoided`** when solar drops net monthly grid consumption from `> 1,000 kWh` down to `≤ 1,000 kWh`.
  - Computes CAPEX (EGP), pre-solar vs. post-solar bills, annual savings, payback period, 25-year ROI, CO₂ offset (tons/yr), equivalent trees planted, and midday peak grid relief (kW).
  - Supports **Manual Monthly Bill Override (EGP)** per building.
- **Interactive 2D/3D Web App (`frontend/`):**
  - Single full-height **MapLibre GL JS** viewport with **OpenStreetMap Street** and **Esri World Imagery Satellite** basemaps.
  - **Circle** & **Freehand Lasso** area selection tools + instant **Global `Before` / `After · Solar`** toggle.
  - **Three.js 3D WebGL Layer (`ThreeSolarLayer.ts`)** extruding the active building and neighbors to real `height_m` with tilted 3D solar panels on the roof and a live **`08:00–17:00` Sun Slider**.
  - **3D Building Carousel** (`Prev` / `Next` buttons + keyboard `←` / `→`) synchronized with the ranked ROI building list.

---

## Tech Stack

- **Backend:** Python 3.11, FastAPI, Uvicorn, Pydantic v2, GeoPandas, Shapely 2.x (`STRtree`), PyProj, NumPy, Pytest.
- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, MapLibre GL JS, Three.js, Lucide React.
- **Data Pipeline:** Python (`scripts/preprocess_new_cairo.py`) using `EPSG:32636` for metric calculations and `EPSG:4326` for web GeoJSON delivery.

---

## Quick Start

### 1. Backend (FastAPI)

> **Note:** Use Python 3.11 or 3.12 (GeoPandas/Pyogrio prebuilt wheels are not yet available for Python 3.15).

```bash
cd backend
uv venv --python 3.11 .venv
uv pip install --python .venv/bin/python -r requirements.txt
.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
```

API docs are available at `http://127.0.0.1:8000/docs`.

### 2. Frontend (Vite + React)

```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## Running Tests & Build Checks

```bash
# Backend unit & API integration tests
cd backend && PYTHONPATH=. .venv/bin/pytest -v

# Frontend TypeScript check & production build
cd frontend && npm run build
```

---

## Geospatial Data Pipeline

The repo ships with a preprocessed GUC & 5th Settlement dataset (`data/processed/new_cairo_buildings.geojson`). To re-clip from raw `GlobalBuildingAtlas` shapefiles (or adjust the bounding box):

1. Place `1.shp` and `2.shp` (with their `.shx`, `.dbf`, `.prj`, `.cpg` sidecars) inside `data/raw/` (gitignored).
2. Run:

```bash
# Focused GUC & 5th Settlement clip (default, ~6.7k buildings)
backend/.venv/bin/python scripts/preprocess_new_cairo.py

# Custom bounding box (min_lon min_lat max_lon max_lat)
backend/.venv/bin/python scripts/preprocess_new_cairo.py --bbox 31.415 29.980 31.495 30.045

# Offline synthetic sample fallback
backend/.venv/bin/python scripts/preprocess_new_cairo.py --sample
```

---

## Repository Layout

```text
Sun_Catcher/
├── AGENTS.md                         # Agent entrypoint (points to docs/context.md & docs/log.md)
├── README.md                         # Project overview & setup instructions
├── docs/
│   ├── context.md                    # Full project specification & roadmap
│   ├── log.md                        # Chronological engineering & agent activity log
│   ├── UI.md                         # Daylight design system & UX specification
│   └── provided/                     # Official GIW 2026 hackathon & QGIS PDFs
├── data/
│   ├── raw/                          # (gitignored) Raw GlobalBuildingAtlas shapefiles
│   └── processed/                    # Preprocessed New Cairo GeoJSON
├── scripts/
│   └── preprocess_new_cairo.py       # Clip, reproject (EPSG:32636 -> 4326) & shading precompute
├── backend/
│   ├── app/                          # FastAPI app, config, spatial, solar & financial engines
│   └── tests/                        # Pytest unit & API integration tests
└── frontend/
    └── src/                          # React + MapLibre + Three.js 2D/3D web client
```

---

## Upcoming (Planned)

- **Milestone 4 (Optional AI Layer):** OpenRouter District Executive Brief, Building Viability Advisor, and Vision Roof Check.
- **Milestone 5:** Business model & monetization pitch + ≤ 6-minute GIW 2026 demo video.
