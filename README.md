# MuSoci

Official web platform for **MuSoci LLC** — fan-powered streaming and creator-fueled culture across music, films, podcasts, audiobooks, and live interactive broadcasts.

Built with zero-dependency native **Web Components (ES2024 modules)** and architected with **ProtectJS v3.1.0** for runtime boundary contracts, Zero-Proxy reactive state, and encapsulated services.

## Architecture Overview

- **ProtectJS v3.1.0 Core (`src/`)**
  - `src/protect.esm.js` — Vendored ProtectJS v3.1.0 ESM bundle.
  - `src/contracts.js` — Runtime schemas (`defineContract`, `createBoundary`, `validateBoundary`, `email()`, `oneOf()`, `minLength()`, `maxLength()`, `optional()`) for route navigation, contact form submissions, membership tier selection, and showcase items, plus `__Protect__` (`mode: 'fast'`) `ContactSubmissionService`.
  - `src/store.js` — Zero-Proxy typed reactive store (`createReactiveStore`), signals (`createSignal`), and derived computeds (`createComputed`) managing active route, menu drawer state, selected membership tier, and contact status.
  - `src/utils.js` — XSS-safe `escapeHtml()`, protocol-safe `sanitizeUrl()`, idempotent `defineCustomElement()`, and `prefersReducedMotion()` utilities.
- **Protected Client Router (`router.js`)**
  - `Router` wrapped in `__Protect__(true, ..., { mode: 'fast' })` with contract-validated navigation, URL hash syncing (`#home`, `#subscriptions`, `#submit-content`), safe error escaping, and automatic store synchronization.
- **Web Components (`components/` & `pages/`)**
  - `BaseComponent` (`components/base-component.js`) with automatic cleanup tracking (`trackCleanup`), `escapeHtml`, `sanitizeUrl`, and shadow-crossing `navigate()`.
  - Accessible `Navigation` (`aria-current="page"`, semantic `<nav>`, `Escape` dismissal, reactive store sync), `ContactForm` (inline ProtectJS validation, WCAG AA contrast, `role="alert"`/`aria-live="polite"`), and `SubscriptionCard` (escaped interpolation, safe price rendering, reactive tier selection).
  - Full pages preserved: `HomePage`, `SubscriptionsPage`, `SubmitContentPage`, plus static legal pages (`pages/privacy.html`, `pages/terms.html`, `pages/refund.html`, `pages/submit.html`) and all `media/` assets.

## Routes

| Route | Hash | Component |
| :--- | :--- | :--- |
| Home | `#home` | `<home-page>` |
| Subscriptions | `#subscriptions` | `<subscriptions-page>` |
| Submit Content | `#submit-content` | `<submit-content-page>` |

## Accessibility & CSS

- Skip-to-main-content link in `<musoci-app>` with focus transfer to `<main id="router-outlet">`.
- Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer role="contentinfo">`), `:focus-visible` outlines, and `aria-current="page"` tracking.
- Full `@media (prefers-reduced-motion: reduce)` support across `styles.css` and animated Shadow DOM components.

## Verification & Testing

Requires Node.js 20+:

```bash
node --check app.js
node --check router.js
node --test tests/architecture.test.mjs
```

To preview locally, serve the repository root with any static HTTP server (e.g., `npx serve .` or `python -m http.server 8080`).
