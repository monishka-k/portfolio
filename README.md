# MONISHKA — Interactive Creative Portfolio

An editorial, experimental portfolio for **MONISHKA** — a creative who exists as a
designer, researcher and web developer at once. The whole site is built around one
visual language: **the brush is how MONISHKA designs, the pen is how MONISHKA researches,
the laptop is how MONISHKA builds.** Those three objects recur in the hero (as a real 3D WebGL scene), lead into the
three world sections, return in the contact footer — and are the story of the scroll.

Built with nearly zero dependencies: plain HTML, CSS and JavaScript, plus a vendored copy
of Three.js (`assets/vendor/three.min.js`, r149 UMD) for the hero scene. All type is
self-hosted (Fraunces, Space Grotesk, Space Mono). All artwork is hand-drawn inline SVG.

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Homepage: choreographed hero + the journey — DESIGN → RESEARCH → WEB DEV → WORK → ABOUT → EXPERIMENTS → CONTACT |
| `project.html` | Case-study template, filled from `js/project.js` data |

## Structure

```
assets/fonts/    self-hosted woff2 (Fraunces, Space Grotesk, Space Mono)
assets/vendor/   three.min.js (WebGL hero scene)
css/base.css     tokens (editorial palette), typography, cursor, utilities, reduced-motion
css/index.css    homepage sections
css/project.css  case-study page
js/scroller.js   smooth weighted scrolling + scroll-linked animation registry + split text
js/core.js       custom cursor, magnetic elements, menu overlay, nav, page transitions
js/index.js      section choreography — hero separation, sticky DESIGN/BUILD states,
                 pen board, about lines, experiments drift, contact tools
js/hero3d.js     WebGL hero — brush/pen/laptop in 3D, entrance choreography, parallax
js/project.js    project data + case-study renderer
tools/build-standalone.sh   inlines CSS/JS/fonts/three.js into single-file previews (.preview/)
```

## Color system

Warm cream `#F3EBDD` and deep ink navy `#101827` dominate. Electric coral `#FF5A5F` is the
moment-of-emphasis accent, acid chartreuse `#D8FF3E` is the unexpected interactive accent,
muted blue `#7C9FFF` adds secondary depth (blueprints, diagrams). Used deliberately —
never all at once.

## Running

No build step, no server required — open `index.html` directly, or serve the folder:

```bash
# any static server works, e.g.
npx serve .
```

## How the animation system works

- `js/scroller.js` implements a **weighted smooth scroll**: the page is translated with
  `transform: translate3d`, and a per-frame lerp gives it a fluid, slightly weighted feel.
  Scroll-linked animations register a range and an `update(progress, current)` callback
  that runs every frame — motion is tied to scroll *progress*, not just viewport entry.
- Because the wrapper is transformed rather than natively scrolled, sticky sections
  (DESIGN, WEB DEV) are **pinned manually** from the same registry — each stage is glued
  to the viewport while its section scrolls through the visual states.
- Layout is read once and cached (`docY`); every frame writes only `transform`/`opacity`
  (plus `stroke-dashoffset` for the drawn strokes), so it stays at 60 fps.
- Split-text, reveal-on-scroll and the section choreography all degrade gracefully:
  - **No JavaScript** → plain static page, everything visible.
  - **`prefers-reduced-motion: reduce`** → native scrolling, no parallax, no 3D scene,
    content visible.

## Previewing a single file

The preview app can only serve one HTML file, so `tools/build-standalone.sh` inlines the
CSS, JS, Three.js and base64 fonts into `.preview/index.html` and `.preview/project.html`.
Rebuild after editing:

```bash
bash tools/build-standalone.sh
```
