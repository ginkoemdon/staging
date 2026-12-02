# Screenshot spec — real prototype screenshots for the v3 card covers

Run this in a **browser task** (a real browser). The VM's local Chromium
refuses to launch and downloading a browser binary was declined, so these
shots cannot be captured from the shell. Save every shot as a **full
viewport PNG** (not an element clip) into
`assets/illustrations/covers/screenshots/` in the `github-pages-darkmode-h1`
worktree, with the exact filenames below. Then run
`python3 compose_covers.py covers` in that folder and grade the stills in
`~/workspace/cover-grades/`.

All URLs are the **live site** (main, Nov 27 ship) — the prototypes are
unchanged by the dark-mode branch, so live shots are the real thing.

## Shots needed (9 files)

| File | URL | Viewport | What to capture |
|---|---|---|---|
| `peerspect-discover.png` | https://ginkoemdon.github.io/prototypes/peerspect/?app | 390 x 844, mobile | Open the app, tap the **Quiet morning** quick start, wait for the Discover list. Capture the list showing real cafe cards (Café Pinocchio "five of five" at top). List view, not map. |
| `f2f-step1.png` | https://ginkoemdon.github.io/prototypes/from-form-to-function/ | 1280 x 800, desktop | Click **Try a sample form**, then the **Accessible Parking Permit SR-LV-129E** sample. Capture **step 1** of the walkthrough ("Your full name" with plain-language guidance). |
| `alt-text.png` | https://ginkoemdon.github.io/prototypes/alt-text-studio/ | 390 x 844, mobile | The main screen: demo photo with its generated alt-text lines and Copy alt text button. |
| `plain-language.png` | https://ginkoemdon.github.io/prototypes/plain-language-gov/ | 1280 x 800, desktop | The main screen: dense original text beside the clear rewritten lines. |
| `plain-language-phone.png` | https://ginkoemdon.github.io/prototypes/plain-language-gov/ | 390 x 844, mobile | Same page at phone width, for the Fan option only. |
| `co-design.png` | https://ginkoemdon.github.io/prototypes/co-design-synthesis/ | 1280 x 800, desktop | The main screen: workshop notes grouped into themes. |
| `voice-first.png` | https://ginkoemdon.github.io/prototypes/voice-first-low-vision/ | 390 x 844, mobile | The main screen: large text, speaker, listen button. |
| `auditor.png` | https://ginkoemdon.github.io/prototypes/accessibility-auditor/ | 1280 x 800, desktop | The main screen: issues being ticked off under the magnifier. |
| `consent.png` | https://ginkoemdon.github.io/prototypes/consent-research/ | 1280 x 800, desktop | The main screen: shareable note + private redacted note feeding a synthesis. |

## Quality bar

- Light theme unless the page defaults otherwise. No devtools, no scrollbars
  in the shot if avoidable, no cookie banners.
- The shot must show the **real UI with real copy**. If a screen looks
  broken or empty at that viewport, say so in the report instead of
  capturing a different screen — do not substitute a nicer screen.
- Do not retouch, redraw, or crop out real UI. The compose script crops
  and frames; if a shot needs a different crop, note it.
- PEERSPECT: if the quick start does not land on Discover, capture where
  it lands and say what happened — do not stage fake data.
