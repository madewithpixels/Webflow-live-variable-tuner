# Tuning panel: brief for the separate repo (2 Dec 2026)

*Michael's brief, kept as written on 2 December 2026. Don't edit it: new direction goes in DECISIONS.md.*

Michael is setting up a separate repo. It might become a shareable Webflow tool or a marketplace app, so build it generic (nothing hard-coded to the madewithpixels site).

## What it is
A floating or pop-out panel, shown only on `*.webflow.io` with `?tune` (same idea as the Colour Lab, claude/colour-lab-2026-11-27.md), that lists Webflow variables as sliders and number boxes and applies them live, per breakpoint mode.

## Requirements (from Michael)
* Tweak the Tuning collection's variables on the fly.
* Access the responsive modes (Base, 1280+, 1440+, 1920+, Tablet, Mobile (L), Mobile) so values can be set per breakpoint.
* Detachable window.

## Design notes
* Discover variables at runtime from `--_<collection>---<name>` custom properties; infer the unit from the name suffix (ms, s, px, vw, vh, pct, screens, "1 or 0"). Make the collection prefix configurable.
* Apply overrides by injecting one `<style>` block: one `@media` block per Webflow breakpoint (xxl >=1920, xl >=1440, large >=1280, base, medium <=991, small <=767, tiny <=478), selector strong enough to beat Webflow's body rules (`html body`, `!important` if needed). The real window width then picks the active set, so resizing previews each breakpoint. Webflow writes per-mode values on `<body>`, and `<html>` only gets Base.
* Mode switcher: edit a chosen mode, or "the mode I'm in now". Wider-mode edits cascade to narrower modes that have no value of their own.
* Reading each mode's published value: the page may not be able to read Webflow's stylesheet from its CDN (cross-origin). Options: (1) values supplied by Michael's Claude via the Webflow MCP and baked in or passed as JSON; (2) hidden same-origin iframes at each breakpoint width, reading `getComputedStyle(body)`; (3) fetch the CSS if the CDN allows it. Test which works first.
* Variables read by scripts at load (not CSS) only follow modes if the reader uses `<body>` not `<html>` (the MWP.tune change in claude/tuning-glossary.md), and only change live if they re-read, otherwise save overrides and reload.
* Output: "Copy changes" = JSON of changed values per mode. Michael's Claude can write them into the Webflow mode columns through the variable tool (it takes a mode id) and publish. The browser itself can't write to Webflow.
* Pop-out: a separate window (or Chrome Document Picture-in-Picture) stays full size while the page window is resized; an in-page panel gets squeezed. Possible third option: a preview frame at a chosen breakpoint width.
* Persistence: localStorage "keep changes on refresh" tick-box like the Colour Lab.
* Only on `*.webflow.io` + `?tune`; never on a production domain.

## Marketplace angle (to check, not decided)
A Webflow app (Designer Extension plus Data API with OAuth) could read and write variables, including modes, directly, which would replace copy-and-paste. The live-on-the-page half still needs a script on the staged site. Check the current Designer API / Data API variable endpoints and the app review rules before committing to that route.

## First milestone
Panel with the mode switcher, live editing of CSS-driven variables per breakpoint, and the copy-out list. Second: script-read variables (needs the MWP.tune body change).
