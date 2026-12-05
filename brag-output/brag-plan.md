# Brag Plan: Sun_Catcher

## What is this app?
`Sun_Catcher` is a real-time 2D/3D geospatial rooftop solar assessment platform for New Cairo (5th Settlement) built for the GIW 2026 Geospatial Innovation Hackathon (Track 2 — Making Greater Cairo Greener Through Smart Energy, Area A: Rooftop Solar Energy).

## The angle
Cairo gets 5.7 kWh/m² of sunlight every day, yet most rooftops sit idle while households and campuses get hit by Egypt's 1,000 kWh/mo electricity Tariff Cliff. `Sun_Catcher` turns 6,694 real GlobalBuildingAtlas 3D buildings into instant rooftop solar layouts, neighbor-shading simulations, and Egyptian EGP payback audits in ~100 ms.

## Hook (first 2-3 seconds)
Warm Cairo daylight canvas with a rising golden sun arc: *"5.7 kWh/m² hits Cairo's roofs every day. We mapped 6,694 of them in 3D."*

## Key moments (the middle)
- Real 3D extruded New Cairo map (6,694 GlobalBuildingAtlas LoD1 buildings) with simulated selection around GUC & 5th Settlement.
- Instant District Solar Audit (`106 buildings analyzed in 102 ms`, `2.73 MW · 4,970 panels`, `Saves 8.74M EGP/yr`, `19 buildings avoid Egypt's 1,000 kWh/mo Tariff Cliff`, `1,819 t CO₂/yr`).
- 3D Building Inspector on `NC-04202` showing 599 real tilted 3D solar panels rendered directly on the rooftop (`41,100 EGP/mo → 0 EGP/mo`, `329.4 kW`, `487.6 MWh/yr`).

## Outro / punchline
`Sun_Catcher` — *Making Greater Cairo Greener Through Smart Energy.* (GIW 2026 Geospatial Innovation Hackathon · New Cairo Pilot).

## User flow worth showing
1. **Entry:** 3D extruded New Cairo map (`6,694` real buildings).
2. **Key action:** Draw a district selection circle around GUC & 5th Settlement → `106` buildings analyzed in `102 ms`.
3. **Result:** Fly into `Building NC-04202` in 3D with `599` tilted rooftop solar panels and a `41,100 EGP → 0 EGP` monthly bill drop.

## Tone
- Preset: `polished`
- Creative direction: Architectural Cairo daylight product film — confident, clean, tactile, data-backed.
- Interpretation: Warm limestone daylight palette (`#F6F3EE`), crisp `Plus Jakarta Sans` typography, deliberate holds so every number is readable, smooth glides, and restrained beat-synced accents.

## Format: landscape — 1920x1080 (30fps)
## Duration: 22s

## Visual identity (from the project)
- Background: `#F6F3EE` (warm sandstone daylight), `#FAF8F5` (elevated card), `#ECE6DC` (surface)
- Accent: `#1F6E52` (solar emerald), `#C58B2A` (warm solar gold), `#675B6E` (tariff-cliff mauve)
- Text: `#1F1B18` (espresso ink), `#5C5248` (secondary ink)
- Display font: `Plus Jakarta Sans`
- Body font: `Plus Jakarta Sans`
- Strongest visual element: Real 3D extruded New Cairo buildings (`fill-extrusion`) with Three.js tilted rooftop solar panels and Before/After EGP bill cards.

## Share copy (draft)
5.7 kWh/m² hits Cairo's roofs every day — so we mapped 6,694 real 3D buildings in New Cairo to calculate exact rooftop solar panel layouts, neighbor shading, and Egypt's 7-tier Tariff Cliff savings in ~100 ms. Built for GIW 2026: Making Greater Cairo Greener Through Smart Energy.

## Audio direction
- Role: Clean, steady architectural music bed with minimal, warm motion-matched SFX.
- Music: `happy-beats-business-moves-vol-12-by-ende-dot-app.mp3` (109.96 BPM)
- Music treatment: Starts at 0.0s at volume `0.32`, gentle fade-in (0.5s) and smooth fade-out over final 1.8s.
- Music cue guidance: Precomputed preset read (`happy-beats-business-moves-vol-12-by-ende-dot-app.music-cues.md`). Strong cues at `8.74s` (Scene 3 District Audit reveal), `13.11s` (Scene 4 3D Building Inspector reveal), and `18.56s` (Scene 5 Outro lockup). Sequential stat cards in Scene 3 snap to every other beat (`9.29s`, `10.37s`, `11.46s`) to respect reading-time floor.
- Audio-reactive treatment: Subtle — gentle warm solar glow pulse synced to music tempo.
- SFX posture: Minimal and warm (low/medium HF risk only: `impactSoft_medium_001.ogg`, `click_003.ogg`, `drop_001.ogg`, `impactBell_heavy_000.ogg`).
- Restraint rule: Never rush readable numbers onto rapid consecutive beats; keep SFX warm and sparse.

## Storyboard

### Scene 1 — Hook — 3.5s (0.0s–3.5s)
Warm Cairo daylight canvas (`#F6F3EE`) with subtle golden solar arc. Eyebrow pill `GIW 2026 · TRACK 2 · SMART ENERGY`. Headline: `5.7 kWh/m² hits Cairo's roofs every day.` Subline enters at 1.4s: `We mapped 6,694 of them in 3D.`
Sequential/interaction: Two-beat headline reveal with settled reading hold.
Audio intent: Warm music bed enters cleanly; soft accent on second beat.
Transition mood: soft → Scene 2

### Scene 2 — Reveal: Real 3D New Cairo — 5.2s (3.5s–8.7s)
Framed live UI capture (`assets/img/landing-3d.png`) showing 6,694 real GlobalBuildingAtlas 3D buildings in New Cairo. Smooth push-in camera motion + animated selection cursor clicking to trigger a green dashed district circle pulse. Caption pill: `6,694 Real 3D Buildings · New Cairo (5th Settlement)`.
Sequential/interaction: Simulated click + expanding emerald selection ring.
Audio intent: Subtle UI click when selection ring triggers (`click_003.ogg`).
Transition mood: clean → Scene 3

### Scene 3 — District Solar Audit — 4.4s (8.7s–13.1s, beat-locked to 8.74s)
Split showcase: real District Mode capture (`assets/img/district-3d.png`) on the left, 3 sequential metric cards on the right arriving on every-other-beat (`9.29s`, `10.37s`, `11.46s`) and holding through 13.1s:
1. `106 Buildings Analyzed` · `102 ms spatial audit`
2. `2.73 MW · 4,970 Panels` · `1,819 t CO₂/yr offset`
3. `Saves 8.74M EGP /yr` · `19 buildings avoid Egypt's 1,000 kWh/mo Tariff Cliff`
Sequential/interaction: 3 cards slide in sequentially with soft drop sound on first card.
Audio intent: Soft reveal hit at 8.74s (`impactSoft_medium_001.ogg`).
Transition mood: clean → Scene 4

### Scene 4 — 3D Rooftop Solar Inspector — 5.4s (13.1s–18.5s, beat-locked to 13.11s)
Real 3D Building Inspector capture (`assets/img/inspector-599.png`) of `Building NC-04202` showing 599 crisp tilted 3D solar panels on the roof, with subtle zoom-in. Clean floating Before → After card at bottom-left:
- `Building NC-04202 · 599 Panels · 329.4 kW`
- `41,100 EGP/mo → 0 EGP/mo`
- `Tariff Cliff Avoided · 487.6 MWh/yr`
Sequential/interaction: Before → After bill drop highlights in solar emerald.
Audio intent: Soft reveal hit at 13.11s (`impactSoft_medium_001.ogg`), crisp confirmation at 15.3s (`drop_001.ogg`).
Transition mood: soft → Scene 5

### Scene 5 — Outro Lockup — 3.5s (18.5s–22.0s, beat-locked to 18.56s)
Warm daylight finale (`#F6F3EE`) with golden radial glow. Sun emblem + `Sun_Catcher` display title, tagline `Making Greater Cairo Greener Through Smart Energy`, and footer pill `GIW 2026 Geospatial Innovation Hackathon · New Cairo Pilot`.
Sequential/interaction: Logo lockup lands on strong beat 18.56s.
Audio intent: Resonant bell payoff (`impactBell_heavy_000.ogg`) at 18.56s; music fades smoothly out.

**Music mood for this video:** polished
**Audio summary:** Clean, steady rhythmic bed with 3 beat-locked structural reveals (`8.74s`, `13.11s`, `18.56s`) and warm, minimal UI/bell accents.
