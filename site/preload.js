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
  } catch (err) {
    console.warn('[MuSoci Preload]: Hydrator warning:', err);
  }
})();
