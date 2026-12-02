# Webflow live variable tuner — Decisions

*Set up 2 December 2026 by Claude (Cowork), harvested from Michael's brief (`BRIEF.md`). Status words are fixed: Proposed · Accepted · Superseded by D-nnn · Rejected. Nuance goes on a Qualifier line.*

## D-001 · Build it generic
**Status:** Accepted
**Qualifier:** Michael, in the brief of 2 December 2026
**Date:** 2 December 2026
**Source:** BRIEF.md, first paragraph.
Nothing is hard-coded to the madewithpixels site. The collection prefix and anything else site-specific is configuration.
**Rationale:** it might become a shareable Webflow tool or a marketplace app.
**Consequence:** the Tuning collection of the madewithpixels site is the first user, not a dependency.

## D-002 · The project record lives in this repo
**Status:** Accepted
**Qualifier:** technical — settled by Claude (Cowork), 2 December 2026, under D-096 (boss); Michael can reopen it
**Date:** 2 December 2026
**Source:** Michael's message of 2 December 2026 ("create the document structure for boss agents onboarding").
SCOPE, ROADMAP, DECISIONS and STATUS, plus AGENTS.md and CLAUDE.md, sit in this repo beside the code, as in `mwp-webflow`.

## D-003 · Staging only, flag required
**Status:** Accepted
**Qualifier:** Michael, in the brief of 2 December 2026
**Date:** 2 December 2026
**Source:** BRIEF.md, "Only on `*.webflow.io` + `?tune`; never on a production domain."
The panel switches on only on a `*.webflow.io` host with `?tune` in the address, and never on a production domain.

## D-004 · The browser previews; an agent writes to Webflow
**Status:** Accepted
**Qualifier:** Michael, in the brief of 2 December 2026
**Date:** 2 December 2026
**Source:** BRIEF.md, "Output".
The panel's output is "Copy changes": JSON of changed values per mode. Michael's Claude writes them into Webflow's mode columns through the variable tool (which takes a mode id) and Michael publishes. The browser itself never writes to Webflow.

## D-005 · Plain script, no build step yet
**Status:** Accepted
**Qualifier:** technical — settled by Claude (Cowork), 2 December 2026, under D-096 (boss); Michael can reopen it
**Date:** 2 December 2026
`src/tuner.js` is one dependency-free file that loads as it stands. Tooling (a bundler, a minified `dist/`) is added only by a later decision.
**Rationale:** the first milestone is one script; the Colour Lab's build settings can be copied when it is worth having one.

## D-006 · Overrides are real media queries on `html body`
**Status:** Accepted
**Qualifier:** Michael's design note in the brief (2 December 2026); the exact breakpoints and selector are technical — settled by Claude (Cowork), under D-096 (boss)
**Date:** 2 December 2026
**Source:** BRIEF.md, "Apply overrides".
One injected `<style>` block holds one `@media` rule per Webflow breakpoint (1920+, 1440+, 1280+, Base, Tablet ≤991, Mobile (L) ≤767, Mobile ≤478). The selector is `html body` with `!important`, so it beats Webflow's own body rules. The real window width picks the active set.
**Consequence:** the window width, not a setting in the panel, decides what you see; the mode switcher decides which mode your edits go into.

## D-007 · Modes inherit along Webflow's chain
**Status:** Proposed
**Qualifier:** technical — written by Claude (Cowork), 2 December 2026; the brief says "wider-mode edits cascade to narrower modes that have no value of their own" and this is my reading of it (inferred — confirm)
**Date:** 2 December 2026
Webflow's chain: Base feeds 1280+, which feeds 1440+, which feeds 1920+; Base also feeds Tablet, which feeds Mobile (L), which feeds Mobile. A mode with no value of its own takes its parent's. The panel treats a mode as having its own value when its published value differs from its parent's; where the published values haven't been read, it assumes every mode inherits.
**Rationale:** matches how Webflow itself cascades modes; the "differs from its parent" test is a heuristic and can be wrong when a mode deliberately sets the same value as its parent.

## D-008 · Overrides go on `html` as well as `html body`
**Status:** Accepted
**Qualifier:** technical — settled by Claude (Cowork), 2 December 2026, under D-096 (boss); Michael can reopen it. Supersedes the selector part of D-006 (D-006's breakpoints stand).
**Date:** 2 December 2026
**Source:** Michael's first test on the madewithpixels staging site, 2 December 2026: sliders for two folio variables had no effect. The site's `MWP.tune` reads each variable from `<html>`, so body-only overrides were invisible to scripts.
The injected rule is `html, html body { … !important }` inside each breakpoint's media query.
**Rationale:** CSS that uses a variable still sees the body value (Webflow's own per-mode values sit on `<body>`); scripts that read `<html>` now see the override too, per breakpoint, the next time they read.
**Consequence:** a script that reads once at load still needs a reload (the panel's Reload button). This makes part of R-008 reachable without changing the site's reader first; the reader change is still needed for the *published* per-mode values to reach scripts.
