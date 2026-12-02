# Webflow live variable tuner — Scope

*Set up 2 December 2026 by Claude (Cowork), from Michael's brief of that date (`BRIEF.md`). Anything marked (inferred — confirm) is my reading, not something Michael has said.*

## Purpose
A panel that sits on a staged Webflow site and lets Michael change that site's Webflow variables on the fly: sliders and number boxes, applied live to the page, for each responsive mode (Base, 1280+, 1440+, 1920+, Tablet, Mobile (L), Mobile). He tries values by eye, then copies the changes out and has them written into Webflow.
*(Source: the brief, "What it is" and "Requirements".)*

It starts as a tool for the madewithpixels site's "Tuning" collection, but is built generic: it might become a shareable Webflow tool or a marketplace app.

## Principles
- **S-01 · Generic.** Nothing hard-coded to the madewithpixels site. The collection prefix, and anything else site-specific, is configuration. *(Brief.)*
- **S-02 · Staging only.** The panel shows only on `*.webflow.io` with `?tune` in the address, and never on a production domain. *(Brief, same idea as the Colour Lab.)*
- **S-03 · A preview, not a writer.** The browser can't write to Webflow. The panel previews live and copies the changes out; writing them into Webflow's mode columns is done through the Webflow MCP, and Michael publishes. *(Brief, "Output".)*
- **S-04 · The real window picks the mode.** Overrides are real media queries, so the actual window width decides which values apply, and resizing previews each breakpoint. *(Brief, "Apply overrides".)*
- **S-05 · Honest about what it can't read.** Where the page can't read a value (for example Webflow's stylesheet on its CDN), the panel says so rather than guessing. *(inferred — confirm)*

## In scope
- The floating panel: variable list with sliders and number boxes, units from the variable names, a mode switcher, copy-out, "keep changes on refresh".
- Finding the variables at run time from the site's custom properties.
- Reading each mode's published value (hidden same-origin frames, or another route that tests out).
- A pop-out window that stays full size while the page window is resized.
- Variables that scripts read at load: saving overrides and reloading, or live re-reading where a script supports it.
- Working out whether a Webflow app (Designer Extension plus Data API) could replace copy-and-paste. Research first, not a commitment.

## Out of scope
- Writing to Webflow from the browser panel.
- Production domains.
- Changing the madewithpixels site's own scripts. The one change the panel needs there (scripts reading variables from `<body>`, not `<html>`) belongs to that site's repo, as its own item.
- Anything other than Webflow variables (styles, classes, layout). *(inferred — confirm)*

## Success criteria (inferred — confirm)
- On a staged site, Michael opens `?tune`, drags a slider and sees the page change straight away, in the mode he chose.
- He can see and edit every mode, and resizing the window shows each breakpoint's values.
- "Copy changes" gives him, or his Claude, a list of changed values per mode that can be written into Webflow without retyping.
- It does nothing on the live domain.

## Open questions for Michael (not blocking)
- Is the Webflow app route worth pursuing before the panel is finished, or after? (R-009 is the research item.)
- Success criteria above: right, or what would you add?
