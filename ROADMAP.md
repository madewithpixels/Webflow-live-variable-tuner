# Webflow live variable tuner — Roadmap

*Set up 2 December 2026 by Claude (Cowork) from Michael's brief (`BRIEF.md`). Order follows the brief's two milestones. Exit criteria are the brief's words where it has them; guesses are marked (inferred — confirm). Nothing here has been built or accepted yet.*

## Milestone 1 — the panel
Goal: panel with the mode switcher, live editing of CSS-driven variables per breakpoint, and the copy-out list.

### R-001 · Panel switches on only where it should
**State:** in progress · **Evidence:** none · **Acceptance:** n/a (step — covered by R-003)
**Exit criteria:** runs only on `*.webflow.io` with `?tune`; does nothing on a production domain, in a frame, or without the flag. (S-02)
**Covers:** the guard in `src/tuner.js`

### R-002 · Find the variables from the page
**State:** in progress · **Evidence:** none · **Acceptance:** n/a (step — covered by R-003)
**Depends on:** R-001
**Exit criteria:** lists every `--_<collection>---<name>` custom property with a unit inferred from its name; collection prefix is configurable. Which discovery route works on a real staged site is recorded in STATUS (stylesheet rules, computed style, or fetching the CSS).

### R-003 · Edit CSS-driven variables live, per breakpoint
**State:** in progress · **Evidence:** none · **Acceptance:** pending
**Try:** On a staged site with `?tune` added, a panel appears; moving a slider changes the page at once, in the mode you chose, and resizing the window shows each breakpoint's values.
**Covers:** R-001, R-002, R-004, R-005, R-006
**Exit criteria:** one injected style block, one media query per Webflow breakpoint, strong enough selector; mode switcher with "the mode I'm in now"; wider-mode edits cascade to narrower modes with no value of their own.

### R-004 · Read each mode's published value
**State:** in progress · **Evidence:** none · **Acceptance:** n/a (step — covered by R-003)
**Depends on:** R-002
**Exit criteria:** the three routes in the brief are tried on a real staged site and the one that works is recorded (hidden same-origin frames at each breakpoint width first). The panel says plainly what it couldn't read. (S-05)

### R-005 · Copy changes out
**State:** in progress · **Evidence:** none · **Acceptance:** n/a (step — covered by R-003)
**Exit criteria:** "Copy changes" gives JSON of changed values per mode, in a shape an agent can write into Webflow's mode columns through the variable tool.

### R-006 · Keep changes on refresh
**State:** in progress · **Evidence:** none · **Acceptance:** n/a (step — covered by R-003)
**Exit criteria:** tick-box saves the changes in this browser's localStorage; unticking clears them.

### R-007 · Pop-out window
**State:** in progress · **Evidence:** none · **Acceptance:** pending
**Try:** Press the pop-out button: the panel moves to its own window, stays full size while you resize the page window, and comes back when closed.
**Exit criteria:** Chrome's Document Picture-in-Picture where available, a plain pop-up window otherwise. A preview frame at a chosen breakpoint width is a possible third option, not committed.

## Milestone 2 — variables read by scripts
### R-008 · Script-read variables follow the modes
**State:** planned · **Evidence:** none · **Acceptance:** pending
**Try:** (inferred — confirm) Changing a variable that a script reads at load changes the page after a reload, in the mode you chose; where the script re-reads, it changes live.
**Depends on:** R-003
**Exit criteria:** the panel saves overrides and reloads for scripts that read once; live where the script re-reads. Needs the madewithpixels site's reader (`MWP.tune`) to read `<body>`, not `<html>`; that change is a separate item in `mwp-webflow`, not this repo's.

## Research
### R-009 · Could a Webflow app replace copy-and-paste?
**State:** planned · **Evidence:** none · **Acceptance:** pending
**Try:** (inferred — confirm) A short written finding: whether a Designer Extension plus Data API app can read and write variables including modes, what the review rules are, and a recommendation.
**Exit criteria:** current Designer API and Data API variable endpoints and the app review rules checked from Webflow's own documentation. The live-on-the-page half still needs a script on the staged site, so the finding says what the app would and wouldn't replace.
