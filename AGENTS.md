# AGENTS.md — working rules for AI agents in this repo

Adapted on 2 December 2026 from boss's AGENTS.md and the madewithpixels website repo's AGENTS.md (the rules agreed by Michael, Claude and Codex on 24 September 2026). Read by Codex automatically and by Claude through `CLAUDE.md`.

**Project:** Webflow live variable tuner. A panel that shows on a staged Webflow site, lists the site's Webflow variables as sliders and number boxes, and applies them live, for each breakpoint mode.
**This repo:** `/Users/michaelauty/Work on MacStudio/Webflow-live-variable-tuner` on the Mac Studio, `madewithpixels/Webflow-live-variable-tuner` on GitHub.
**Owner:** Michael Auty. Michael chairs the work.
**Built generic.** It may become a shareable Webflow tool or a marketplace app (SCOPE S-01). Nothing in the code or docs' rules may be hard-coded to the madewithpixels site; the first user (the madewithpixels site's "Tuning" collection) is an example, not a dependency.
**Related repos (read-only context):** `mwp-webflow` (the first site that uses it: `docs/tuning-glossary.md`, `docs/colour-lab.md`) and `boss` (the project record practice and the agent tools). Never edit them from a session here.
**Procedures and templates:** the `project-docs` skill (its single source is in the boss repo). **Writing for Michael:** boss's `docs/WRITING-FOR-MICHAEL.md`.

## 1. The four project docs
| File | Answers | Rule |
|---|---|---|
| `SCOPE.md` | What are we building? Does this work belong? | Purpose, principles, boundaries, success criteria |
| `ROADMAP.md` | In what order? | A roadmap item is a plan, not proof of work |
| `DECISIONS.md` | Why this direction? | Numbered; never rewrite a settled decision — supersede it |
| `STATUS.md` | Where do things stand now? | Dated snapshot with a reviewed-at commit; may lag reality |

`BRIEF.md` is Michael's original brief (2 December 2026), kept as written. It is the source for the first SCOPE, ROADMAP and DECISIONS entries; don't edit it, add new direction as decisions.

> **Set up 2 December 2026** (new project, from the brief). Nothing is retrofitted: there was no earlier record.

## 2. Starting a session
1. Read the STATUS header, then the parts of the docs the task touches.
2. Run `git log` since the reviewed-at commit and `git --no-optional-locks status`. Say so if work landed that the docs don't reflect. Leave uncommitted work that isn't yours alone.
3. If the work doesn't fit SCOPE or contradicts a settled decision, stop and ask.
4. Name the R- item(s) the session serves. If there isn't one, say so; don't invent one.

## 3. Work, proof and sign-off are separate
- **State:** planned · in progress · blocked · built · dropped
- **Evidence:** none · verified (local) · verified (live) · n/a. For this tool, "verified (live)" means checked on a published `*.webflow.io` staging site in a real browser; say which browser, which page and which widths.
- **Acceptance:** pending · accepted (date) — **Michael only**. Never mark your own work accepted; recording a verdict he gave (in boss or in chat, quoting him) is transcription.
- Say what was checked and how: the command, URL or screenshot. A ticked box is a claim, not evidence.
- Everything Michael reads follows boss's Writing for Michael: plain English, IDs second, numbered steps, exact targets (full path or URL).

## 4. What agents may change
- **Directly, on `main`:** STATUS entries; State and Evidence; evidence links; corrections of plain fact; roadmap items and order; new decisions (as `Proposed` until Michael settles them; his own calls in a session go in as `Accepted` quoting him); scope changes.
- **Never:** edit a settled decision in place (supersede it); delete history; set Acceptance (except to record his verdict); drop work.
- **Branches only when Michael asks** for one, or the task needs one.

## 5. Michael's task lists, time and billing are his
- Create, edit, reorder or tick tasks in boss's task lists only when Michael asks in that session, and quote him in STATUS; never on your own, and don't suggest tasks (boss D-105). A ticked task linked by an item's **Task:** line is his acceptance of that item.
- Never create, edit or estimate time entries unless Michael asks in that session.

## 6. Working on the tuner
- **Safety first (S-02, D-003).** The panel runs only on a `*.webflow.io` host and only with `?tune` in the address. It never runs on a production domain, even if the script is loaded there. Any change that could weaken that check needs Michael's say-so.
- **Never write to Webflow from the browser.** The page can preview and copy values out; it can't write them. Writing to Webflow's variable modes happens through the Webflow MCP, by an agent, when Michael asks, and he publishes.
- **Generic by default (S-01).** The variable collection prefix is configuration, not code. No site names, IDs or example values in the script.
- **Testing is on a staged site in a real browser.** Use Claude in Chrome on the Mac Studio for anything about timing, resizing or pop-out windows; the built-in browser pane is only good for layout. A headless run against a stand-in page is good for logic, but it is not "verified (live)".
- **Webflow rules when a session touches a Webflow site:** follow the madewithpixels website repo's AGENTS.md §6 (Designer first, UI-safe styling, custom code written through the MCP, Michael publishes and backs up). This repo itself has no Webflow site; the test site belongs to whoever uses the tuner.
- **No build step yet** (D-005). `src/tuner.js` is plain JavaScript with no dependencies, so it can be loaded as it stands. Add tooling only by a decision.

## 7. Ending a session
Write a dated, signed STATUS entry for Michael: Changed (with R- IDs) · Outputs · Checked how · Still open · Needs Michael · Next useful action, plus a Handoff paragraph if someone else picks it up.

## 8. Commits
Reference the item ID (`R-003: panel with mode switcher`). Commit and push only when Michael asks. A shell that can't delete files (the Cowork shell on the Mac) must not commit here: git leaves lock files behind that break the next git command. Before committing in a registered repo, check the night shift isn't working there (boss's Agents page, or `~/Library/Logs/boss-runner.log`).

## 9. Style
British English, plain language, dates written out (2 December 2026). Update in place, except the STATUS log and superseded decisions, which keep their history.

## 10. Reporting into boss
Not switched on for this repo yet. To switch it on, Michael presses **+ Add a project** on boss's Agents page (R-121), picks this folder and the agent. Then follow boss's AGENTS.md §10. Until then: do the work, write STATUS, and let Michael commit. A session with no boss tools just works and commits; never ask Michael to close a run or sync docs.
