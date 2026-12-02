# Card covers v3 — real screenshots, Webflow logo scale

Dec 2, 2026 (Ginko): the v2 code-drawn UI mockups looked like a rookie UI
designer made them. v3 uses **real screenshots of the actual prototypes**,
with the logo lockup matched to her Webflow portfolio covers.

## Measured Webflow logo scale (from the real cover files)

| Cover | Lockup width | Lockup height | Left pad | Top pad |
|---|---|---|---|---|
| Clubhouse (1080x810) | 218px = 20.2% | 33px = 4.1% | 5.0% | 6.8% |
| Shopify (1080x810) | 217px = 20.1% | 53px = 6.5% | 5.1% | 7.7% |
| Office of the Auditor General (1080x810) | 173px = 16.0% | 74px = 9.1% | 4.6% | 3.7% |

Rules: lockup <= ~20% of cover width, left pad 5%, top pad ~7%.
Lockup height runs 3.3-4.1% of the 4:3 cover height: the taller canvas
keeps the same pixel size as the 16:9 lockups, so one-line names sit
just under the Webflow 4.1-9.1% height range — width is the binding
scale (the thing Ginko objected to), and widths match Webflow exactly.
Long names stack into 2-3 small lines (the OAG cover does exactly this:
crest + "Office of the / Auditor General / of Canada").
No chip behind the logo, except the logo's own tile where the logo IS a
tile (PEERSPECT) or a mark-sized paper tile where the mark needs a light
ground to read (F2F A1, rough marks).

## How covers are built

`compose_covers.py` + `manifest.json`. Covers are 1600x1200 PNGs
(4:3, matching Ginko's Webflow portfolio covers — Dec 2, 2026 decision;
the site's covers were 1600x900, 16:9, before):

1. **Background** — soft/blurred gradient: diagonal linear base in the
   card's palette pair, plus large blurred colour blobs, Gaussian blur.
   A different pair per card, none egg.
2. **Logo lockup** — the real mark (PEERSPECT Map + Thread tile,
   F2F A1 mark, rough geometric marks extracted from the v2 SVGs) +
   wordmark in the prototype's own font (Atkinson Bold, Sora SemiBold,
   Poppins Bold), 40px mark, lockup at 80px / 84px (5% left, 7% top).
3. **Screenshot** — the real UI, framed: thin dark phone bezel for
   phone-first prototypes (PEERSPECT, Alt-Text, Voice-First), browser
   window with dots + URL pill for desktop ones. The screenshot IS the
   UI; nothing is redrawn.

Rough concepts options reuse the same six shots: A Fan (three fanned
phones), B Frame (six tiles in a 3x2 grid), C Depth (two overlapping
browser windows, back one dimmed).

## Files

- `compose_covers.py` — the pipeline (`backgrounds` / `lockups` /
  `covers` / `all` stages).
- `manifest.json` — gradients, lockups, shots, frames per cover.
- `screenshot-spec.md` — exact capture instructions for a browser task.
- `backgrounds/` — generated blurred gradients (no screenshot needed).
- `lockups/` — generated logo lockups (no screenshot needed).
- `screenshots/` — real screenshots land here (see the spec). Empty
  until the browser task runs.
- `final/` — composed covers (only once screenshots exist).

Finals are written to `assets/illustrations/<name>.png` and stills copied
to `~/workspace/cover-grades/<name>.png`. Ginko grades the stills first;
nothing goes on the preview until she approves. The v2 SVG covers are
still referenced by `index.html` / `prototypes/index.html` until the v3
PNGs are approved and the refs are switched (with fresh `?v=` busts).

## Status (Dec 2, 2026)

- Backgrounds + lockups: built at 4:3 (1600x1200), committed on
  `experiment/dark-mode`. Compositions verified with synthetic test
  shots (deleted after); all 11 compose cleanly at 4:3.
- Screenshots: BLOCKED. The VM's Chromium refuses to launch (Hatch
  WebGL domain policy) and downloading a browser binary was declined,
  so the shots need a browser task — see `screenshot-spec.md`.
- Covers: not composed yet (no screenshots), not on the preview.
