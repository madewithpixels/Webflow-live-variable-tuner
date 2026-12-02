# Webflow live variable tuner — Status
**Stage:** set up; milestone 1 (the panel) first draft written, not yet tried on a real staged site.
**Last updated:** 2 December 2026 — Claude (Cowork)
**Reviewed at commit:** none yet (the repo has no commits)
**Next action:** try `src/tuner.js` on a staged Webflow page with `?tune`, and record which way of reading each mode's published value works (R-004).
**Needs Michael:**
- Look at the first draft on a staged site (steps below), and tell me what to change.
- Commit when you want to: nothing is committed (the Cowork shell can't commit safely here).

## 2 December 2026 (night) — Claude (Cowork) with Michael — First test: folio sliders did nothing (R-003, R-008)
- **What you saw:** on your staging site the folio row opacity and folio fold height sliders left the page at 100%. (You've since set the opacity to 100 in Webflow.)
- **Likely cause:** your site's `MWP.tune` reads each variable from `<html>` (checked in the site-head snapshot of 25 November, line 98). My panel only overrode `<body>`, so a script reading `<html>` never saw the sliders. A script that reads once at load would also ignore live changes.
- **Changed:** the panel now overrides `html` as well as `html body` (D-008). After each slider move the status line shows what the panel set and what `body` and `html` actually report, so you can see whether the page took it. A **Reload** button re-runs the page with your saved changes from the start, for scripts that read once.
- **Not confirmed:** I couldn't find those two folio variables in the glossary or the 25 November snapshots, so I don't know whether the folio code reads them in a script or in CSS. If a slider still does nothing after Reload, the status line will say whether `body` and `html` took the value; send me that line.
- **Checked how:** syntax check only. Not run again in a browser.
- **Needs Michael:** reload the tuner on staging (paste the new `src/tuner.js` into the console again), try the folio fold height slider, then press Reload, and tell me what the status line says.

## 2 December 2026 (evening) — Claude (Cowork) with Michael — Project docs set up, first draft of the panel (R-001 to R-007)
- **Changed:** this repo had nothing in it. I added the boss working practice: `AGENTS.md`, `CLAUDE.md`, `SCOPE.md`, `ROADMAP.md` (R-001 to R-009), `DECISIONS.md` (D-001 to D-007), this file, and `BRIEF.md` (your brief, unedited). I also wrote `src/tuner.js` and a short `README.md`.
- **What the draft does:** the guard (staging host plus `?tune`, not in a frame); finds the variables from the page; a mode switcher including "the mode I'm in now"; sliders and number boxes with units from the names; one injected style block with a media query per Webflow breakpoint; modes without their own value follow their parent; "Copy changes" as JSON per mode; "Keep changes on refresh"; "Read published values" using hidden same-origin frames at each breakpoint width; a pop-out window (Chrome's Picture-in-Picture where there is one, a pop-up otherwise).
- **Not built yet:** variables that scripts read at load (R-008) and the Webflow app research (R-009). The "preview frame at a chosen width" idea is not started.
- **Checked how:** the script passes a syntax check, and a stand-in page in a headless test (jsdom) showed: the panel stays off on a non-Webflow host and on a Webflow host without `?tune`; it appears on `x.webflow.io/?tune`; it found three variables with the right units; moving a slider wrote the right media query for each breakpoint; a Tablet edit carried down to the two narrower modes and left the wider ones alone; "Copy changes" gave the right JSON. Evidence is **verified (local)** at best, and only for that logic. Nothing about a real browser, real Webflow CSS, resizing, the frames or the pop-out has been checked.
- **Not checked:** whether Webflow's stylesheet can be read or fetched from its CDN (the brief's open question); whether the frames read each mode's values; the pop-out in Chrome; `html body` plus `!important` beating a real site's rules; the cascade guess below.
- **Decision I made for you to confirm:** how modes inherit (D-007, Proposed). I read "wider-mode edits cascade to narrower" as Webflow's own chain (Base feeds 1280+, 1440+ and 1920+; Base also feeds Tablet, then Mobile (L), then Mobile). Say if you meant something simpler.
- **Still open:** the madewithpixels site's script reader still reads `<html>`, so milestone 2 needs that change made in `mwp-webflow` first.
- **Needs Michael:** see the header.
- **Next useful action:** try it. Steps: 1. Open Chrome on the Mac Studio and go to your staging site, `https://madewithpixels-dev.webflow.io/?tune`. 2. The panel only appears if the script is on the page: paste `~/Work on MacStudio/Webflow-live-variable-tuner/src/tuner.js` into the browser console (Developer Tools, Console), press Return, and it should appear at the top right. 3. Press **Read published values**, then drag a slider. Tell me what the status line says.
- **Handoff:** for whoever continues. Read `BRIEF.md`, then `src/tuner.js` top to bottom (one file). The honest unknowns are listed under "Not checked". Don't commit if the Cowork shell can't delete files; leave it to Michael.
