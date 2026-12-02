# Cover illustrations — what each one shows

All covers are SVG code (not generated images), in Ginko's palette, mid-century geometric style. Edit the `.svg` file directly to change a shape or colour.

## v3 — real screenshots (Dec 2, 2026, Ginko) — IN PROGRESS, not on preview

Ginko graded the v2 covers and rejected the approach: the code-drawn UI
mockups look like a rookie UI designer made them. v3 uses **real
screenshots of the actual prototypes**, with the logo lockup matched to
her Webflow portfolio covers, measured from the real files (Clubhouse
lockup 20.2% of cover width, Shopify 20.1%, OAG 16.0% with a 3-line
stacked name). Full method, pipeline and screenshot spec live in
`covers/` (`covers/README.md`, `covers/compose_covers.py`,
`covers/manifest.json`, `covers/screenshot-spec.md`).

Status: blurred gradient backgrounds + logo lockups are built (all
lockups 10.9–19.6% of cover width, 4.4–5.4% of height — inside the
measured Webflow range). **Screenshots are still missing** — the VM's
Chromium refuses to launch and downloading a browser binary was declined,
so the shots need a browser task (see `covers/screenshot-spec.md`).
No v3 cover is composed yet and nothing is on the preview. The v2 SVG
covers below are still what `index.html` / `prototypes/index.html`
reference until v3 is approved.

## The template (Dec 2, 2026, Ginko)

Every cover follows Ginko's Webflow Featured Works template: the
prototype's logo or mark top left, small (see the measured scale above),
a soft/blurred gradient background (a different colour pair per card,
all from her palette), and in the middle a real screenshot of the actual
prototype's UI — the real UI, not abstract art and not a redrawn mockup.
Cool geometric style, polished, not childish. Senior standard throughout:
tight spacing, real UI, nothing chunky or junior-looking.

The six rough prototypes have no designed logo of their own, so each
cover uses a small geometric mark drawn from its own UI instead
(glasses, document, sticky notes, speaker, magnifier, note with tick).

Each cover is illustrative of its prototype, not random:

- **peerspect.svg** — PEERSPECT: the real Map + Thread logo top left, teal-to-pine gradient, a phone showing the Discover screen with a Café Pinocchio place card ("five of five", Quiet / Low light tags, 0.7 km · 8 min walk) and a second card peeking below.
- **from-form-to-function.svg** — Form to Function: the real A1 "tight to loose" logo top left, navy-to-teal gradient, a browser window on step 1 of the SR-LV-129E walkthrough ("Your full name", plain-language guidance, AI-checked chip, Next button). Replaces the Shatter illustration (Nov 25–Dec 2, 2026); the old Shatter file is in git history if it is ever wanted back.
- **alt-text-studio.svg** — Alt-Text Studio: glasses mark top left, forest-to-lizard gradient, a phone showing the demo photo (person with smart glasses reading) with its generated alt-text lines and a "Copy alt text" button.
- **plain-language-gov.svg** — Plain-Language Government AI: document mark top left, honey-to-sun gradient, a browser window with the dense original text on the left, an orange arrow, and the short clear lines on the right.
- **co-design-synthesis.svg** — Co-Design Synthesis: sticky-notes mark top left, tangerine-to-rust gradient, a browser window with four workshop notes grouped into three theme bars.
- **voice-first-low-vision.svg** — Voice-First AI for Low Vision: speaker mark top left, brown-to-rust gradient, a phone with large text ("Hear it, then decide."), a speaker with sound waves, and a listen button.
- **accessibility-auditor.svg** — AI Accessibility Auditor: magnifier mark top left, sand-to-lime gradient, a browser window with three issues being ticked off under a magnifier.
- **consent-research.svg** — Consent-Aware Research Assistant: note-and-tick mark top left, earth-to-rust gradient, a browser window with a shareable note and a private redacted note feeding a synthesis bar below.
- **all-prototypes.svg** — All prototypes: a collage of shapes from the other covers, because it links to all of them. Unchanged; the landing "Rough concepts" card still uses this until Ginko picks one of the three options below.
- **rough-concepts-a.svg** — Rough concepts, option A "Fan" (draft, unlinked): sprout mark top left, tangerine-to-rust gradient, three fanned phone screens (Alt-Text, Plain language, Voice first).
- **rough-concepts-b.svg** — Rough concepts, option B "Frame" (draft, unlinked): sprout mark top left, sage-to-lime gradient, one framed dashboard with six tiles, one mini UI per rough prototype.
- **rough-concepts-c.svg** — Rough concepts, option C "Depth" (draft, unlinked): sprout mark top left, dark brown-to-rust gradient, two overlapping browser screens (workshop notes behind, audit checklist in front).

Accessibility: covers are decorative on the cards (`alt=""` in the HTML), because the card title already names the prototype. Each SVG file itself has a `<title>` describing what it shows, for anyone opening the file directly.

## Backgrounds — each one pops, none is the site background

Nov 22, 2026 (Ginko): covers must not be the same colour as the site background (egg #e3e0d8). Each cover has a different gradient, all from the palette:

- **peerspect.svg** — teal #14665a → pine #2f5d3e
- **from-form-to-function.svg** — navy #1e293b → teal #0f766e
- **alt-text-studio.svg** — forest #184b44 → lizard #c9c972
- **plain-language-gov.svg** — honey #f2c14e → sun #f8c05e
- **co-design-synthesis.svg** — tangerine #e26c00 → rust #a35f3c
- **voice-first-low-vision.svg** — brown #372c1f → rust #a35f3c
- **accessibility-auditor.svg** — sand #e1d8c7 → lime #afa477
- **consent-research.svg** — earth #3b342f → rust #a35f3c
- **all-prototypes.svg** — cream #fafafa
- **rough-concepts-a.svg** — tangerine #e26c00 → rust #a35f3c
- **rough-concepts-b.svg** — lizard #c9c972 → lime #afa477
- **rough-concepts-c.svg** — brown #372c1f → rust #a35f3c

12 covers, none egg. Wordmark and chip text colours are chosen per gradient so they read on it (white on dark gradients, dark brown on the light gold/sage ones).

## Hover — Playground-only, not Webflow's

Dec 2, 2026 (Ginko): the hover is experimental and lab-like, deliberately
different from Webflow. On hover (and keyboard focus) the cover lifts
and tilts in 3D, its gradient warms, and the shadow deepens; inside the
SVG the UI mockup lifts a touch more and the logo chip tilts
(`.mock` / `.chip` rules in each cover file, `svg:hover`). The card-level
half lives in `css/style.css` on `.cs-thumbnail-img`. Enhancement only:
nothing essential happens on hover, and the global
prefers-reduced-motion rule removes the motion entirely.

## Buttons — View prototype

"View prototype" is not a JS button. Each card is a plain `<a class="card" href="./prototypes/<slug>/">` link, with the "View prototype" text inside it, so clicking anywhere on the card navigates instantly to that prototype by normal browser behaviour. No script intercepts card clicks — the only `preventDefault` in the site is the Enter key in Voice-First's typed-answer field. Verified Nov 22, 2026: 9 cards on the landing page and 8 on the prototypes index, every href resolves to an existing prototype page returning 200 locally.
