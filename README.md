# MAYA — Interactive Creative Portfolio

An experimental, editorial personal portfolio for **MAYA** — a creative who exists as a
writer, designer, developer and researcher at once. The whole site is built around one
metaphor: **MAYA is armed with three tools — the pen creates worlds, the sword fights for
ideas, the laptop builds them.**

Built with zero dependencies: plain HTML, CSS and JavaScript. All type is self-hosted
(Fraunces, Space Grotesk, Space Mono). All artwork — the hero illustration, project
previews, case-study visuals — is hand-drawn inline SVG.

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Homepage: hero + three worlds + selected work + about + footer |
| `project.html` | Case-study template, filled from `js/project.js` data |

## Structure

```
assets/fonts/    self-hosted woff2 (Fraunces, Space Grotesk, Space Mono)
css/base.css     tokens, typography, cursor, utilities, reduced-motion
css/index.css    homepage sections
css/project.css  case-study page
js/scroller.js   smooth weighted scrolling + scroll-linked animation registry + split text
js/core.js       custom cursor, magnetic elements, menu overlay, nav, page transitions
js/index.js      hero choreography, horizontal sword track, pinned about, parallax
js/project.js    project data + case-study renderer
tools/build-standalone.sh   inlines CSS/JS/fonts into single-file previews (.preview/)
```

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
- Layout is read once and cached (`docY`); every frame writes only `transform`/`opacity`,
  so it stays at 60 fps.
- Split-text, reveal-on-scroll and horizontal sections all degrade gracefully:
  - **No JavaScript** → plain static page, everything visible.
  - **`prefers-reduced-motion: reduce`** → native scrolling, no parallax, content visible.

## Previewing a single file

The preview app used during development can only serve one HTML file, so
`tools/build-standalone.sh` inlines the CSS, JS and base64 fonts into
`.preview/index.html` and `.preview/project.html`. Rebuild after editing:

```bash
bash tools/build-standalone.sh
```
