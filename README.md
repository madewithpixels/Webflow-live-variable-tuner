# Webflow live variable tuner

A panel for staged Webflow sites. It lists a collection's Webflow variables as sliders and number boxes, applies them live to the page for each responsive mode, and copies the changed values out so they can be written into Webflow. It only previews; it never writes to Webflow.

Runs only on `*.webflow.io` with `?tune` in the address, never on a production domain, never in a frame.

## Project record
`BRIEF.md` (Michael's brief) · `SCOPE.md` · `ROADMAP.md` · `DECISIONS.md` · `STATUS.md` · rules for agents in `AGENTS.md`.

## Trying it (milestone 1, not yet tested on a real staged site)
1. Load `src/tuner.js` on a staged page through the loader in `docs/loading.md` (served from jsDelivr, pinned to a commit). For a quick test, paste the file into the browser console.
2. Open the page with `?tune` added (`?tune=<collection>` to name the collection; the default is `tuning`).
3. Pick a mode, move a slider. Resize the window to see each breakpoint.

Variables are found from custom properties named `--_<collection>---<name>`; the unit comes from the name's ending (`ms`, `s`, `px`, `vw`, `vh`, `pct`, `screens`, `1 or 0`).

Configuration, set before the script loads: `window.WFTUNE = { collection: 'tuning', extraHosts: [] }` (`extraHosts` is for local development only).
