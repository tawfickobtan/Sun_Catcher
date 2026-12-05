# Hyperframes Composition Brief: Sun_Catcher

## Objective
Create a 22-second polished launch/demo video for `Sun_Catcher` tailored to the GIW 2026 Geospatial Innovation Hackathon (Track 2 — Making Greater Cairo Greener Through Smart Energy, Area A: Rooftop Solar Energy).

## Output
- Composition directory: `brag-output/composition/`
- Rendered video: `brag-output/brag.mp4`
- Format: landscape — 1920x1080 (30fps)
- Duration: 22s

## Source Material
- Project root: `/Users/tawfic.kobtan/My stuff/code/Sun_Catcher`
- Primary files read: `frontend/index.html`, `frontend/src/index.css`, `docs/context.md`, `README.md`
- Product name: `Sun_Catcher`
- Tagline / strongest claim: `Making Greater Cairo Greener Through Smart Energy` / `6,694 real 3D buildings in New Cairo`
- Key UI visuals copied into `assets/img/`:
  - `assets/img/landing-3d.png` — 3D extruded New Cairo map (6,694 GlobalBuildingAtlas LoD1 buildings)
  - `assets/img/district-3d.png` — District Mode analysis around GUC & 5th Settlement (106 buildings, 2.73 MW, Saves 8.74M EGP/yr)
  - `assets/img/inspector-599.png` — 3D Building Inspector (`NC-04202`, 599 tilted 3D solar panels, 41,100 EGP → 0 EGP/mo)
- Copy that must appear verbatim (all grounded in the live app):
  - `Sun_Catcher`
  - `5.7 kWh/m²`
  - `6,694`
  - `106 Buildings Analyzed`
  - `2.73 MW · 4,970 Panels`
  - `Saves 8.74M EGP /yr`
  - `19 buildings avoid Egypt's 1,000 kWh/mo Tariff Cliff`
  - `Building NC-04202 · 599 Panels · 329.4 kW`
  - `41,100 EGP → 0 EGP`
  - `Making Greater Cairo Greener Through Smart Energy`

## Creative Direction
- Tone preset: `polished`
- Creative direction: Architectural Cairo daylight product film
- Interpretation: Warm limestone background (`#F6F3EE`), high-contrast espresso ink (`#1F1B18`) and solar emerald (`#1F6E52`), generous reading holds, crisp card geometry, zero generic SaaS fluff.
- Avoid: Generic SaaS language, abstract filler visuals, dark cyberpunk themes, WCAG contrast failures.

## Visual Identity
- Background: `#F6F3EE`, surface `#ECE6DC`, elevated card `#FAF8F5`, hairline border `#DDD4C7`
- Text: `#1F1B18` (primary), `#4A423A` (secondary, high WCAG contrast on `#F6F3EE` & `#FAF8F5`)
- Accent: `#1F6E52` (solar emerald), `#9E6B18` (accessible deep gold for text), `#C58B2A` (warm gold decorative), `#675B6E` (tariff-cliff mauve)
- Display & Body font: `Plus Jakarta Sans`, system sans-serif fallback

## Storyboard
Use `brag-output/brag-plan.md` (5 scenes totaling 22.0s):
1. Hook — `0.0s–3.5s`
2. Reveal: Real 3D New Cairo — `3.5s–8.7s`
3. District Solar Audit — `8.7s–13.1s` (beat-locked to `8.74s`; 3 stat cards at `9.29s`, `10.37s`, `11.46s`)
4. 3D Rooftop Solar Inspector — `13.1s–18.5s` (beat-locked to `13.11s`)
5. Outro Lockup — `18.5s–22.0s` (beat-locked to `18.56s`)

## Audio
- Music: `assets/music/happy-beats-business-moves-vol-12-by-ende-dot-app.mp3` (track 10, volume `0.32`, 22s)
- SFX (copied to `assets/sfx/`):
  - `assets/sfx/interface/click_003.ogg` (track 11, volume `0.65`, at `5.6s` on selection circle click)
  - `assets/sfx/impact/impactSoft_medium_001.ogg` (track 12, volume `0.60`, at `8.74s` on District Audit reveal)
  - `assets/sfx/impact/impactSoft_medium_001.ogg` (track 13, volume `0.60`, at `13.11s` on 3D Inspector reveal)
  - `assets/sfx/interface/drop_001.ogg` (track 14, volume `0.55`, at `15.29s` on Before → After bill card)
  - `assets/sfx/impact/impactBell_heavy_000.ogg` (track 15, volume `0.62`, at `18.56s` on Outro logo lockup)
