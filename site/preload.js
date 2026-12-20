/**
 * site/preload.js — Synchronous Pre-Boot Hydrator for MuSoci on Foundation v2.2
 *
 * Seeds the MuSoci Electric Dark theme (#2082C5 Deep Blue x #A12B91 Magenta Purple x #000000)
 * and baseline brand identity before ./index.js boots (Zero FOUC).
 * Leaves `isInstalled: false` by default so Foundation's 5-Step Setup Wizard launches cleanly
 * for filling in client credentials (Firebase, Stripe, Google Workspace Shared Drive, R2).
 * Zero secrets are stored here.
 */
(function hydrateMusociClientTheme() {
  try {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;

    const THEME_SEED_KEY = 'musoci_theme_hydrated_v1';
    const HANDOFF_GUARD_KEY = 'foundation_handoff_clean_mode';

    const params = new URLSearchParams(window.location.search || '');
    if (params.get('fresh') === '1' || sessionStorage.getItem(HANDOFF_GUARD_KEY) === 'true') {
      document.documentElement.removeAttribute('data-foundation-theme');
      return;
    }

    const MUSOCI_THEME = {
      name: 'MuSoci Electric Dark',
      colors: {
        primary: '#2082C5',
        primaryHover: '#2B95DE',
        surface: '#0C0F16',
        surfaceAlt: '#131824',
        background: '#000000',
        textPrimary: '#FFFFFF',
        textSecondary: '#C8D0DC',
        border: '#242B3A',
        accent: '#A12B91',
        danger: '#FF453A'
      },
      typography: {
        fontFamily: "'Open Sans', system-ui, -apple-system, sans-serif",
        fontSizeBase: '16px',
        headingWeight: '700',
        primaryFont: 'Poppins',
        bodyFont: 'Open Sans',
        accentFont: "'Montserrat', system-ui, sans-serif"
      },
      layout: {
        borderRadius: '12px',
        containerMaxWidth: '1320px',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.65)'
      }
    };

    const MUSOCI_BASELINE_CONFIG = {
      siteTitle: 'MuSoci',
      siteTagline: 'Where Creators and Audiences Connect',
      siteDomain: window.location.origin,
      // Keep false until client credentials are configured via Foundation Setup Wizard
      isInstalled: false,
      siteLogo: {
        src: './assets/images/logos/musoci-logo.png',
        alt: 'MuSoci'
      },
      site: {
        isConfigured: false,
        companyName: 'MuSoci LLC',
        siteName: 'MuSoci'
      },
      chatbot: {
        enabled: true,
        name: 'MuSoci Concierge',
        systemPrompt:
          'You are the official concierge for MuSoci (MuSoci LLC) — "Where Creators and Audiences Connect" and "Inspiring Tomorrow\'s Icons". Help visitors explore independent music, artist showcases, movies, podcasts, audiobooks, live streaming, FanDelirious audience voting, Viewer Passes (Free Discovery Pass, MuSoci Member $2.99/mo, Eros Ladder $3.99/mo), Creator Memberships (Playlister $29.99/yr, Creator\'s Club $49.99/mo, Eros Ladder VIP $9.99/mo), and submitting content via /contact.',
        welcomeMessage:
          'Welcome to MuSoci — Where Creators and Audiences Connect! Ask about streaming, FanDelirious, Viewer Passes, or Creator Memberships.'
      },
      features: {
        shop: true,
        events: true,
        education: false,
        podcast: true,
        docs: false,
        videoPortal: true,
        liveStreaming: true,
        photoGallery: true,
        webRadioPlayer: true,
        chatWidget: true,
        aiSparkAgent: true,
        imagenAiGenerator: false,
        dummyDataGenerator: false,
        googleReviews: false,
        adSenseUnits: false,
        web3CryptoCheckout: false,
        vaHub: false,
        marketingWorkflows: true,
        securityScanners: false,
        telephony: false
      },
      businessProfile: {
        isConfigured: false,
        legalName: 'MuSoci LLC',
        dba: 'MuSoci',
        entityType: 'streaming_network',
        tagline: 'Where Creators and Audiences Connect — Inspiring Tomorrow’s Icons.'
      },
      footer: {
        brand: {
          show: true,
          title: 'MuSoci',
          tagline: 'Fan-powered streaming and creator-fueled culture across music, films, podcasts, audiobooks, and live experiences.'
        }
      }
    };

    const existingThemeRaw = localStorage.getItem('foundation_theme_config');
    let shouldSeedTheme = !existingThemeRaw;
    if (existingThemeRaw) {
      try {
        const parsed = JSON.parse(existingThemeRaw);
        if (!parsed?.name || parsed.name === 'Foundation Default') shouldSeedTheme = true;
      } catch {
        shouldSeedTheme = true;
      }
    }

    if (shouldSeedTheme || !localStorage.getItem(THEME_SEED_KEY)) {
      localStorage.setItem('foundation_theme_config', JSON.stringify(MUSOCI_THEME));
      document.documentElement.setAttribute('data-foundation-theme', 'musoci');
    } else {
      try {
        const parsed = JSON.parse(localStorage.getItem('foundation_theme_config') || '{}');
        if (parsed?.name === 'MuSoci Electric Dark') {
          document.documentElement.setAttribute('data-foundation-theme', 'musoci');
        }
      } catch {}
    }

    if (!localStorage.getItem(THEME_SEED_KEY)) {
      let existingCfg = {};
      try {
        existingCfg = JSON.parse(localStorage.getItem('foundation_config') || '{}');
      } catch {}

      const merged = {
        ...MUSOCI_BASELINE_CONFIG,
        ...existingCfg,
        siteTitle: existingCfg.siteTitle && existingCfg.siteTitle !== 'Foundation' ? existingCfg.siteTitle : MUSOCI_BASELINE_CONFIG.siteTitle,
        siteTagline: existingCfg.siteTagline || MUSOCI_BASELINE_CONFIG.siteTagline,
        siteLogo: existingCfg.siteLogo?.src ? existingCfg.siteLogo : MUSOCI_BASELINE_CONFIG.siteLogo,
        features: { ...MUSOCI_BASELINE_CONFIG.features, ...(existingCfg.features || {}) },
        chatbot: { ...MUSOCI_BASELINE_CONFIG.chatbot, ...(existingCfg.chatbot || {}) },
        businessProfile: { ...MUSOCI_BASELINE_CONFIG.businessProfile, ...(existingCfg.businessProfile || {}) },
        footer: { ...MUSOCI_BASELINE_CONFIG.footer, ...(existingCfg.footer || {}) }
      };

      localStorage.setItem('foundation_config', JSON.stringify(merged));
      localStorage.setItem(THEME_SEED_KEY, 'true');
    }

    // Mount synchronous pre-paint branded loading screen so Foundation Core never flashes before assets load
    mountSiteBootLoader();
  } catch (err) {
    console.warn('[MuSoci Preload]: Hydrator warning:', err);
  }

  function mountSiteBootLoader() {
    if (typeof document === 'undefined' || document.getElementById('site-boot-loader')) return;

    const startedAt = Date.now();
    const MIN_DISPLAY_MS = 220;
    const MAX_WAIT_MS = 3800;

    document.documentElement.classList.add('site-booting');
    document.documentElement.setAttribute('aria-busy', 'true');

    const styleEl = document.createElement('style');
    styleEl.id = 'site-boot-loader-style';
    styleEl.textContent = `
      html.site-booting {
        background: #000000 !important;
        overflow: hidden !important;
      }
      html.site-booting > body {
        opacity: 0 !important;
        pointer-events: none !important;
      }
      #site-boot-loader {
        position: fixed;
        inset: 0;
        z-index: 2147483647;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 1.1rem;
        padding: 2rem;
        background:
          radial-gradient(circle at 38% 36%, rgba(32, 130, 197, 0.22) 0%, transparent 48%),
          radial-gradient(circle at 64% 62%, rgba(161, 43, 145, 0.2) 0%, transparent 48%),
          #000000;
        color: #ffffff;
        font-family: 'Poppins', 'Open Sans', system-ui, -apple-system, sans-serif;
        text-align: center;
        opacity: 1;
        visibility: visible;
        transition: opacity 0.38s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.38s ease;
      }
      #site-boot-loader.is-dismissed {
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
      }
      #site-boot-loader .sbl-brand {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.75rem;
      }
      #site-boot-loader .sbl-logo {
        height: 58px;
        width: auto;
        max-width: min(240px, 68vw);
        object-fit: contain;
        filter: drop-shadow(0 8px 28px rgba(32, 130, 197, 0.35));
      }
      #site-boot-loader .sbl-wordmark-fallback {
        display: none;
        font-size: clamp(1.5rem, 4vw, 2.1rem);
        font-weight: 800;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        background: linear-gradient(90deg, #2b95de, #a12b91);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }
      #site-boot-loader .sbl-tagline {
        font-size: 0.72rem;
        font-weight: 600;
        letter-spacing: 0.22em;
        text-transform: uppercase;
        color: #c8d0dc;
        margin: 0;
      }
      #site-boot-loader .sbl-track {
        width: min(200px, 56vw);
        height: 2.5px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.14);
        overflow: hidden;
        position: relative;
        margin-top: 0.25rem;
      }
      #site-boot-loader .sbl-bar {
        position: absolute;
        inset: 0 auto 0 0;
        width: 46%;
        border-radius: 999px;
        background: linear-gradient(90deg, transparent, #2082c5, #a12b91, transparent);
        animation: sbl-sweep 1.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
      }
      @keyframes sbl-sweep {
        0% { transform: translateX(-110%); }
        100% { transform: translateX(250%); }
      }
      @media (prefers-reduced-motion: reduce) {
        #site-boot-loader { transition: opacity 0.15s ease, visibility 0.15s ease; }
        #site-boot-loader .sbl-bar { animation: none; width: 100%; background: linear-gradient(90deg, #2082c5, #a12b91); opacity: 0.85; }
      }
    `;
    (document.head || document.documentElement).appendChild(styleEl);

    const loader = document.createElement('div');
    loader.id = 'site-boot-loader';
    loader.setAttribute('role', 'status');
    loader.setAttribute('aria-live', 'polite');
    loader.setAttribute('aria-label', 'Loading MuSoci');
    loader.innerHTML = `
      <div class="sbl-brand">
        <img class="sbl-logo" src="./assets/images/logos/musoci-logo.png" alt="MuSoci" decoding="async" fetchpriority="high" />
        <span class="sbl-wordmark-fallback">MuSocÍ</span>
        <p class="sbl-tagline">Where Creators and Audiences Connect</p>
      </div>
      <div class="sbl-track" aria-hidden="true"><div class="sbl-bar"></div></div>
    `;
    const logoImg = loader.querySelector('.sbl-logo');
    const fallbackEl = loader.querySelector('.sbl-wordmark-fallback');
    if (logoImg && fallbackEl) {
      logoImg.addEventListener('error', () => {
        logoImg.style.display = 'none';
        fallbackEl.style.display = 'block';
      }, { once: true });
    }
    document.documentElement.appendChild(loader);

    let dismissed = false;
    let routeReady = false;
    let routeReadyTimer = null;
    let appObserver = null;

    const waitForWindowLoad = () =>
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));

    const waitForFonts = () =>
      document.fonts && document.fonts.ready ? document.fonts.ready.catch(() => {}) : Promise.resolve();

    const waitForVisibleImages = () => {
      const imgs = Array.from(document.querySelectorAll('#global-header img, #app img, #global-footer img'));
      const vh = window.innerHeight || 900;
      const critical = imgs.filter((img) => {
        if (!img.getAttribute('src')) return false;
        const loadingAttr = (img.getAttribute('loading') || '').toLowerCase();
        if (loadingAttr !== 'lazy') return true;
        try {
          const rect = img.getBoundingClientRect();
          return rect.height > 0 && rect.top < vh * 1.25;
        } catch {
          return false;
        }
      });
      if (critical.length === 0) return Promise.resolve();
      return Promise.all(
        critical.map((img) => {
          if (img.complete) {
            return typeof img.decode === 'function' ? img.decode().catch(() => {}) : Promise.resolve();
          }
          return new Promise((resolve) => {
            const done = () => {
              img.removeEventListener('load', done);
              img.removeEventListener('error', done);
              resolve();
            };
            img.addEventListener('load', done, { once: true });
            img.addEventListener('error', done, { once: true });
          });
        })
      );
    };

    const dismissLoader = () => {
      if (dismissed) return;
      dismissed = true;
      clearTimeout(failsafeTimer);
      if (routeReadyTimer) clearTimeout(routeReadyTimer);
      if (appObserver) {
        appObserver.disconnect();
        appObserver = null;
      }
      document.documentElement.classList.remove('site-booting');
      document.documentElement.removeAttribute('aria-busy');
      requestAnimationFrame(() => {
        loader.classList.add('is-dismissed');
        setTimeout(() => {
          loader.remove();
          styleEl.remove();
        }, 420);
      });
    };

    const finishAfterAssets = () => {
      if (dismissed || routeReady) return;
      routeReady = true;
      routeReadyTimer = setTimeout(() => {
        Promise.all([waitForWindowLoad(), waitForFonts(), waitForVisibleImages()])
          .then(() => {
            const remaining = Math.max(0, MIN_DISPLAY_MS - (Date.now() - startedAt));
            setTimeout(() => {
              requestAnimationFrame(() => requestAnimationFrame(dismissLoader));
            }, remaining);
          })
          .catch(dismissLoader);
      }, 60);
    };

    window.addEventListener('pageLoaded', finishAfterAssets, { once: true });

    const watchSetupWizard = () => {
      const app = document.getElementById('app');
      if (!app) return;
      if (app.querySelector('master-setup-wizard, .no-js-banner')) {
        finishAfterAssets();
        return;
      }
      if (typeof MutationObserver !== 'undefined') {
        appObserver = new MutationObserver(() => {
          if (app.querySelector('master-setup-wizard, .no-js-banner')) {
            finishAfterAssets();
          }
        });
        appObserver.observe(app, { childList: true, subtree: true });
      }
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', watchSetupWizard, { once: true });
    } else {
      watchSetupWizard();
    }

    const failsafeTimer = setTimeout(dismissLoader, MAX_WAIT_MS);
  }
})();
