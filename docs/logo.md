# Sun Catcher Logo

Someone reaches out, straining to grab and harness the sun, which stays just out of reach.

## Hard constraints
- **Sun at the exact center.**
- **Arm/hand reaching to grab the sun, sun just out of reach:** a small gap between fingertips and sun, never touching.

## Preferences
- Style: flat minimal with some of the brush version's energy and color (`logo/references/style-samples/`).
- Rich, harmonious colors (loved the fox samples' coloring). No text.
- Hand anatomically correct; nothing stretched or rubbery. Sun must read as a sun, not a ball.

## Process
Image model generates a candidate. Three judges from unrelated model families (GPT, Gemini, Grok) score it 1-10 for pure beauty as an image of someone reaching to grab and harness the sun, and as a usable logo, and suggest one improvement. Claude checks the hard constraints, folds the suggestions into the next prompt, and repeats until all three score ≥ 9 or 10 rounds pass.

## Folder
- `logo/judged/`: current judged loop (`rN.png`).
- `logo/references/`: Toffy's pose photo and the style samples.
- `logo/archive/`: earlier versions v0-v9.

## Prompt
A beautiful, iconic logo on a plain light background with a rich, harmonious color palette. At the exact center of the canvas is a glowing sun with curvy, flame-like rays. A human arm reaches in from the left, straining toward the sun with fingers spread, trying to grab it. The sun stays just out of reach: a small, tense gap separates the fingertips from the sun's rays, and nothing touches. The hand is anatomically correct and graceful. No text.

## Iterations
- **v0** (`logo/archive/v0-ai-concept.png`): AI-generated concept. Liked; organic silhouette is the target look.
- **v1** (`logo/archive/v1.svg`): hand-coded SVG. Rejected: stick fingers, blocky palm, looks crude next to v0.
- **v2** (`logo/archive/v2.png`): sun moved toward center, arm horizontal. Rejected: bland, flat, ugly; sun off-center; hand still a wave.
- **v3** (`logo/archive/v3.png`): hand grabs sun. Rejected: fingers elastic/stretched around sun; sun reads as a ball.
- **v4** (`logo/archive/v4.png`): sun reads as a sun now. Rejected: disc too big, rays too straight, hand small/bunched, sun off-center.
- **v5** (`logo/archive/v5.png`): curvy rays and layering liked. Rejected: disc tiny vs rays and hand; flat "offering" hand.
- **v6** (`logo/archive/v6.png`): pose close to Toffy's photo; disc proportions fixed. Issues: fingers in front of sun, only 3 fingers, sun off-center.
- **v7** (`logo/archive/v7-*.png`): flat, brush, gradient; model picks colors. Most promising; brush coloring loved. Fingers on top of sun, sun off-center.
- **v8** (`logo/archive/v8-*.png`): v7 fixes. Sun centered; layering still unreliable.
- **v9** (`logo/archive/v9-flat.svg`, `logo/archive/build_flat.py`): hand-built flat SVG. Rejected: ugly.

## Judged rounds
Judges: GPT 5.6 Sol, Gemini 4 Neon, Grok 4.7. Scores are OVERALL (beauty / logo). Stop when all three ≥ 9, or after 10 rounds. Style: flat minimal with some of the brush version's energy and color.
- **r0** (`logo/judged/r0-brush-warmup.png`): brush warm-up, unscored. Pretty, but too illustrative for a logo.
- **r1** (`logo/judged/r1.png`): GPT 6 (7/5), Gemini 5 (6/5), Grok 5 (6/4). Fixes: simplify hand, arm, and rays into bolder, cleaner shapes; compact, self-contained emblem with a larger centered sun; one arm silhouette, no color trails.
- **r2** (`logo/judged/r2.png`): GPT 6 (7/6), Gemini 5 (6/5), Grok 6 (7/5). Fixes: cleaner, intentional geometry (less clip art); fewer evenly spaced rays sharing one curve; forearm fully inside the frame.
- **r3** (`logo/judged/r3.png`): GPT 5 (6/5), Gemini 6 (6/5), Grok 6 (7/5). Plateau. Fixes: more professional, cohesive hand geometry; slimmer forearm; fewer, simpler rays; tighter composition. Next: bigger shift toward a designed brand mark (Saul Bass cut-paper style).
- **r4** (`logo/judged/r4.png`): Saul Bass cut-paper. GPT 6 (7/6), Gemini 6 (6/6), Grok 6 (7/5). Fixes: hand too spindly; layout too tall; enlarge sun; thicker fingers and fewer, bolder rays; compact square composition.
- **r5** (`logo/judged/r5.png`): big sun, chunky claw hand. GPT 6 (7/6), Gemini 6 (6/6), Grok 5 (7/4). Fixes: hand still the weak point (cleaner, anatomically convincing contours); cropped arm; irregular rays. Next: self-contained circular emblem, hand in negative space.
- **r6** (`logo/judged/r6.png`): indigo circle emblem, cream negative-space hand from lower-left (first attempt had six digits, discarded). GPT 6 (7/6), Gemini 6 (6/6), Grok 6 (8/5). Fixes: simpler solid hand silhouette with fewer finger cuts; thicker, simpler rays.
- **r7** (`logo/judged/r7.png`): same emblem, bolder flame rays. GPT 6 (7/6), Gemini 6 (6/6), Grok 6 (7/6). Fixes: simpler, fewer-part hand; tighter, more centered arrangement (empty right half). Plateau at 6 since r2.
