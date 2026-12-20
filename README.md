# MuSoci — Independent Creator & Streaming Network (Foundation Child Site)

**"Where Creators and Audiences Connect" · "Inspiring Tomorrow’s Icons"**

Official web platform for **MuSoci LLC**, an independent entertainment and creator-monetization streaming network distributing original programming across **Roku, Amazon Fire TV, iOS (*Indie Talent Network*), and Web**.

Migrated onto **Foundation Framework v2.2** (`earlalex/foundation`) using the **Core + Thin Site Overlay (`Option B`)** architecture and staged in a **Clean-Slate Client-Ready State (`isInstalled: false`)** so MuSoci LLC's production credentials and media storage can be connected without modifying Foundation Core.

---

## Platform Overview

### 1. Nine-Category Streaming Showcase
The MuSoci homepage (`site/home-template.js`) presents nine independent programming verticals with instant WebP posters and lazy-loaded video previews:
- **Artist Showcases** *(Music)* · **New Music** *(Curated Independent Playlists)*
- **Movies** *(Independent Film)* · **Original Series** *(Network Premieres)*
- **Live Streaming** *(Real-Time Broadcasts)* · **Pay Per View** *(On-Demand & Live Events)*
- **Podcasts** *(Unfiltered Conversations)* · **Audiobooks** *(Spoken Stories)* · **Do It Yourself** *(Instructional)*

### 2. Seven-Tier Viewer & Creator Membership Catalog
Registered into Foundation's commerce engine via the `shop_catalog` hook in `site/site.js` (replacing Foundation Core's starter demo items) with automatic **Test vs. Live Stripe Price ID** switching controlled by `site/client-config.js`:

| Plan | Category | Price | Highlights |
| :--- | :--- | :---: | :--- |
| **MuSocÍ Free Discovery Pass** | Viewer Passes | Free | Intro gateway to music, movies, and network energy |
| **MuSocÍ Member** | Viewer Passes | \$2.99 / mo | Exclusive content + FanDelirious video messages, requests & Prime Time voting |
| **Eros Ladder** | Viewer Passes | \$3.99 / mo | Curated after-dark adult entertainment channel |
| **Playlister** | Creator Memberships | \$29.99 / yr | Unlimited music/video submissions, fan ratings, monthly analytics, royalties & Roku/Fire TV/iOS broadcast |
| **MuSocÍ Creator's Club** | Creator Memberships | \$49.99 / mo | Dedicated VOD channel on Roku, Fire TV & iOS with PPV monetization, livestreams & fan tools |
| **Eros Ladder VIP Creator** | Creator Memberships | \$9.99 / mo | Unlimited submissions, featured slots & monthly subscriber profit-sharing pool |
| **FanDelirious Add-On** | Creator Add-Ons | \$4.99 / mo | Direct creator-to-fan personalized prompts, Q&A requests & live interaction |

### 3. Performance Engineering (93.6% Lighter Media)
- **Media Optimization:** Compressed the full media library from **`186.34 MB` down to `11.86 MB`** (web-optimized muted H.264 MP4 loops at `0.19–1.63 MB` paired with `9–78 KB` WebP posters).
- **Zero-Stall Playback:** Replaced eager loading of 19 simultaneous videos and an oversized GPU overlay bottleneck with `IntersectionObserver`-driven lazy playback (`site/theme.js`), keeping initial paint lightweight and responsive.
- **Case-Normalized Linux Assets:** All `assets/videos/`, `assets/posters/`, and `assets/images/` paths are strictly lowercase for reliable Cloudflare Pages / Linux CDN delivery.

---

## Architecture (Foundation v2.2 Thin Overlay — Option B)

`build.mjs` pulls Foundation Core (`earlalex/foundation`) at build time (or uses a local `FOUNDATION_LOCAL_PATH` / sibling checkout in dev) and overlays MuSoci's `site/`, `assets/`, `wrangler.json`, `_headers`, and `_redirects` into `./dist` with **zero core forks**.

### Enabled Foundation Modules (`site/client-config.js`)
- **Enabled:** Shop/Memberships, Events, Podcast, Video Portal, Live Streaming, Photo Gallery, Web Radio Player (*MuSoci Indie Rotation*), Chat Widget, AI Spark Agent, and Marketing Workflows.
- **Disabled by Default:** Education, Docs, Imagen AI Generator, Dummy Data Generator, Google Reviews, AdSense, Web3 Checkout, VA Hub, Security Scanners, and Telephony.

---

## Project Structure

```text
musoci/
├── build.mjs                          # Foundation v2.2 Option B overlay builder (`./dist`)
├── package.json                       # `npm run build`, `npm run sync-core`, `npm test`
├── wrangler.json                      # Cloudflare Pages config (`./dist` + `AI` binding; zero secrets)
├── _headers / _redirects              # Cache/security headers & SPA routing rules
├── CLIENT_SETUP_CHECKLIST.md          # Step-by-step client fill-in, Drive upload & deployment checklist
├── site/
│   ├── client-config.js               # Single source of truth for TODO(client) identity, links, Stripe IDs & module flags
│   ├── preload.js                     # Synchronous pre-boot hydrator (`isInstalled: false` clean slate)
│   ├── site.js                        # Overlay controller (`shop_catalog` filter & Test/Live Stripe resolver)
│   ├── home-template.js               # 9-category showcase & 7-tier membership markup/data
│   ├── theme.js                       # MuSoci Electric Dark styling & IntersectionObserver lazy-video controller
│   ├── theme.css                      # MuSoci visual palette, cards & responsive layout styles
│   └── favicon.png / apple-touch-icon.png
├── assets/
│   ├── images/                        # WebP membership/section graphics & partner/social logos
│   ├── posters/                       # Instant-load WebP posters for all 10 videos
│   └── videos/                        # Optimized muted H.264 MP4 loops (lowercase filenames)
└── tests/
    └── foundation-overlay.test.mjs    # Automated overlay contract, config & asset verification tests
```

---

## Local Commands

```bash
# Assemble deployable ./dist from Foundation Core + MuSoci overlay
npm run build

# Verify overlay modules, client-config clean state, and asset references
npm test
```

---

## Client Onboarding & Cloudflare Pages Deployment

Full step-by-step instructions live in [**`CLIENT_SETUP_CHECKLIST.md`**](./CLIENT_SETUP_CHECKLIST.md):

1. **Fill In Client Details:** Replace all `TODO(client)` placeholders in [`site/client-config.js`](./site/client-config.js) (custom domain, admin/support emails, business address, Roku/Fire TV store links, and public Stripe Test/Live Price IDs).
2. **Upload Media to MuSoci's Google Workspace Shared Drive:** Upload the pre-organized `01_Branding_&_Site_Assets` through `07_Corporate_Binder` media pack into MuSoci's Google Workspace Shared Drive (`MuSoci Master Storage`) and grant the GCP Service Account **Content Manager** access.
3. **Deploy on Cloudflare Pages:**
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Required Encrypted Secret:** `FOUNDATION_GITHUB_TOKEN` (fine-grained read-only Contents PAT for private `earlalex/foundation`).
   - **Zero-Secret Rule:** Never commit API keys or add a `"vars"` block to `wrangler.json`.
4. **Complete Setup Wizard:** Open the live Cloudflare Pages URL to run Foundation's **5-Step Zero-Secret Master Setup Wizard** and connect Firebase, Google Workspace Drive / Cloudflare R2 (`MEDIA_BUCKET`), Stripe, Resend, and Gemini secrets.
