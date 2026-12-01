# Sun Catcher Logo

Man's attempt to catch and harness the sun: something so cosmic and so far out of reach. An arm strains toward it, and the sun stays just beyond the fingertips.

## Hard constraints
- **Arm always comes straight in from the left edge.** Never diagonal, never from below (Toffy rejected r20b; do not revisit).
- **Sun just out of reach:** a gap between fingertips and sun, never touching.
- Sun slightly right of center (r22: orb center about 73px right of center on a 1536px canvas).

## Preferences
- Current direction (r21): Creation of Adam pointing hand, coloured engraving with sepia hatching, luminous orb sun with no rays, flat midnight-navy background. The sun may still be revisited.
- Earlier favourite: Japanese brush/ink, like `logo/judged/r0.png`.
- Hand anatomically correct; nothing stretched or rubbery. Sun must read as a sun, not a ball. No text.
- Logo practicality is not a goal right now; beauty and meaning are.

## Process
Image model generates a candidate. Three judges from unrelated model families (GPT, Gemini, Grok) score it 1-10 on BEAUTY and MEANING (how well it conveys man's attempt to catch the cosmic, out-of-reach sun) and suggest one improvement. Claude checks the hard constraints, folds the suggestions into the next prompt without losing r0's energy, and repeats until all three score ≥ 9 overall or 10 rounds pass. Toffy sees each round's result.

## Folder
- `logo/judged/`: current judged loop (`rN.png`), starting from `r0.png`.
- `logo/judged/run1/`: first loop (flat logo style, judged on logo usability). Drifted into generic clip art; abandoned.
- `logo/references/`: Toffy's pose photo and the style samples.

## Prompt
A breathtaking Japanese brush-and-ink painting on cream paper. A deep indigo human arm sweeps in from the left, painted in loose, energetic brushstrokes that dissolve into dry-brush texture at the shoulder. The hand strains toward the sun with tense, clawed, anatomically correct fingers, reaching with everything it has. A fiery orange-red sun with flame-like brush rays burns just beyond the fingertips: a small, charged gap separates them, and nothing touches. The sun feels vast, cosmic, and forever out of reach. Minimal composition, lots of empty space, no text.

## Judged rounds
Judges: GPT 5.6 Sol, Gemini 4 Neon, Grok 4.7. Scores are OVERALL (beauty / meaning).
- **r0** (`logo/judged/r0.png`): Toffy's favorite. GPT 7 (7/7), Gemini 6 (7/6), Grok 6 (6/5). Unanimous fix: make the sun vastly larger so it dwarfs the hand.
- **r1** (`logo/judged/r1.png`): huge sun, small hand, glowing fingertips. Sun cropped off the top-right (breaks centering). GPT 7 (7/8), Gemini 6 (6/6), Grok 7 (7/7). Fixes split: GPT wants a wider gap, Grok a hair's-breadth gap with a more human (less clawed) hand, Gemini a blazing corona instead of folk-art wavy rays.
- **r2** Toffy: bigger disc relative to rays, whole sun in frame, try both ray styles, judges pick the gap.
  - **r2a** (`logo/judged/r2a.png`): big disc, short wavy rays. Rays shrank to detached squiggles. GPT 7 (7/8), Gemini 6 (7/6), Grok 5 (6/5).
  - **r2b** (`logo/judged/r2b.png`): big disc, blazing corona. **Winner**, first round all three at 7. GPT 7 (7/7), Gemini 7 (7/7), Grok 7 (7/8). Fixes: hand reads clawed and slightly monstrous; make it a human hand in real strain (wrist cocked, fingers stretched to their limit) so the gap reads as failure at the last inch.
- **r3** Toffy: keep r2b styling, but bigger hand, arm straight from the left, sun at the center. Four generations: the model kept drawing four-digit claws and pushing the sun right of center; attaching Toffy's pose photo fixed the hand (`logo/judged/r3-raw.png`). Sun centered by extending the paper and cropping (`logo/judged/r3.png`). GPT 6 (7/6), Gemini 5 (6/5), Grok 6 (6/5). Fixes: sun should dwarf the hand again (bigger hand made it feel like a calm reach toward a nearby orb); Gemini spotted the paper-extension seam on the right.
- **r4** Toffy loved r3 ("closest so far"); asked to remove the sleeve and bring back curvy or triangular rays. Bare forearm, wavy flame rays; sun centered by mirroring a strip of real paper on the right (`logo/judged/r4.png`, raw `r4-raw.png`). GPT 6.5 (7/6), Gemini 5 (6/5), Grok 6 (7/6). Fixes: sun much larger so it dwarfs the hand; hand more visibly strained, fingers fully stretched. The image model copied r3's flat padded strip, leaving a faint texture seam near the right edge.
  - **r4-flat** (`logo/judged/r4-flat.png`): r4 redrawn flat minimal at Toffy's request (solid fills, no texture), sun centered by padding the flat background. Unscored.
- **r5** Toffy: try black and white or techie greys; solid white sun, short curvy triangular rays. Unscored.
  - **r5-bw** (`logo/judged/r5-bw.png`): black background, white sun and arm.
  - **r5-grey** (`logo/judged/r5-grey.png`): charcoal background, softly shaded white sun, silver rays, slate-grey arm.
- **r6** Toffy (on r5-bw): smaller disc, larger and more triangular rays (minimalist sun), larger hand closer to the sun. Unscored. First attempt discarded (odd extra digit, ray slipping between fingers).
  - **r6a** (`logo/judged/r6a-bw.png`): balanced; hand and sun similar weight, close clean gap.
  - **r6b** (`logo/judged/r6b-bw.png`): much larger hand dominating a smaller sun; centering leaves a wide empty right side.
- **r7** Toffy (on r6a): fewer triangles with wider bases and shorter points; try other hand orientations. All use 8 squat triangular rays. Unscored.
  - **r7a** (`logo/judged/r7a-grasp.png`): curled, cupping grasp from the left.
  - **r7b** (`logo/judged/r7b-rising.png`): arm rising from the bottom-left, open hand reaching up.
  - **r7c** (`logo/judged/r7c-adam.png`): Creation of Adam pointing finger from the left.
- **r8** Toffy loved r7c: draw the sun in the same style as the hand (white fill, fine hand-inked interior contour lines). Hand kept from r7c; sun centered by shifting on the flat black background. Unscored.
  - **r8a** (`logo/judged/r8a-adam-triangles.png`): the 8 squat triangles, hand-drawn with inner contour lines.
  - **r8b** (`logo/judged/r8b-adam-flames.png`): Renaissance-style sun with 8 flowing flame rays.
- **r9** (`logo/judged/r9-adam-flames-thick.png`) Toffy loved r8b: same image with thicker, fuller flame rays. Sun re-centered. Unscored.
- **r10** (`logo/judged/r10-adam-flames-bigdisc.png`) Toffy loved r9: disc a bit bigger (~1.2x). First try made the left ray tuck under the fingertip; second overshot (~1.6x disc, shrunken hand). Third kept the hand size with a clear gap. Sun re-centered. Unscored.
- **r11** (`logo/judged/r11-adam-flames-short.png`) Toffy (on r10): keep the flame thickness but make the rays shorter. First try shrank the disc and thinned the rays; second kept both. Sun re-centered. Unscored.
- **r12** (`logo/judged/r12-adam-wrist.png`) Toffy (on r11): bend the hand more at the wrist; remove the sharp hooked curl at the flame tips. Wrist now droops like Adam's; flames taper to soft points, but came out slimmer and lost their interior lines. Narrow but clean fingertip gap. Unscored.
- **r13** Toffy: try each option. All keep the r12 bent-wrist hand; suns re-centered. Unscored.
  - **r13a** (`logo/judged/r13a-chunky-lined.png`): r11's chunky flames with interior lines, hooked tips softened.
  - **r13b** (`logo/judged/r13b-slim-lined.png`): r12's slim flames with interior lines added.
  - **r13c** (deleted): symmetrical candle flames; Toffy rejected it.
- **r14** Toffy (on r13a/r13b): wrist bend is too much, tone it down. Suns kept; re-centered. Unscored.
  - **r14a** (`logo/judged/r14a-chunky-softwrist.png`): r13a with a gentler wrist; narrowest fingertip gap yet but clean.
  - **r14b** (`logo/judged/r14b-slim-softwrist.png`): r13b with a gentler wrist.
- **r15** Toffy: r14a's sun with wider ray bases and smaller gaps (still 8 rays), flames should read as fire not leaves, disc less plain; r14b's wrist. Plus a shaded-hand version. Suns re-centered. Unscored.
  - **r15a** (`logo/judged/r15a-fire-lined.png`): 8 licking flame clusters, swirl-lined disc, line-art hand.
  - **r15b** (`logo/judged/r15b-fire-shaded.png`): same image with the hand and arm shaded in engraving-style hatching.
- **r16** Toffy: loves r15b's shaded hand, but the flame-cluster sun no longer reads as a sun. Hand kept; suns re-centered. Unscored.
  - **r16a** (`logo/judged/r16a-shaded-flames.png`): r14a-style single smooth flame rays, hatched to match the hand.
  - **r16b** (`logo/judged/r16b-engraved-sun.png`): classic engraved sun, radiating-line disc and 8 concave-sided hatched points.
- **r17** Toffy: colour r16a, hand-coloured-engraving style. Uncentered. Toffy: the sun looks like a coin, not a sun.
  - **r17a** (`logo/judged/r17a-color-black.png`): gold sun, skin-toned hand, black background.
  - **r17b** (`logo/judged/r17b-color-navy.png`): gold sun, sepia hand, midnight navy background.
- **r18** Toffy: make the sun actually look like a sun. Coloured hand from r17a kept; sun redrawn as a light source (no rim, blazing core, glow). Suns re-centered. Unscored.
  - **r18a** (`logo/judged/r18a-color-glow.png`): glowing core with 8 wavy flame rays dissolving into a corona; large.
  - **r18b** (`logo/judged/r18b-color-splendour.png`): 'sun in splendour', 8 long straight beams alternating with 8 wavy flames. First draft's left beam slid under the fingertip; redone smaller (about half size).
- **r19** Toffy: likes the r17 coloured hand, hates the sun; rethink the sun entirely. Four new directions on r17b's navy background, hand kept; suns re-centered. Unscored.
  - **r19a** (`logo/judged/r19a-astronomy.png`): 19th-century astronomy plate; textured sphere, sunspots, prominences, fine corona.
  - **r19b** (`logo/judged/r19b-orb.png`): pure luminous orb, no rays, soft engraved halo.
  - **r19c** (`logo/judged/r19c-durer-rays.png`): Durer-style burst of fine straight engraved rays from a bright core.
  - **r19d** (`logo/judged/r19d-molten.png`): molten plasma sphere in engraved hatching, small flame wisps.
- **r20** Toffy: r19b is the favourite so far (sun may change later); not enough of the hand is showing. Orb kept; re-centered with mirrored edge fill to avoid seams in the grainy navy. Unscored.
  - **r20a** (`logo/judged/r20a-orb-bighand.png`): hand and arm about 1.35x larger, from the left.
  - **r20b** (`logo/judged/r20b-orb-diagonal.png`): arm rising diagonally from the bottom-left, most of the forearm visible; fingertip sits inside the faint outer halo. Toffy hates it.
- **r21** (`logo/judged/r21-orb-midhand.png`) Toffy: r20a's hand is too big. Arm cut out of the uncropped r20a, scaled to 85% and slid so the fingertip stays where it was; old arm area filled with background from below. Orb and background untouched. Unscored.
- **r22** (`logo/judged/r22-orb-shifted.png`) Toffy: move the sun a bit right and show more of the hand. Orb moved 73px right; arm slid right by the same amount to reveal all the forearm left from the r20a cutout. Fingertip gap unchanged. Unscored.
  - Wallpaper (`logo/wallpaper-1920x1080.png`): r22 scaled to 1920 wide (Lanczos) and center-cropped to 16:9; only empty navy trimmed from top and bottom.
  - Wallpaper v2 (`logo/wallpaper-1920x1080.png`, replaces v1) Toffy: smaller sun and hand, longer arm. r22's background and orb at 0.9x (about 72% of v1) with mirrored edge fill; forearm extended to the left edge by the image model, then its whole arm and hand cut out and laid over the untouched orb. Fingertip gap kept.
  - Wallpaper v3 (`logo/wallpaper-1920x1080.png`, replaces v2) Toffy: too much arm showing; center the sun again and show less arm. Shifted v2 left by ~98px so the orb is dead center (960, 540) and the extra forearm trims cleanly off the left edge.
  - Wallpaper v4 (`logo/wallpaper-1920x1080.png`, replaces v3) Toffy: arm still feels too big relative to the sun. Scaled the arm and hand down to 85% while keeping the orb untouched and dead center (960, 540).
  - Wallpaper v5 (`logo/wallpaper-1920x1080.png`, replaces v4) Toffy: forearm still looks too meaty compared to the slender wrist. Had the image model slim down the forearm, then cut out only the slimmed arm/hand and laid it over the untouched centered orb (960, 540).
  - Wallpaper v6 (`logo/wallpaper-1920x1080.png`, replaces v5) Toffy: v5's forearm went too skinny relative to the hand. Used both v4 and v5 as references to generate a natural middle-ground forearm, then composited just the new arm/hand onto the untouched centered orb (960, 540).
