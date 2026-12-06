# Stativa — marketing site

The public landing page for Stativa: an embeddable video widget for a business's own website,
plus a review link and QR code that collects reviews across Trustpilot, Google and Facebook.

## What is here

```
index.html        the landing page (the authored source)
assets/panel.js   the live panel: Stativa's own widget, open small bottom-left, full screen on tap
assets/client/    the two stand-in video clips the panel plays
privacy.html      privacy page
terms.html        terms page
credits.html      photograph credits (one stand-in photograph is used; see below)
favicon.svg       the Stativa mark
assets/           the design kit: system.css, layout, motion, moments, effects, UI fragments,
                  assets/img (photographs), assets/icons (real brand marks)
PLAN.md           the page plan: kind, the dealt parts, the voice card, the section list
shots/            screenshots written by the design checks
.taste-skill/     check output and build state (not deployed)
```

The bubble in the bottom-right corner opens the product itself: a 9:16 panel with the video, a
line of text, a green action and a second button that branches to another clip, plus sound, pause,
back and close. `assets/panel.js` builds it when the visitor opens it, so the page carries only
the bubble. Two findings about that bubble are waived in `.taste-skill/waivers.json`, with reasons.

The page is plain HTML, CSS and ES modules. There is no build step: serving this folder over any
static host serves the site.

## Running it locally

Any static server rooted at this folder works, for example:

```
npx serve .
```

Open `http://localhost:3000/`.

## Before it goes live

- `assets/client/demo-1.mp4` and `assets/client/demo-2.mp4` (540x960, H.264) with their posters
  `demo-1.jpg` / `demo-2.jpg` — the two clips the panel plays: the opening one, and the one the
  "What does it cost?" button branches to. Both files today are stand-ins generated with ffmpeg
  from the licensed photograph `assets/img/photo-f116285951.webp` (credited in `credits.html`).
  Replace them with the real 9:16 talking-head clips and nothing else changes.
- `share.jpg` — the social card picture, the hero's own tile at 1200x630.
- The canonical URL in `index.html` (`<link rel="canonical">` is still a comment) and the
  `og:image` path, once the domain exists.
- A contact address: the FAQ's "Email us" and the privacy page both point at a company address
  that is not set yet.
- The sign-up flow behind "Start your free trial": every such button points at `#pricing` or
  `#contact` on this page today.

## The design system

The page is built with the house frontend kit under `assets/`. Nothing in `assets/` is edited by
hand: the checks compare it against the kit's own copy. Page-specific CSS lives in one `<style>`
block in `index.html` and only covers what sits inside a visual (the hero's website mock, the app
frame, the review card).
