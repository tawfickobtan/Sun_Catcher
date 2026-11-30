# Sun Catcher Logo

An arm reaches from the left and is about to close its hand around the sun, catching it.

## Spec
- **Composition:** sun at exact center. Arm enters from left edge, straight toward the center.
- **Pose:** match `logo/pose-reference-mirrored.png`. Arm rises from the left; back of hand toward viewer, palm toward sun; four fingers spread, slightly bent at the knuckles like a claw starting to close; thumb up. Fingertips hidden behind the sun disc; no finger drawn on top of the sun. Bare arm, no sleeve.
- **Hand:** anatomically correct proportions; normal finger lengths; palm and each finger clearly visible and separate; no stretched or rubbery fingers.
- **Layering (back to front):** hand, sun disc, rays. Rays sit entirely in front of the hand.
- **Style:** shortlist (see `logo/style-samples/`): brush/ink and flat minimal (favorites, most logo-like), gradient glow (kept as an option). Always striking, not bland; expression comes from the pose; no text.
- **Sun:** solid disc with curvy, wavy rays. Disc is dominant: rays shorter than the disc's radius. Disc roughly as big as the hand. Must read as a sun, not a ball.
- **Colors:** image model's choice; warm sun, contrasting arm, light background. Loved the fox samples' coloring.
- **Scale:** must still read at favicon size.

## Prompt
A [STYLE] logo on a plain light background, with a rich, harmonious color palette of your choosing: a warm sun and an arm in a contrasting color. At the exact center sits a sun: a large, dominant solid disc ringed by short, curvy, wavy flame-like rays, each shorter than the disc's radius, so it unmistakably reads as a sun and not a ball. A human arm rises from the left edge toward the sun, about to catch it. We see the back of the hand; the palm faces the sun; four distinct fingers are spread and slightly bent at the knuckles like a claw beginning to close, and the thumb points up. The fingertips disappear behind the sun: the sun disc overlaps and hides the last part of each finger, so no finger is drawn on top of the sun. Layering from back to front is hand, then sun disc, then rays, so the rays sit entirely in front of the hand. The hand is anatomically correct with normal proportions, roughly the same size as the sun disc, with every finger clearly visible and nothing stretched or rubbery. The design is striking and eye-catching, never bland, gets its expression from the pose, contains no text, and still reads clearly at favicon size.

## Iterations
- **v0** (`logo/v0-ai-concept.png`): AI-generated concept. Liked; organic silhouette is the target look.
- **v1** (`logo/v1.svg`): hand-coded SVG. Rejected: stick fingers, blocky palm, looks crude next to v0.
- **v2** (`logo/v2.png`): sun moved toward center, arm horizontal. Rejected: bland, flat, ugly; sun off-center; hand still a wave.
- **v3** (`logo/v3.png`): hand grabs sun. Rejected: fingers elastic/stretched around sun; sun reads as a ball.
- **v4** (`logo/v4.png`): sun reads as a sun now. Rejected: disc too big, rays too straight, hand small/bunched, sun off-center.
- **v5** (`logo/v5.png`): curvy rays and layering liked. Rejected: disc tiny vs rays and hand; flat "offering" hand.
- **v6** (`logo/v6.png`): pose close to Toffy's photo; disc proportions fixed. Issues: fingers in front of sun (should be behind), only 3 fingers, sun off-center.
- **v7** (`logo/v7-flat.png`, `logo/v7-brush.png`, `logo/v7-gradient.png`): same prompt in the three shortlisted styles; model picks colors. Most promising so far; brush coloring loved. Issues in all: fingers on top of sun, sun off-center. Flat: stiff paddle fingers. Brush: stray fleck. Gradient: unwanted sleeve, too 3D.
- **v8** (`logo/v8-flat.png`, `logo/v8-brush.png`, `logo/v8-gradient.png`): v7 with those issues fixed; v7 images used as references. Sun centered in all. Flat: fingers finally behind sun, but hand now mostly hidden. Brush: fleck gone, fingers still on top. Gradient: sleeve gone, flatter, fingers still on top.
- **v9** (`logo/v9-flat.svg`, built by `logo/build_flat.py`): flat minimal, built by hand as real SVG. Exact layering (hand, rays, disc), sun dead center, 12 wavy rays, fingertips hidden behind the disc.
