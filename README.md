# MuSoci — Foundation Framework Child Site

**"Where Creators and Audiences Connect" · "Inspiring Tomorrow’s Icons"**

MuSoci LLC's streaming network and creator platform, migrated onto **Foundation Framework v2.2** (`earlalex/foundation`) using the **Core + Thin Site Overlay (`Option B`)** architecture.

## Architecture Highlights
- **Zero Core Forks:** `build.mjs` pulls Foundation Core (`earlalex/foundation`) at build time and overlays MuSoci's `site/`, `assets/`, `wrangler.json`, `_headers`, and `_redirects` into `./dist`.
- **93.6% Lighter Media & Lazy Video Playback:** All showcase videos are muted, fast-starting web H.264 MP4s (`0.19–1.63 MB`) paired with instant WebP posters (`9–78 KB`) and `IntersectionObserver` lazy playback—eliminating the 19-simultaneous-video startup stall and 829MP GPU overlay bottleneck.
- **Client-Ready Clean State:** All client-specific fields are centralized in [`site/client-config.js`](./site/client-config.js) with zero committed secrets and `isInstalled: false` ready for Foundation's 5-step Setup Wizard. See [`CLIENT_SETUP_CHECKLIST.md`](./CLIENT_SETUP_CHECKLIST.md).

## Commands
```bash
# Assemble deployable ./dist from Foundation Core + MuSoci overlay
npm run build

# Run overlay & asset verification tests
npm test
```
