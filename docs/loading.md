# Loading the tuner on a staged site

The tuner is served from this repo through jsDelivr, so nothing needs pasting into the console.

## The loader
Add this as one script in the site's footer code (or as a registered script). It checks the address first, so on the live domain, or without `?tune`, nothing is downloaded.

```js
try{if(/\.webflow\.io$/.test(location.hostname)&&/[?&]tune(=|&|$)/.test(location.search)){var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/gh/madewithpixels/Webflow-live-variable-tuner@048240c/src/tuner.js';document.head.appendChild(s)}}catch(e){}
```

## Updating it
Pin to a commit, not `@main`: jsDelivr caches branch names for hours. To take a new version, push the commit, then change the short commit in the loader and publish the site.

To pick another collection than `tuning`, open the page with `?tune=<collection>`.

## Where it is registered
madewithpixels site (Webflow site ID `683cced100c63d0f60a847a3`): registered inline script `tunerloader` 0.0.1, applied in the site footer (2 December 2026). Currently pinned to `048240c`.
